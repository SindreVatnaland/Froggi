import { delay, inject, singleton } from 'tsyringe';
import { safeStorage } from 'electron';
import type Store from 'electron-store';
import type { ElectronLog } from 'electron-log';
import type { TypedEmitter } from '../../frontend/src/lib/utils/customEventEmitter';
import type { StartggLink, StartggSet, StartggState } from '../../frontend/src/lib/models/types/startgg';
import { SET_CALLED, SET_DONE, SET_FIELDS, SET_STARTED, SET_WAITING, entrantOf, gameData, isDoubles, toSet } from '../../frontend/src/lib/utils/startgg';
import { setWinnerOf } from '../../frontend/src/lib/utils/strikeStageStatus';
import { scopedLog } from '../utils/logger';
import { MessageHandler } from './messageHandler';
import { ElectronSetService } from './setService';

const API = 'https://api.start.gg/gql/alpha';
const MELEE = 1; // start.gg's number of the game
/** start.gg allows 80 requests a minute. So often Froggi asks for the next sets … */
const NEXT_MS = 10_000;
/** … and what became of the one that is played (a finished game goes out at once). */
const RUNNING_MS = 30_000;
/** The account's tournaments, and the stations and streams of the chosen one, change now and then. */
const RARELY_MS = 2 * 60_000;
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

/** What the host sent with "Send result". It waits here until start.gg has it, whatever is played by then. */
interface Result {
	set: StartggSet;
	winnerId: string;
	dq: boolean;
	games: unknown[];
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
	private tournaments: StartggState['tournaments'] | null = null;
	private places: StartggState['places'] = [];
	/** The tournament's Melee events. */
	private events: string[] = [];
	private readAt = 0;
	private sets: StartggSet[] | null = null;
	private more = false;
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

	constructor(
		@inject('ElectronLog') private log: ElectronLog,
		@inject('ElectronStore') private store: Store,
		@inject('ClientEmitter') private clientEmitter: TypedEmitter,
		@inject('LocalEmitter') localEmitter: TypedEmitter,
		@inject(delay(() => MessageHandler)) private messageHandler: MessageHandler,
		@inject(delay(() => ElectronSetService)) private setService: ElectronSetService,
	) {
		this.log = scopedLog(this.log, 'start.gg');
		this.saved = (this.store.get('startgg') as Saved | undefined) ?? {};
		clientEmitter.on('StartggLook', () => this.look());
		clientEmitter.on('StartggConnect', (token) => this.connect(String(token ?? '')));
		clientEmitter.on('StartggDisconnect', () => this.disconnect());
		clientEmitter.on('StartggTournament', (slug) => this.chooseTournament(slugOf(String(slug ?? ''))));
		clientEmitter.on('StartggFollow', (place) => this.follow(String(place ?? '')));
		clientEmitter.on('StartggStart', (id, bestOf) => this.start(String(id), bestOf));
		clientEmitter.on('StartggSend', (dq) => this.send(dq === true));
		clientEmitter.prependListener('StartSet', () => this.unlink()); // before the set itself is another one
		localEmitter.on('StrikeState', (state) => {
			if (this.starting) return;
			if (!state || state.phase === 'lobby') return this.unlink();
			if (this.saved.link?.sending) this.takeDown(!!this.saved.results?.find(({ set }) => this.still(set))?.dq); // a game was changed while it waited
			if (this.unsent()) this.soon(1000);
		});
		if (this.running || this.saved.results?.length) this.soon(RUNNING_MS);
	}

	getState(): StartggState {
		const { user = null, tournament = null, follow = '', link = null } = this.saved;
		return {
			user: this.refused || this.key === null ? null : user,
			problem: this.refusal ?? this.trouble,
			tournaments: this.tournaments ?? [],
			tournament,
			places: this.places,
			follow,
			sets: this.sets,
			more: this.more,
			link,
		};
	}

	private save(change: Saved) {
		this.saved = { ...this.saved, ...change };
		this.store.set('startgg', JSON.parse(JSON.stringify(this.saved))); // electron-store refuses undefined
		this.tell();
	}

