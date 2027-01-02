import { delay, inject, singleton } from 'tsyringe';
import type { ElectronLog } from 'electron-log';
import { ElectronStrikeStore } from './store/storeStrike';
import { ElectronGamesStore, IDLE_MS } from './store/storeGames';
import { ElectronLiveStatsStore } from './store/storeLiveStats';
import type { StrikeEvent } from '../../frontend/src/lib/models/types/flow';
import { type MessageEvents, TypedEmitter } from '../../frontend/src/lib/utils/customEventEmitter';
import { scopedLog } from '../utils/logger';
import type { GameRecord, RpsChoice, StageLogEntry, StrikeRuleset, StrikeState, StrikeTimer } from '../../frontend/src/lib/models/types/stageStriking';
import { STRIKE_RULESETS, STRIKE_TIMERS } from '../../frontend/src/lib/models/types/stageStriking';
import { mustAct, strikeTurn, timeLeftOf } from '../../frontend/src/lib/utils/strikeStageStatus';
import { STRIKE_PLAYER_TOPICS } from '../../frontend/src/lib/utils/authTopics';
import type { GameStartTypeExtended, GameStats, Player } from '../../frontend/src/lib/models/types/slippiData';
import { getGameMode, getWinnerSide } from '../../frontend/src/lib/utils/gamePredicates';
import { orderTeams, type TeamsPlayer } from '../../frontend/src/lib/utils/teams';
import { sidesOf, turnNamed } from '../../frontend/src/lib/utils/sides';
import { isLabel, sidesFit } from '../../frontend/src/lib/utils/strikeSides';
import { plainCode, plainTag } from '../../frontend/src/lib/utils/startgg';
import type { GameStartType, PlayerType } from '../../frontend/src/lib/models/types/slippiTypes';
import { MessageHandler } from './messageHandler';
import { StartggService } from './startggService';
import { CHARACTER_NAMES_BY_ID, STAGE_NAMES_BY_ID } from './webhookService';
import crypto from 'crypto';
import { isEqual } from 'lodash';

// Melee singles ruleset (2025 majors): starters FoD, Yoshi's, Dream Land, Battlefield, FD;
// counterpick Pokémon Stadium. Doubles: see STRIKE_RULESETS.
export const DEFAULT_STARTERS = STRIKE_RULESETS.singles.starters;
export const DEFAULT_COUNTERPICKS = STRIKE_RULESETS.singles.counterpicks;
const RPS_CHOICES: RpsChoice[] = ['rock', 'paper', 'scissors'];

/** Who can be picked: Captain Falcon (0) to Ganondorf (25). */
const isCharacter = (id: unknown) => Number.isInteger(id) && (id as number) >= 0 && (id as number) <= 25;

export function makeLobbyState(): StrikeState {
	return {
		p1Name: 'Player 1',
		p2Name: 'Player 2',
		bestOf: 3,
		score: { p1: 0, p2: 0 },
		gameNum: 1,
		phase: 'lobby',
		starters: [...DEFAULT_STARTERS],
		counterpicks: [...DEFAULT_COUNTERPICKS],
		stages: [],
		strikes: [],
		finalStageId: null,
		currentStriker: null,
		strikeOrder: [],
		strikeOrderIndex: 0,
		rps: { p1: null, p2: null, winner: null },
		timer: 0,
		deadline: null,
		timeLeft: null,
		characters: { p1: null, p2: null },
		partnerCharacters: { p1: null, p2: null },
		dsrStages: { p1: [], p2: [] },
		lastWinner: null,
		games: [],
		connectedPlayers: [],
		bans: [],
		allowAgreement: true,
		agreement: null,
		setPlayers: null,
		setWinner: null,
		stageLog: [],
	};
}

/** Note a strike / ban / pick in the set's stage log. */
const logStage = (s: StrikeState, action: StageLogEntry['action'], stageId: number, player: 1 | 2 | null) => {
	s.stageLog = [...(s.stageLog ?? []), { game: s.gameNum, action, stageId, player }];
};

/** A game's players by side of the set: [1, 2], in doubles also the second player of team 1 and of team 2. */
function playersBySlot(game: GameStats): (PlayerType | undefined)[] {
	const [one, two] = sidesOf(game);
	return [one?.[0], two?.[0], one?.[1], two?.[1]];
}

/** A finished game seen from the set: winner side (0 = set Player/Team 1), the characters as in playersBySlot, and the
 *  stocks left per side when they show who won (not after a quit, or when the host changed the result). A game added by
 *  hand has 1 to 0 when only its winner was chosen: that says nothing about the stocks. */
export function setSlotResult(game: GameStats, games: GameStats[] = [game]): { winner: 0 | 1 | undefined; chars: (number | null)[]; stocks?: [number, number] } {
	const slots = playersBySlot(game);
	const winner = getWinnerSide(game, games);
	const left = (p: PlayerType | undefined) => (p && game.lastFrame?.players?.[p.playerIndex]?.post?.stocksRemaining) || 0;
	const stocks: [number, number] = [left(slots[0]) + left(slots[2]), left(slots[1]) + left(slots[3])];
	const shown = winner !== undefined && (!game.resultOverride || !!game.resultOverride.quit) && (!game.isMock || stocks[winner] > 1) && stocks[winner] > stocks[winner === 0 ? 1 : 0];
	return { winner, chars: slots.map((p) => p?.characterId ?? null), ...(shown ? { stocks } : {}) };
}

/** The games of a list that count. */
const recordsOf = (games: GameStats[]): GameRecord[] =>
	games.flatMap((game) => {
		const { winner, chars, stocks } = setSlotResult(game, games);
		if (winner === undefined) return []; // a tie, a warm-up, or the host said so
		const byName = game.isMock ? 'game' : game.resultOverride && !game.resultOverride.quit ? 'winner' : null;
		return [{
			stageId: game.settings?.stageId ?? -1,
			winner: winner === 0 ? 1 : 2,
			p1Char: chars[0], p2Char: chars[1], p1PartnerChar: chars[2], p2PartnerChar: chars[3],
			...(stocks ? { stocks } : {}),
			...(byName ? { byName } : {}),
			...(game.resultOverride?.ask ? { open: true } : {}),
			warmup: false,
		} as GameRecord];
	});

/** On a phone and the dashboard: tag (display name / connect code), else "Port N". */
const memberName = (p: TeamsPlayer | undefined, i: number) => (p ? p.displayName || p.connectCode || `Port ${p.port ?? p.playerIndex + 1}` : `Player ${i + 1}`);

/** Each team's players for the phones, lower port first. */
export function teamMembersOf(players: (TeamsPlayer | null | undefined)[] | undefined): StrikeState['teamMembers'] {
	const teams = orderTeams(players ?? []);
	if (teams.length < 2) return null;
	const pair = (i: 0 | 1): [string, string] => [memberName(teams[i].players[0], 0), memberName(teams[i].players[1], 1)];
	return { p1: pair(0), p2: pair(1) };
}

/** Start Set's typed player tags win over the automatic names ('' = keep the automatic one). */
function withTypedTags(auto: StrikeState['teamMembers'], tags?: { p1: [string, string]; p2: [string, string] }): StrikeState['teamMembers'] {
	if (!tags) return auto;
	const pick = (side: 'p1' | 'p2', i: 0 | 1, fallback: string) => tags[side][i]?.trim() || auto?.[side][i] || fallback;
	return { p1: [pick('p1', 0, 'Player 1'), pick('p1', 1, 'Player 2')], p2: [pick('p2', 0, 'Player 1'), pick('p2', 1, 'Player 2')] };
}

