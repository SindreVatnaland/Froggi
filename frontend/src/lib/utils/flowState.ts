import type { FightStats } from './fightStats';
import type { FlowTokens } from '../models/types/flow';
import type { TournamentInfo } from '../models/types/startgg';
import { SAMPLE_TOURNAMENT } from './tournament';
import type { Minigame } from '../models/types/minigame';
import { roundNumber } from './minigame';

/**
 * The game state every flow can read as {{state.…}} and POST as a body ("Game state"). Built in the
 * backend (flowService.gameStateObject) from everything Froggi tracks: Slippi's game settings, live
 * frames, rank, fight stats, set score, stage striking and OBS. Lists are 1-based objects so paths
 * read naturally: {{state.players.1.percent}}, {{state.teams.2.stocks}}.
 * Players are in slot order (Player 1/2; doubles: 1 = team 1 first player, 2 = team 2 first player,
 * 3/4 = their partners). Teams are computed here only (doubles) — nothing else in the app uses them.
 */
export interface FlowStatePlayer {
	name: string | null;
	displayName: string | null;
	connectCode: string | null;
	tag: string | null;
	port: number | null;
	character: string | null;
	characterId: number | null;
	costume: number | null;
	team: string | null;
	isCurrentPlayer: boolean;
	stocks: number | null;
	percent: number | null;
	rank: { rank: string | null; rating: number | null; leaderboardPlacement: number | null };
	fight: { game: FightStats | null; match: FightStats | null };
}

export interface FlowStateTeam {
	color: string;
	players: string;
	stocks: number | null;
	percent: number | null;
	score: number;
}

export interface FlowMinigameState {
	game: 'Bingo' | 'Iron Man';
	me: string;
	friend: string | null;
	/** Done in this round, of the `goal`: tiles, lines or characters. */
	mine: number;
	theirs: number | null;
	goal: number;
	unit: string;
	/** 1, 2, 3… and who won it, while it is over. Null alone. */
	round: number | null;
	roundWinner: string | null;
}

export const minigameFlowState = ({ game, names: [me, friend], progress, match }: Omit<Minigame, 'onStream'>): FlowMinigameState => ({
	game: game === 'bingo' ? 'Bingo' : 'Iron Man', me, friend, ...progress,
	round: match && roundNumber(match),
	roundWinner: match?.roundWinner === 'local' ? me : match?.roundWinner === 'opponent' ? friend : match?.roundWinner ?? null,
});

/** The person at this computer, kept by Froggi (electron/services/sharedValues.ts). Null while nobody knows: not signed in to
 *  Slippi, no ranked set this season, no game in the history yet. */
export interface FlowMe {
	rating: number | null;
	peakRating: number | null;
	rank: string | null;
	winsToday: number | null;
	lossesToday: number | null;
	winRateToday: number | null;
	winStreak: number | null;
	bestWinStreak: number | null;
}
export const NOBODY: FlowMe = { rating: null, peakRating: null, rank: null, winsToday: null, lossesToday: null, winRateToday: null, winStreak: null, bestWinStreak: null };

export interface FlowGameState {
	scene: string | null;
	mode: string | null;
	format: 'singles' | 'doubles';
	isTeams: boolean;
	match: { id: string | null; gameNumber: number | null; bestOf: number | null };
	/** Stage striking set: running (started on the Dashboard, not finished) and whether the set is decided
	 *  (someone reached the winning score — Slippi's best-of, or the striking set's). */
	set: { isActive: boolean; isComplete: boolean };
	stage: { id: number; name: string } | null;
	rules: { stocks: number | null; timerMinutes: number | null; friendlyFire: boolean | null; isPAL: boolean | null; isFrozenPS: boolean | null };
	score: Record<string, number>;
	players: Record<string, FlowStatePlayer>;
	teams: Record<string, FlowStateTeam>;
	/** The StrikeState webhook payload (get_webhook_reference), or null outside a set. */
	/** Stage striking (utils/strikeFlowState.ts) — phase, turn, players, the stage to play, every stage's status and who struck / banned / picked it. Empty without a set. */
	strike: import('./strikeFlowState').FlowStrikeState | null;
	/** Bingo or Iron Man, alone or against a friend: who is how far in this round, and the round of the match. Null when none is played. */
	minigame: FlowMinigameState | null;
	/** The tournament on start.gg and Froggi's set in it, or null. */
	startgg: TournamentInfo | null;
	/** The latest GameEnd webhook payload. */
	lastGame: Record<string, unknown> | null;
	obs: { scene: string | null; replayBuffer: boolean; streaming: boolean; recording: boolean };
	/** Win chance in percent (utils/winProbability.ts): this game (null when no game runs) and the set.
	 *  Key 1 = Player 1's side, 2 = Player 2's side (doubles: teams). */
	odds: {
		game: Record<string, number | null>;
		set: Record<string, number>;
		/** Seconds left on the game timer (null: no timer / no game) — the game odds lean toward the timeout winner as it runs out. */
		secondsLeft: number | null;
		/** How long stocks lasted this set (respawn included): avg (pulled toward 40 s while few), min, max, count. */
		stockSeconds: { avg: number | null; min: number | null; max: number | null; count: number };
	};
	/** The running game's .slp as a file id (found at game start) — store it in a list with frames, the
	 *  Highlight Replay element plays that window. Null before the first game. */
	replay: { file: string | null };
	/** This computer's public addresses (Tailscale Funnel = permanent, ngrok = temporary), null when off. `players` = the setup's QR code
	 *  as a link, while a set runs and one of the two is on. Its code lets anybody pick for a player, so Froggi never sends it by itself. */
	links: { tailscale: string | null; ngrok: string | null; players: string | null };
	/** The ready-made values (Stream → Automation → Values). */
	me: FlowMe;
	/** This computer's time. For texts and to compare: `date` "2026-12-26", `clock` "13:05", `dateTime` both. To calculate, in ms: `now` and
	 *  `today` (midnight), e.g. keep list items added today: item.added >= state.time.today. */
	time: { date: string; clock: string; dateTime: string; now: number; today: number };
}

