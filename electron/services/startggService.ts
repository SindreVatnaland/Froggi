import { delay, inject, singleton } from 'tsyringe';
import { randomUUID } from 'crypto';
import { safeStorage } from 'electron';
import type Store from 'electron-store';
import type { ElectronLog } from 'electron-log';
import { partition, pick, uniqBy } from 'lodash';
import type { TypedEmitter } from '../../frontend/src/lib/utils/customEventEmitter';
import type { StartggLink, StartggMatch, StartggPerson, StartggResult, StartggSet, StartggState, TournamentInfo, TournamentStanding, WhichMatch } from '../../frontend/src/lib/models/types/startgg';
import type { Player } from '../../frontend/src/lib/models/types/slippiData';
import type { StrikeState } from '../../frontend/src/lib/models/types/stageStriking';
import { broadcastsOf, codesIn, NOT_STARTED, RESULT_FIELDS, SET_CALLED, SET_DONE, SET_FIELDS, SET_STARTED, SET_WAITING, changesOf, entrantOf, gameData, isDoubles, matchKey, peopleIn, plainCode, playedBy, resultOf, resultWords, toEarlier, toSet, toStandings, type SeenMatch } from '../../frontend/src/lib/utils/startgg';
import { winnersKnown } from '../../frontend/src/lib/utils/strikeSides';
import { setWinnerOf } from '../../frontend/src/lib/utils/strikeStageStatus';
import { upsetFactor } from '../../frontend/src/lib/utils/tournament';
import { scopedLog } from '../utils/logger';
import { MessageHandler } from './messageHandler';
import { LauncherSpectate } from './launcherSpectate';
import { ElectronSetService } from './setService';

const API = 'https://api.start.gg/gql/alpha';
const MELEE = 1; // start.gg's number of the game
/** Never with resetDependentSets: matches that were played after it are not touched. */
const RESET = 'mutation ($id: ID!) { resetSet(setId: $id) { id } }';
/** start.gg allows 80 requests a minute. So often Froggi asks while the dashboard is open: for the next sets, and what became of
 *  the one that is played (a finished game goes out at once) … */
const NEXT_MS = 10_000;
/** … and so often while nobody looks, for a set that is over, and for a while after start.gg said "too many requests". */
const RUNNING_MS = 30_000;
const SLOW_MS = 10 * 60_000;
/** With a flow about matches: the one that is played as if the dashboard were open, the others … */
const OTHERS_MS = 30_000;
/** … these at most, in one answer, one by one (RESULT_FIELDS). Of the finished ones the last few: somebody can correct them. */
const ONE_BY_ONE = 40, LAST_FINISHED = 10;
/** Froggi slept or had no internet for longer: what happened meanwhile is old news. */
const OLD_NEWS_MS = 10 * 60_000;
/** A tournament is on from half a day before its start until a day after its end. */
const DAY = 24 * 60 * 60;
/** The account's tournaments, and the stations and streams of the chosen one, change now and then. */
const RARELY_MS = 2 * 60_000;
/** Who linked which Slippi code, and what two players did against each other before. */
const CODES_MS = 10 * 60_000;
/** The standings, while a tournament is on. */
const STANDINGS_MS = 60_000;
/** The best so many are there for overlays. */
const STANDINGS = 32;
/** So long after the dashboard was on screen, overlays still get new standings … */
const FOLLOWING_MS = 3 * 60 * 60_000;
/** … and after the start of an online game, its two still play. */
const PLAYING_MS = 15 * 60_000;
/** An answer has 1,000 objects at most (see SET_FIELDS). */
const SETS = 54;
/** So many finished sets are in the list. */
const FINISHED = 20;
/** So long an AI's question waits for the person. */
const ASK_MS = 2 * 60_000;
/** busy = another question is still open. */
type Answer = 'yes' | 'no' | 'nobody' | 'busy';
/** start.gg said "too many requests". */
const BREAK_MS = 60_000;
/** The card on the dashboard says every half minute that it is on screen (StartggLook). Nobody looks = nobody asks. */
const LOOKING_MS = 70_000;

/** What Froggi remembers. The rest comes from start.gg. */
interface Saved {
	/** The token, encrypted (base64). It leaves this file only in the request itself. */
	key?: string;
	user?: string;
	tournament?: string;
	follow?: string;
	link?: StartggLink | null;
	results?: Result[];
}

/** What the host sent with "Send result" or "Correct result". It waits here until start.gg has it, whatever is played by then. */
interface Result extends StartggResult {
	set: StartggSet;
	games: unknown[];
	/** Of the match that was on the Dashboard: its names there, for flows. The next one can be on by the time start.gg has it. */
	names?: Names;
	/** Only of a corrected one: the winner start.gg had when the host looked (null = nobody yet). That result may be taken away. */
	instead?: string | null;
	/** start.gg was asked to take the old result away, so the set can be open there. */
	opened?: boolean;
	/** Why start.gg refused it. Kept only while the set is open there. */
	stuck?: string;
}

type Names = Pick<StrikeState, 'p1Name' | 'p2Name' | 'sidesSwapped'>;

interface MeleeEvent {
	id: string;
	name: string;
	entrants: number | null;
	online: boolean;
	over: boolean;
}

/** Says what is wrong in words for the host. */
class Problem extends Error {}
/** Not now. Ends with who asks again: Froggi or the host. */
class Later extends Problem {}
/** start.gg doesn't take the token. */
class Refused extends Problem {}
const EXPIRED = 'start.gg no longer accepts your token. Connect again.';
/** The host connected or disconnected while start.gg was still answering. */
class Outdated extends Error {}

/**
 * start.gg for the Tournament dashboard: shows the next sets of a station or stream, starts one in Froggi, and sends every
 * finished game. The set's winner goes out only when the host says so: it moves the bracket on.
 * One request at a time, all of them as the person whose token it is. See .claude/rules/startgg.md.
 */
@singleton()
export class StartggService {
	private saved: Saved;
	/** The token. undefined = not decrypted yet: that can make the computer ask for a password. */
	private key: string | null | undefined;
	/** Until a new token comes or Froggi starts again. */
	private refused = false;
	/** What the host asked for did not work: stays until they do the next thing. */
	private refusal: string | null = null;
	/** The last look at start.gg did not work: goes away by itself. */
	private trouble: string | null = null;
	/** The bracket that has to be started there first (NOT_STARTED). */
	private bracket: string | null = null;
	private tournaments: StartggState['tournaments'] | null = null;
	private places: StartggState['places'] = [];
	/** The tournament's Melee events, the biggest first. */
	private events: MeleeEvent[] = [];
	private readAt = 0;
	private sets: StartggSet[] | null = null;
	private more = false;
	private finished: StartggSet[] | null = null;
	/** Sets of a player somebody asked for (setsOf). */
	private found: StartggSet[] = [];
	/** What an AI wants to send, while nobody has said yes or no. */
	private question: { id: string; words: string; about: string; by: string; answer: (said: Answer) => void } | null = null;
	private queue: Promise<void> = Promise.resolve();
	private timer: ReturnType<typeof setTimeout> | null = null;
	/** start.gg is being asked: a look that comes in meanwhile doesn't ask again. */
	private busy = false;
	private lookedAt = 0;
	private breakUntil = 0;
	/** The games start.gg has, as they were sent. null = nobody knows: Froggi was closed, or an earlier try of this set. */
	private sentGames: string | null = null;
	/** start.gg knows that the set is played. */
	private marked = false;
	/** Since when start.gg has the result of the set that was played last. */
	private doneAt = 0;
	/** This set is ours; any other one ends the link. */
	private starting = false;
	/** start.gg's number of a person → who they are. Online events only. */
	private people = new Map<string, StartggPerson>();
	private peopleAt = 0;
	/** Who plays online on this computer, and since when. */
	private players: Player[] = [];
	private playedAt = 0;
	/** This set's earlier ones were asked for. */
	private earlierOf = '';
	private standings: TournamentStanding[] = [];
	private standingsAt = 0;
	/** The event the standings are from. */
	private standingsOf = '';
	/** The event that is over, and whose last standings are here. */
	private finalOf = '';
	/** What overlays were told last. */
	private told = '';
	private listing: ReturnType<typeof setTimeout> | undefined;
	/** The set whose broadcast was open here, and whose Dolphin the person closed. */
	private opened = '';
	private dismissed = '';
	/** What the dashboard knows about broadcasts. */
	private shown = '';
	/** Which matches the flows that are on want to hear about. Nobody listens = nothing is asked for them. */
	private heard: WhichMatch[] = [];
	/** Every match as it was seen last, with the Dashboard's names of one that is or was there. isHere: at the place it follows. */
	private seen = new Map<string, SeenMatch & { names?: Names; isHere?: boolean }>();
	/** The last look at the other matches, and whether it had all of them: then one that is new there was waiting before. */
	private othersAt = 0;
	private hadAll = false;
	/** When the tournament starts and ends, in seconds. */
	private days: [number, number] | null = null;