function rpsResolve(p1: RpsChoice, p2: RpsChoice): 1 | 2 | null {
	if (p1 === p2) return null;
	if (
		(p1 === 'rock' && p2 === 'scissors') ||
		(p1 === 'paper' && p2 === 'rock') ||
		(p1 === 'scissors' && p2 === 'paper')
	)
		return 1;
	return 2;
}

const key = (player: 1 | 2): 'p1' | 'p2' => (player === 1 ? 'p1' : 'p2');
const other = (player: 1 | 2): 1 | 2 => (player === 1 ? 2 : 1);

const NOBODY = { p1: null, p2: null };

/** What games add up to. */
function tally(games: GameRecord[]) {
	const counted = games.filter((g) => !g.warmup && g.winner);
	const won = (player: 1 | 2) => counted.filter((g) => g.winner === player);
	const stages = (player: 1 | 2) => [...new Set(won(player).map((g) => g.stageId))].filter((id) => id >= 0);
	return { score: { p1: won(1).length, p2: won(2).length }, dsrStages: { p1: stages(1), p2: stages(2) }, gameNum: counted.length + 1, lastWinner: counted.at(-1)?.winner ?? null };
}

/** The set after these games: the score, the stages nobody may pick again (DSR), and the next game's first step. */
function withGames(set: StrikeState, all: GameRecord[]): StrikeState {
	const isOver = (games: GameRecord[]) => Object.values(tally(games).score).some((wins) => wins >= Math.ceil(set.bestOf / 2));
	const end = all.findIndex((_, i) => isOver(all.slice(0, i + 1)));
	const games = end < 0 ? all : all.slice(0, end + 1);
	// The host ended the match: a corrected game doesn't open it again.
	if (end < 0 && set.phase === 'setComplete' && set.setWinner) return { ...set, games, ...tally(games), lastWinner: set.setWinner };
	const s: StrikeState = { ...set, games, ...tally(games), bans: [], strikes: [], agreement: null, setWinner: null };
	s.stageLog = (s.stageLog ?? []).filter((e) => e.game < s.gameNum);
	if (end >= 0) {
		const last = games[end];
		return {
			...s, phase: 'setComplete', currentStriker: null, finalStageId: last.stageId >= 0 ? last.stageId : null,
			characters: { p1: last.p1Char, p2: last.p2Char }, partnerCharacters: { p1: last.p1PartnerChar ?? null, p2: last.p2PartnerChar ?? null },
		};
	}
	const next = { ...s, finalStageId: null, characters: NOBODY, partnerCharacters: NOBODY };
	if (!s.lastWinner) return { ...next, phase: 'charSelect', currentStriker: null, stages: [...s.starters], strikeOrder: [], strikeOrderIndex: 0, rps: { ...NOBODY, winner: null } };
	// The loser picks from all stages minus the ones they already won on. Best of 5: the winner bans none before that.
	const loser = other(s.lastWinner);
	const legal = [...s.starters, ...s.counterpicks];
	const free = legal.filter((id) => !s.dsrStages[key(loser)].includes(id));
	return { ...next, phase: s.bestOf === 5 ? 'stagePick' : 'stageBan', currentStriker: s.bestOf === 5 ? loser : s.lastWinner, stages: free.length ? free : legal };
}

/** The set with everything on the other side: 1 is 2 and 2 is 1. */
function flipped(s: StrikeState): StrikeState {
	const flip = (n: 1 | 2 | null | undefined) => (n === 1 ? 2 : n === 2 ? 1 : (n ?? null));
	const pair = <T,>(o: { p1: T; p2: T }) => ({ p1: o.p2, p2: o.p1 });
	const named = (name: string, side: 1 | 2) => (isLabel(name) ? name.replace(/\d$/, String(side)) : name);
	return {
		...s,
		p1Name: named(s.p2Name, 1),
		p2Name: named(s.p1Name, 2),
		score: pair(s.score),
		characters: pair(s.characters),
		partnerCharacters: s.partnerCharacters ? pair(s.partnerCharacters) : s.partnerCharacters,
		teamMembers: s.teamMembers ? pair(s.teamMembers) : s.teamMembers,
		rps: { ...s.rps, ...pair(s.rps), winner: flip(s.rps.winner) },
		dsrStages: pair(s.dsrStages),
		lastWinner: flip(s.lastWinner),
		currentStriker: flip(s.currentStriker),
		strikeOrder: s.strikeOrder.map(([p, n]) => [other(p), n] as [1 | 2, number]),
		connectedPlayers: s.connectedPlayers.map((p) => other(p)).sort(),
		agreement: s.agreement ? { ...s.agreement, requestedBy: other(s.agreement.requestedBy) } : s.agreement,
		setWinner: flip(s.setWinner ?? null),
		stageLog: (s.stageLog ?? []).map((e) => ({ ...e, player: flip(e.player) })),
		games: s.games.map((g) => ({
			...g, winner: flip(g.winner), p1Char: g.p2Char, p2Char: g.p1Char, p1PartnerChar: g.p2PartnerChar, p2PartnerChar: g.p1PartnerChar,
			...(g.stocks ? { stocks: [g.stocks[1], g.stocks[0]] as [number, number] } : {}),
		})),
		sidesSwapped: !s.sidesSwapped,
	};
}

/** Doubles: the two players of a team change places. */
function partnersSwapped(s: StrikeState, side: 'p1' | 'p2'): StrikeState {
	const partner = s.partnerCharacters ?? NOBODY;
	return {
		...s,
		teamMembers: s.teamMembers && { ...s.teamMembers, [side]: [s.teamMembers[side][1], s.teamMembers[side][0]] },
		partnerCharacters: { ...partner, [side]: s.characters[side] },
		characters: { ...s.characters, [side]: partner[side] },
	};
}

/** One step for the timer, or one turn of it: everything that is chosen in it shares its time. */
const stepOf = (s: StrikeState) => [s.gameNum, s.phase, s.strikeOrderIndex, ...Object.values(strikeTurn(s))].join();

/** What was chosen, without what changes by itself around it. */
const choices = (s: StrikeState) => JSON.parse(JSON.stringify({ ...s, updatedAt: 0, timer: 0, deadline: 0, timeLeft: 0, connectedPlayers: [], canUndo: false, mayUndo: null }));

/** A game of the set was played, on Slippi: not only added by hand. */
const wasPlayed = (s: StrikeState) => s.games.some((g) => !g.warmup && g.byName !== 'game');

/** Both have picked for the game that comes, or that is played now. */
const PICKED: StrikeState['phase'][] = ['rps', 'rpsResult', 'striking', 'playing'];

/** Nothing can show any more that the people sit the other way round. */
const proven = ({ sidesSure }: StrikeState) => !!sidesSure && sidesSure !== 'offline';

/** Do they play on, who are called like this? 2 = both, 1 = one of them, -1 = on the other side now, 0 = other people. */
const playOn = ([one, two]: (string | undefined)[], p1Name: string, p2Name: string) => {
	const is = (a: string | undefined, b: string) => a === b && !isLabel(b);
	return Number(is(one, p1Name)) + Number(is(two, p2Name)) || -Number(is(one, p2Name) || is(two, p1Name));
};

/**
 * Set flow (Melee ruleset):
 *  Game 1: charSelect (double blind) → rps → rpsResult (winner picks strike order) → striking (1-2-1
 *          over the starters) → playing.
 *  Game 2+: stageBan (previous winner bans 1; skipped in Bo5) → stagePick (loser, minus their DSR
 *          stages) → charLock (winner) → charPick (loser) → playing.
 * The results come from the set's own list of games (storeGames): Slippi's, and what the host adds or changes there.
 * Scenes: only the host starts a set. A game end shows Post Game as usual; the first striking action
 * after it (character pick, RPS, strike/ban/pick) switches to the Strike Phase scene. Only games with
 * the set's own players count, and never ranked/unranked.
 */