	private tell() {
		this.messageHandler.sendMessage('StartggState', this.getState());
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
		this.key = null;
		this.refused = false;
		this.refusal = this.trouble = this.tournaments = this.sets = null;
		this.places = [];
		this.events = [];
		this.readAt = 0;
		this.saved = {};
		this.save({});
	}

	private async loadAccount() {
		const { currentUser } = await this.ask(
			`query { currentUser { player { gamerTag } tournaments(query: { page: 1, perPage: 50, filter: { tournamentView: "admin" } }) { nodes { name slug startAt } } } }`,
		);
		if (!currentUser) throw new Refused(EXPIRED);
		const nodes = [...(currentUser.tournaments?.nodes ?? [])].sort((a, b) => (b.startAt ?? 0) - (a.startAt ?? 0));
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
		void this.act(async () => {
			await this.loadTournament(slug);
			this.sets = null;
			this.save({ tournament: slug, follow: '' });
			await this.loadSets();
		}, false);
	}

	private async loadTournament(slug: string) {
		const { tournament } = await this.ask(
			`query ($slug: String) { tournament(slug: $slug) { name events(filter: { videogameId: [${MELEE}] }) { id }
				stations(page: 1, perPage: 100) { nodes { number enabled } } streams { id streamName enabled } } }`,
			{ slug: `tournament/${slug}` },
		);
		if (!tournament) throw new Problem('start.gg does not know this tournament.');
		if (!tournament.events?.length) throw new Problem('This tournament has no Melee event.');
		this.events = tournament.events.map((e: { id: unknown }) => String(e?.id));
		if (!this.tournaments?.some((t) => t.slug === slug)) this.tournaments = [{ slug, name: String(tournament.name) }, ...(this.tournaments ?? [])];
		const stations: { number: number }[] = (tournament.stations?.nodes ?? []).filter((s: { number?: number; enabled?: boolean }) => s?.number != null && s.enabled !== false);
		this.places = [
			...stations.sort((a, b) => a.number - b.number).map(({ number }) => ({ value: `station:${number}`, label: `Station ${number}` })),
			...(tournament.streams ?? []).filter((s: { enabled?: boolean }) => s?.enabled !== false).map((s: { id: number; streamName: string }) => ({ value: `stream:${s.id}`, label: `Stream ${s.streamName}` })),
		];
	}

	// ── The next sets ───────────────────────────────────────────────────────────────────────────

	private look() {
		this.lookedAt = Date.now();
		if (!this.timer && !this.busy) this.soon(0);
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
		const looking = Date.now() - this.lookedAt < LOOKING_MS;
		if (!looking && !this.running && !this.saved.results?.length) return;
		const unread = this.key === undefined; // nothing could be saved either, on a computer that can't encrypt
		if (!this.readKey()) return unread ? this.tell() : undefined; // the card shows that it has to be connected again
		this.busy = true;
		await this.now(async () => {
			if (!this.readKey()) return; // a new token was refused meanwhile
			await this.deliver();
			// Also after the result, now and then: a wrong one can be taken back on start.gg, and the set goes on.
			if (this.running || (looking && Date.now() - this.doneAt >= RUNNING_MS)) await this.keepUp();
			if (!looking || this.running) return;
			if (Date.now() - this.readAt >= RARELY_MS) {
				await this.loadAccount();
				if (this.saved.tournament) await this.loadTournament(this.saved.tournament);
				this.readAt = Date.now();
			}
			await this.loadSets();
		});
		this.busy = false;
		if (!this.timer) this.soon(this.running ? RUNNING_MS : NEXT_MS);
	}

	private follow(place: string) {
		this.sets = null;
		this.save({ follow: place });
		void this.act(() => this.loadSets());
	}