	constructor(
		@inject('ElectronLog') private log: ElectronLog,
		@inject('ElectronStore') private store: Store,
		@inject('ClientEmitter') private clientEmitter: TypedEmitter,
		@inject('LocalEmitter') private localEmitter: TypedEmitter,
		@inject(delay(() => MessageHandler)) private messageHandler: MessageHandler,
		@inject(delay(() => ElectronSetService)) private setService: ElectronSetService,
		@inject(LauncherSpectate) private launcher: LauncherSpectate,
	) {
		this.log = scopedLog(this.log, 'start.gg');
		this.saved = (this.store.get('startgg') as Saved | undefined) ?? {};
		clientEmitter.on('StartggLook', () => this.look());
		clientEmitter.on('StartggConnect', (token) => this.connect(String(token ?? '')));
		clientEmitter.on('StartggDisconnect', () => this.disconnect());
		clientEmitter.on('StartggTournament', (slug) => this.chooseTournament(slugOf(String(slug ?? ''))));
		clientEmitter.on('StartggFollow', (place) => this.follow(String(place ?? '')));
		clientEmitter.on('StartggStart', (id, bestOf) => this.start(String(id), bestOf));
		clientEmitter.on('StartggWatch', () => {
			this.dismissed = '';
			this.spectate();
		});
		launcher.changed = () => this.spectate();
		launcher.closed = (id) => {
			const { link } = this.saved;
			if (link && this.broadcastsOf(link.set).some((b) => b.id === id)) this.dismissed = link.set.id;
		};
		clientEmitter.on('StartggSend', (dq) => this.send(dq === true));
		clientEmitter.on('StartggFinished', () => void this.act(() => this.loadFinished(), false));
		clientEmitter.on('StartggCorrect', (id, result) => void this.correct(String(id), result));
		clientEmitter.on('StartggCorrectAgain', (again) => this.correctAgain(again === true));
		clientEmitter.on('StartggAnswer', (id, yes) => this.question?.id === id && this.question.answer(yes === true ? 'yes' : 'no'));
		clientEmitter.prependListener('StartSet', () => this.unlink()); // before the set itself is another one
		localEmitter.on('StrikeState', (state) => {
			if (this.starting) return;
			if (!state || state.phase === 'lobby') return this.unlink();
			if (this.saved.link?.sending) this.takeDown(!!this.saved.results?.find(({ set }) => this.still(set))?.dq); // a game was changed while it waited
			this.tellOverlays();
			if (this.unsent()) this.soon(1000);
		});
		localEmitter.on('CurrentPlayers', (players) => {
			this.players = (players ?? []).filter((p) => p?.connectCode);
			this.playedAt = Date.now();
			if (this.sets && this.players.length) this.tell();
		});
		if (this.saved.link?.rest) {
			this.sentGames = this.saved.link.rest;
			this.marked = true;
		}
		if (this.running || this.saved.results?.length) this.soon(RUNNING_MS);
	}

	getState(): StartggState {
		const { user = null, tournament = null, follow = '', link = null } = this.saved;
		const playing = this.playing();
		return {
			user: this.refused || this.key === null ? null : user,
			problem: this.refusal ?? this.trouble,
			bracket: this.bracket,
			tournaments: this.tournaments ?? [],
			tournament,
			places: this.places,
			follow,
			sets: this.sets && [...this.sets].sort((a, b) => Number(b.id === playing?.id) - Number(a.id === playing?.id)),
			more: this.more,
			playing,
			link,
			broadcasts: (this.sets ?? []).filter((set) => this.broadcastsOf(set).length).map((set) => set.id),
			spectate: this.spectating(),
			finished: this.finished,
			correcting: this.correcting && { id: this.correcting.set.id, words: resultWords(this.correcting.set, this.correcting), open: !!this.correcting.opened, stuck: !!this.correcting.stuck },
			ask: this.question && { id: this.question.id, by: this.question.by, words: this.question.words, about: this.question.about },
		};
	}

	// ── Broadcasts (Slippi) ─────────────────────────────────────────────────────────────────────

	private broadcastsOf = (set: StartggSet) => broadcastsOf(set, this.people, this.launcher.broadcasts);

	/** The Slippi codes of who plays the running set, as far as start.gg knows them, and of its broadcasts (setService). */
	codesOfSet(): string[] {
		if (!this.running) return [];
		const { set } = this.saved.link!;
		return [...new Set([...codesIn(set, this.people), ...this.broadcastsOf(set).map((b) => plainCode(b.name))])];
	}

	private spectating(): StartggState['spectate'] {
		const { link } = this.saved, state = this.setService.getState();
		if (!link || link.done || link.sending || state.phase === 'setComplete' || !this.launcher.connected || !this.events.some((e) => e.online && e.id === link.set.eventId)) return null;
		if (this.broadcastsOf(link.set).some((b) => this.launcher.isOpen(b.id))) return 'open';
		if (this.dismissed === link.set.id) return 'closed';
		// The host plays it, or it came in another way.
		const here = codesIn(link.set, this.people).includes(plainCode(this.launcher.me()) || '-') || (this.opened !== link.set.id && state.games.some((g) => !g.warmup));
		return here ? null : 'waiting';
	}

	/** Something about broadcasts changed: the one that the running set waits for is opened, in the same window as the last. */
	private spectate() {
		const now = this.spectating(), { link } = this.saved;
		if (now === 'open') this.opened = link!.set.id;
		const [first] = now === 'waiting' ? this.broadcastsOf(link!.set) : [];
		if (first) this.launcher.watch(first.id);
		const shown = JSON.stringify([now, this.getState().broadcasts]);
		if (shown === this.shown) return;
		this.shown = shown;
		this.tell();
	}

	/** Online events only, and only while somebody looks or a set runs: the launcher has room for one program. */
	private askLauncher() {
		clearTimeout(this.listing);
		const needed = (this.looking || this.running) && this.events.some((e) => e.online && !e.over);
		this.launcher.want(needed);
		if (!needed) return;
		if (this.looking || this.spectating() === 'waiting') this.launcher.list();
		this.listing = setTimeout(() => this.askLauncher(), NEXT_MS);
	}

	/** The corrected result that isn't on start.gg yet. */
	private get correcting() {
		return this.saved.results?.find((r) => r.instead !== undefined || !this.still(r.set)) ?? null;
	}

	/** The open set of the two who play online on this computer. */
	private playing() {
		if (!this.players.length || Date.now() - this.playedAt > PLAYING_MS) return null;
		return playedBy((this.sets ?? []).filter((set) => !this.still(set)), this.players, this.people);
	}

	/** For overlays and flows: the chosen tournament, and Froggi's set when it is one of its sets. */
	getInfo(): TournamentInfo | null {
		const { tournament, link } = this.saved;
		if (!tournament || !this.saved.user) return null;
		const event = this.eventNow();
		return {
			name: this.tournaments?.find((t) => t.slug === tournament)?.name ?? '',
			event: event?.name ?? '',
			entrants: event?.entrants ?? null,
			standings: event?.id === this.standingsOf ? this.standings : [],
			set: link ? this.setInfo(link) : null,
		};
	}

	private setInfo({ set, earlier }: StartggLink): NonNullable<TournamentInfo['set']> {
		const state = this.setService.getState();
		/** As start.gg has them → as Froggi does: [0] = Player / Team 1. */
		const by = <T>(two: [T, T]): [T, T] => (state.sidesSwapped ? [two[1], two[0]] : two);
		const seeds = by<number | null>([set.entrants[0].seed ?? null, set.entrants[1].seed ?? null]);
		const winner = state.phase === 'setComplete' && state.games.some((game) => !game.warmup) ? setWinnerOf(state) : null; // nobody came = no upset
		const ahead = state.score.p1 > state.score.p2 ? 0 : state.score.p2 > state.score.p1 ? 1 : null;
		return {
			seeds,
			wins: earlier ? by([earlier.filter((e) => e.won === 0).length, earlier.filter((e) => e.won === 1).length]) : null,
			earlier: (earlier ?? []).map(({ tournament, round, score, won }) => ({ tournament, round, score: by(score), won: (won === 0) === !state.sidesSwapped ? 1 : 2 })),
			upset: winner ? upsetFactor(seeds[winner - 1], seeds[2 - winner]) : 0,
			lowerLeads: ahead !== null && (seeds[ahead] ?? 0) > (seeds[1 - ahead] ?? Infinity),
		};
	}