@singleton()
export class ElectronSetService {
	private state: StrikeState = makeLobbyState();
	/** The state before each striking action, and whose phone did it (null = the host). In memory only. */
	private history: { state: StrikeState; by: 1 | 2 | null }[] = [];
	/** States a player took back: flows heard of them already. */
	private takenBack: unknown[] = [];
	/** Each connected phone's link (1 or 2), by its connection. */
	private phones = new Map<string, 1 | 2>();
	private rpsTimer: ReturnType<typeof setTimeout> | undefined;

	constructor(
		@inject('ElectronLog') private log: ElectronLog,
		@inject('ClientEmitter') private clientEmitter: TypedEmitter,
		@inject('LocalEmitter') private localEmitter: TypedEmitter,
		@inject(delay(() => ElectronStrikeStore)) private strikeStore: ElectronStrikeStore,
		@inject(delay(() => ElectronGamesStore)) private storeGames: ElectronGamesStore,
		@inject(delay(() => ElectronLiveStatsStore)) private storeLiveStats: ElectronLiveStatsStore,
		@inject(delay(() => MessageHandler)) private messageHandler: MessageHandler,
		@inject(delay(() => StartggService)) private startgg: StartggService,
	) {
		this.log = scopedLog(this.log, 'StageStriking');
		this.log.info('Initializing Set Service');
		const persisted = this.strikeStore.getStrikeState();
		if (persisted) {
			// The phones come back by themselves in a moment. A step whose time was running starts over: nobody could act while Froggi was closed.
			this.state = { ...makeLobbyState(), ...persisted, canUndo: false, mayUndo: null, connectedPlayers: [], deadline: null, timeLeft: persisted.deadline == null ? (persisted.timeLeft ?? null) : null };
			if (this.state.phase !== 'lobby' && this.state.updatedAt && Date.now() - this.state.updatedAt > IDLE_MS) {
				this.log.info('Ending a set that was idle for over 3 hours');
				this.state = { ...makeLobbyState(), timer: this.state.timer };
				this.newTokens();
			}
			this.strikeStore.setStrikeState(this.state);
		}
		this.initListeners();
		if (this.state.phase === 'lobby') return;
		setImmediate(() => {
			this.storeLiveStats.setBestOf(this.state.bestOf);
			// Started in beta.100 or before, when sets had no list of their own. `over` = other games were played since it ended.
			if (!this.storeGames.getSetList() && !(this.state as { over?: boolean }).over) this.storeGames.toSetList();
		});
	}

	// ── Phone links ─────────────────────────────────────────────────────────────────────────────
	// Each player's QR link carries a secret token (/set/p/1?t=…). Phones aren't authorised, so their
	// striking actions are only accepted with a token, and only for that player / on their turn. The
	// host (app window or a browser with the password) sends no token and may do anything.
	private tokens(): { 1: string; 2: string } {
		return this.strikeStore.getPlayerTokens() ?? this.newTokens();
	}

	/** For the next players: phones that still have the old links can't act any more. */
	private newTokens(): { 1: string; 2: string } {
		const tokens = { 1: crypto.randomBytes(12).toString('hex'), 2: crypto.randomBytes(12).toString('hex') };
		this.strikeStore.setPlayerTokens(tokens);
		this.phones.clear();
		return tokens;
	}

	/** To the host only: the window, and devices with the host password (HOST_DATA_TOPICS). */
	private sendTokens(tokens = this.tokens()) {
		this.messageHandler.sendMessage('StrikePlayerTokens', { ...tokens, station: this.strikeStore.getKey('station'), set: this.strikeStore.getKey('set') });
	}

	/** Which player a token belongs to; undefined = no token (host). null = invalid token. */
	private tokenPlayer(token: string | undefined): 1 | 2 | null | undefined {
		if (token === undefined) return undefined;
		const tokens = this.tokens();
		const link = token === tokens[1] ? 1 : token === tokens[2] ? 2 : null;
		return link && this.link(link);
	}

	/** The link of a player, or the player of a link. Swapped sides: each phone keeps its link and now plays the other side. */
	private link(player: 1 | 2): 1 | 2 {
		return this.state.sidesSwapped ? other(player) : player;
	}

	/**
	 * The host swapped sides (or the players inside a team): swap this set's per-side data. The games in its list turn as
	 * well (storeGames.swapSides).
	 */
	swapSides(kind: 'sides' | 'team1' | 'team2') {
		if (this.state.phase === 'lobby') return;
		const swap = (s: StrikeState) => (kind === 'sides' ? flipped(s) : partnersSwapped(s, kind === 'team1' ? 'p1' : 'p2'));
		this.history = this.history.map(({ state, by }) => ({ state: swap(state), by: kind === 'sides' && by ? other(by) : by })); // a step back isn't back to the old sides
		this.setState(swap(this.state));
	}

	/**
	 * The people sit the other way round than the set has them: names, phones and what they chose change sides, the results
	 * stay with the ports, unless the host gave them by name. (Edit set → Swap sides moves all: who is shown as Player 1.)
	 */
	private swapPeople() {
		const s = this.state;
		const people = flipped(s);
		const games = s.games.map((g, i) => (g.byName === 'game' ? people.games[i] : g.byName ? { ...g, winner: people.games[i].winner } : g));
		const played = games.some((g) => !g.warmup && !g.byName); // somebody else won them now
		this.history = played ? [] : this.history.map(({ state, by }) => ({ state: flipped(state), by: by && other(by) })); // else the wrong one had the turn in those steps
		this.setState({
			...people,
			...tally(games),
			games,
			...(s.setWinner ? { lastWinner: people.lastWinner } : {}), // the host named a person
			agreement: null,
			...(s.phase === 'setComplete' ? { characters: s.characters, partnerCharacters: s.partnerCharacters } : {}),
		});
		if (played) this.restartStepNow(); // … and in this one
		void this.storeGames.turnNamed();
		this.log.info('The players sit the other way round: names and phones changed sides');
	}

	/** What a game that counts tells about the people: names nobody typed, and whether they sit where the set has them.
	 *  true = they changed sides. */
	private meet(game: GameStats): boolean {
		const slots = playersBySlot(game), called = slots.map((p) => this.called(p)), online = slots.every((p) => !p || p.connectCode);
		if (this.state.sidesSure === 'offline' && online) this.state = { ...this.state, sidesSure: undefined };
		// What they picked says nothing about another game: one from its replay, or the last one while the next can begin.
		const picked = !this.oneLeft() && (game.settings?.randomSeed ?? undefined) === this.pickedFor;
		const fits = (s: StrikeState) => sidesFit(picked ? s : { ...s, phase: 'stagePick' }, called);
		const wrong = !proven(this.state) && fits(this.state) === false;
		if (wrong) this.swapPeople();
		const s = { ...this.state };
		if (!s.setPlayers?.length) {
			const players = slots.filter((p): p is PlayerType => !!p);
			s.setPlayers = players.length && players.every((p) => p.connectCode) ? players.map(({ connectCode, playerIndex }) => ({ connectCode, playerIndex })) : null;
			if (game.settings?.isTeams) {
				const member = (now: string | undefined, i: number) => (!now || isLabel(now) ? memberName(slots[i], i < 2 ? 0 : 1) : now);
				const { p1 = [], p2 = [] } = s.teamMembers ?? {};
				s.teamMembers = { p1: [member(p1[0], 0), member(p1[1], 2)], p2: [member(p2[0], 1), member(p2[1], 3)] };
			} else {
				const name = (now: string, p: PlayerType | undefined) => (isLabel(now) ? p?.displayName || p?.connectCode || now : now);
				s.p1Name = name(s.p1Name, slots[0]);
				s.p2Name = name(s.p2Name, slots[1]);
			}
		}
		if (!proven(s) && fits(s)) s.sidesSure = online || 'picks';
		this.setState(s);
		return wrong;
	}