/** The moment `now` (ms) as the `time` of the game state. */
export const timeOf = (now: number): FlowGameState['time'] => {
	const dateTime = new Date(now).toLocaleString('sv').slice(0, 16); // 2026-12-26 13:05
	const [date, clock] = dateTime.split(' ');
	return { date, clock, dateTime, now, today: new Date(now).setHours(0, 0, 0, 0) };
};

export const TEAM_COLORS = ['Red', 'Blue', 'Green'];

const fight = (damage: number, kos: number): FightStats => ({ damage, kos, koPercent: kos ? 118 : 0, deaths: 1, deathPercent: 96 });
const samplePlayer = (n: number, name: string, character: string, characterId: number, team: string | null): FlowStatePlayer => ({
	name,
	displayName: name,
	connectCode: `${name.toUpperCase()}#${n}23`,
	tag: null,
	port: n,
	character,
	characterId,
	costume: 0,
	team,
	isCurrentPlayer: n === 1,
	stocks: 4 - n,
	percent: 30 + n * 17.5,
	rank: { rank: 'Platinum 2', rating: 1650.4 + n, leaderboardPlacement: null },
	fight: { game: fight(120 + n * 20, n), match: fight(410 + n * 35, 3 + n) },
});

/** Example state (a doubles game, so every path exists) — the picker shows it when no game is on,
 *  Test uses it for missing values, and validation checks {{state.…}} paths against it. */