	/** Which event overlays show: the one of the set that is played, else the biggest. */
	private eventNow(): MeleeEvent | undefined {
		const set = this.saved.link?.set;
		if (!set) return this.events[0];
		return this.events.find((e) => e.id === set.eventId) ?? { id: set.eventId ?? '', name: set.event, entrants: null, online: false, over: false };
	}

	/** The tag of whoever linked this Slippi code on start.gg. */
	tagOf(connectCode: string): string | undefined {
		const code = plainCode(connectCode);
		return code ? [...this.people.values()].find((person) => person.code === code)?.tag : undefined;
	}

	/** beta.102 had a switch "Post each match's link on Discord", a flow today: the name of its secret if it was on. Asked once. */
	takeDiscord(): string | null {
		const { discord } = this.saved as Saved & { discord?: { on: boolean; secret: string | null } };
		if (discord) this.save({ discord: undefined, posted: undefined } as Partial<Saved>);
		return (discord?.on && discord.secret) || null;
	}

	private save(change: Saved) {
		this.saved = { ...this.saved, ...change };
		this.store.set('startgg', JSON.parse(JSON.stringify(this.saved))); // electron-store refuses undefined
		this.tell();
	}

	private tell() {
		this.messageHandler.sendMessage('StartggState', this.getState());
		this.tellOverlays();
	}

	private tellOverlays() {
		const info = this.getInfo();
		const now = JSON.stringify(info);
		if (now === this.told) return;
		this.told = now;
		this.messageHandler.sendMessage('TournamentInfo', info);
	}

	/** For flows, also with the dashboard closed: while the tournament is on, and something can happen. */
	watchFor(which: WhichMatch[]) {
		this.heard = which;
		this.hadAll = false;
		this.othersAt = 0;
		if (this.listening && !this.busy) this.soon(1000);
	}
	private get others() {
		return this.heard.includes('all') || (this.heard.includes('station') && !!this.saved.follow);
	}
	private get listening() {
		if (!this.heard.length || !this.saved.tournament || !this.saved.user) return false;
		const now = Date.now() / 1000, [from, to] = this.days ?? [0, Infinity];
		if (now < from - DAY / 2 || now > to + DAY || (this.events.length && this.events.every((e) => e.over))) return false;
		return this.others || this.running || (!!this.saved.link && Date.now() - this.doneAt < FOLLOWING_MS);
	}

	private get running() {
		return !!this.saved.link && !this.saved.link.done;
	}

	// ── The account ─────────────────────────────────────────────────────────────────────────────

	private readKey(): string | null {
		if (this.key === undefined) {
			try {
				this.key = this.saved.key ? safeStorage.decryptString(Buffer.from(this.saved.key, 'base64')) : null;
			} catch {
				this.key = null; // from another computer or user, or the person said no when it asked
			}
		}
		return this.refused ? null : this.key;
	}

	private connect(token: string) {
		const key = token.trim();
		if (!key) return;
		const before = { key: this.key, refused: this.refused };
		const { user } = this.saved;
		this.key = key;
		this.refused = false;
		this.saved.user = undefined; // not before start.gg says who it is
		void this.act(async () => {
			await this.loadAccount().catch((err) => {
				if (this.key === key) {
					Object.assign(this, before);
					this.saved.user = user;
				}
				throw err instanceof Refused ? new Problem('start.gg does not accept this token.') : err;
			});
			// A computer that can't encrypt keeps it until Froggi closes.
			this.save({ key: safeStorage.isEncryptionAvailable() ? safeStorage.encryptString(key).toString('base64') : undefined });
			this.readAt = 0;
			await this.loadChosen().then(
				() => void (this.readAt = Date.now()),
				(err) => {
					if (!(err instanceof Later)) throw err; // else it comes with the next look
				},
			);
			this.soon(0); // what waited for a token
		}, false);
	}

	private disconnect() {
		this.question?.answer('nobody');
		this.key = null;
		this.refused = false;
		this.refusal = this.trouble = this.bracket = this.tournaments = this.sets = this.finished = null;
		this.found = [];
		this.places = [];
		this.forget();
		this.readAt = 0;
		this.saved = {};
		this.save({});
	}

	/** What belongs to one tournament. */
	private forget() {
		this.finished = null;
		this.found = [];
		this.events = [];
		this.people.clear();
		this.peopleAt = 0;
		this.standings = [];
		this.standingsAt = 0;
		this.finalOf = '';
		this.seen.clear();
		this.othersAt = 0;
		this.days = null;
	}

	private async loadAccount() {
		// not currentUser.tournaments(tournamentView: "admin"): it leaves out what isn't published yet
		const { currentUser, tournaments } = await this.ask(
			`query { currentUser { player { gamerTag } } tournaments(query: { page: 1, perPage: 50, sortBy: "startAt desc", filter: { isCurrentUserAdmin: true } }) { nodes { name slug startAt } } }`,
		);
		if (!currentUser) throw new Refused(EXPIRED);
		const nodes = [...(tournaments?.nodes ?? [])].sort((a, b) => (b.startAt ?? 0) - (a.startAt ?? 0));
		const mine = nodes.map(({ name, slug }) => ({ name: String(name), slug: slugOf(String(slug)) }));
		const helping = this.tournaments?.find((t) => t.slug === this.saved.tournament && !mine.some((m) => m.slug === t.slug));
		this.tournaments = helping ? [helping, ...mine] : mine;
		this.save({ user: currentUser.player?.gamerTag || 'your account' });
	}

	private async loadChosen() {
		if (!this.saved.tournament) return;
		await this.loadTournament(this.saved.tournament);
		await this.loadSets();
	}

	/** From the list, or by its address: a helper's list doesn't have it. */
	private chooseTournament(slug: string) {
		if (!slug) return;
		const open = !!this.finished;
		void this.act(async () => {
			await this.loadTournament(slug);
			this.sets = null;
			this.save({ tournament: slug, follow: '' });
			await this.loadSets();
			if (open) await this.loadFinished();
			await this.loadBesides();
		}, false);
	}

	private async loadTournament(slug: string) {
		const { tournament } = await this.ask(
			`query ($slug: String) { tournament(slug: $slug) { name startAt endAt events(filter: { videogameId: [${MELEE}] }) { id name numEntrants isOnline state }
				stations(page: 1, perPage: 100) { nodes { number enabled } } streams { id streamName enabled } } }`,
			{ slug: `tournament/${slug}` },
		);
		if (!tournament) throw new Problem('start.gg does not know this tournament.');
		if (!tournament.events?.length) throw new Problem('This tournament has no Melee event.');
		if (slug !== this.saved.tournament) this.forget();
		this.days = tournament.startAt ? [Number(tournament.startAt), Number(tournament.endAt) || Number(tournament.startAt)] : null;
		this.events = tournament.events
			.map((e: { id: unknown; name?: unknown; numEntrants?: unknown; isOnline?: unknown; state?: unknown }) => ({ id: String(e?.id), name: String(e?.name ?? ''), entrants: Number(e?.numEntrants) || null, online: !!e?.isOnline, over: e?.state === 'COMPLETED' }))
			.sort((a: MeleeEvent, b: MeleeEvent) => (b.entrants ?? 0) - (a.entrants ?? 0));
		if (!this.tournaments?.some((t) => t.slug === slug)) this.tournaments = [{ slug, name: String(tournament.name) }, ...(this.tournaments ?? [])];
		const stations: { number: number }[] = (tournament.stations?.nodes ?? []).filter((s: { number?: number; enabled?: boolean }) => s?.number != null && s.enabled !== false);
		this.places = [
			...stations.sort((a, b) => a.number - b.number).map(({ number }) => ({ value: `station:${number}`, label: `Station ${number}` })),
			...(tournament.streams ?? []).filter((s: { enabled?: boolean }) => s?.enabled !== false).map((s: { id: number; streamName: string }) => ({ value: `stream:${s.id}`, label: `Stream ${s.streamName}` })),
		];
		this.askLauncher();
	}

	// ── The next sets ───────────────────────────────────────────────────────────────────────────

	private get looking() {
		return Date.now() - this.lookedAt < LOOKING_MS;
	}

	/** Overlays can show the standings long after the dashboard was closed. */
	private get following() {
		return !!this.saved.tournament && (this.events.some((e) => !e.over) || this.eventNow()?.id !== this.finalOf) && Date.now() - this.lookedAt < FOLLOWING_MS;
	}

	private look() {
		const back = !this.looking; // the timer waits longer while nobody looks
		this.lookedAt = Date.now();
		if (back) this.askLauncher();
		if (!this.busy && (!this.timer || back)) this.soon(0);
	}