	/** A game of this set has begun at this setup, also a warm-up: the host saw who sits where. */
	private seen = false;
	/** The game (its seed) their picks are for: the one that began after them, or that ran meanwhile. */
	private pickedFor: number | undefined;

	/** A game starts. `players` by side, as in playersBySlot. */
	gameStarted(settings: GameStartType, players: Player[]) {
		if (!this.isPlaying(settings)) return;
		this.seen ||= players.every((p) => !p.connectCode);
		this.pickedFor = settings.randomSeed ?? undefined;
		this.history = this.history.map(({ state }) => ({ state, by: null })); // it is played with what they chose: only the host goes back now
		if (this.state.mayUndo) this.setState(this.state, true);
		// The names on stream are right from the first second. Proven only when the game counts: this can be a warm-up.
		const s = this.oneLeft() ? { ...this.state, phase: 'stagePick' as const } : this.state;
		if (!proven(s) && sidesFit(s, players.map((p) => this.called(p))) === false) this.swapPeople();
	}

	/** The game of this set that is played now. */
	private running(): GameStartType | undefined {
		const { playing } = this.storeLiveStats;
		return playing && this.isPlaying(playing) ? playing : undefined;
	}

	/** Offline they changed ports with each other since the last game, in doubles the colours: what they picked for this one is
	 *  on the other side. (Online the connect codes say who it is.) Not when the host had to put the names right: then they
	 *  hold each other's phone. */
	tradedPlaces(settings: GameStartType, players: PlayerType[]): boolean {
		const s = this.state;
		return s.sidesSure === 'picks' && !this.oneLeft() && wasPlayed(s) && this.isPlaying(settings) && players.every((p) => !p.connectCode) && sidesFit(s, players) === false;
	}

	/** Somebody as this set calls them: on Slippi they can have another name, and start.gg knows whose code it is. */
	private called<P extends { connectCode?: string; displayName?: string }>(p: P | undefined): P | undefined {
		const tag = p?.connectCode && this.startgg.tagOf(p.connectCode);
		const { p1Name, p2Name, teamMembers } = this.state;
		return p && tag && [p1Name, p2Name, ...Object.values(teamMembers ?? {}).flat()].some((name) => plainTag(name) === plainTag(tag)) ? { ...p, displayName: tag } : p;
	}

	/** The host knows who sits where. */
	private people(swapped: boolean) {
		if (this.state.phase === 'lobby') return;
		if (swapped !== !!this.state.sidesSwapped) this.swapPeople();
		const seen = this.seen || wasPlayed(this.state) || !!this.running();
		const s = { ...this.state, sidesSure: seen || ('offline' as const) }, next = withGames(s, s.games);
		// The score can be another one now: the set is over by it, or goes on.
		this.setState([s.phase, next.phase].includes('setComplete') ? next : s);
	}

	/** Rename a side (players type their own tag; the host can overwrite it). Empty = the default name. */
	setName(player: 1 | 2, name: string) {
		if (this.state.phase === 'lobby') return;
		const fallback = this.state.ruleset === 'doubles' ? `Team ${player}` : `Player ${player}`;
		const clean = name.trim().slice(0, 30) || fallback;
		this.setState({ ...this.state, [player === 1 ? 'p1Name' : 'p2Name']: clean });
	}

	/** May this caller act as `player`? (host always; a phone only as its own player) */
	allowedAs(token: string | undefined, player: 1 | 2 | null | undefined): boolean {
		const who = this.tokenPlayer(token);
		if (who === undefined) return true;
		if (this.state.paused) return false; // the host paused striking
		return who !== null && who === player;
	}

	getState(): StrikeState {
		return this.state;
	}

	/** `quiet` = nothing was chosen or decided: flows don't hear of it. */
	private setState(state: StrikeState, quiet = false) {
		this.state = this.timed({ ...state, canUndo: this.history.length > 0, mayUndo: this.undoable(state), elsewhere: this.isElsewhere(state), updatedAt: quiet ? state.updatedAt : Date.now() });
		this.strikeStore.setStrikeState(this.state);
		clearTimeout(this.rpsTimer);
		if (this.state.phase === 'rps' && this.state.deadline !== null) this.rpsTimer = setTimeout(() => this.onRpsTimeout(), timeLeftOf(this.state)!);
		if (quiet) return;
		if (!this.playerActing) this.takenBack = [];
		// Not a player's choice (game reported, set start, host…): flows hear "change" — once per moment.
		if (!this.playerActing && !this.changePending) {
			this.changePending = true;
			queueMicrotask(() => {
				this.changePending = false;
				if (this.state.phase !== 'lobby') this.announce('change', this.state.currentStriker);
			});
		}
	}
	/** A player's choice is being applied — its own announcement says what happened. */
	private playerActing = false;
	private changePending = false;

	/** Something happened in stage striking — flows react (trigger "Stage Striking"): what, who, and what
	 *  they chose (the stage struck / banned / picked, the character, the RPS hand). */
	private announce(event: StrikeEvent, player: 1 | 2 | null) {
		const s = this.state;
		const playerName = player === 1 ? s.p1Name : player === 2 ? s.p2Name : null;
		const p = player === 2 ? 'p2' : 'p1';
		const stageId = event === 'strike' ? s.strikes.at(-1) : event === 'ban' ? (s.bans ?? s.strikes).at(-1) : event === 'pick' ? s.finalStageId : event === 'agreement' ? s.agreement?.stageId ?? null : null;
		const character = event === 'character' && player ? s.characters[p] : null;
		this.localEmitter.emit('StrikePlayerAction', {
			event, player, playerName, phase: s.phase,
			stage: stageId != null ? (STAGE_NAMES_BY_ID[stageId] ?? null) : null,
			character: character != null ? (CHARACTER_NAMES_BY_ID[character] ?? null) : null,
			rps: event === 'rps' && player ? s.rps[p] : null,
		});
	}

	/**
	 * The timer of a state: every step and turn starts with the whole time. It runs only while everybody who has to act has a
	 * phone here, and goes on where it was when one comes back: dropping out gives nobody more time. After a pause it starts over.
	 */
	private timed(s: StrikeState): StrikeState {
		const who = mustAct(s);
		if (!s.timer || s.paused || !who.length) return { ...s, deadline: null, timeLeft: null };
		const left = stepOf(s) === stepOf(this.state) ? timeLeftOf(s) : null;
		if (!who.every((player) => s.connectedPlayers.includes(player))) return { ...s, deadline: null, timeLeft: left };
		const ms = left ?? s.timer * 1000;
		return { ...s, deadline: (left !== null && s.deadline) || Date.now() + ms, timeLeft: ms };
	}

	/** The host's choice, for this set and the next ones. The running step starts over with it. */
	setTimer(timer: StrikeTimer) {
		if (!STRIKE_TIMERS.includes(timer) || timer === this.state.timer) return;
		this.setState({ ...this.state, timer, deadline: null, timeLeft: null }, true);
	}

	/** Auto-pick a random choice for any player who hasn't chosen, then resolve. */
	private onRpsTimeout() {
		const s = { ...this.state, rps: { ...this.state.rps } };
		if (s.phase !== 'rps') return;
		if (!s.rps.p1) s.rps.p1 = RPS_CHOICES[Math.floor(Math.random() * 3)];
		if (!s.rps.p2) s.rps.p2 = RPS_CHOICES[Math.floor(Math.random() * 3)];
		this.resolveRps(s);
	}