export const SAMPLE_GAME_STATE: FlowGameState = {
	scene: 'inGame',
	mode: 'direct',
	format: 'doubles',
	isTeams: true,
	match: { id: 'mode.direct-2026-10-06T18:00:00.00-0', gameNumber: 2, bestOf: 3 },
	set: { isActive: true, isComplete: false },
	stage: { id: 31, name: 'Battlefield' },
	rules: { stocks: 4, timerMinutes: 8, friendlyFire: true, isPAL: false, isFrozenPS: true },
	score: { 1: 1, 2: 0 },
	players: {
		1: samplePlayer(1, 'Nova', 'Fox', 2, 'Red'),
		2: samplePlayer(2, 'Kite', 'Marth', 9, 'Blue'),
		3: samplePlayer(3, 'Echo', 'Falco', 20, 'Red'),
		4: samplePlayer(4, 'Moss', 'Sheik', 19, 'Blue'),
	},
	teams: {
		1: { color: 'Red', players: 'Nova & Echo', stocks: 4, percent: 149.5, score: 1 },
		2: { color: 'Blue', players: 'Kite & Moss', stocks: 2, percent: 167, score: 0 },
	},
	strike: {
		phase: 'stagePick', gameNumber: 2, bestOf: 3, round: 'Winners Final', score: { p1: 1, p2: 0 },
		turn: { player: 'p2', name: 'Kite', action: 'pick' },
		p1: { name: 'Nova', character: 'Falco', partnerCharacter: null, rps: 'rock', dsr: "Yoshi's Story" },
		p2: { name: 'Kite', character: 'Marth', partnerCharacter: null, rps: 'scissors', dsr: '' },
		rpsWinner: 'p1', stage: null,
		history: [
			{ order: 1, game: 1, action: 'strike', stage: 'Fountain of Dreams', stageKey: 'fountainOfDreams', player: 'p1', name: 'Nova' },
			{ order: 2, game: 1, action: 'strike', stage: 'Battlefield', stageKey: 'battlefield', player: 'p2', name: 'Kite' },
			{ order: 3, game: 1, action: 'strike', stage: 'Final Destination', stageKey: 'finalDestination', player: 'p2', name: 'Kite' },
			{ order: 4, game: 1, action: 'strike', stage: 'Dream Land', stageKey: 'dreamLand', player: 'p1', name: 'Nova' },
			{ order: 5, game: 1, action: 'pick', stage: "Yoshi's Story", stageKey: 'yoshisStory', player: null, name: null },
			{ order: 6, game: 2, action: 'ban', stage: 'Final Destination', stageKey: 'finalDestination', player: 'p1', name: 'Nova' },
		],
		stages: {
			fountainOfDreams: { name: 'Fountain of Dreams', status: 'available', isAvailable: true, isLocked: false, isStruck: false, isBanned: false, isDsr: false, isPicked: false, by: null, byName: null, order: null },
			battlefield: { name: 'Battlefield', status: 'available', isAvailable: true, isLocked: false, isStruck: false, isBanned: false, isDsr: false, isPicked: false, by: null, byName: null, order: null },
			finalDestination: { name: 'Final Destination', status: 'banned', isAvailable: false, isLocked: false, isStruck: false, isBanned: true, isDsr: false, isPicked: false, by: 'p1', byName: 'Nova', order: 1 },
			dreamLand: { name: 'Dream Land', status: 'available', isAvailable: true, isLocked: false, isStruck: false, isBanned: false, isDsr: false, isPicked: false, by: null, byName: null, order: null },
			yoshisStory: { name: "Yoshi's Story", status: 'available', isAvailable: true, isLocked: false, isStruck: false, isBanned: false, isDsr: false, isPicked: false, by: null, byName: null, order: null },
			pokemonStadium: { name: 'Pokémon Stadium', status: 'available', isAvailable: true, isLocked: false, isStruck: false, isBanned: false, isDsr: false, isPicked: false, by: null, byName: null, order: null },
		},
	},
	minigame: { game: 'Bingo', me: 'Nova', friend: 'Kite', mine: 2, theirs: 1, goal: 3, unit: 'lines', round: 2, roundWinner: null },
	startgg: { ...SAMPLE_TOURNAMENT, standings: SAMPLE_TOURNAMENT.standings.slice(0, 2), set: SAMPLE_TOURNAMENT.set && { ...SAMPLE_TOURNAMENT.set, earlier: SAMPLE_TOURNAMENT.set.earlier.slice(0, 1) } },
	lastGame: { score: [1, 0], stage: { id: 8, name: "Yoshi's Story" }, mode: 'direct', gameEndMethod: 'game', lrasInitiatorIndex: null, timestamp: '2026-10-06T18:04:12.000Z' },
	obs: { scene: 'Game', replayBuffer: true, streaming: true, recording: false },
	odds: { game: { 1: 64, 2: 36 }, set: { 1: 82, 2: 18 }, secondsLeft: 214, stockSeconds: { avg: 38.5, min: 12.3, max: 71.0, count: 5 } },
	replay: { file: '3f9a1c27b0e4' },
	me: { rating: 1651.4, peakRating: 1723.8, rank: 'Platinum 2', winsToday: 7, lossesToday: 3, winRateToday: 70, winStreak: 4, bestWinStreak: 11 },
	time: timeOf(1791753170000),
	links: { tailscale: 'https://my-pc.tail1234.ts.net', ngrok: 'https://abc123.ngrok-free.app', players: 'https://my-pc.tail1234.ts.net/set/station?k=example' },
};

/** Leaf values as dotted paths (arrays 1-based): { players: { 1: { name } } } → "prefix.players.1.name". */
export function flattenState(value: unknown, prefix: string, out: FlowTokens = {}): FlowTokens {
	if (Array.isArray(value)) value.forEach((v, i) => flattenState(v, `${prefix}.${i + 1}`, out));
	else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) flattenState(v, prefix ? `${prefix}.${k}` : k, out);
	else out[prefix] = (value ?? null) as FlowTokens[string];
	return out;
}

/** A path with list positions generalised: state.players.3.name → state.players.#.name. */
const shape = (path: string) => path.replace(/\.\d+(?=\.|$)/g, '.#');
const KNOWN_SHAPES = new Set(Object.keys(flattenState(SAMPLE_GAME_STATE, 'state')).map(shape));

/** The branches: {{state}}, {{state.players.1}}, and the groups with values from several places (flowLabels.ts, WHOLE_GROUPS). Never this computer's addresses. */
const BRANCHES = new Set(['state', 'state.game', 'state.doubles', 'state.app', ...[...KNOWN_SHAPES].filter((key) => !key.startsWith('state.links')).flatMap((key) => key.split('.').slice(1, -1).map((_, i) => key.split('.').slice(0, i + 2).join('.')))]);
/** Is it a whole part of the game state, and no single value? */
export const isWholeState = (key: string) => BRANCHES.has(shape(key));

/** Whether {{key}} is a real game-state path, a value or a whole part. strike / lastGame mirror webhook payloads, so anything
 *  under them is accepted (ponytail: check against the payload types if typos there become a problem). */
export const isStateKey = (key: string) =>
	KNOWN_SHAPES.has(shape(key)) || isWholeState(key) || /^state\.(strike|lastGame)\.[\w.]+$/.test(key);