	/** How long until the next look while the dashboard is open, or a flow waits for the match that is played. */
	private get pace() {
		return Date.now() < this.breakUntil + SLOW_MS ? RUNNING_MS : NEXT_MS;
	}

	private soon(ms: number) {
		if (this.timer) clearTimeout(this.timer);
		this.timer = setTimeout(() => {
			this.timer = null;
			void this.tick();
		}, Math.max(ms, this.breakUntil - Date.now()));
	}

	private async tick() {
		if (this.setService.getState().phase === 'lobby') this.unlink(); // closed while Froggi was
		const { looking, listening } = this;
		const wanted = looking || this.running || !!this.saved.results?.length || this.following;
		if (!wanted && !listening) return void (this.heard.length && this.saved.tournament && this.soon(CODES_MS)); // it can begin
		const unread = this.key === undefined; // nothing could be saved either, on a computer that can't encrypt
		if (!this.readKey()) return unread ? this.tell() : undefined; // the card shows that it has to be connected again
		this.busy = true;
		await this.now(async () => {
			if (!this.readKey()) return; // a new token was refused meanwhile
			let closed: unknown; // a result that waits for its bracket holds up nothing else
			await this.deliver().catch((err) => {
				if ((err as Error)?.message !== NOT_STARTED) throw err;
				closed = err;
			});
			// Also after the result, now and then: a wrong one can be taken back on start.gg, and the set goes on.
			if (this.running || ((looking || listening) && Date.now() - this.doneAt >= RUNNING_MS)) await this.keepUp();
			// The tournament and its events have names on overlays, too: once, also when Froggi was closed during a set.
			if (this.running ? !this.readAt : (looking || listening) && Date.now() - this.readAt >= (looking ? RARELY_MS : CODES_MS)) {
				if (looking || this.running) await this.loadAccount();
				if (this.saved.tournament) await this.loadTournament(this.saved.tournament);
				this.readAt = Date.now() - (looking || this.running ? 0 : RARELY_MS); // the dashboard still has to ask for the account
			}
			if (looking && !this.running) await this.loadSets();
			if (looking && this.finished) await this.besides(() => this.loadFinished()); // other stations end sets too, and start.gg's list is a little behind
			if (wanted) await this.loadBesides();
			// As it was when this look began: start.gg closes the event together with its last match.
			if (listening && this.others && Date.now() - this.othersAt >= OTHERS_MS - 1000) await this.besides(() => this.lookAround());
			if (closed) throw closed;
		});
		this.busy = false;
		const next = !this.looking ? (this.running ? RUNNING_MS : STANDINGS_MS) : looking ? this.pace : 0;
		if (!this.timer) this.soon(this.listening ? Math.min(next, this.running ? this.pace : OTHERS_MS) : next);
	}

	private async loadBesides() {
		await this.besides(() => this.loadPeople());
		await this.besides(() => this.loadStandings());
		await this.besides(() => this.loadEarlier());
	}

	/** Good to have: the host hears nothing when start.gg doesn't say it. */
	private async besides(work: () => Promise<void>) {
		await work().catch((err) => {
			if (err instanceof Outdated || err instanceof Refused) throw err;
			this.log.warn(err instanceof Problem ? err.message : err);
		});
	}

	/** Who plays an online event, with the Slippi codes they linked. */
	private async loadPeople() {
		const online = this.events.filter((e) => e.online && !e.over).map((e) => e.id);
		if (!online.length || Date.now() - this.peopleAt < CODES_MS) return;
		this.peopleAt = Date.now();
		const people = new Map<string, StartggPerson>();
		for (let page = 1, pages = 1; page <= pages; page++) {
			const { tournament } = await this.ask(
				`query ($slug: String, $page: Int, $events: [ID]) { tournament(slug: $slug) { participants(query: { page: $page, perPage: 400, filter: { eventIds: $events } }) {
					pageInfo { totalPages } nodes { gamerTag connectedAccounts player { id } } } } }`,
				{ slug: `tournament/${this.saved.tournament}`, page, events: online },
			);
			pages = Math.min(10, Number(tournament?.participants?.pageInfo?.totalPages) || 1);
			for (const p of tournament?.participants?.nodes ?? []) {
				if (p?.player?.id != null) people.set(String(p.player.id), { tag: String(p.gamerTag ?? ''), code: plainCode(p.connectedAccounts?.slippi?.value) });
			}
		}
		this.people = people;
		this.spectate();
	}

	/** The best of the event, and whether it is over by now. */
	private async loadStandings() {
		const event = this.eventNow();
		if (!event?.id || (event.over && event.id === this.finalOf) || (event.id === this.standingsOf && Date.now() - this.standingsAt < STANDINGS_MS - 1000)) return;
		this.standingsAt = Date.now();
		if (event.id !== this.standingsOf) this.standings = []; // else the old ones stay on stream until the new ones are here
		this.standingsOf = event.id;
		const answer = await this.ask(
			`query ($id: ID!) { event(id: $id) { state numEntrants standings(query: { page: 1, perPage: ${STANDINGS} }) { nodes { placement setRecordWithoutByes entrant { name initialSeedNum } } } } }`,
			{ id: event.id },
		);
		this.standings = toStandings(answer.event?.standings?.nodes ?? (await this.groupStandings(event.id)));
		const over = answer.event?.state === 'COMPLETED';
		this.finalOf = over ? event.id : '';
		const known = this.events.find((e) => e.id === event.id);
		if (known) Object.assign(known, { entrants: Number(answer.event?.numEntrants) || known.entrants, over });
	}

	/** start.gg keeps an event's standings back until it is published. The host's own bracket has them: the last phase, when it is one group. */
	private async groupStandings(id: string) {
		const { event } = await this.ask(
			`query ($id: ID!) { event(id: $id) { phases { phaseOrder groupCount phaseGroups(query: { page: 1, perPage: 1 }) { nodes { standings(query: { page: 1, perPage: ${STANDINGS} }) { nodes { placement entrant { name initialSeedNum } } } } } } } }`,
			{ id },
		);
		const last = [...(event?.phases ?? [])].sort((a, b) => b.phaseOrder - a.phaseOrder)[0];
		return last?.groupCount === 1 ? last.phaseGroups?.nodes?.[0]?.standings?.nodes : null;
	}

	/** What the two did against each other before: once a set, singles only. */
	private async loadEarlier() {
		const { link } = this.saved;
		if (!link || link.earlier || this.earlierOf === link.set.id) return;
		const two = link.set.entrants.map(({ people }) => (people?.length === 1 ? people[0] : '')) as [string, string];
		if (!two[0] || !two[1]) return;
		this.earlierOf = link.set.id;
		// ponytail: their latest 40 sets, and of these the ones in Melee; the next page when two rivals have more
		const { player } = await this.ask(
			`query ($id: ID!, $other: ID) { player(id: $id) { sets(page: 1, perPage: 40, opponentId: $other) { nodes { winnerId fullRoundText event { videogame { id } tournament { name } }
				slots { entrant { id participants { player { id } } } standing { stats { score { value } } } } } } } }`,
			{ id: two[0], other: two[1] },
		).catch((err) => {
			if (err instanceof Later) this.earlierOf = '';
			throw err;
		});
		if (this.still(link.set)) this.save({ link: { ...this.saved.link!, earlier: toEarlier(player?.sets?.nodes, two) } });
	}

	private follow(place: string) {
		const open = !!this.finished;
		this.othersAt = 0; // other matches: the first look at them tells nothing
		this.sets = this.finished = null;
		this.save({ follow: place });
		void this.act(async () => {
			await this.loadSets();
			if (open) await this.loadFinished();
		});
	}