	/** Apply an RPS result. On a tie both choose again, with the whole time. Mutates and commits `s`. */
	private resolveRps(s: StrikeState) {
		if (!s.rps.p1 || !s.rps.p2) { this.setState(s); return; }
		const winner = rpsResolve(s.rps.p1, s.rps.p2);
		if (!winner) {
			s.rps = { p1: null, p2: null, winner: null, draws: [...(s.rps.draws ?? []), s.rps.p1] };
			s.deadline = s.timeLeft = null;
		} else {
			s.rps = { ...s.rps, winner };
			// The RPS winner chooses whether to strike first or second.
			s.currentStriker = winner;
			s.phase = 'rpsResult';
		}
		this.setState(s);
	}

	/** These two are done: nobody is connected any more, and the next players get new links. */
	private closeSet() {
		if (this.state.phase !== 'lobby') this.closed = this.state;
		this.history = [];
		this.setState({ ...makeLobbyState(), timer: this.state.timer });
		this.storeLiveStats.setBestOf(3); // what every other game is counted by
		this.sendTokens(this.newTokens());
	}

	/** The last set that was closed: start.gg closes one before it starts the next, also for the same two. */
	private closed: StrikeState | undefined;
	/** The names on stream, by side. */
	private shown: string[] = [];
	/** The names the last set was started with: a player or the host can have typed another one since. */
	private startedAs: string[] = [];
	/** Froggi had a public address when the last set started: a flow could send out the players' link. */
	private hadLink = false;

	startSet(p1Name: string, p2Name: string, bestOf: 3 | 5, allowAgreement = true, ruleset: StrikeRuleset = 'singles', tags?: { p1: [string, string]; p2: [string, string] }, round = '') {
		this.history = [];
		this.pickedOn = { 1: [], 2: [] };
		this.satAt = new Map(this.phones);
		const fallback = ruleset === 'doubles' ? ['Team 1', 'Team 2'] : ['Player 1', 'Player 2'];
		this.setState({
			...makeLobbyState(),
			p1Name: p1Name || fallback[0],
			p2Name: p2Name || fallback[1],
			bestOf,
			round: round.trim().slice(0, 60),
			allowAgreement,
			ruleset,
			starters: [...STRIKE_RULESETS[ruleset].starters],
			counterpicks: [...STRIKE_RULESETS[ruleset].counterpicks],
			phase: 'charSelect',
			// Whose links stay (a rematch): the same phones, each for the same name.
			connectedPlayers: this.state.connectedPlayers,
			timer: this.state.timer,
			sidesSwapped: this.state.sidesSwapped,
			teamMembers: ruleset === 'doubles' ? withTypedTags(teamMembersOf(this.storeLiveStats.getGameSettings()?.players), tags) : null,
		});
		this.log.info(`Set started: ${ruleset}, best of ${bestOf}`);
	}

	rpsChoice(player: 1 | 2, choice: RpsChoice) {
		const s = { ...this.state, rps: { ...this.state.rps } };
		if (s.phase !== 'rps') return;
		s.rps[key(player)] = choice;
		this.resolveRps(s);
	}

	rpsWinnerOrder(firstStriker: 1 | 2) {
		const s = { ...this.state };
		if (s.phase !== 'rpsResult') return;
		// 1-2-1 over the 5 starters: first strikes 1, second strikes 2, first strikes 1 → 1 stage left.
		s.strikeOrder = [[firstStriker, 1], [other(firstStriker), 2], [firstStriker, 1]];
		s.strikeOrderIndex = 0;
		s.currentStriker = firstStriker;
		s.stages = [...s.starters];
		s.strikes = [];
		s.phase = 'striking';
		this.setState(s);
	}

	strikeStage(stageId: number) {
		const s = { ...this.state };
		if (s.phase !== 'striking' && s.phase !== 'stageBan') return;
		if (!s.stages.includes(stageId) || s.strikes.includes(stageId)) return;
		s.strikes = [...s.strikes, stageId];
		logStage(s, s.phase === 'stageBan' ? 'ban' : 'strike', stageId, s.currentStriker);

		if (s.phase === 'stageBan') {
			s.bans = [...(s.bans ?? []), stageId];
			s.stages = s.stages.filter((id) => !s.strikes.includes(id));
			s.strikes = [];
			s.currentStriker = s.lastWinner ? other(s.lastWinner) : 1;
			s.phase = 'stagePick';
			this.setState(s);
			return;
		}

		// G1 striking — advance when the current striker has struck their share
		const strikesNeeded = s.strikeOrder.slice(0, s.strikeOrderIndex + 1).reduce((n, [, count]) => n + count, 0);
		if (s.strikes.length >= strikesNeeded) {
			s.strikeOrderIndex++;
			if (s.strikeOrderIndex >= s.strikeOrder.length) {
				// Characters were picked before striking, so the game can start.
				s.finalStageId = s.stages.find((id) => !s.strikes.includes(id)) ?? null;
				if (s.finalStageId !== null) logStage(s, 'pick', s.finalStageId, null); // the stage left over
				s.phase = 'playing';
				s.currentStriker = null;
			} else {
				s.currentStriker = s.strikeOrder[s.strikeOrderIndex][0];
			}
		}
		this.setState(s);
	}

	pickStage(stageId: number) {
		const s = { ...this.state };
		if (s.phase !== 'stagePick') return;
		if (!s.stages.includes(stageId)) return;
		s.finalStageId = stageId;
		logStage(s, 'pick', stageId, s.currentStriker);
		s.phase = 'charLock';
		s.currentStriker = s.lastWinner;
		s.characters = { p1: null, p2: null };
		s.partnerCharacters = { p1: null, p2: null };
		this.setState(s);
	}

	/** Doubles: a team picks both its players' characters at once (`partnerCharId` = teamMembers[1]). */
	selectCharacter(player: 1 | 2, charId: number, partnerCharId?: number, onPhone = false) {
		const doubles = this.state.ruleset === 'doubles';
		if (doubles && typeof partnerCharId !== 'number') return;
		const s = { ...this.state };
		if (doubles) s.partnerCharacters = { ...(s.partnerCharacters ?? { p1: null, p2: null }), [key(player)]: partnerCharId! };
		if (s.phase === 'charSelect') {
			s.characters = { ...s.characters, [key(player)]: charId };
			if (s.characters.p1 !== null && s.characters.p2 !== null) {
				// Game 1 stage not decided yet → RPS + striking; a replayed warmup keeps its stage.
				s.phase = s.finalStageId !== null ? 'playing' : 'rps';
			}
		} else if (s.phase === 'charLock') {
			if (player !== s.lastWinner) return;
			s.characters = { ...s.characters, [key(player)]: charId };
			s.currentStriker = other(player);
			s.phase = 'charPick';
		} else if (s.phase === 'charPick') {
			if (!s.lastWinner || player !== other(s.lastWinner)) return;
			s.characters = { ...s.characters, [key(player)]: charId };
			s.phase = 'playing';
		} else {
			return;
		}
		this.pickedFor = this.running()?.randomSeed ?? undefined;
		const link = this.link(player);
		this.pickedOn[link] = onPhone ? [...this.phones].flatMap(([phone, at]) => (at === link ? [phone] : [])) : [];
		this.setState(s);
	}

	/** The game that is played was won by `player`: with the stage and characters they picked. */
	reportWinner(player: 1 | 2) {
		const s = this.state;
		if (s.phase !== 'playing') return;
		const game: GameRecord = {
			stageId: s.finalStageId ?? -1,
			winner: player,
			p1Char: s.characters.p1,
			p2Char: s.characters.p2,
			p1PartnerChar: s.partnerCharacters?.p1 ?? null,
			p2PartnerChar: s.partnerCharacters?.p2 ?? null,
			warmup: false,
		};
		this.setState(withGames(s, [...s.games, game]));
	}