	private async loadSets() {
		const { tournament, follow = '' } = this.saved;
		if (!tournament) return;
		const [kind, value] = follow.split(':');
		const slug = `tournament/${tournament}`;
		let nodes: { event?: { id: unknown } }[];
		let more = false;
		if (kind === 'stream') {
			// ponytail: the whole queue in one request; past about 80 sets start.gg refuses it (1000 objects) and says so
			const answer = await this.ask(`query ($slug: String) { tournament(slug: $slug) { streamQueue { stream { id } sets { ${SET_FIELDS} } } } }`, { slug });
			const queue = (answer.tournament?.streamQueue ?? []).find((q: { stream?: { id: number } }) => String(q?.stream?.id) === value)?.sets ?? [];
			nodes = queue.filter((n: { event?: { id: unknown } }) => this.events.includes(String(n?.event?.id))); // other games are on the same stream
		} else {
			const perPage = Math.max(1, Math.floor(75 / Math.max(1, this.events.length))); // what fits into one answer
			const answer = await this.ask(
				`query ($slug: String, $perPage: Int, $filters: SetFilters) { tournament(slug: $slug) { events(filter: { videogameId: [${MELEE}] }) {
					sets(page: 1, perPage: $perPage, sortType: CALL_ORDER, filters: $filters) { nodes { ${SET_FIELDS} } } } } }`,
				{ slug, perPage, filters: { state: [SET_WAITING, SET_STARTED, SET_CALLED], hideEmpty: true, ...(kind === 'station' ? { stationNumbers: [Number(value)] } : {}) } },
			);
			const pages = (answer.tournament?.events ?? []).map((e: { sets?: { nodes?: unknown[] } }) => e?.sets?.nodes ?? []);
			more = pages.some((page: unknown[]) => page.length >= perPage);
			nodes = pages.flat();
		}
		if (follow !== (this.saved.follow ?? '') || tournament !== this.saved.tournament) return; // the host chose something else meanwhile
		const sets = nodes.map(toSet).filter((set): set is StartggSet => !!set && set.state !== SET_DONE);
		this.more = more;
		// Every event has an order of its own (a stream's queue is one): called sets go first. One that is started runs at this
		// very station, or somewhere else when all sets are shown.
		const order = kind === 'station' ? [SET_STARTED, SET_CALLED, SET_WAITING] : [SET_CALLED, SET_WAITING, SET_STARTED];
		this.sets = kind === 'stream' ? sets : sets.sort((a, b) => order.indexOf(a.state) - order.indexOf(b.state));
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
		this.save({ link: { set, sent: 0, done: false } });
		this.soon(RUNNING_MS);
		void this.act(() => this.keepUp());
	}