	/** The matches that are not over, of a place or ('') of the whole tournament. */
	private async listOpen(tournament: string, follow: string) {
		const [kind, value] = follow.split(':');
		const slug = `tournament/${tournament}`;
		let nodes: { event?: { id: unknown } }[];
		let more = false;
		if (kind === 'stream') {
			// ponytail: the whole queue in one request; past about 60 sets start.gg refuses it (1000 objects) and says so
			const answer = await this.ask(`query ($slug: String) { tournament(slug: $slug) { streamQueue { stream { id } sets { ${SET_FIELDS} } } } }`, { slug });
			const queue = (answer.tournament?.streamQueue ?? []).find((q: { stream?: { id: number } }) => String(q?.stream?.id) === value)?.sets ?? [];
			nodes = queue.filter((n: { event?: { id: unknown } }) => this.events.some(({ id }) => id === String(n?.event?.id))); // other games are on the same stream
		} else {
			const perPage = Math.max(1, Math.floor(SETS / Math.max(1, this.events.length))); // what fits into one answer
			const open = async (only: object): Promise<{ event?: { id: unknown } }[][]> => {
				const answer = await this.ask(
					`query ($slug: String, $perPage: Int, $filters: SetFilters) { tournament(slug: $slug) { events(filter: { videogameId: [${MELEE}] }) {
						sets(page: 1, perPage: $perPage, sortType: CALL_ORDER, filters: $filters) { nodes { ${SET_FIELDS} } } } } }`,
					{ slug, perPage, filters: { state: [SET_WAITING, SET_STARTED, SET_CALLED], ...only } },
				);
				return (answer.tournament?.events ?? []).map((e: { sets?: { nodes?: unknown[] } }) => e?.sets?.nodes ?? []);
			};
			const here = kind === 'station' ? { stationNumbers: [Number(value)] } : {};
			// start.gg counts a set as empty for up to a minute after both of its players are known: the winner's next set would be
			// missing that long. So the empty ones come along, unless they take the place of others.
			let pages = await open(here);
			if (pages.some((page) => page.length >= perPage)) pages = await open({ ...here, hideEmpty: true });
			more = pages.some((page) => page.length >= perPage);
			nodes = pages.flat();
			// Online, everybody can play at once: the set that is played here may be further down.
			const playerIds = more && !kind ? peopleIn(this.players, this.people) : [];
			if (playerIds.length) nodes = uniqBy([...nodes, ...(await open({ playerIds, hideEmpty: true })).flat()], 'id');
		}
		return { sets: nodes.map(toSet).filter((set): set is StartggSet => !!set && set.state !== SET_DONE), more };
	}

	private async loadSets() {
		const { tournament, follow = '' } = this.saved;
		if (!tournament) return;
		const { sets, more } = await this.listOpen(tournament, follow);
		if (follow !== (this.saved.follow ?? '') || tournament !== this.saved.tournament) return; // the host chose something else meanwhile
		this.more = more;
		const [kind] = follow.split(':');
		// Every event has an order of its own (a stream's queue is one): called sets go first. One that is started runs at this
		// very station, or somewhere else when all sets are shown.
		const order = kind === 'station' ? [SET_STARTED, SET_CALLED, SET_WAITING] : [SET_CALLED, SET_WAITING, SET_STARTED];
		this.sets = kind === 'stream' ? sets : sets.sort((a, b) => order.indexOf(a.state) - order.indexOf(b.state));
	}

	// ── What happens to the matches, for flows ──────────────────────────────────────────────────

	/** Every other match a flow wants to hear about: the open ones, and one by one those that run, are gone from the list or have
	 *  just ended. start.gg's lists are up to a minute behind, and have no score; a match itself is not. */
	private async lookAround() {
		const { tournament, follow = '' } = this.saved, all = this.heard.includes('all');
		if (!tournament) return;
		const isFirst = Date.now() - this.othersAt > OLD_NEWS_MS;
		const { sets, more } = await this.listOpen(tournament, all ? '' : follow);
		const atPlace = !all ? sets : more && follow ? (await this.listOpen(tournament, follow)).sets : [], here = new Set(atPlace.map(matchKey));
		if (all) sets.push(...atPlace);
		if (tournament !== this.saved.tournament || follow !== (this.saved.follow ?? '') || !this.others) return;
		const open = new Map(sets.map((set) => [matchKey(set), set]));
		if (isFirst) for (const [key, { names }] of this.seen) if (!names) this.seen.delete(key);
		const known = [...this.seen.values()].map((one) => one.set), isOver = (set: StartggSet) => set.state === SET_DONE;
		const gone = known.filter((set) => !isOver(set) && !open.has(matchKey(set)) && /^\d+$/.test(set.id));
		const over = known.filter(isOver).slice(-LAST_FINISHED);
		const wasOpen = this.hadAll && !isFirst;
		for (const set of uniqBy(sets, matchKey)) {
			if (!this.seen.has(matchKey(set)) && wasOpen) this.seen.set(matchKey(set), { set: { ...set, state: SET_WAITING } });
			if (set.state !== SET_STARTED) this.notice(set, here.has(matchKey(set))); // else with its score, below
		}
		this.hadAll = !more;
		this.othersAt = Date.now();
		// ponytail: 40 a look; take turns when more matches than that run at once
		const ids = uniqBy([...gone, ...sets.filter((set) => set.state === SET_STARTED && /^\d+$/.test(set.id)), ...over], 'id').slice(0, ONE_BY_ONE).map((set) => set.id);
		if (!ids.length) return;
		const answer = await this.ask(`query { ${ids.map((id) => `s${id}: set(id: ${id}) { ${RESULT_FIELDS} }`).join(' ')} }`).catch((err: Error) => {
			if (!/not found/i.test(err.message)) throw err;
			for (const set of gone) this.seen.delete(matchKey(set)); // one of them was deleted there, and start.gg answers nothing at all
			return {};
		});
		for (const id of ids) {
			const set = toSet(answer[`s${id}`]);
			if (!set) continue;
			if (!isOver(set) && !all && !here.has(matchKey(set)) && !this.isAtPlace(set)) this.seen.delete(matchKey(set)); // it was moved to another place
			else this.notice(set, here.has(matchKey(set)));
		}
	}

	/** Is it played at the station or stream the dashboard follows? */
	private isAtPlace(set: StartggSet) {
		const { follow = '' } = this.saved, [kind, value] = follow.split(':');
		return kind === 'station' ? set.station === Number(value) : kind === 'stream' && !!set.stream && this.places.some((p) => p.value === follow && p.label === `Stream ${set.stream}`);
	}

	/** Compares a match with how it was seen last, and tells the flows. The first look at it tells nothing. */
	private notice(set: StartggSet, isListed = false) {
		const key = matchKey(set), before = this.seen.get(key), isNow = this.still(set);
		const { what, seen } = changesOf(before, set);
		const names = isNow ? this.names() : before?.names;
		this.seen.delete(key); // the newest stands last
		const now = seen.set, isHere = isListed || this.isAtPlace(now) || (now.state === SET_DONE && !!before?.isHere);
		this.seen.set(key, { ...seen, names, isHere });
		if (!what) return;
		const { p1Name, p2Name, sidesSwapped } = names ?? { p1Name: now.entrants[0].name, p2Name: now.entrants[1].name, sidesSwapped: false };
		const one = entrantOf(now, 1, !!sidesSwapped), isTurned = one.id === now.entrants[1].id, isOver = now.state === SET_DONE, result = resultOf(now);
		const games = now.score && now.score.every((n) => n !== null && n >= 0) ? (isTurned ? [...now.score].reverse() : now.score).join('-') : null;
		const named = { ...now, entrants: now.entrants.map((e) => ({ ...e, name: e.id === one.id ? p1Name : p2Name })) as StartggSet['entrants'] };
		const match: StartggMatch = {
			what, match: isOver ? resultWords(named, result) : games && what === 'score' ? `${p1Name} ${games} ${p2Name}` : `${p1Name} vs ${p2Name}`, p1Name, p2Name,
			score: isOver && result.dq ? null : games, round: now.round, place: now.station !== null ? `Station ${now.station}` : now.stream && `Stream ${now.stream}`,
			winner: isOver ? (result.winnerId === one.id ? p1Name : p2Name) : null, dq: isOver && !!result.dq, corrected: what === 'corrected',
		};
		this.localEmitter.emit('StartggMatch', match, { isMine: !!names, isHere: isHere || isNow, late: !!names && !isNow });
	}

	/** The last sets that are over, of the station the host follows. (A stream's queue has none: then all.) */
	private async loadFinished() {
		const { tournament, follow = '' } = this.saved;
		if (!tournament) return;
		const [kind, value] = follow.split(':');
		const answer = await this.ask(
			`query ($slug: String, $perPage: Int, $filters: SetFilters) { tournament(slug: $slug) { events(filter: { videogameId: [${MELEE}] }) {
				sets(page: 1, perPage: $perPage, sortType: CALL_ORDER, filters: $filters) { nodes { completedAt ${RESULT_FIELDS} } } } } }`,
			{
				slug: `tournament/${tournament}`,
				perPage: Math.max(1, Math.floor((FINISHED * 2) / Math.max(2, this.events.length))),
				filters: { state: [SET_DONE], hideEmpty: true, ...(kind === 'station' ? { stationNumbers: [Number(value)] } : {}) },
			},
		);
		if (follow !== (this.saved.follow ?? '') || tournament !== this.saved.tournament) return;
		const nodes = (answer.tournament?.events ?? []).flatMap((e: { sets?: { nodes?: unknown[] } }) => e?.sets?.nodes ?? []);
		this.finished = this.over(nodes).slice(0, FINISHED);
	}