	/** The picker asks to play a stage DSR blocks for them; the other player must accept. */
	requestAgreement(player: 1 | 2, stageId: number) {
		const s = { ...this.state };
		if (s.phase !== 'stagePick' || s.allowAgreement === false || player !== s.currentStriker) return;
		if (![...s.starters, ...s.counterpicks].includes(stageId) || s.bans?.includes(stageId)) return;
		if (!s.dsrStages[key(player)].includes(stageId)) return; // not blocked — just pick it
		s.agreement = { stageId, requestedBy: player };
		this.setState(s);
	}

	/** The other player accepts/declines; the requester may withdraw (accept=false). */
	answerAgreement(player: 1 | 2, accept: boolean) {
		const s = { ...this.state };
		if (s.phase !== 'stagePick' || !s.agreement) return;
		if (player === s.agreement.requestedBy) {
			if (accept) return; // can't accept your own request
			this.setState({ ...s, agreement: null });
			return;
		}
		const { stageId } = s.agreement;
		s.agreement = null;
		this.setState(s);
		if (accept) {
			this.setState({ ...this.state, stages: [...new Set([...this.state.stages, stageId])] });
			this.pickStage(stageId);
		}
	}

	/**
	 * The host ends the match early. With a winner the set completes with that result (kept for result
	 * reporting, e.g. start.gg); without one the set is cancelled. Phone links stay the same.
	 */
	endMatch(winner: 1 | 2 | null) {
		if (winner === null) {
			this.closeSet();
			this.log.info('Match cancelled by the host');
			return;
		}
		const s = { ...this.state };
		if (s.phase === 'lobby') return;
		s.setWinner = winner;
		s.lastWinner = winner;
		s.phase = 'setComplete';
		s.currentStriker = null;
		s.agreement = null;
		this.setState(s);
		this.log.info(`Match ended by the host — winner: player ${winner}`);
	}

	/** Another match is on stream. */
	private isElsewhere({ phase } = this.state): boolean {
		return phase !== 'lobby' && (!this.storeGames.isSetList() || !!this.storeLiveStats.getMatch());
	}

	/** Nothing happened in the set: flows hear nothing. */
	private updateElsewhere() {
		if (this.isElsewhere() === !!this.state.elsewhere) return;
		this.state = { ...this.state, elsewhere: this.isElsewhere() };
		this.strikeStore.setStrikeState(this.state);
	}

	/** What the host adds now (by hand, from replays) is for the set: it runs, or nothing else was played since. */
	wantsGames(): boolean {
		const { phase } = this.state;
		return phase !== 'lobby' && (phase !== 'setComplete' || this.storeGames.isSetList());
	}

	/** The set runs, and this game is one of it: the same players, never ranked or unranked, no replay, and not while a match of
	 *  Bingo or Iron Man is on stream (two at this computer play that offline). A broadcast can be anybody's: before the first game
	 *  start.gg's codes say whose it is, when it has any. */
	isPlaying(settings: GameStartType | GameStartTypeExtended): boolean {
		const { phase, setPlayers, ruleset } = this.state;
		if (phase === 'lobby' || phase === 'setComplete' || (settings as GameStartTypeExtended).isReplay || this.storeLiveStats.getMatch()) return false;
		if (ruleset === 'doubles' && !settings.isTeams) return false;
		const mode = getGameMode(settings);
		if (mode === 'ranked' || mode === 'unranked') return false;
		const players = (settings.players ?? []).filter((p) => p);
		const codes = (settings as GameStartTypeExtended).isBroadcast && !setPlayers?.length ? this.startgg.codesOfSet() : [];
		if (codes.length && !players.some((p) => codes.includes(plainCode(p.connectCode)))) return false;
		return !setPlayers?.length || players.every((p) => setPlayers.some((known) => known.connectCode === p.connectCode));
	}

	/** That game is over, and it counts: the host didn't cancel it or end the match while it was played. */
	takes(settings: GameStartType | GameStartTypeExtended): boolean {
		return this.isPlaying(settings) && !this.isCancelled(settings);
	}
	isCancelled(settings: GameStartType | GameStartTypeExtended): boolean {
		return !!this.cancelled && this.cancelled === (settings as GameStartTypeExtended).gameStartId;
	}
	/** The game that ran at "Cancel game". */
	private cancelled: string | undefined;

	/** Run a striking action. If it changed something, remember the state before it and who did it (null = the host).
	 *  false = nothing happened. */
	private act(fn: () => unknown, by: 1 | 2 | null = null): boolean {
		const step = { state: { ...structuredClone(this.state), timeLeft: timeLeftOf(this.state) }, by };
		this.history.push(step);
		fn();
		if (isEqual(choices(step.state), choices(this.state))) {
			this.history = this.history.filter((other) => other !== step);
			if (this.state.canUndo !== this.history.length > 0 || this.state.mayUndo !== this.undoable()) this.setState(this.state, true);
			return false;
		}
		if (this.history.length > 50) this.history.shift();
		return true;
	}

	/** Whose phone may take back its last action: nobody has acted since, no game runs with it, and the other one has seen
	 *  nothing they could use. */
	private undoable(s = this.state): 1 | 2 | null {
		const { state: before, by } = this.history.at(-1) ?? { by: null };
		if (!before || !by || s.paused || (s.phase === 'playing' && this.running())) return null;
		// Both choose at the same time: only until the other one has chosen too (a tie asks both again).
		if (before.phase === 'charSelect' || before.phase === 'rps') return s.phase === before.phase && !mustAct(s).includes(by) ? by : null;
		// A request to play a stage that DSR blocks has its own way back.
		return (s.agreement ?? before.agreement)?.requestedBy === by ? null : by;
	}

	/** Step back one striking action: the host any, `by` (a player on their phone) only their own last one. */
	undoAction(by: 1 | 2 | null = null) {
		if (by && by !== this.undoable()) return;
		const prev = this.history.pop()?.state;
		if (!prev) return;
		if (prev.phase === 'playing') this.cancelled = undefined; // the game counts again
		if (by) this.takenBack.push(choices(this.state));
		// A step of the players goes back. Not who they are, what the host learned about them, or who is connected.
		const { p1Name, p2Name, teamMembers, sidesSwapped, sidesSure, setPlayers, games, connectedPlayers, paused, timer, deadline, timeLeft } = this.state;
		// The host starts the step over, a player only has the time they had left.
		const clock = !by || timer !== prev.timer ? { deadline: null, timeLeft: null } : stepOf(prev) === stepOf(this.state) ? { deadline, timeLeft } : { deadline: null, timeLeft: prev.timeLeft };
		this.state = { ...prev, p1Name, p2Name, teamMembers, sidesSwapped, sidesSure, setPlayers, games, connectedPlayers, paused, timer, ...clock };
		this.setState(this.state, !!by);
		this.log.info(by ? `Player ${by} took back their last action` : 'Host undid the last striking action');
	}

	/** Host: start the current step over. */
	restartStep() {
		this.act(() => this.restartStepNow());
	}