	/** The set in Froggi is over or another one. A result that was sent stays in `results` and still goes out. */
	private unlink() {
		if (this.starting || !this.saved.link) return;
		this.sets = null; // the list is as old as that set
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

	/** The set as start.gg has it now, and how many games it has there. */
	private async current(set: StartggSet): Promise<{ now: StartggSet; there: number }> {
		const answer = await this.ask(`query ($id: ID!) { set(id: $id) { ${SET_FIELDS} games { id } } }`, { id: set.id }).catch((err: Error) => {
			if (/not found/i.test(err.message)) return null;
			throw err;
		});
		const now = toSet(answer?.set) ?? (await this.findAgain(set));
		if (!sameTwo(now, set)) throw new Problem('This set has other players on start.gg now. Nothing was sent.');
		return { now, there: answer?.set?.games?.length ?? 0 };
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
		if (!link) return;
		const { now, there } = await this.current(link.set);
		if (!this.still(now)) return;
		const done = now.state === SET_DONE;
		if (link.done && !done) this.sentGames = null; // the result was taken back there, and the games with it
		if (done || link.done || now.id !== link.set.id || now.state !== link.set.state) this.update(now, { done });
		if (done) return;
		if (!this.marked && now.state !== SET_STARTED) {
			await this.ask(`mutation ($id: ID!) { markSetInProgress(setId: $id) { id } }`, { id: now.id }).catch((err: Error) => {
				this.marked = !(err instanceof Later); // refused: said once, and the games go out anyway
				if (!/already started/i.test(err.message)) throw err;
			});
		}
		this.marked = true;
		if (this.sentGames === null && !there && !link.sent) this.sentGames = '[]';
		const games = this.unsent();
		if (!games) return;
		await this.report(now, { gameData: games });
		this.sentGames = JSON.stringify(games);
		this.update(now, { sent: games.length });
	}

	/** All finished games, when start.gg doesn't have them like this: one that was changed or deleted counts too.
	 *  null = nothing to send, or nobody knows yet who sits where. */
	private unsent() {
		if (!this.running) return null;
		const { games, sidesSure, sidesSwapped } = this.setService.getState();
		const list = gameData(games, this.saved.link!.set, !!sidesSwapped);
		if (list.length && !sidesSure) return null;
		return JSON.stringify(list) === this.sentGames ? null : list;
	}

	/** The winner moves the bracket on: only when the host says so. */
	private send(dq: boolean) {
		const { phase, sidesSure, setWinner } = this.setService.getState();
		if (!this.running || phase !== 'setComplete') return;
		void this.act(async () => {
			if (!sidesSure && !setWinner) throw new Problem('Say first who won game 1.'); // a name the host chose is always right
			await this.deliver();
		});
		if (sidesSure || setWinner) this.takeDown(dq);
	}

	/** The set's result as it is now: at the click, because the host may start the next set at once. */
	private takeDown(dq: boolean) {
		const link = this.saved.link!;
		const state = this.setService.getState();
		const results = (this.saved.results ?? []).filter(({ set }) => !this.still(set));
		const sending = state.phase === 'setComplete'; // else a game was taken out, and the set goes on
		const swapped = !!state.sidesSwapped;
		if (sending) results.push({ set: link.set, dq, winnerId: entrantOf(link.set, setWinnerOf(state), swapped).id, games: state.sidesSure ? gameData(state.games, link.set, swapped) : [] });
		this.save({ link: { ...link, sending }, results });
	}

	/** start.gg is asked first what it has: a result that is there stays. */
	private async deliver() {
		for (const result of [...(this.saved.results ?? [])]) {
			const { set, winnerId, dq, games } = result;
			let done = false;
			let now = set;
			try {
				({ now } = await this.current(set));
				if (now.state !== SET_DONE) await this.report(now, { winnerId, ...(dq ? { isDQ: true } : games.length ? { gameData: games } : {}) });
				else if (now.winnerId !== winnerId) throw new Problem(`start.gg already has a result: ${now.entrants.find((e) => e.id === now.winnerId)?.name ?? 'the other one'} won. Change it there.`);
				now = { ...now, state: SET_DONE, winnerId };
				done = true;
				this.log.info(`Sent the result of set ${now.id}`);
			} catch (err) {
				if (!(err instanceof Problem) || err instanceof Later || err instanceof Refused) throw err; // it waits
				this.log.warn(err.message);
				this.refusal = `${this.still(set) ? '' : `${set.entrants.map((e) => e.name).join(' vs ')}: `}${err.message}`;
			}
			this.save({ results: this.saved.results?.filter((r) => r !== result) });
			this.update(now, done ? { sent: games.length, done, sending: false } : { sending: false });
			this.soon(0); // the next sets
		}
	}

	private async report(set: StartggSet, result: { winnerId?: string; isDQ?: boolean; gameData?: unknown[] }) {
		await this.ask(
			`mutation ($id: ID!, $winnerId: ID, $isDQ: Boolean, $gameData: [BracketSetGameDataInput]) {
				reportBracketSet(setId: $id, winnerId: $winnerId, isDQ: $isDQ, gameData: $gameData) { id } }`,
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
		if (wrong) throw new Problem(`start.gg says: ${wrong}`);
		return body.data ?? {};
	}
}

/** "https://www.start.gg/tournament/genesis-x/details" and "tournament/genesis-x" are both "genesis-x". */
const slugOf = (text: string) => /tournament\/([\w-]+)/.exec(text)?.[1] ?? text.trim().replace(/[^\w-]/g, '');
const pair = (tags: string[]): [string, string] => [tags[0] ?? '', tags[1] ?? ''];
const sameTwo = (a: StartggSet, b: StartggSet) => a.entrants.every((one) => b.entrants.some((other) => other.id === one.id));