	private over(nodes: { completedAt?: unknown }[]): StartggSet[] {
		const ended = (node: { completedAt?: unknown } | null) => Number(node?.completedAt) || 0;
		return [...nodes].sort((a, b) => ended(b) - ended(a)).map(toSet).filter((set): set is StartggSet => !!set && set.state === SET_DONE);
	}

	/** For the AI: the next sets and the last ones that are over, as start.gg has them now. Throws in words for the person. */
	async latest(): Promise<{ open: StartggSet[]; finished: StartggSet[] }> {
		const problem = await this.answer(async () => {
			await this.loadSets();
			await this.loadFinished();
		});
		if (problem) throw new Problem(problem);
		return { open: this.getState().sets ?? [], finished: this.finished ?? [] };
	}

	/** For the AI: a player's sets, open and finished, by a part of the name. Throws in words for the person. */
	async setsOf(player: string): Promise<StartggSet[]> {
		let sets: StartggSet[] = [];
		const problem = await this.answer(async () => {
			const { tournament } = await this.ask(
				`query ($slug: String, $name: String, $perPage: Int) { tournament(slug: $slug) { events(filter: { videogameId: [${MELEE}] }) {
					entrants(query: { page: 1, perPage: 2, filter: { name: $name } }) { nodes { paginatedSets(page: 1, perPage: $perPage) { nodes { completedAt ${RESULT_FIELDS} } } } } } } }`,
				// two people by that name, 21 sets of each at most: what fits into one answer
				{ slug: `tournament/${this.saved.tournament}`, name: player, perPage: Math.max(1, Math.min(8, Math.floor(20 / Math.max(1, this.events.length)))) },
			);
			// eslint-disable-next-line @typescript-eslint/no-explicit-any -- toSet checks what it reads
			const nodes = (tournament?.events ?? []).flatMap((e: any) => (e?.entrants?.nodes ?? []).flatMap((entrant: any) => entrant?.paginatedSets?.nodes ?? []));
			const open = nodes.map(toSet).filter((set: StartggSet | null): set is StartggSet => !!set && set.state !== SET_DONE);
			this.found = sets = uniqBy([...open, ...this.over(nodes)], 'id');
		});
		if (problem) throw new Problem(problem);
		return sets;
	}

	// ── The set that is played ──────────────────────────────────────────────────────────────────

	/** Froggi doesn't wait for start.gg: the players can begin at once. */
	private start(id: string, bestOf?: 3 | 5) {
		const set = this.sets?.find((s) => s.id === id);
		if (!set || (this.running && this.saved.link!.set.id === id)) return; // pressed twice, or on two devices
		const [a, b] = set.entrants;
		const teams = isDoubles(set) ? { names: [a.name, b.name] as [string, string], tags: { p1: pair(a.tags), p2: pair(b.tags) } } : undefined;
		this.starting = true;
		try {
			// Always new links: entrants[0] is the first link's side again.
			if (this.setService.getState().phase !== 'lobby') this.clientEmitter.emit('ResetSet');
			this.clientEmitter.emit('StartSet', a.name, b.name, bestOf === 5 || (bestOf !== 3 && set.bestOf === 5) ? 5 : 3, true, teams ? 'doubles' : 'singles', teams, set.round);
		} finally {
			this.starting = false;
		}
		this.sentGames = null;
		this.marked = false;
		this.opened = this.dismissed = '';
		this.save({ link: { set, sent: 0, done: false } });
		const seen = this.seen.get(matchKey(set));
		this.seen.set(matchKey(set), { ...(seen ?? { set }), names: this.names() });
		this.spectate();
		this.soon(this.pace);
		void this.act(async () => {
			await this.keepUp();
			await this.besides(() => this.loadEarlier());
		});
	}

	/** The set in Froggi is over or another one. A result that was sent stays in `results` and still goes out. */
	private unlink() {
		if (this.starting || !this.saved.link) return;
		// The list is as old as that set. Without start.gg it is the only one there is, and the next match can start from it.
		this.sets = (this.trouble && this.sets?.filter((s) => !this.still(s))) || null;
		this.refusal = null; // about that set
		this.save({ link: null });
		this.soon(0);
	}

	/** Is this the set that is played? By its two and the round: its id can change (findAgain). */
	private still(set: StartggSet) {
		const { link } = this.saved;
		return !!link && link.set.round === set.round && sameTwo(link.set, set);
	}

	private update(set: StartggSet, change: Partial<StartggLink>) {
		if (change.done) this.doneAt = Date.now();
		if (this.still(set)) this.save({ link: { ...this.saved.link!, set, ...change } }); // else another set began meanwhile
	}

	/** The set as start.gg has it now, and how many games it has there. `turned` = start.gg names the other one first. */
	private async current(set: StartggSet): Promise<{ now: StartggSet; there: number; turned: boolean }> {
		const answer = await this.ask(`query ($id: ID!) { set(id: $id) { ${RESULT_FIELDS} games { id } } }`, { id: set.id }).catch((err: Error) => {
			if (/not found/i.test(err.message)) return null;
			throw err;
		});
		const now = toSet(answer?.set) ?? (await this.findAgain(set));
		if (!sameTwo(now, set)) throw new Problem('This set has other players on start.gg now. Nothing was sent.');
		const [a, b] = now.entrants; // stay in the order the set started with: Froggi's sides are counted from it
		const turned = a.id !== set.entrants[0].id;
		const [one, two] = now.score ?? [null, null];
		return { now: turned ? { ...now, entrants: [b, a], score: [two, one] } : now, there: answer?.set?.games?.length ?? 0, turned };
	}

	/** A pool that starts gives its sets new ids: it is the only one of these two in this round. */
	private async findAgain(set: StartggSet): Promise<StartggSet> {
		const { entrant } = await this.ask(`query ($id: ID!) { entrant(id: $id) { paginatedSets(page: 1, perPage: 30) { nodes { ${SET_FIELDS} } } } }`, { id: set.entrants[0].id });
		const found = (entrant?.paginatedSets?.nodes ?? []).map(toSet).filter((s: StartggSet | null) => s && s.round === set.round && sameTwo(s, set));
		if (found.length !== 1) throw new Problem('start.gg does not have this set any more.');
		return found[0];
	}

	/** Somebody may have ended it on start.gg; else it is marked as started, and gets the games it doesn't have yet. */
	private async keepUp() {
		const { link } = this.saved;
		if (!link || (this.correcting && this.still(this.correcting.set))) return; // open for a moment: that isn't "the set goes on"
		const { now, there } = await this.current(link.set);
		if (!this.still(now)) return;
		this.notice(now);
		const done = now.state === SET_DONE;
		if (link.done && !done) {
			// The result was taken back there. Reset (nothing is left of it), it is left alone: a match that has started keeps an
			// earlier one from being corrected. Else the set goes on, and gets its games again.
			if (now.state === SET_WAITING) this.rest();
			else this.sentGames = null;
		}
		if (done || link.done || now.id !== link.set.id || now.state !== link.set.state) this.update(now, { done });
		if (done && (!link.done || now.winnerId !== link.set.winnerId)) {
			this.confirmed(now, link.done, this.names());
			this.saved.results?.forEach((r) => this.still(r.set) && r.winnerId === now.winnerId && delete r.names); // the host's own is on its way: said already
		}
		if (done) return;
		if (!this.marked && now.state !== SET_STARTED) {
			await this.ask(`mutation ($id: ID!) { markSetInProgress(setId: $id) { id } }`, { id: now.id }).catch((err: Error) => {
				this.marked = !(err instanceof Later); // refused: said once, and the games go out anyway
				if (!/already started/i.test(err.message)) throw err;
			});
		}
		if (!this.marked && now.state !== SET_STARTED) this.notice({ ...now, state: SET_STARTED });
		this.marked = true;
		if (this.sentGames === null && !there && !link.sent) this.sentGames = '[]';
		const games = this.unsent();
		if (!games) return;
		if (games.length) await this.report(now, { gameData: games });
		else if (link.sent) {
			// start.gg overlooks an empty list. Games it has from somebody else stay: the players report their own online.
			await this.ask(RESET, { id: now.id });
			this.marked = false;
		}
		this.sentGames = JSON.stringify(games);
		this.update(now, { sent: games.length, rest: undefined });
	}

	/** All finished games, when start.gg doesn't have them like this: one that was changed or deleted counts too.
	 *  null = nothing to send, or nobody knows yet who sits where. */
	private unsent() {
		if (!this.running) return null;
		const list = this.games();
		return !list || JSON.stringify(list) === this.sentGames ? null : list;
	}