	private restartStepNow() {
		const s: StrikeState = { ...this.state, deadline: null, timeLeft: null };
		// The step starts over: this game's strikes / bans / picks go from the log.
		if (['striking', 'stageBan', 'stagePick', 'charLock', 'charPick', 'rps', 'rpsResult'].includes(s.phase)) s.stageLog = (s.stageLog ?? []).filter((e) => e.game !== s.gameNum);
		switch (s.phase) {
			case 'charSelect':
				s.characters = { p1: null, p2: null };
				s.partnerCharacters = { p1: null, p2: null };
				break;
			case 'rps':
			case 'rpsResult':
				s.rps = { p1: null, p2: null, winner: null };
				s.phase = 'rps';
				s.currentStriker = null;
				break;
			case 'striking':
				s.strikes = [];
				s.strikeOrderIndex = 0;
				s.currentStriker = s.strikeOrder[0]?.[0] ?? s.currentStriker;
				break;
			case 'stageBan':
			case 'stagePick':
			case 'charLock':
			case 'charPick': // back to this game's first step
				Object.assign(s, withGames(s, s.games));
				break;
			default:
				return;
		}
		this.setState(s);
		this.log.info(`Host restarted the ${s.phase} step`);
	}

	/** The host changes how long the set is, at any time: it can be over now, or go on. Without a set: how long the games on
	 *  stream go on. */
	private setLength(bestOf: 3 | 5) {
		if (bestOf !== 3 && bestOf !== 5) return;
		this.storeLiveStats.setBestOf(bestOf);
		const s = this.state;
		if (s.phase === 'lobby' || s.bestOf === bestOf) return;
		this.history = []; // back would be the other length
		const next = withGames({ ...s, bestOf }, s.games);
		// Who bans and picks depends on the length. With a stage picked the step stays, unless the set ends or goes on.
		const again = [s.phase, next.phase].includes('setComplete') || s.phase === 'stageBan' || s.phase === 'stagePick';
		this.setState(again ? next : { ...s, bestOf });
		void this.storeGames.showList(); // a shorter set ended before some of its games: a longer one has them again
		this.log.info(`The host made it a best of ${bestOf}`);
	}

	setPaused(paused: boolean) {
		this.setState({ ...this.state, paused });
	}

	/** The host loaded the set's games from replays: whoever played them plays the set. */
	loadGames(games: GameStats[]) {
		if (this.state.phase === 'lobby' || !games.length || !this.storeGames.isSetList()) return;
		this.state = withGames({ ...this.state, setWinner: null, setPlayers: null, sidesSure: false }, []);
		this.syncFromGames(games);
		this.setState(this.state);
		this.log.info(`Loaded ${this.state.games.length} game(s) into the set: ${this.state.score.p1}-${this.state.score.p2}`);
	}

	/**
	 * The set's own list of games (Slippi's, added by hand, from a replay) is where its results come from. Whenever it
	 * changes, score, DSR, game number and the next step follow. With the same results the step stays.
	 */
	syncFromGames(games: GameStats[]) {
		if (this.state.phase === 'lobby' || !this.storeGames.isSetList()) return;
		const results = ({ games }: StrikeState) => games.filter((g) => !g.warmup).map((g) => `${g.winner}@${g.stageId}`).join();
		const next = withGames(this.state, recordsOf(games));
		if (results(next) === results(this.state)) {
			if (!isEqual(next.games, this.state.games)) this.setState({ ...this.state, games: next.games });
			return;
		}
		this.log.info(`The set's games changed: ${next.score.p1}-${next.score.p2}`);
		this.history = []; // back would be another score than the list's
		const real = games.filter((g) => !g.isMock && setSlotResult(g, games).winner !== undefined).at(-1); // one added by hand proves nothing
		// The only game is gone: who plays is open again. Not when just its result is, and the host said who sits where.
		const told = this.state.sidesSure === true && !this.state.setPlayers?.length && games.some((g) => !g.isMock);
		if (!real && !told && wasPlayed(this.state)) {
			this.seen = false;
			this.setState({ ...this.state, setPlayers: null, sidesSure: false });
		}
		const turned = !!real && this.meet(real);
		this.setState(withGames(this.state, recordsOf(turned ? turnNamed(games) : games)));
	}

	/** "Cancel game": it doesn't count, also when it is still played. Characters are picked again, the stage stays. */
	markWarmup() {
		const s = this.state;
		if (s.phase !== 'playing') return;
		this.cancelled = (this.storeLiveStats.getGameSettings() as GameStartTypeExtended | undefined)?.gameStartId;
		const first = s.gameNum === 1; // both at once, later the winner first
		this.setState({ ...s, characters: NOBODY, partnerCharacters: NOBODY, phase: first ? 'charSelect' : 'charLock', currentStriker: first ? null : s.lastWinner });
	}

	/** A phone is here, for this player. */
	playerConnect(player: 1 | 2, device = `${player}`) {
		this.phones.set(device, this.link(player));
		this.satAt.set(device, this.link(player));
		this.sortPicks();
		this.seats();
	}

	/** The phones at each link when its character was picked there, and the link every phone had last, also when it is gone. */
	private pickedOn: Record<1 | 2, string[]> = { 1: [], 2: [] };
	private satAt = new Map<string, 1 | 2>();

	/** Who picked at this link and then took the other name, where somebody else had picked. (One phone may pick for both.) */
	private left(link: 1 | 2): string[] {
		const there = this.pickedOn[other(link)];
		return there.length ? this.pickedOn[link].filter((phone) => this.satAt.get(phone) === other(link) && !there.includes(phone)) : [];
	}

	/** One of them picked under the wrong name: what was picked doesn't tell who plays what. */
	private oneLeft = () => !!(this.left(1).length || this.left(2).length);

	/** They had each other's name, and now both have their own: what they picked goes along. What a game before showed by it is open again. */
	private sortPicks() {
		const s = this.state;
		if (!([1, 2] as const).every((link) => this.pickedOn[link].length && this.left(link).length === this.pickedOn[link].length)) return;
		const [one, two] = [this.pickedOn[1], this.pickedOn[2]], partners = s.partnerCharacters;
		const comes = PICKED.includes(s.phase);
		this.pickedOn = comes ? { 1: two, 2: one } : { 1: [], 2: [] };
		if (comes) {
			this.history = []; // back would be with the other one's character
			this.setState({ ...s, characters: { p1: s.characters.p2, p2: s.characters.p1 }, ...(partners && { partnerCharacters: { p1: partners.p2, p2: partners.p1 } }) });
		} else if (s.sidesSure === 'picks') this.setState({ ...s, sidesSure: false });
		this.log.info(`The players had each other's name on their phones${comes ? ': their characters went along' : ''}`);
	}

	/** It left the page, or its connection is gone. */
	playerGone(device: string) {
		if (this.phones.delete(device)) this.seats();
	}

	/** Who has a phone here now: two can hold the same place. */
	private seats() {
		const links = [...this.phones.values()];
		const connectedPlayers = ([1, 2] as const).filter((player) => links.includes(this.link(player)));
		if (!isEqual(connectedPlayers, this.state.connectedPlayers)) this.setState({ ...this.state, connectedPlayers }, true);
	}