	private games() {
		const state = this.setService.getState(), open = state.games.findIndex((game) => game.open);
		// One that somebody quit waits until the host has verified it, and so do the ones after it: each game has its number there.
		const sure = open < 0 ? state.games : state.games.slice(0, open);
		return winnersKnown(state) ? gameData(sure, this.saved.link!.set, !!state.sidesSwapped) : null;
	}

	/** Open again on start.gg: nothing goes out until a game changes here, or the host sends the result. */
	private rest() {
		this.sentGames = JSON.stringify(this.games());
		this.marked = true;
		if (this.saved.link) this.save({ link: { ...this.saved.link, rest: this.sentGames } });
	}

	/** The winner moves the bracket on: only when the host says so. */
	private send(dq: boolean) {
		const state = this.setService.getState();
		if (!this.running || state.phase !== 'setComplete') return;
		const known = winnersKnown(state) || !!state.setWinner; // a name the host chose is always right
		void this.act(async () => {
			if (!known) throw new Problem('Say first who won.');
			await this.deliver();
		});
		if (known) this.takeDown(dq);
	}

	/** The set's result as it is now: at the click, because the host may start the next set at once. */
	private takeDown(dq: boolean) {
		const link = this.saved.link!;
		const state = this.setService.getState();
		const results = (this.saved.results ?? []).filter(({ set }) => !this.still(set));
		const sending = state.phase === 'setComplete'; // else a game was taken out, and the set goes on
		const swapped = !!state.sidesSwapped;
		if (sending) {
			const winnerId = entrantOf(link.set, setWinnerOf(state), swapped).id;
			const games = winnersKnown(state) ? gameData(state.games, link.set, swapped) : [];
			// "Correct result" changes the winner, not the games. With enough of them for the other one they would say that the winner lost.
			const against = games.filter((game) => game.winnerId !== winnerId).length >= Math.ceil(state.bestOf / 2);
			results.push({ set: link.set, names: this.names(), dq, winnerId, games: against ? [] : games });
		}
		this.save({ link: { ...link, sending }, results });
	}

	/** start.gg is asked first what it has: a result that is there stays, unless the host corrects it. */
	private async deliver(again = false) {
		let closed: unknown;
		for (const result of [...(this.saved.results ?? [])]) {
			const { set, winnerId, dq, score, games } = result;
			if (result.stuck && !again) continue;
			result.stuck = undefined;
			let done = false;
			let news: { corrected: boolean } | null = null;
			let now = set;
			try {
				const there = await this.current(set);
				now = there.now;
				if (now.state === SET_DONE && !saysSo(now, result)) now = await this.takeAway(now, result);
				const has = now.state === SET_DONE; // somebody entered it there: nothing goes out, and its score is the one that counts
				if (!has && winnerId) {
					const [one, two] = score && (winnerId === now.entrants[there.turned ? 1 : 0].id ? score : [score[1], score[0]]) || [];
					await this.report(now, { winnerId, ...(dq ? { isDQ: true } : games.length ? { gameData: games } : one !== undefined ? { entrant1Score: one, entrant2Score: two } : {}) });
				}
				const wins = (games as { winnerId?: string }[]).filter((game) => game.winnerId === winnerId).length;
				const [won, lost] = dq ? [0, -1] : (score ?? (games.length ? [wins, games.length - wins] : [null, null]));
				const theirs = has && now.score?.some((n) => n !== null) ? now.score : null;
				now = { ...now, state: winnerId ? SET_DONE : SET_WAITING, winnerId, score: theirs ?? (winnerId === now.entrants[0].id ? [won, lost] : [lost, won]) };
				done = true;
				if (winnerId) {
					const seen = this.seen.get(matchKey(now)) ?? { set: { ...now, state: SET_STARTED }, ...(result.instead != null && { result: resultOf(set) }) }; // Froggi was closed meanwhile
					this.seen.set(matchKey(now), { ...seen, names: result.names ?? seen.names });
					this.notice(now);
				}
				if (winnerId && result.names) {
					const link = this.still(set) ? this.saved.link! : null; // else the host went on already
					const had = link ? link.done : result.instead != null;
					if (!link || !had || inWords(link.set) !== inWords(now)) news = { corrected: had };
				}
				if (winnerId) this.sets = this.sets?.filter((s) => s.id !== now.id) ?? null; // not "Start" again until the next look
				this.log.info(winnerId ? `Sent the result of set ${now.id}` : `Set ${now.id} is open again`);
			} catch (err) {
				if (err instanceof Later && err.message === NOT_STARTED) { // only this bracket: the others go on
					closed = err;
					continue;
				}
				if (!(err instanceof Problem) || err instanceof Later || err instanceof Refused) {
					if (!this.timer) this.soon(RUNNING_MS); // it waits
					throw err;
				}
				this.log.warn(err.message);
				result.stuck = err.message;
				this.refusal = `${this.still(set) ? '' : `${set.entrants.map((e) => e.name).join(' vs ')}: `}${err.message}`;
			}
			// The old result is gone and the new one isn't there: that stays on the dashboard until somebody decides.
			this.save({ results: this.saved.results?.filter((r) => r !== result || (!done && result.opened)) });
			this.update(now, done ? { sent: games.length, done: !!winnerId, sending: false, rest: undefined } : { sending: false });
			if (done && !winnerId && this.still(set)) this.rest(); // the games went with it
			if (done && result.instead !== undefined) this.endHere(result);
			if (news) this.confirmed(now, news.corrected, this.still(set) ? this.names() : result.names!); // before anything is asked: the host can go on meanwhile
			if (this.finished && (done || result.opened)) await this.besides(() => this.loadFinished());
			this.soon(0); // the next sets
		}
		if (!closed) return;
		if (!this.timer) this.soon(RUNNING_MS); // it waits
		throw closed;
	}

	private names = (): Names => pick(this.setService.getState(), 'p1Name', 'p2Name', 'sidesSwapped');

	/** For flows: start.gg has a result that it didn't have before. Only of a match that was on the Dashboard when it was sent or
	 *  entered: a flow that stops the recording must not do it for an old one somebody corrects while the next is played. */
	private confirmed(set: StartggSet, corrected: boolean, { p1Name, p2Name, sidesSwapped }: Names) {
		const [first, second] = sidesSwapped ? [p2Name, p1Name] : [p1Name, p2Name];
		const result = resultOf(set);
		const one = result.winnerId === entrantOf(set, 1, !!sidesSwapped).id;
		this.localEmitter.emit('ResultConfirmed', {
			result: resultWords({ ...set, entrants: [{ ...set.entrants[0], name: first }, { ...set.entrants[1], name: second }] }, result),
			winner: one ? p1Name : p2Name,
			score: result.score ? (one ? result.score : [...result.score].reverse()).join('-') : null,
			p1Name, p2Name, round: set.round, dq: !!result.dq, corrected,
		}, !this.still(set));
	}

	/** Froggi's own set has the winner start.gg has now: somebody who didn't come, or a result the host corrected. */
	private endHere({ set, winnerId }: Result) {
		const state = this.setService.getState();
		if (!winnerId || !this.still(set) || state.phase === 'lobby') return;
		const winner = entrantOf(this.saved.link!.set, 1, !!state.sidesSwapped).id === winnerId ? 1 : 2;
		if (state.phase !== 'setComplete' || setWinnerOf(state) !== winner) this.clientEmitter.emit('StrikeEndMatch', winner);
	}

	/** The old result goes, so another one can be sent. Sets that were played after it are never touched. */
	private async takeAway(now: StartggSet, result: Result): Promise<StartggSet> {
		const { instead, opened } = result;
		const has = `${now.entrants.find((e) => e.id === now.winnerId)?.name ?? 'the other one'} won`;
		if (instead === undefined) throw new Problem(`start.gg already has a result: ${has}. "Correct result" changes it.`);
		if (now.winnerId !== instead) {
			result.opened = false;
			throw new Problem(`start.gg has another result by now: ${has}. Nothing was changed.`);
		}
		result.opened = true; // first: when the answer doesn't come, nobody knows whether it worked
		this.save({});
		const answer = await this.ask(RESET, { id: now.id }).catch((err) => {
			if (!(err instanceof Problem) || err instanceof Later || err instanceof Refused) throw err;
			result.opened = opened;
			this.log.warn(err.message);
			throw /depend|affect|next|later|progress|played|complete/i.test(err.message) ? new Problem('start.gg keeps this result: the next match has started already. Reset that one on start.gg first.') : err;
		});
		return { ...now, id: String(answer.resetSet?.id ?? now.id), state: SET_WAITING, winnerId: null };
	}

	/** By its id, wherever the host or the AI saw it. */
	private known(id: string): StartggSet | undefined {
		const { link, results = [] } = this.saved;
		return [...(link ? [link.set] : []), ...(this.finished ?? []), ...(this.sets ?? []), ...this.found, ...results.map((r) => r.set)].find((set) => set.id === id);
	}

	/** Is this a result start.gg can take? Said in words before anything is asked. */
	checkResult(id: string, { winnerId, dq, score }: StartggResult): { set?: StartggSet; problem?: string } {
		const set = this.known(id);
		if (!set) return { problem: 'This match is not in the list any more.' };
		if (winnerId !== null && !set.entrants.some((e) => e.id === winnerId)) return { set, problem: 'The winner does not play in this match.' };
		if (winnerId === null ? dq || score || set.state !== SET_DONE : dq && score) return { set, problem: winnerId === null ? 'This match is open already.' : 'That is not a result.' };
		if (score && !(score.length === 2 && score.every((n) => Number.isInteger(n) && n >= 0 && n < 10) && score[0] > score[1])) return { set, problem: 'The winner needs more games than the other one.' };
		return { set };
	}

	/** Another result than start.gg has, somebody who didn't come, or a set that is open again. null = start.gg has it, else what is wrong. */
	async correct(id: string, { winnerId, dq = false, score = null }: StartggResult): Promise<string | null> {
		const { set: seen, problem } = this.checkResult(id, { winnerId, dq, score });
		if (!seen || problem) return this.act(async () => { throw new Problem(problem); }).then(() => problem!);
		const { link } = this.saved;
		const ours = !!link && this.still(seen);
		const set = ours ? link.set : seen; // Froggi's sides are counted from it
		const result: Result = { set, ...(ours && { names: this.names() }), winnerId, dq, score, games: ours && winnerId && !dq ? this.gamesOf(winnerId, score) : [], instead: seen.state === SET_DONE ? seen.winnerId : null };
		// Its earlier one is given up. When that had taken the old result away already, this one still has to fill the gap.
		const [others, earlier] = partition(this.saved.results ?? [], (r) => r.set.id !== set.id && !(ours && this.still(r.set)));
		result.opened = earlier.some((r) => r.opened);
		this.save({ results: [...others, result], ...(ours && { link: { ...link, sending: false } }) });
		await this.act(() => this.deliver());
		return this.saved.results?.includes(result) || result.stuck ? (result.stuck ?? this.trouble ?? this.refusal) : null;
	}

	/**
	 * An AI wants to send a result: the bracket is public, so only the person's own click does it, in Froggi's window or on a
	 * device with the host password (StartggAnswer). `by` = what the AI is called.
	 */
	askPerson(set: StartggSet, result: StartggResult, by: string, signal?: AbortSignal): Promise<Answer> {
		if (this.question) return Promise.resolve('busy');
		if (signal?.aborted) return Promise.resolve('nobody');
		return new Promise((resolve) => {
			const answer = (said: Answer) => {
				clearTimeout(timer);
				signal?.removeEventListener('abort', gone);
				this.question = null;
				this.tell();
				resolve(said);
			};
			const gone = () => answer('nobody'); // the AI was stopped, or its app closed
			const timer = setTimeout(gone, ASK_MS);
			signal?.addEventListener('abort', gone);
			this.question = { id: randomUUID(), by, words: resultWords(set, result), about: [set.round, set.event].filter(Boolean).join(', '), answer };
			this.tell();
		});
	}

	/** Froggi's games of its own set, when they add up to this result. */
	private gamesOf(winnerId: string, score: [number, number] | null): unknown[] {
		const state = this.setService.getState(), { set } = this.saved.link!, swapped = !!state.sidesSwapped;
		const games = gameData(state.games, set, swapped);
		const won = games.filter((g) => g.winnerId === winnerId).length;
		return score && winnersKnown(state) && won === score[0] && games.length - won === score[1] ? games : [];
	}

	/** The host decides about a corrected result that start.gg refused after the old one was gone. */
	private correctAgain(again: boolean) {
		if (again) return void this.act(() => this.deliver(true));
		const { correcting } = this;
		this.refusal = this.trouble = null;
		this.save({ results: this.saved.results?.filter((r) => r !== correcting) });
		this.soon(0);
	}

	private async report(set: StartggSet, result: { winnerId?: string; isDQ?: boolean; gameData?: unknown[]; entrant1Score?: number; entrant2Score?: number }) {
		await this.ask(
			`mutation ($id: ID!, $winnerId: ID, $isDQ: Boolean, $gameData: [BracketSetGameDataInput], $entrant1Score: Int, $entrant2Score: Int) {
				reportBracketSet(setId: $id, winnerId: $winnerId, isDQ: $isDQ, gameData: $gameData, entrant1Score: $entrant1Score, entrant2Score: $entrant2Score) { id } }`,
			{ id: set.id, ...result },
		);
	}

	// ── Requests ────────────────────────────────────────────────────────────────────────────────

	/** One after the other. `again`: Froggi goes on with it by itself when start.gg isn't there. */
	private now(work: () => Promise<void>, byHost = false, again = true): Promise<void> {
		this.queue = this.queue
			.then(work)
			.then(
				() => void (this.trouble = null),
				(err) => {
					if (err instanceof Outdated) return;
					if (err instanceof Refused) this.refused = true;
					this.log.warn(err instanceof Problem ? err.message : err);
					const later = err instanceof Later;
					const said = later ? `${err.message} ${again ? 'Froggi keeps trying.' : 'Try again.'}` : err instanceof Problem ? err.message : 'Something went wrong with start.gg.';
					if (byHost && !(later && again)) this.refusal = said;
					else this.trouble = said;
				},
			)
			.then(() => this.tell());
		return this.queue;
	}

	/** Something the host asked for. */
	private act(work: () => Promise<void>, again = true) {
		this.refusal = this.trouble = null; // an old one would look like the answer
		this.tell();
		return this.now(work, true, again);
	}

	/** Something an AI asked for: it gets the answer, the host's window says nothing. null = it worked. */
	private async answer(work: () => Promise<void>): Promise<string | null> {
		let problem: string | null = null;
		await this.now(() =>
			work().catch((err) => {
				if (err instanceof Outdated || err instanceof Refused || !(err instanceof Problem)) throw err;
				problem = err instanceof Later ? `${err.message} Try again.` : err.message;
			}),
		);
		return problem ?? (this.readKey() ? null : EXPIRED);
	}

	// eslint-disable-next-line @typescript-eslint/no-explicit-any -- toSet and the callers check what they read
	private async ask(query: string, variables: Record<string, unknown> = {}): Promise<any> {
		const key = this.readKey();
		if (!key) throw new Refused('Connect Froggi to start.gg again.');
		const answer = await fetch(API, {
			method: 'POST',
			headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
			body: JSON.stringify({ query, variables }),
			signal: AbortSignal.timeout(15_000),
		}).catch(() => null);
		if (this.key !== key) throw new Outdated();
		if (!answer || answer.status >= 500) throw new Later('start.gg does not answer.');
		const body = await answer.json().catch(() => null);
		const wrong = String(body?.errors?.[0]?.message ?? (answer.ok && body && body.success !== false ? '' : (body?.message ?? `error ${answer.status}`)));
		if (answer.status === 401 || /authentication token/i.test(wrong)) throw new Refused(EXPIRED);
		if (answer.status === 429 || /rate limit/i.test(wrong)) {
			this.breakUntil = Date.now() + BREAK_MS;
			throw new Later('start.gg needs a minute.');
		}
		if (/must start bracket/i.test(wrong)) {
			this.bracket = this.known(String(variables.id))?.bracket ?? null; // whatever asks for that is about one set
			throw new Later(NOT_STARTED);
		}
		if (wrong) throw new Problem(`start.gg says: ${wrong}`);
		return body.data ?? {};
	}
}

/** "https://www.start.gg/tournament/genesis-x/details" and "tournament/genesis-x" are both "genesis-x". */
const slugOf = (text: string) => /tournament\/([\w-]+)/.exec(text)?.[1] ?? text.trim().replace(/[^\w-]/g, '');
const pair = (tags: string[]): [string, string] => [tags[0] ?? '', tags[1] ?? ''];
const sameTwo = (a: StartggSet, b: StartggSet) => a.entrants.every((one) => b.entrants.some((other) => other.id === one.id));
const inWords = (set: StartggSet) => resultWords(set, resultOf(set));
/** Does start.gg have this result already? For one the host only sent, the winner is enough. */
const saysSo = (now: StartggSet, { winnerId, dq, score, games, instead, opened }: Result) => {
	if (now.winnerId !== winnerId) return false;
	if (instead === undefined) return true;
	const has = resultOf(now);
	return !!has.dq === !!dq && (!games.length || !!opened) && (!score || (has.score ?? []).join() === score.join());
};