	private initListeners() {
		this.clientEmitter.on('StartSet', async (p1Name, p2Name, length, allowAgreement, ruleset, teams, round) => {
			this.storeGames.hideMatch(); // of Bingo or Iron Man: this set is on stream now
			const bestOf = length === 5 ? 5 : 3; // any other number from another device: the win chance would never reach it
			// Someone else's turn at this setup, also only one new name: new links, or the phone of who sat there would be theirs
			// (phones that know their player are back by themselves). A rematch keeps them, and so does a set that had no names.
			const last = this.state;
			const others = [last.p1Name !== p1Name, last.p2Name !== p2Name];
			const open = last.phase !== 'lobby' && !isLabel(last.p1Name);
			const before = last.phase === 'lobby' ? this.closed : last;
			// Who played here last keeps the seat, also when only one of them plays on, or is named second now.
			const stay = (names: (string | undefined)[]) => playOn(names, p1Name, p2Name);
			const lists: [(string | undefined)[], string][] = [[[before?.p1Name, before?.p2Name], this.storeGames.getSetList()], [this.shown, this.storeGames.getRecentGameId()]];
			const [names, after] = lists.find(([names]) => stay(names) === 2) ?? lists.find(([names]) => stay(names)) ?? [[], ''];
			if ((last.phase === 'setComplete' || open) && others.some(Boolean)) this.closeSet();
			// Start first so player actions right after the start aren't dropped while games clear.
			this.startSet(p1Name, p2Name, bestOf, allowAgreement ?? true, ruleset ?? 'singles', teams?.tags, String(round ?? ''));
			const played = [this.state.p1Name, this.state.p2Name].sort();
			const again = !(round && before?.round && round !== before.round); // two can meet twice
			const startsOver = again && before?.phase !== 'setComplete' && [[before?.p1Name, before?.p2Name], this.startedAs].some((names) => isEqual([...names].sort(), played));
			const hadLink = this.hadLink;
			this.hadLink = !!this.messageHandler.getPublicUrl();
			// The link for players elsewhere is this set's own: a flow sends it out once, so it stays when the host starts the same set over.
			if (!startsOver) this.strikeStore.newKey('set');
			this.sendTokens();
			this.storeLiveStats.setBestOf(bestOf); // for overlays, win chances and when the set is over
			const running = this.running(), crossed = stay(names) < 0;
			this.seen = !!running?.players.every((p) => !p?.connectCode);
			const turn = running && after ? this.storeGames.isCrossed(running, after, crossed) : crossed;
			const list = this.storeGames.newList({ forSet: true, running, after, crossed });
			// Nobody changes sides on stream in the middle of a game: the names do. Else they are shown as the host named them.
			if (turn && running) this.swapPeople();
			else if (turn) this.localEmitter.emit('PlayersTurned');
			await list;
			const { p1Name: one, p2Name: two } = this.state;
			this.startedAs = [one, two];
			this.localEmitter.emit('SetStarted', { p1Name: one, p2Name: two, bestOf, ruleset: ruleset ?? 'singles', newSet: !startsOver || !hadLink });
		});
		// Player striking actions also bring the Strike Phase scene up (after Post Game).
		// `event` names what happened, `actor` who did it — both read before the action changes the state.
		const striking = <T extends keyof typeof STRIKE_PLAYER_TOPICS>(topic: T, event: StrikeEvent | (() => StrikeEvent), actor: (first: Parameters<MessageEvents[T]>[0]) => 1 | 2 | null, fn: (...args: Parameters<MessageEvents[T]>) => unknown) => this.clientEmitter.on(topic, ((...args: Parameters<MessageEvents[T]>) => {
			if (this.state.phase === 'lobby' || this.state.phase === 'setComplete') return;
			const what = typeof event === 'function' ? event() : event;
			const who = actor(args[0]);
			const by = this.tokenPlayer(args[STRIKE_PLAYER_TOPICS[topic]!] as string | undefined) ?? null;
			this.playerActing = true;
			let happened = false;
			try {
				happened = this.act(() => fn(...args), by);
			} finally {
				this.playerActing = false;
			}
			if (!happened) return; // rejected (wrong player, not their turn), or a second tap
			// The same again after they took it back: flows heard that.
			if (this.takenBack.some((state) => isEqual(state, choices(this.state)))) return;
			this.takenBack = [];
			this.announce(what, who);
		}) as MessageEvents[T]);
		// Phones may only act as themselves (player-argument events) or on their own turn. What they send is checked before it is
		// kept: a made-up value in the state breaks whatever reads it, also after a restart.
		const own = (token: string | undefined, player: 1 | 2) => this.allowedAs(token, player);
		const turn = (token: string | undefined) => this.allowedAs(token, this.state.currentStriker);
		striking('RpsChoice', 'rps', (player) => player, (player, choice, token) => own(token, player) && RPS_CHOICES.includes(choice) && this.rpsChoice(player, choice));
		striking('RpsWinnerOrder', 'order', () => this.state.rps.winner, (first, token) => this.allowedAs(token, this.state.rps.winner) && (first === 1 || first === 2) && this.rpsWinnerOrder(first));
		striking('StrikeStage', () => (this.state.phase === 'stageBan' ? 'ban' : 'strike'), () => this.state.currentStriker, (stageId, token) => turn(token) && this.strikeStage(stageId));
		striking('PickStage', 'pick', () => this.state.currentStriker, (stageId, token) => turn(token) && this.pickStage(stageId));
		striking('SelectCharacter', 'character', (player) => player, (player, charId, token, partnerCharId) => own(token, player) && isCharacter(charId) && (this.state.ruleset !== 'doubles' || isCharacter(partnerCharId)) && this.selectCharacter(player, charId, partnerCharId, token !== undefined));
		this.clientEmitter.on('StrikeSetName', (player, name, token) => {
			const who = this.tokenPlayer(token);
			if (who === null || (who !== undefined && (who !== player || this.state.phase === 'setComplete'))) return; // a phone may only rename itself, until the set is over
			this.setName(player, String(name ?? ''));
		});
		striking('StrikeAgreeRequest', 'agreement', (player) => player, (player, stageId, token) => own(token, player) && this.requestAgreement(player, stageId));
		striking('StrikeAgreeResponse', 'agreement', (player) => player, (player, accept, token) => own(token, player) && this.answerAgreement(player, accept));
		this.clientEmitter.on('StrikePeople', (swapped) => this.people(swapped === true));
		this.clientEmitter.on('StrikeEndMatch', (winner) => this.act(() => this.endMatch(winner)));
		this.clientEmitter.on('StrikeUndoAction', (_player, token) => {
			const who = this.tokenPlayer(token);
			if (who !== null) this.undoAction(who);
		});
		this.clientEmitter.on('StrikeRestartStep', () => this.restartStep());
		this.clientEmitter.on('StrikePause', (paused) => this.setPaused(paused));
		this.clientEmitter.on('StrikeTimer', (seconds) => this.setTimer(seconds));
		this.clientEmitter.on('ReportWinner', (player) => this.act(() => this.reportWinner(player)));
		this.localEmitter.on('RecentGames', (games) => {
			this.syncFromGames(games ?? []);
			this.updateElsewhere();
		});
		this.localEmitter.on('Minigame', () => this.updateElsewhere());
		this.clientEmitter.on('MarkWarmup', () => this.act(() => this.markWarmup()));
		this.clientEmitter.on('BestOfUpdate', (bestOf) => this.setLength(bestOf as 3 | 5));
		this.clientEmitter.on('ResetSet', () => this.closeSet());
		this.clientEmitter.on('StrikePlayerTokensRequest', () => this.sendTokens());
		this.clientEmitter.on('StrikeNewCode', () => {
			for (const of of ['station', 'set'] as const) this.strikeStore.newKey(of);
			this.sendTokens(this.newTokens());
			this.seats();
		});
		this.localEmitter.on('SidesSwapped', (kind) => this.swapSides(kind));
		this.localEmitter.on('CurrentPlayers', (players) => (this.shown = (players ?? []).map((p) => p?.displayName ?? '')));
		this.clientEmitter.on('StrikePlayerConnect', (player, token, device) => {
			const who = this.tokenPlayer(token) ?? (token === undefined ? player : null); // the link tells: the page doesn't know yet that sides were swapped
			if (who === 1 || who === 2) this.playerConnect(who, device);
		});
		this.clientEmitter.on('StrikePlayerLeave', (player, _token, device) => this.playerGone(device ?? `${player}`));
		this.localEmitter.on('DeviceGone', (device) => this.playerGone(device));
	}
}
