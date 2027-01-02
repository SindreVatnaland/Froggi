import 'reflect-metadata';
import { EventEmitter } from 'events';
import type { GameStats } from '../../frontend/src/lib/models/types/slippiData';
import type { StartggState, TournamentInfo } from '../../frontend/src/lib/models/types/startgg';
import { RESULT_FIELDS, SET_FIELDS, changesOf, endings, gameData, matchKey, playedBy, resultOf, resultWords, toSet } from '../../frontend/src/lib/utils/startgg';
import { askWho } from '../../frontend/src/lib/utils/strikeSides';
import { HOST_DATA_TOPICS, isAllowed } from '../../frontend/src/lib/utils/authTopics';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { mcpContext } from '../../electron/services/mcp/mcpContext';
import { registerSetReadTools, registerSetWriteTools } from '../../electron/services/mcp/tools/setResults';
import { ElectronSetService } from '../../electron/services/setService';
import { StartggService } from '../../electron/services/startggService';
import { ElectronStrikeStore } from '../../electron/services/store/storeStrike';

const mockSafe = { on: true };
jest.mock('electron', () => ({
	safeStorage: { isEncryptionAvailable: () => mockSafe.on, encryptString: (s: string) => Buffer.from(`locked:${s}`), decryptString: (b: Buffer) => b.toString().replace('locked:', '') },
}));

const TOKEN = 'the-token';
const realFetch = global.fetch;

const SEEDS: Record<string, number> = { Clove: 3, Kite: 14, Echo: 1, Moss: 2 };

/** Where a set's bracket is. Every set here has one of its own. */
const page = (id: string) => `5/7/${id}`;
/** A set as start.gg answers with it. */
const node = (id: string, a: string, b: string, more: Record<string, unknown> = {}) => ({
	id, state: 1, fullRoundText: 'Winners Semi-Final', bestOf: 3, winnerId: null, event: { id: 5, name: 'Melee Singles' }, station: { number: 1 }, stream: null, phaseGroup: { id: +id || 9, phase: { id: 7 } },
	slots: [b, a].map((name, i) => ({ slotIndex: 1 - i, entrant: { id: `e-${name}`, name: `LP | ${name}`, initialSeedNum: SEEDS[name] ?? null, participants: [{ gamerTag: name, player: { id: `p-${name}` } }] } })), // not always in order
	...more,
});

/** start.gg, as far as Froggi asks it. */
class StandIn {
	sets = new Map([['1', node('1', 'Clove', 'Kite')], ['2', node('2', 'Echo', 'Moss', { station: { number: 2 } })]] as [string, ReturnType<typeof node>][]);
	token = TOKEN;
	/** Said instead of an answer. */
	says: { status?: number; body?: unknown } | 'nothing' | null = null;
	asked: { what: string; variables: Record<string, unknown> }[] = [];
	event: Record<string, unknown> = { id: 5, name: 'Melee Singles', numEntrants: 64, isOnline: false, state: 'ACTIVE' };
	moreEvents: unknown[] = [];
	/** When the tournament starts and ends, in seconds. */
	days = {};
	doubles = 'ACTIVE';
	/** Tag → the Slippi code they typed on start.gg. */
	codes: Record<string, string | null> = {};
	/** null = the tournament isn't published. */
	standings: unknown[] | null = [];
	phases: unknown[] = [];
	earlier: unknown[] = [];
	/** A step start.gg doesn't do (of every set, or 'resetSet 2'), and what it says about it. */
	refuses: Record<string, string> = {};

	private answer(what: string, v: Record<string, any>) {
		const open = [...this.sets.values()].filter((s) => s.state !== 3);
		const known = v.slug === 'tournament/genesis-x' || v.slug === 'tournament/evo';
		switch (what) {
			case 'account': return { currentUser: { player: { gamerTag: 'TO' } }, tournaments: { nodes: [{ name: 'Old', slug: 'tournament/old', startAt: 1 }, { name: 'Genesis X', slug: 'tournament/genesis-x', startAt: 2 }] } };
			case 'tournament': return { tournament: known ? { name: 'Evo', ...this.days, events: [{ id: 8, name: 'Melee Doubles', numEntrants: 12, state: this.doubles }, this.event, ...this.moreEvents], stations: { nodes: [{ number: 2, enabled: true }, { number: 1, enabled: true }, { number: 9, enabled: false }] }, streams: [{ id: 7, streamName: 'melee', enabled: true }] } : null };
			case 'queue': return { tournament: { streamQueue: [{ stream: { id: 7 }, sets: [{ ...node('u', 'Pine', 'Dune'), event: { id: 6, name: 'Ultimate Singles' } }, this.sets.get('2')] }] } };
			case 'sets': return { tournament: { events: [{ sets: { nodes: (v.filters.state.includes(3) ? [...this.sets.values()].filter((s) => s.state === 3) : open)
				.filter((s) => !v.filters.hideEmpty || !(s as { late?: boolean }).late)
				.filter((s) => !v.filters.stationNumbers || v.filters.stationNumbers.includes((s.station as { number: number }).number))
				.filter((s) => !v.filters.playerIds || s.slots.some(({ entrant }) => v.filters.playerIds.includes(entrant.participants[0].player.id)))
				.slice(0, v.perPage) } }] } };
			case 'people': return { tournament: { participants: { pageInfo: { totalPages: 1 }, nodes: Object.entries(this.codes).map(([gamerTag, value]) => ({ gamerTag, player: { id: `p-${gamerTag}` }, connectedAccounts: value && { slippi: { value } } })) } } };
			case 'standings': return { event: { state: this.event.state, numEntrants: this.event.numEntrants, standings: this.standings && { nodes: this.standings } } };
			case 'groups': return { event: { phases: this.phases } };
			case 'earlier': return { player: { sets: { nodes: this.earlier } } };
			case 'set': return { set: this.sets.get(v.id) ?? null };
			case 'entrant': return { entrant: { paginatedSets: { nodes: [...this.sets.values()] } } };
			case 'search': return { tournament: { events: [{ entrants: { nodes: [{ paginatedSets: { nodes: [...this.sets.values()].filter((s) => s.slots.some(({ entrant }) => entrant.name.includes(v.name))) } }] } }] } };
			case 'resetSet': Object.assign(this.sets.get(v.id)!, { state: 1, winnerId: null, games: [] }); return { resetSet: { id: v.id } };
			case 'markSetInProgress': Object.assign(this.sets.get(v.id)!, { state: 2 }); return { markSetInProgress: { id: v.id } };
			default:
				if (v.gameData?.length) Object.assign(this.sets.get(v.id)!, { state: 2, games: v.gameData }); // an empty list changes nothing
				if (v.winnerId) this.ends(v.id, v.winnerId, v.isDQ ? -1 : v.entrant1Score, v.isDQ ? 0 : v.entrant2Score);
				return { reportBracketSet: [{ id: v.id }] };
		}
	}

	/** The score by slot: of a DQ start.gg only says who has -1. */
	ends(id: string, winnerId: string, one: number | null = null, two: number | null = null) {
		const set = this.sets.get(id)!;
		const scores = one === -1 ? [0, 1].map((slotIndex) => (set.slots.find((s) => s.slotIndex === slotIndex)!.entrant.id === winnerId ? 0 : -1)) : [one, two];
		Object.assign(set, { state: 3, winnerId, slots: set.slots.map((slot) => ({ ...slot, standing: { stats: { score: { value: scores[slot.slotIndex] } } } })) });
	}

	fetch = async (_url: unknown, init: any) => {
		const { query, variables } = JSON.parse(init.body);
		const ids = [...query.matchAll(/\bs(\d+): set\(id: \1\)/g)].map((m: string[]) => m[1]); // several at once
		const what = /markSetInProgress|reportBracketSet|resetSet/.exec(query)?.[0]
			?? (ids.length ? 'several' : /currentUser/.test(query) ? 'account' : /participants\(/.test(query) ? 'people' : /entrants\(/.test(query) ? 'search' : /groupCount/.test(query) ? 'groups' : /standings\(/.test(query) ? 'standings' : /player\(id/.test(query) ? 'earlier' : /streamQueue/.test(query) ? 'queue' : /stations\(/.test(query) ? 'tournament' : /entrant\(/.test(query) ? 'entrant' : /SetFilters/.test(query) ? 'sets' : 'set');
		this.asked.push({ what, variables });
		if (this.says === 'nothing') throw new Error('offline');
		if (this.says) return { ok: (this.says.status ?? 200) < 400, status: this.says.status ?? 200, json: async () => (this.says as { body: unknown }).body };
		if (init.headers.Authorization !== `Bearer ${this.token}`) return { ok: false, status: 400, json: async () => ({ success: false, message: 'Invalid authentication token' }) };
		// Also the real one takes no second result: "A completed set must be reset with resetSet before it can be reported again".
		const no = this.refuses[`${what} ${variables.id}`] ?? this.refuses[what] ?? (what === 'reportBracketSet' && this.sets.get(variables.id)?.state === 3 ? 'A completed set must be reset' : null);
		if (no) return { ok: true, status: 200, json: async () => ({ errors: [{ message: no }] }) };
		if (ids.some((id) => !this.sets.has(id))) return { ok: true, status: 200, json: async () => ({ errors: [{ message: 'Set not found' }] }) };
		const data = ids.length ? Object.fromEntries(ids.map((id) => [`s${id}`, this.sets.get(id)])) : this.answer(what, variables), unasked = (key: string) => key === 'phaseGroup' && !query.includes('phaseGroup { id phase { id } }');
		return { ok: true, status: 200, json: async () => ({ data: JSON.parse(JSON.stringify(data, (key, value) => (unasked(key) ? undefined : value))) }) };
	};

	/** How often this was asked for. */
	times = (what: string) => this.asked.filter((one) => one.what === what).length;

	/** What was asked since the last time, without the looking around. */
	did() {
		const list = this.asked.filter(({ what }) => ['markSetInProgress', 'reportBracketSet', 'resetSet'].includes(what));
		this.asked = [];
		return list;
	}
}

const log = { info: jest.fn(), debug: jest.fn(), warn: jest.fn(), error: jest.fn() };

/** No Slippi Launcher there. */
const noLauncher = { connected: false, broadcasts: [], want: () => {}, list: () => {}, watch: () => {}, isOpen: () => false, me: () => '' };

function setup(saved: Record<string, unknown> = {}, launcher: object = noLauncher) {
	const gg = new StandIn();
	global.fetch = gg.fetch as never;
	const clientEmitter = new EventEmitter();
	const localEmitter = new EventEmitter();
	const messageHandler = { sendMessage: (topic: string, ...payload: unknown[]) => void localEmitter.emit(topic, ...payload), getPublicUrl: () => 'https://my-pc.tail1234.ts.net' };
	const store = new Map<string, unknown>(Object.entries(saved));
	const strikeStore = new ElectronStrikeStore(log as never, store as never, messageHandler as never);
	const liveStats = { setBestOf: jest.fn(), autoScene: jest.fn(), getGameSettings: () => undefined, getMatch: () => null };
	const setService = new ElectronSetService(log as never, clientEmitter as never, localEmitter as never, strikeStore as never, { getSetList: () => 'set', getRecentGameId: () => 'set', isSetList: () => true, toSetList: jest.fn(), newList: async () => 'set', turnNamed: jest.fn(), hideMatch: jest.fn() } as never, liveStats as never, messageHandler as never, { tagOf: (code: string) => service.tagOf(code), codesOfSet: () => service.codesOfSet() } as never);
	const service: StartggService = new StartggService(log as never, store as never, clientEmitter as never, localEmitter as never, messageHandler as never, setService, launcher as never);
	const wait = (ms = 0) => jest.advanceTimersByTimeAsync(ms);
	const emit = async (topic: string, ...payload: unknown[]) => { clientEmitter.emit(topic, ...payload); await wait(); };
	return { gg, service, setService, store, localEmitter, emit, wait, state: () => service.getState(), set: () => setService.getState() };
}

/** Connected, with a tournament, and set 1 started. */
async function playing(saved?: Record<string, unknown>) {
	const all = setup(saved);
	await all.emit('StartggConnect', TOKEN);
	await all.emit('StartggTournament', 'genesis-x');
	await all.emit('StartggStart', '1');
	return { ...all, games: async (...games: GameStats[]) => { all.localEmitter.emit('RecentGames', games); await all.wait(1000); } };
}

/** An offline game on ports 1 and 3. */
const game = (winnerPort: 0 | 2, characters: [number, number] = [2, 20], stageId = 31): GameStats => ({
	gameEnd: { gameEndMethod: 2, lrasInitiatorIndex: -1, placements: [0, 2].map((p) => ({ playerIndex: p, position: p === winnerPort ? 0 : 1 })) },
	isMock: false, isReplay: false, postGameStats: null, score: [0, 0], timestamp: null,
	lastFrame: { frame: 1, players: Object.fromEntries([0, 2].map((p) => [p, { post: { stocksRemaining: p === winnerPort ? 2 : 0, percent: 0 } }])) },
	settings: { stageId, players: [0, 2].map((p, i) => ({ playerIndex: p, port: p + 1, connectCode: '', characterId: characters[i] })), matchInfo: {} },
} as unknown as GameStats);

/** Both pick on their phones: Clove (the first entrant) Fox, Kite Marth. */
const picks = (service: ElectronSetService, clove = 2, kite = 9) => {
	service.selectCharacter(1, clove);
	service.selectCharacter(2, kite);
	service.rpsChoice(1, 'rock');
	service.rpsChoice(2, 'scissors');
	service.rpsWinnerOrder(1);
	service.getState().starters.slice(0, 4).forEach((stage) => service.strikeStage(stage));
};

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
	jest.useRealTimers();
	global.fetch = realFetch;
	mockSafe.on = true;
});

describe('start.gg: the account', () => {
	it('a wrong token connects nothing, the right one is kept encrypted and never told', async () => {
		const { gg, emit, state, store } = setup();
		const told: StartggState[] = [];
		await emit('StartggConnect', ' nope ');
		expect([state().user, state().problem, store.get('startgg')]).toEqual([null, 'start.gg does not accept this token.', undefined]);
		await emit('StartggConnect', ` ${TOKEN} `);
		told.push(state());
		expect(told[0]).toMatchObject({ user: 'TO', problem: null, tournaments: [{ slug: 'genesis-x', name: 'Genesis X' }, { slug: 'old', name: 'Old' }] });
		expect(JSON.stringify(told)).not.toContain('token');
		expect(store.get('startgg')).toEqual({ user: 'TO', key: Buffer.from(`locked:${TOKEN}`).toString('base64') });
		expect(gg.asked.map(({ what }) => what)).toEqual(['account', 'account']);
	});

	it('a wrong new token leaves the old one alone; disconnecting forgets everything', async () => {
		const { emit, state, store } = setup();
		await emit('StartggConnect', TOKEN);
		await emit('StartggTournament', 'evo');
		await emit('StartggConnect', 'nope');
		expect(state()).toMatchObject({ user: 'TO', problem: 'start.gg does not accept this token.', tournament: 'evo' });
		await emit('StartggFollow', 'station:1');
		expect(state().sets).toHaveLength(1);
		await emit('StartggDisconnect');
		expect(state()).toEqual({ user: null, problem: null, bracket: null, tournaments: [], tournament: null, places: [], follow: '', sets: null, more: false, playing: null, link: null, finished: null, correcting: null, ask: null, broadcasts: [], spectate: null });
		expect(store.get('startgg')).toEqual({});
	});

	it('on a computer that cannot encrypt, the token stays until Froggi closes', async () => {
		mockSafe.on = false;
		const { emit, state, store } = setup();
		await emit('StartggConnect', TOKEN);
		expect(state().user).toBe('TO');
		expect(JSON.stringify(store.get('startgg'))).not.toContain(TOKEN);
		const again = setup({ startgg: store.get('startgg') });
		const told: unknown[] = [];
		again.localEmitter.on('StartggState', ({ user }) => told.push(user));
		await again.emit('StartggLook');
		await again.emit('StartggLook');
		expect([told, again.gg.asked]).toEqual([[null], []]); // the box says that it has to be connected again
	});

	it('a card that looks again at every news does not make Froggi ask more often', async () => {
		const { gg, emit, wait, localEmitter } = setup();
		localEmitter.on('StartggState', () => void emit('StartggLook'));
		await emit('StartggConnect', TOKEN);
		await emit('StartggTournament', 'evo');
		gg.asked = [];
		await wait(60_000);
		expect(gg.asked.length).toBeGreaterThan(4);
		expect(gg.asked.length).toBeLessThan(8);
	});

	it('a look that waited behind a wrong token asks nothing', async () => {
		const { gg, emit, state, wait, localEmitter } = setup();
		const quick = gg.fetch;
		let answer = () => {};
		global.fetch = (async (...args: [unknown, unknown]) => { await new Promise<void>((done) => (answer = done)); return quick(...args); }) as never;
		await emit('StartggConnect', 'nope');
		await emit('StartggLook');
		global.fetch = quick as never;
		answer();
		await wait();
		expect([state().problem, gg.asked.length]).toEqual(['start.gg does not accept this token.', 1]);
		const problems: unknown[] = []; // the dialog takes the first one for the answer
		localEmitter.on('StartggState', ({ problem }) => problems.push(problem));
		await emit('StartggConnect', TOKEN);
		expect([state().user, problems.filter(Boolean)]).toEqual(['TO', []]);
	});

	it('an answer that comes after disconnecting changes nothing', async () => {
		const { gg, service, emit, state, wait } = setup();
		await emit('StartggConnect', TOKEN);
		let answer = () => {};
		const slow = gg.fetch;
		global.fetch = (async (...args: [unknown, unknown]) => { await new Promise<void>((done) => (answer = done)); return slow(...args); }) as never;
		await emit('StartggTournament', 'evo');
		await emit('StartggDisconnect');
		answer();
		await wait();
		expect(service.getState()).toMatchObject({ user: null, tournament: null, problem: null });
		expect(state().places).toEqual([]);
	});

	it('a token that ran out: no more requests, and the set goes on with a new one', async () => {
		const { gg, emit, state, wait } = await playing();
		gg.token = 'the-new-one';
		gg.asked = [];
		await emit('StartggLook');
		await wait(300_000);
		expect(gg.asked).toHaveLength(1);
		expect(state()).toMatchObject({ user: null, problem: 'start.gg no longer accepts your token. Connect again.', link: { set: { id: '1' } } });
		await emit('StartggConnect', 'the-new-one');
		expect(state()).toMatchObject({ user: 'TO', problem: null, tournament: 'genesis-x', link: { set: { id: '1' }, done: false } });
	});
});

describe('start.gg: the next sets', () => {
	it('by station, by stream or all of them, and only while somebody looks', async () => {
		const { gg, emit, state, wait } = setup();
		await emit('StartggConnect', TOKEN);
		await emit('StartggTournament', 'https://www.start.gg/tournament/evo/details');
		expect(state()).toMatchObject({ tournament: 'evo', places: [{ value: 'station:1', label: 'Station 1' }, { value: 'station:2', label: 'Station 2' }, { value: 'stream:7', label: 'Stream melee' }] });
		expect(state().tournaments[0]).toEqual({ slug: 'evo', name: 'Evo' });
		const ids = () => state().sets?.map((s) => s.id);
		expect(ids()).toEqual(['1', '2']);
		await emit('StartggFollow', 'station:1');
		expect(ids()).toEqual(['1']);
		await emit('StartggFollow', 'stream:7');
		expect(ids()).toEqual(['2']);
		gg.asked = [];
		await wait(300_000);
		expect(gg.asked).toEqual([]);
		await emit('StartggLook');
		gg.sets.delete('2');
		await wait(20_000);
		expect(ids()).toEqual([]);
		await wait(300_000);
		expect(gg.times('queue')).toBeLessThan(10);
		gg.asked = [];
		await wait(300_000); // only the top players for overlays, once a minute …
		expect([gg.asked.length, gg.times('standings')]).toEqual([5, 5]);
		await wait(3 * 60 * 60_000);
		gg.asked = [];
		await wait(300_000); // … and not for ever
		expect(gg.asked).toEqual([]);
	});

	it('a called set of another event stands above everything nobody called yet', async () => {
		const { gg, emit, state } = setup();
		gg.sets.set('9', node('9', 'A & B', 'C & D', { state: 6 }));
		gg.sets.get('1')!.state = 2;
		gg.sets.set('3', node('3', 'Reed', 'Fern'));
		await emit('StartggConnect', TOKEN);
		await emit('StartggTournament', 'evo');
		const ids = () => state().sets?.map((s) => s.id);
		expect(ids()).toEqual(['9', '2', '3', '1']); // the one that runs somewhere comes last
		await emit('StartggFollow', 'station:1');
		expect(ids()).toEqual(['1', '9', '3']); // but first at its own station
	});

	it('an unknown tournament changes nothing', async () => {
		const { gg, emit, state } = setup();
		await emit('StartggConnect', TOKEN);
		await emit('StartggTournament', 'evo');
		await emit('StartggTournament', 'tournament/nope');
		expect(state()).toMatchObject({ tournament: 'evo', problem: 'start.gg does not know this tournament.' });
		gg.says = { status: 503, body: null }; // nothing goes on by itself here
		await emit('StartggTournament', 'genesis-x');
		expect(state()).toMatchObject({ tournament: 'evo', problem: 'start.gg does not answer. Try again.' });
		await emit('StartggConnect', TOKEN);
		expect(state()).toMatchObject({ user: 'TO', problem: 'start.gg does not answer. Try again.' });
	});

	it('stations that are made later, or were missed at the start, show up; the same tournament can be chosen again', async () => {
		const { gg, emit, state, wait } = setup();
		await emit('StartggConnect', TOKEN);
		const answer = gg.fetch;
		let stations: number[] = [];
		const some = (async (url: unknown, init: { body: string }) => {
			if (!/stations\(/.test(init.body)) return answer(url, init);
			return { ok: true, status: 200, json: async () => ({ data: { tournament: { name: 'Evo', events: [{ id: 5 }], stations: { nodes: stations.map((number) => ({ number })) }, streams: [] } } }) };
		}) as never;
		global.fetch = some;
		await emit('StartggTournament', 'evo');
		expect(state().places).toEqual([]);
		stations = [3];
		await emit('StartggLook');
		await wait(60_000);
		await emit('StartggLook');
		await wait(65_000);
		expect(state().places).toEqual([{ value: 'station:3', label: 'Station 3' }]);
		expect(state()).toMatchObject({ tournament: 'evo', tournaments: [{ slug: 'evo' }, { slug: 'genesis-x' }, { slug: 'old' }] });
		stations = [4];
		global.fetch = (async (url: unknown, init: { body: string }) => (/stations\(/.test(init.body) ? { ok: false, status: 502, json: async () => null } : answer(url, init))) as never;
		await emit('StartggConnect', TOKEN); // connected, only the stations didn't come
		expect(state()).toMatchObject({ user: 'TO', problem: 'start.gg does not answer. Froggi keeps trying.' });
		global.fetch = some;
		await emit('StartggTournament', 'evo');
		expect(state().places).toEqual([{ value: 'station:4', label: 'Station 4' }]);
	});

	it('says when start.gg is not there or wants a break, and goes on by itself', async () => {
		const { gg, emit, state, wait } = setup();
		await emit('StartggConnect', TOKEN);
		await emit('StartggTournament', 'evo');
		gg.says = 'nothing';
		await emit('StartggLook');
		expect(state().problem).toBe('start.gg does not answer. Froggi keeps trying.');
		gg.says = { status: 429, body: { success: false, message: 'Rate limit exceeded - api-token' } };
		await wait(10_000);
		expect(state().problem).toBe('start.gg needs a minute. Froggi keeps trying.');
		gg.says = null;
		gg.asked = [];
		await emit('StartggLook'); // the card does this every half minute
		await wait(50_000);
		expect(gg.asked).toEqual([]);
		await wait(10_000);
		expect(state().problem).toBeNull();
	});
});

describe('start.gg: a set', () => {
	it('starts in Froggi with its names, round and best of, goes out game by game, and ends when the host says so', async () => {
		const { gg, setService, set, state, games, emit, wait } = await playing();
		expect(set()).toMatchObject({ phase: 'charSelect', p1Name: 'LP | Clove', p2Name: 'LP | Kite', round: 'Winners Semi-Final', bestOf: 3, ruleset: 'singles' });
		expect(gg.did()).toEqual([{ what: 'markSetInProgress', variables: { id: '1' } }]);
		picks(setService);
		const one = { gameNum: 1, winnerId: 'e-Clove', entrant1Score: 2, entrant2Score: 0, stageId: 19, selections: [{ entrantId: 'e-Clove', characterId: 6 }, { entrantId: 'e-Kite', characterId: 14 }] };
		await games(game(0, [2, 9]));
		expect(gg.did()).toEqual([{ what: 'reportBracketSet', variables: { id: '1', gameData: [one] } }]);
		expect(state().link).toMatchObject({ sent: 1, done: false });
		await games(game(0, [2, 9]), game(0, [2, 9], 32));
		expect(set().phase).toBe('setComplete');
		const two = { ...one, gameNum: 2, stageId: 20 };
		expect(gg.did()).toEqual([{ what: 'reportBracketSet', variables: { id: '1', gameData: [one, two] } }]);
		expect(gg.sets.get('1')!.winnerId).toBeNull(); // the bracket has not moved
		await emit('StartggSend');
		expect(gg.did()).toEqual([{ what: 'reportBracketSet', variables: { id: '1', winnerId: 'e-Clove', gameData: [one, two] } }]);
		expect(state().link).toMatchObject({ sent: 2, done: true, set: { winnerId: 'e-Clove' } });
		await emit('StartggLook');
		await wait();
		expect(state().sets?.map((s) => s.id)).toEqual(['2']); // the next ones at once
		await emit('StartggSend');
		expect(gg.did()).toEqual([]);
	});

	it('what the host clicked goes out as soon as start.gg answers again', async () => {
		const { gg, setService, emit, state, wait } = setup();
		await emit('StartggConnect', TOKEN);
		await emit('StartggTournament', 'genesis-x');
		gg.says = 'nothing';
		await emit('StartggStart', '1');
		expect([setService.getState().phase, state().problem]).toEqual(['charSelect', 'start.gg does not answer. Froggi keeps trying.']);
		await wait(60_000);
		gg.says = null;
		gg.asked = [];
		await wait(30_000);
		expect([gg.did(), state().problem]).toEqual([[{ what: 'markSetInProgress', variables: { id: '1' } }], null]);
		await wait(90_000);
		expect(gg.did()).toEqual([]); // once is enough

		setService.endMatch(1);
		gg.says = { status: 429, body: { success: false, message: 'Rate limit exceeded - api-token' } };
		await emit('StartggSend', true);
		expect(state()).toMatchObject({ problem: 'start.gg needs a minute. Froggi keeps trying.', link: { done: false } });
		gg.says = null;
		gg.asked = [];
		await wait(90_000);
		expect(gg.did()).toEqual([{ what: 'reportBracketSet', variables: { id: '1', winnerId: 'e-Clove', isDQ: true } }]);
		expect(state()).toMatchObject({ problem: null, link: { done: true } });
	});

	it('a result that start.gg refuses is sent once, and one that waits goes out although the next set runs', async () => {
		const { gg, setService, store, emit, state, wait } = await playing();
		setService.endMatch(1);
		gg.did();
		gg.says = { body: { errors: [{ message: 'You can not do that' }] } };
		await emit('StartggSend');
		expect(state().problem).toBe('start.gg says: You can not do that');
		gg.says = null;
		await wait(90_000);
		expect(gg.did()).toEqual([]);
		gg.says = 'nothing';
		await emit('StartggSend');
		expect(state().link).toMatchObject({ sending: true, done: false });
		await emit('StartSet', 'LP | Clove', 'LP | Kite', 3); // the same two again, at once
		expect(state().link).toBeNull();
		gg.says = null;
		gg.asked = [];
		await wait(60_000);
		expect(gg.did()).toEqual([{ what: 'reportBracketSet', variables: { id: '1', winnerId: 'e-Clove' } }]);
		expect(store.get('startgg')).toMatchObject({ results: [] });
	});

	it('a game that is changed while the result waits: the new winner goes out, or none when the set goes on', async () => {
		const { gg, setService, games, emit, state, wait } = await playing();
		picks(setService);
		const [one, two] = [game(0, [2, 9]), game(0, [2, 9], 32)];
		await games(one, two);
		gg.says = 'nothing';
		await emit('StartggSend');
		const kite = (g: GameStats) => ({ ...g, resultOverride: { winnerSlot: 1, note: 'wrong button' } }) as GameStats;
		await games(one, kite(two));
		expect([setService.getState().phase, state().link!.sending]).toEqual(['stageBan', false]);
		await games(kite(one), kite(two));
		await emit('StartggSend');
		gg.says = null;
		gg.asked = [];
		await wait(60_000);
		expect(gg.did().at(-1)!.variables).toMatchObject({ winnerId: 'e-Kite', gameData: [{ winnerId: 'e-Kite' }, { winnerId: 'e-Kite' }] });
	});

	it('a result that is taken back on start.gg: the set goes on there too', async () => {
		const { gg, setService, games, emit, state, wait } = await playing();
		picks(setService);
		await games(game(0, [2, 9]));
		Object.assign(gg.sets.get('1')!, { state: 3, winnerId: 'e-Kite' }); // the wrong line on the bracket page
		await emit('StartggLook');
		await wait(60_000);
		expect(state().link!.done).toBe(true);
		Object.assign(gg.sets.get('1')!, { state: 2, winnerId: null });
		gg.did();
		await emit('StartggLook');
		await wait(60_000);
		expect(gg.did()).toMatchObject([{ variables: { gameData: [{ winnerId: 'e-Clove' }] } }]);
		expect(state().link).toMatchObject({ sent: 1, done: false });
	});

	it('reset there or here ("Nobody yet"): the match is left alone until something changes in Froggi', async () => {
		const { gg, setService, games, emit, state, wait } = await playing();
		picks(setService);
		const [one, two] = [game(0, [2, 9]), game(0, [2, 9], 32)];
		await games(one, two);
		await emit('StartggSend');
		Object.assign(gg.sets.get('1')!, { state: 1, winnerId: null, games: [] });
		gg.did();
		await emit('StartggLook');
		await wait(60_000);
		expect([gg.did(), state().link!.done]).toEqual([[], false]); // a match that has started keeps an earlier one from being corrected
		await games(one, { ...two, resultOverride: { winnerSlot: 1, note: 'wrong button' } } as GameStats);
		expect(gg.did()).toMatchObject([{ variables: { gameData: [{ winnerId: 'e-Clove' }, { winnerId: 'e-Kite' }] } }]);

		await games(one, two);
		await emit('StartggSend');
		gg.did();
		await emit('StartggCorrect', '1', { winnerId: null });
		await wait(60_000);
		expect(gg.did()).toEqual([{ what: 'resetSet', variables: { id: '1' } }]);
		await emit('StartggSend');
		expect(gg.did()).toMatchObject([{ variables: { winnerId: 'e-Clove', gameData: [{ winnerId: 'e-Clove' }, { winnerId: 'e-Clove' }] } }]);
	});

	it('an online bracket that was not started: Froggi waits, and goes on by itself', async () => {
		const { gg, emit, state, wait } = setup();
		await emit('StartggConnect', TOKEN);
		await emit('StartggTournament', 'genesis-x');
		gg.refuses.markSetInProgress = 'Must start bracket before performing action';
		await emit('StartggStart', '1');
		await wait(40_000);
		expect(state()).toMatchObject({ problem: 'Start the bracket on start.gg first. Froggi keeps trying.', bracket: page('1') });
		gg.refuses = {};
		gg.did();
		await wait(30_000);
		expect([gg.did(), state().problem]).toEqual([[{ what: 'markSetInProgress', variables: { id: '1' } }], null]);
	});

	it('… and only that bracket waits: the set that is played goes on, and the DQ can be taken back', async () => {
		const { gg, emit, state, wait, setService, games } = await playing();
		gg.refuses['reportBracketSet 2'] = 'Must start bracket before performing action';
		picks(setService);
		await emit('StartggCorrect', '2', { winnerId: 'e-Moss', dq: true });
		await wait(40_000);
		expect(state()).toMatchObject({ problem: 'Start the bracket on start.gg first. Froggi keeps trying.', bracket: page('2'), correcting: { open: false, stuck: false } });
		gg.did();
		await games(game(0, [2, 9]), game(0, [2, 9], 32));
		await emit('StartggSend');
		await wait(60_000);
		expect([gg.sets.get('1')!.winnerId, state().link!.done, gg.sets.get('2')!.state]).toEqual(['e-Clove', true, 1]);
		await emit('StartggCorrectAgain', false);
		gg.did();
		await wait(90_000);
		expect([state().problem, state().correcting, gg.did()]).toEqual([null, null, []]);
	});

	it('… its page is the one of the very bracket that waits, also of a result that was sent before the next set began, and when the other one waits as well', async () => {
		const { gg, emit, state, wait, setService, games, store } = await playing();
		picks(setService);
		await games(game(0, [2, 9]), game(0, [2, 9], 32));
		gg.refuses['reportBracketSet 1'] = 'Must start bracket before performing action';
		await emit('StartggSend');
		expect(state().bracket).toBe(page('1'));
		await emit('ResetSet');
		await emit('StartggLook');
		await wait(1000);
		await emit('StartggStart', '2');
		await wait(40_000);
		expect(state()).toMatchObject({ problem: 'Start the bracket on start.gg first. Froggi keeps trying.', bracket: page('1'), link: { set: { id: '2', state: 2 } } });
		// After a restart, too: what waits has its page along. The other bracket isn't started either now: one after the other.
		const again = setup(Object.fromEntries(store));
		again.gg.sets = gg.sets;
		again.gg.refuses = { ...gg.refuses, markSetInProgress: gg.refuses['reportBracketSet 1'] };
		gg.sets.get('2')!.state = 1;
		await again.wait(40_000);
		expect(again.state().bracket).toBe(page('2'));
		again.gg.refuses = { 'reportBracketSet 1': gg.refuses['reportBracketSet 1'] };
		await again.wait(40_000);
		expect(again.state().bracket).toBe(page('1'));
		again.gg.refuses = {};
		await again.wait(40_000);
		expect([again.state().problem, gg.sets.get('1')!.winnerId, gg.sets.get('2')!.state]).toEqual([null, 'e-Clove', 2]);
	});

	it('… and start.gg does not say where it is: the box opens the list of brackets instead', async () => {
		const { gg, emit, state, wait } = setup();
		await emit('StartggConnect', TOKEN);
		await emit('StartggTournament', 'genesis-x');
		gg.refuses.markSetInProgress = 'Must start bracket before performing action';
		await emit('StartggStart', '1');
		expect(state().bracket).toBe(page('1'));
		gg.sets.set('2', { ...gg.sets.get('2')!, phaseGroup: null } as never);
		await emit('ResetSet');
		await emit('StartggLook');
		await wait(1000);
		await emit('StartggStart', '2');
		expect(state()).toMatchObject({ problem: 'Start the bracket on start.gg first. Froggi keeps trying.', bracket: null }); // not the one before
	});

	it('a match that is started over is the same set for flows, the next one is new', async () => {
		const { emit, wait, localEmitter, setService } = setup();
		const started: unknown[] = [];
		localEmitter.on('SetStarted', ({ newSet }) => started.push(newSet));
		await emit('StartggConnect', TOKEN);
		await emit('StartggTournament', 'genesis-x');
		await emit('StartggStart', '1');
		setService.setName(1, 'Clover'); // on the phone, or by the host
		await emit('ResetSet');
		await emit('StartggLook');
		await wait(1000);
		await emit('StartggStart', '1');
		await emit('StartggStart', '2'); // while the first one runs
		await wait(1000);
		expect(started).toEqual([true, false, true]);
	});

	it("beta.102's switch for links on Discord is told once, and forgotten", () => {
		const on = setup({ startgg: { discord: { on: true, secret: 'discord_matches' }, posted: ['1'], follow: 'station:1' } });
		expect([on.service.takeDiscord(), on.service.takeDiscord()]).toEqual(['discord_matches', null]);
		expect(on.store.get('startgg')).toEqual({ follow: 'station:1' });
		for (const startgg of [{ discord: { on: false, secret: 'discord_matches' } }, { discord: { on: true, secret: null } }, {}]) expect(setup({ startgg }).service.takeDiscord()).toBeNull();
	});

	it('without start.gg the list stays, so the next match can start from it', async () => {
		const { gg, emit, wait, state, setService, set, games } = await playing();
		picks(setService);
		await games(game(0, [2, 9]), game(0, [2, 9], 32));
		await emit('StartggLook');
		await wait(1000);
		const others = state().sets!.map(({ id }) => id).filter((id) => id !== '1');
		expect(others).toContain('2');
		gg.says = 'nothing';
		await emit('StartggSend');
		await emit('ResetSet');
		await wait(1000);
		expect([state().problem, state().sets?.map(({ id }) => id)]).toEqual(['start.gg does not answer. Froggi keeps trying.', others]);
		await emit('StartggStart', '2');
		expect([set().p1Name, set().p2Name]).toEqual(['LP | Echo', 'LP | Moss']);
		gg.says = null;
		await wait(60_000);
		expect([gg.sets.get('1')!.winnerId, gg.sets.get('2')!.state]).toEqual(['e-Clove', 2]);
	});

	it('the winner corrected, the match opened, and sent again: games the other one won stay out', async () => {
		const { gg, emit, wait, setService, games } = await playing();
		picks(setService);
		await games(game(0, [2, 9]), game(0, [2, 9], 32));
		await emit('StartggSend');
		await emit('StartggCorrect', '1', { winnerId: 'e-Kite', score: [2, 0] });
		await emit('StartggCorrect', '1', { winnerId: null });
		await wait(1000);
		gg.did();
		await emit('StartggSend');
		await wait(1000);
		expect(gg.did()).toEqual([{ what: 'reportBracketSet', variables: { id: '1', winnerId: 'e-Kite' } }]);
	});

	it('a set that was opened again stays open after a restart, until a game changes', async () => {
		const { gg, emit, wait, setService, games, store } = await playing();
		picks(setService);
		await games(game(0, [2, 9]), game(0, [2, 9], 32));
		await emit('StartggSend');
		await emit('StartggCorrect', '1', { winnerId: null });
		await wait(60_000);
		expect(gg.did().at(-1)).toMatchObject({ what: 'resetSet' });
		const again = setup(Object.fromEntries(store));
		again.gg.sets = gg.sets;
		again.localEmitter.emit('RecentGames', [game(0, [2, 9]), game(0, [2, 9], 32)]);
		await again.wait(90_000);
		expect([again.gg.did(), gg.sets.get('1')!.state]).toEqual([[], 1]);
		await again.emit('StartggSend');
		await again.wait(1000);
		expect(gg.sets.get('1')!.winnerId).toBe('e-Clove');
	});

	it('games that somebody else sent stay until Froggi has one: online, the players report their own', async () => {
		const { gg, emit, wait, setService, games } = await playing();
		await emit('ResetSet');
		await emit('StartggLook');
		Object.assign(gg.sets.get('1')!, { state: 2, games: [{ id: 1 }] });
		gg.did();
		await emit('StartggStart', '1');
		await wait(60_000);
		expect(gg.did()).toEqual([]);
		picks(setService);
		await games(game(0, [2, 9]));
		expect(gg.did()).toMatchObject([{ variables: { gameData: [{ winnerId: 'e-Clove' }] } }]);
	});

	it('a pool that began at another setup: the set has a new id by now, and is marked there', async () => {
		const { gg, emit, state } = setup();
		gg.sets = new Map([['preview_1', node('preview_1', 'Clove', 'Kite')]]);
		await emit('StartggConnect', TOKEN);
		await emit('StartggTournament', 'evo');
		gg.sets = new Map([['77', node('77', 'Clove', 'Kite')]]);
		await emit('StartggStart', 'preview_1');
		expect([gg.did(), state().link!.set.id, state().problem]).toEqual([[{ what: 'markSetInProgress', variables: { id: '77' } }], '77', null]);
	});

	it('the first entrant sits on the higher port: the games and the winner still go to the right people', async () => {
		const { gg, setService, set, games, emit } = await playing();
		picks(setService);
		gg.did();
		await games(game(2, [9, 2])); // Kite's Marth on port 1, Clove's Fox wins on port 3
		expect(set().p2Name).toBe('LP | Clove');
		expect(gg.did()).toEqual([{ what: 'reportBracketSet', variables: { id: '1', gameData: [{ gameNum: 1, winnerId: 'e-Clove', entrant1Score: 2, entrant2Score: 0, stageId: 19, selections: [{ entrantId: 'e-Kite', characterId: 14 }, { entrantId: 'e-Clove', characterId: 6 }] }] } }]);
		await games(game(2, [9, 2]), game(2, [9, 2]));
		await emit('StartggSend');
		expect(gg.sets.get('1')!.winnerId).toBe('e-Clove');
	});

	it('nobody can tell who sits where: nothing goes out until the host says who won game 1', async () => {
		const { gg, games, emit, state, wait } = await playing();
		gg.did();
		await games(game(0));
		await games(game(0), game(0));
		expect(gg.did()).toEqual([]);
		await emit('StartggSend');
		expect([state().problem, gg.did()]).toEqual(['Say first who won.', []]);
		await emit('StrikePeople', true);
		await emit('StrikePeople', true); // tapped twice
		await wait(1000);
		expect(gg.did()[0].variables).toMatchObject({ gameData: [{ winnerId: 'e-Kite' }, { winnerId: 'e-Kite' }] });
		await emit('StartggSend');
		expect(gg.sets.get('1')!.winnerId).toBe('e-Kite');
	});

	it('a game that somebody quit waits until the host has verified it, and the ones after it too. "Send result" sends all', async () => {
		const { gg, setService, games, emit } = await playing();
		picks(setService);
		await games(game(0, [2, 9]));
		gg.did();
		const left = { ...game(0, [2, 9], 32), resultOverride: { winnerSlot: 1, note: '', quit: true, ask: 'left' } } as GameStats, third = game(0, [2, 9], 3);
		await games(game(0, [2, 9]), left);
		await games(game(0, [2, 9]), left, third);
		expect([gg.did(), setService.getState().score]).toEqual([[], { p1: 2, p2: 1 }]); // on stream it counts
		await games(game(0, [2, 9]), { ...left, resultOverride: { winnerSlot: 1, note: '', quit: true } } as GameStats, third);
		expect(gg.did()).toMatchObject([{ variables: { gameData: [{ winnerId: 'e-Clove' }, { winnerId: 'e-Kite' }, { winnerId: 'e-Clove' }] } }]);
		await games(game(0, [2, 9]), left, third);
		gg.did();
		await emit('StartggSend');
		expect(gg.did()).toMatchObject([{ variables: { winnerId: 'e-Clove', gameData: [{}, { winnerId: 'e-Kite' }, {}] } }]);
	});

	it('a game the host changes or deletes goes out again, also after a restart', async () => {
		const { gg, setService, store, games, emit, wait } = await playing();
		picks(setService);
		await games(game(0, [2, 9]));
		gg.did();
		await games({ ...game(0, [2, 9]), resultOverride: { winnerSlot: 1, note: 'wrong button' } } as GameStats);
		expect(gg.did()).toMatchObject([{ variables: { gameData: [{ winnerId: 'e-Kite' }] } }]);
		await games();
		expect(gg.did()).toEqual([{ what: 'resetSet', variables: { id: '1' } }]); // an empty list changes nothing there
		await wait(30_000);
		expect(gg.did()).toEqual([{ what: 'markSetInProgress', variables: { id: '1' } }]);
		picks(setService); // the set began again
		await games(game(0, [2, 9]));

		const again = setup(Object.fromEntries(store));
		again.gg.sets.get('1')!.state = 2; // as it was
		await again.wait(30_000);
		expect(again.gg.did()).toMatchObject([{ variables: { id: '1', gameData: [{ winnerId: 'e-Clove' }] } }]);
		expect(again.state().link).toMatchObject({ sent: 1 });
		await emit('ResetSet');
	});

	it('somebody ends it on start.gg: Froggi stops sending and shows the next ones', async () => {
		const { gg, state, emit, wait, setService, games } = await playing();
		picks(setService);
		Object.assign(gg.sets.get('1')!, { state: 3, winnerId: 'e-Kite' });
		await emit('StartggLook');
		await wait(30_000);
		expect(state()).toMatchObject({ link: { done: true, set: { winnerId: 'e-Kite' } }, sets: [{ id: '2' }] });
		gg.did();
		await games(game(0, [2, 9]));
		await wait(60_000);
		expect(gg.did()).toEqual([]);
	});

	it('the running set is looked at every 10 seconds while the dashboard is open, else every 30, and slower after "too many requests"', async () => {
		const { gg, state, emit, wait } = await playing();
		const looks = async (seconds: number, open = true) => {
			gg.asked = [];
			for (let i = 0; i < seconds; i += 10) { if (open && i % 30 === 0) await emit('StartggLook'); await wait(10_000); }
			return [gg.times('set'), gg.asked.length] as const;
		};
		await looks(30);
		const [often, all] = await looks(60);
		expect(often).toBe(6);
		expect(all).toBeLessThan(20); // start.gg allows 80 a minute
		await looks(120, false);
		expect((await looks(60, false))[0]).toBe(2);
		expect((await looks(10))[0]).toBeGreaterThan(0); // at once when somebody opens it again

		gg.says = { status: 429, body: { message: 'Rate limit exceeded - api-token' } };
		await looks(10);
		gg.says = null;
		await looks(90); // the minute it wants
		expect((await looks(60))[0]).toBe(2);
		await looks(600);
		expect((await looks(60))[0]).toBe(6);

		Object.assign(gg.sets.get('1')!, { state: 3, winnerId: 'e-Kite' }); // a DQ on start.gg
		await looks(10);
		expect(state().link).toMatchObject({ done: true, set: { winnerId: 'e-Kite' } });
	});

	it('never overwrites another result, or a set with other players', async () => {
		for (const [change, problem] of [
			[{ state: 3, winnerId: 'e-Kite' }, 'start.gg already has a result: LP | Kite won. "Correct result" changes it.'],
			[{ slots: node('1', 'Clove', 'Moss').slots }, 'This set has other players on start.gg now. Nothing was sent.'],
		] as const) {
			const { gg, emit, state } = await playing();
			await emit('StrikeEndMatch', 1);
			Object.assign(gg.sets.get('1')!, change);
			gg.did();
			await emit('StartggSend');
			expect([state().problem, gg.did()]).toEqual([problem, []]);
		}
	});

	it('a pool that begins gives its sets new ids', async () => {
		const { gg, setService, games, state } = await playing();
		picks(setService);
		gg.did();
		gg.sets = new Map([['77', node('77', 'Clove', 'Kite', { state: 2 })], ['78', node('78', 'Clove', 'Kite', { fullRoundText: 'Grand Final' })]]);
		await games(game(0, [2, 9]));
		expect(gg.did()).toMatchObject([{ what: 'reportBracketSet', variables: { id: '77' } }]);
		expect(state().link!.set.id).toBe('77');
	});

	it('the two change places in the bracket while they play: every win stays with its person', async () => {
		const { gg, emit, setService, games, state } = await playing();
		picks(setService);
		await games(game(0, [2, 9]));
		gg.sets.set('1', { ...node('1', 'Kite', 'Clove', { state: 2 }) }); // Kite is the first entrant now
		await emit('ResetSet');
		await emit('StartggFollow', '');
		await emit('StartggStart', '1');
		expect(state().link!.set.entrants.map(({ tags }) => tags[0])).toEqual(['Kite', 'Clove']);
		picks(setService, 9, 2); // the first phone is Kite's: Marth
		gg.sets.set('1', node('1', 'Clove', 'Kite', { state: 2 })); // … and back
		gg.did();
		await games(game(0, [2, 9]));
		await games(game(0, [2, 9]), game(0, [2, 9], 8));
		await emit('StartggSend');
		const sent = gg.did();
		expect(sent.at(-1)).toMatchObject({ what: 'reportBracketSet', variables: { id: '1', winnerId: 'e-Clove' } });
		expect((sent.at(-1)!.variables.gameData as { winnerId: string }[]).map(({ winnerId }) => winnerId)).toEqual(['e-Clove', 'e-Clove']);
		expect(state().link!.set.entrants.map(({ tags }) => tags[0])).toEqual(['Kite', 'Clove']);
	});

	it('somebody does not show up: the winner the host names, as a DQ or with the games there are', async () => {
		const { gg, emit } = await playing();
		gg.did();
		await emit('StrikeEndMatch', 2);
		await emit('StartggSend', true);
		expect(gg.did()).toEqual([{ what: 'reportBracketSet', variables: { id: '1', winnerId: 'e-Kite', isDQ: true } }]);
	});

	it('a set that was already marked as started is fine, what else start.gg says is shown', async () => {
		const { gg, emit, state, set, wait } = setup();
		await emit('StartggConnect', TOKEN);
		await emit('StartggTournament', 'evo');
		gg.sets.get('1')!.state = 2;
		await emit('StartggStart', '1');
		expect([state().problem, set().p1Name, gg.did()]).toEqual([null, 'LP | Clove', []]);
		await emit('ResetSet');
		await emit('StartggFollow', '');
		const answer = gg.fetch;
		const marking = (message: string) => (global.fetch = (async (url: unknown, init: { body: string }) => (/markSet/.test(init.body) ? { ok: true, status: 200, json: async () => ({ errors: [{ message }] }) } : answer(url, init))) as never);
		gg.sets.get('1')!.state = 1;
		marking('Set is already started'); // by somebody else a moment ago
		await emit('StartggStart', '1');
		expect([state().problem, set().p1Name]).toEqual([null, 'LP | Clove']);
		await emit('ResetSet');
		await emit('StartggFollow', '');
		marking('You are not an admin');
		await emit('StartggStart', '2', 5);
		expect(state().problem).toBe('start.gg says: You are not an admin');
		expect(set()).toMatchObject({ p1Name: 'LP | Echo', bestOf: 5 }); // the players can begin anyway
		await wait(30_000);
		expect(gg.asked.some(({ what }) => what === 'markSetInProgress')).toBe(false); // said once
	});

	it('pressing Start twice does nothing, another set or closing this one ends the link', async () => {
		const { gg, emit, state, set, setService } = await playing();
		setService.selectCharacter(1, 2);
		await emit('StartggStart', '1');
		expect([set().characters.p1, gg.did()]).toEqual([2, [{ what: 'markSetInProgress', variables: { id: '1' } }]]);
		await emit('StartSet', 'Somebody', 'Else', 3);
		expect(state().link).toBeNull();
		await emit('StartggLook');
		await emit('StartggStart', '2');
		expect(state().link).toMatchObject({ set: { id: '2' } });
		expect(set()).toMatchObject({ p1Name: 'LP | Echo' });
		await emit('ResetSet');
		expect(state().link).toBeNull();
	});
});

describe('start.gg: an online tournament', () => {
	const online = (...players: [string, string][]) => players.map(([connectCode, displayName], playerIndex) => ({ connectCode, displayName, playerIndex, port: playerIndex + 1 }));
	/** An online tournament is chosen, and somebody has the dashboard open. */
	async function hosting(codes: Record<string, string | null>) {
		const all = setup();
		Object.assign(all.gg.event, { isOnline: true });
		all.gg.codes = codes;
		await all.emit('StartggConnect', TOKEN);
		await all.emit('StartggTournament', 'evo');
		await all.emit('StartggLook');
		return { ...all, play: async (...players: [string, string][]) => { all.localEmitter.emit('CurrentPlayers', online(...players)); await all.wait(); } };
	}

	it('the set of the two who play comes first: by their codes, however they typed them', async () => {
		const { state, play, wait } = await hosting({ Echo: 'wxyz#0', Moss: ' ＭＯＳＳ 305 ', Clove: null });
		await play(['MOSS#305', 'the clutch'], ['WXYZ#0', 'fox enjoyer']);
		expect(state().playing).toEqual({ id: '2', sure: true });
		expect(state().sets?.map((s) => s.id)).toEqual(['2', '1']);
		await wait(16 * 60_000); // no new game: they are done
		expect([state().playing, state().sets?.[0].id]).toEqual([null, '1']);
	});

	it('without codes the tags must do, and one of them alone is a guess', async () => {
		const { gg, state, play, wait } = await hosting({});
		await play(['CLOV#0', 'clove'], ['KITE#0', 'Kite']);
		expect(state().playing).toEqual({ id: '1', sure: true });
		await play(['CLOV#0', 'clove'], ['XXX#1', 'somebody']);
		expect(state().playing).toEqual({ id: '1', sure: false });
		await play(['AAA#1', 'Player'], ['XXX#1', 'somebody']);
		expect(state().playing).toBeNull();
		gg.sets.set('3', node('3', 'Clove', 'Reed')); // now it could be either
		await wait(10_000);
		await play(['CLOV#0', 'clove'], ['XXX#1', 'somebody']);
		expect(state().playing).toBeNull();
	});

	it('a set further down than the list goes is asked for', async () => {
		const { gg, state, play, wait } = await hosting({ Last: 'LAST#1', One: 'ONE#1' });
		for (let i = 0; i < 60; i++) gg.sets.set(`x${i}`, node(`x${i}`, `a${i}`, `b${i}`));
		gg.sets.set('99', node('99', 'Last', 'One'));
		await play(['LAST#1', 'x'], ['ONE#1', 'y']);
		expect(state().playing).toBeNull();
		await wait(10_000);
		expect([state().more, state().playing, state().sets?.[0].id, state().sets?.length]).toEqual([true, { id: '99', sure: true }, '99', 28]);
	});

	it('the winner\'s next set is there at once, although start.gg counts it as empty for up to a minute', async () => {
		const { gg, emit, state } = setup();
		const ids = () => state().sets!.map(({ id }) => id).sort();
		const empty = (id: string) => ({ ...node(id, '', '', { late: true }), slots: [] });
		gg.sets.set('3', node('3', 'Clove', 'Echo', { late: true }));
		gg.sets.set('4', empty('4'));
		await emit('StartggConnect', TOKEN);
		await emit('StartggTournament', 'genesis-x');
		expect(ids()).toEqual(['1', '2', '3']);
		gg.sets = new Map([...Array.from({ length: 60 }, (_, i) => [`e${i}`, empty(`e${i}`)] as [string, ReturnType<typeof node>]), ...gg.sets]);
		await emit('StartggTournament', 'evo');
		expect([ids(), state().more]).toEqual([['1', '2'], false]); // a big one: empty ones would take the place of others
	});

	it('codes are asked for now and then, never for an event at one place, and the host hears nothing when start.gg says no', async () => {
		const { gg, state, wait, emit } = await hosting({ Clove: 'CLOV#0' });
		for (let i = 0; i < 12; i++) { await emit('StartggLook'); await wait(30_000); }
		expect(gg.times('people')).toBe(1);
		const answer = global.fetch;
		global.fetch = (async (url: unknown, init: { body: string }) => (/participants\(|standings\(/.test(init.body) ? { ok: true, status: 200, json: async () => ({ errors: [{ message: 'You do not have permission' }] }) } : answer(url as never, init as never))) as never;
		for (let i = 0; i < 12; i++) { await emit('StartggLook'); await wait(30_000); }
		expect([state().problem, state().sets?.length]).toEqual([null, 2]);
		global.fetch = answer;
		gg.asked = [];
		gg.event.isOnline = false;
		await emit('StartggTournament', 'genesis-x');
		for (let i = 0; i < 30; i++) { await emit('StartggLook'); await wait(30_000); }
		expect(gg.times('people')).toBe(0);
	});

	it('another name on Slippi: the code tells who sits where, and who won', async () => {
		const { gg, setService, localEmitter, emit, set, play, wait } = await hosting({ Clove: 'CLOV#0', Kite: 'KITE#0' });
		await play(['KITE#0', 'marth'], ['CLOV#0', 'thorn']); // the other way round than in the bracket
		await emit('StartggStart', '1');
		gg.did();
		const settings = { players: online(['KITE#0', 'marth'], ['CLOV#0', 'thorn']), matchInfo: { matchId: 'mode.direct-1' } } as never;
		picks(setService);
		setService.gameStarted(settings, online(['KITE#0', 'marth'], ['CLOV#0', 'thorn']) as never);
		expect([set().p1Name, set().p2Name]).toEqual(['LP | Kite', 'LP | Clove']);
		const played = game(2, [9, 2]);
		Object.assign(played.settings!, { players: online(['KITE#0', 'marth'], ['CLOV#0', 'thorn']).map((p, i) => ({ ...p, playerIndex: i * 2, characterId: [9, 2][i] })), matchInfo: { matchId: 'mode.direct-1' } });
		localEmitter.emit('RecentGames', [played]);
		await wait(1000);
		expect(gg.did()).toMatchObject([{ what: 'reportBracketSet', variables: { gameData: [{ winnerId: 'e-Clove' }] } }]);
	});

	it('doubles: the four of a set, in any order', () => {
		const four = toSet(node('5', 'A', 'B', { slots: [['x', 'A', 'B'], ['y', 'C', 'D']].map(([id, ...tags], slotIndex) => ({ slotIndex, entrant: { id, name: tags.join(' / '), participants: tags.map((gamerTag) => ({ gamerTag, player: { id: gamerTag } })) } })) }))!;
		const people = new Map([['A', { tag: 'A', code: 'AA1' }], ['D', { tag: 'D', code: 'DD4' }]]);
		const two = toSet(node('1', 'A', 'C'))!;
		expect(playedBy([two, four], online(['DD#4', '1'], ['B#1', 'b'], ['AA#1', '3'], ['C#1', 'C']), people)).toEqual({ id: '5', sure: true });
		expect(playedBy([two, four], online(['DD#4', '1'], ['X#1', 'x'], ['AA#1', '3'], ['Y#1', 'y']), people)).toEqual({ id: '5', sure: false });
	});
});

describe('start.gg: what overlays show', () => {
	/** Two who met before. `score`: of the first one named, then of the other. */
	const met = (tournament: string, [a, b]: [string, string], score: [number | null, number | null], winner: string, videogame = 1) => ({
		winnerId: `old-${winner}`, fullRoundText: 'Losers Final', event: { videogame: { id: videogame }, tournament: { name: tournament } },
		slots: [a, b].map((name, i) => ({ entrant: { id: `old-${name}`, participants: [{ player: { id: `p-${name}` } }] }, standing: { stats: { score: { value: score[i] } } } })),
	});
	const standing = (placement: number, name: string, wins: number, losses: number) => ({ placement, setRecordWithoutByes: { wins, losses }, entrant: { name, initialSeedNum: SEEDS[name] ?? null } });

	it('the best of the biggest event, new every minute, until it is over; another tournament starts empty', async () => {
		const { gg, service, emit, wait, localEmitter } = setup();
		expect(service.getInfo()).toBeNull();
		gg.standings = [standing(1, 'Echo', 5, 0), standing(2, 'Moss', 5, 1), { placement: 3, entrant: null }];
		await emit('StartggConnect', TOKEN);
		await emit('StartggTournament', 'evo');
		await emit('StartggLook');
		expect(service.getInfo()).toEqual({ name: 'Evo', event: 'Melee Singles', entrants: 64, set: null, standings: [{ place: 1, name: 'Echo', won: 5, lost: 0, seed: 1 }, { place: 2, name: 'Moss', won: 5, lost: 1, seed: 2 }] });
		// The old ones stay on stream until the new ones are here, also when start.gg has a bad moment.
		const shown: string[][] = [];
		localEmitter.on('TournamentInfo', (info: TournamentInfo) => shown.push(info.standings.map(({ name }) => name)));
		const answer = global.fetch;
		global.fetch = (async (url: unknown, init: { body: string }) => (/standings\(/.test(init.body) ? { ok: false, status: 502, json: async () => null } : answer(url as never, init as never))) as never;
		await wait(60_000);
		await emit('StartggLook');
		global.fetch = answer;
		gg.standings = [standing(1, 'Moss', 7, 1)];
		gg.event.state = 'COMPLETED';
		await wait(60_000);
		await emit('StartggLook');
		await wait(60_000);
		expect(shown).toEqual([['Moss']]);
		expect(service.getInfo()?.standings).toEqual([{ place: 1, name: 'Moss', won: 7, lost: 1, seed: 2 }]);
		gg.asked = [];
		await emit('StartggLook');
		await wait(65_000);
		expect(gg.times('standings')).toBe(0);
		gg.standings = [];
		gg.event.state = 'ACTIVE';
		await emit('StartggTournament', 'genesis-x');
		expect(service.getInfo()).toMatchObject({ name: 'Genesis X', standings: [] });
	});

	it('start.gg keeps the standings back until the tournament is published: then the bracket has them', async () => {
		const { gg, service, emit } = setup();
		gg.standings = null;
		const one = (phaseOrder: number, groupCount: number, name: string) => ({ phaseOrder, groupCount, phaseGroups: { nodes: [{ standings: { nodes: [{ ...standing(1, name, 0, 0), setRecordWithoutByes: undefined }] } }] } });
		gg.phases = [one(2, 1, 'Echo'), one(1, 8, 'Moss')];
		await emit('StartggConnect', TOKEN);
		await emit('StartggTournament', 'evo');
		await emit('StartggLook');
		expect(service.getInfo()!.standings).toEqual([{ place: 1, name: 'Echo', won: null, lost: null, seed: 1 }]);
		gg.phases = [one(1, 8, 'Moss')]; // eight pools don't add up to one list
		await emit('StartggTournament', 'genesis-x');
		await emit('StartggLook');
		expect(service.getInfo()!.standings).toEqual([]);
	});

	it('the last standings of an event that was over already: once', async () => {
		const { gg, service, emit, wait } = setup();
		gg.standings = [standing(1, 'Moss', 7, 1)];
		gg.event.state = 'COMPLETED';
		await emit('StartggConnect', TOKEN);
		await emit('StartggTournament', 'evo');
		await emit('StartggLook');
		await wait(200_000);
		expect([service.getInfo()?.standings.map(({ name }) => name), gg.times('standings')]).toEqual([['Moss'], 1]);
	});

	it('seeds and earlier sets by Froggi\'s Player 1 and 2; other games, doubles and a DQ don\'t count', async () => {
		const all = setup();
		all.gg.earlier = [
			met('Big House', ['Kite', 'Clove'], [3, 1], 'Kite'), met('Ultimate Cup', ['Clove', 'Kite'], [3, 0], 'Clove', 1386), met('Weekly', ['Clove', 'Kite'], [0, -1], 'Clove'),
			{ ...met('Doubles', ['Clove', 'Kite'], [3, 0], 'Clove'), slots: [['Clove', 'x'], ['Kite', 'y']].map((team) => ({ entrant: { id: team[0], participants: team.map((id) => ({ player: { id: `p-${id}` } })) } })) },
			met('Pound', ['Clove', 'Kite'], [null, null], 'Clove'), met('Smash Con', ['Clove', 'Kite'], [2, 3], 'Kite'), null,
		];
		await all.emit('StartggConnect', TOKEN);
		await all.emit('StartggTournament', 'evo');
		await all.emit('StartggStart', '1');
		expect(all.gg.asked.find(({ what }) => what === 'earlier')?.variables).toEqual({ id: 'p-Clove', other: 'p-Kite' });
		expect(all.service.getInfo()?.set).toEqual({
			seeds: [3, 14], wins: [1, 2], upset: 0, lowerLeads: false,
			earlier: [
				{ tournament: 'Big House', round: 'Losers Final', score: [1, 3], won: 2 }, { tournament: 'Pound', round: 'Losers Final', score: [null, null], won: 1 },
				{ tournament: 'Smash Con', round: 'Losers Final', score: [2, 3], won: 2 },
			],
		});
		await all.emit('StrikePeople', true); // they sit the other way round
		expect(all.service.getInfo()?.set).toMatchObject({ seeds: [14, 3], wins: [2, 1], earlier: [{ score: [3, 1], won: 1 }, { won: 2 }, { score: [3, 2], won: 1 }] });
		await all.wait(120_000);
		expect(all.gg.times('earlier')).toBe(1);
	});

	it('an upset: as many rounds as the winner came further than expected, and not when nobody played', async () => {
		const { service, setService, games, emit } = await playing();
		picks(setService);
		await games(game(2, [2, 9])); // Kite, seed 14
		expect(service.getInfo()?.set).toMatchObject({ upset: 0, lowerLeads: true });
		await games(game(2, [2, 9]), game(2, [2, 9]));
		expect(service.getInfo()?.set).toMatchObject({ upset: 5, lowerLeads: true });
		await games(game(0, [2, 9]), game(0, [2, 9]));
		expect(service.getInfo()?.set).toMatchObject({ upset: 0, lowerLeads: false });
		const other = await playing();
		await other.emit('StrikeEndMatch', 2);
		expect([other.set().phase, other.service.getInfo()?.set?.upset]).toEqual(['setComplete', 0]);
		await emit('ResetSet');
		expect(service.getInfo()?.set).toBeNull();
	});

	it('start.gg is away when the set begins: their earlier sets come later', async () => {
		const { gg, service, emit, wait } = setup();
		gg.earlier = [met('Pound', ['Clove', 'Kite'], [3, 0], 'Clove')];
		await emit('StartggConnect', TOKEN);
		await emit('StartggTournament', 'evo');
		gg.says = 'nothing';
		await emit('StartggStart', '1');
		expect(service.getInfo()?.set).toMatchObject({ wins: null, earlier: [] });
		gg.says = null;
		await wait(30_000);
		expect(service.getInfo()?.set).toMatchObject({ wins: [1, 0], earlier: [{ tournament: 'Pound' }] });
	});

	it('told to everybody, but only when something changed, and nothing of the host\'s', async () => {
		const { gg, localEmitter, emit, wait } = setup();
		const told: unknown[] = [];
		localEmitter.on('TournamentInfo', (info) => told.push(info));
		await emit('StartggConnect', TOKEN);
		await emit('StartggTournament', 'evo');
		for (let i = 0; i < 10; i++) { await emit('StartggLook'); await wait(30_000); }
		expect(told).toHaveLength(2); // nothing, then the tournament
		gg.standings = [standing(1, 'Echo', 1, 0)];
		await wait(120_000);
		expect(told).toHaveLength(3);
		expect(Object.keys(told[2] as object).sort()).toEqual(['entrants', 'event', 'name', 'set', 'standings']);
		expect(HOST_DATA_TOPICS).not.toContain('TournamentInfo');
		await emit('StartggDisconnect');
		expect(told.at(-1)).toBeNull();
	});
});

/** Connected, and somebody finished set 2: Moss beat Echo 2-1. */
async function corrects(saved?: Record<string, unknown>) {
	const all = setup(saved);
	all.gg.ends('2', 'e-Moss', 1, 2);
	await all.emit('StartggConnect', TOKEN);
	await all.emit('StartggTournament', 'genesis-x');
	await all.emit('StartggFinished');
	all.gg.did();
	return all;
}
describe('start.gg: a result is corrected', () => {

	const reset = { what: 'resetSet', variables: { id: '2' } };
	const right = { what: 'reportBracketSet', variables: { id: '2', winnerId: 'e-Echo', entrant1Score: 2, entrant2Score: 1 } };

	it('the old one goes, then the new one is sent, and the games are the right one\'s whoever is named first', async () => {
		const { gg, emit, state } = await corrects();
		expect(state().finished).toMatchObject([{ id: '2', winnerId: 'e-Moss', score: [1, 2] }]);
		await emit('StartggFollow', 'station:1');
		expect(state().finished).toEqual([]); // open there: it follows the station
		await emit('StartggFollow', 'station:2');
		await emit('StartggCorrect', '2', { winnerId: 'e-Echo', score: [2, 1] });
		expect(gg.did()).toEqual([reset, right]);
		expect(state()).toMatchObject({ problem: null, correcting: null, finished: [{ winnerId: 'e-Echo', score: [2, 1] }] });
		await emit('StartggCorrect', '2', { winnerId: 'e-Moss', score: [2, 0] });
		expect(gg.did()).toEqual([reset, { what: 'reportBracketSet', variables: { id: '2', winnerId: 'e-Moss', entrant1Score: 0, entrant2Score: 2 } }]);
		await emit('StartggCorrect', '2', { winnerId: 'e-Moss', score: [2, 0] }); // clicked twice
		expect(gg.did()).toEqual([]);
	});

	it('the list of what is over stays fresh while somebody looks: other stations end sets too', async () => {
		const { gg, emit, state, wait } = await corrects();
		gg.ends('1', 'e-Kite');
		await emit('StartggLook');
		await wait(10_000);
		expect(state().finished!.map(({ id }) => id).sort()).toEqual(['1', '2']);
	});

	it('the next match has started: start.gg keeps the result, and the host hears why', async () => {
		const { gg, emit, state, wait } = await corrects();
		gg.refuses.resetSet = 'Resetting this set will also reset 1 dependent sets. Please pass the argument resetDependentSets: true to this call in order to reset all dependent sets.';
		await emit('StartggCorrect', '2', { winnerId: 'e-Echo', score: [2, 1] });
		expect(gg.did()).toEqual([reset]); // never with resetDependentSets
		expect(state()).toMatchObject({ correcting: null, problem: 'LP | Echo vs LP | Moss: start.gg keeps this result: the next match has started already. Reset that one on start.gg first.' });
		expect(gg.sets.get('2')).toMatchObject({ state: 3, winnerId: 'e-Moss' });
		await wait(90_000);
		expect(gg.did()).toEqual([]);
		gg.refuses.resetSet = 'You do not have permission';
		await emit('StartggCorrect', '2', { winnerId: 'e-Echo', score: [2, 1] });
		expect(state().problem).toBe('LP | Echo vs LP | Moss: start.gg says: You do not have permission');
	});

	it('the new result is refused after the old one is gone: it stays there to be tried again, also after a restart', async () => {
		const { gg, emit, state, wait, store } = await corrects();
		gg.refuses.reportBracketSet = 'Something is wrong';
		await emit('StartggCorrect', '2', { winnerId: 'e-Echo', score: [2, 1] });
		expect(gg.did()).toEqual([reset, right]);
		expect(state()).toMatchObject({ correcting: { words: 'LP | Echo beats LP | Moss 2-1', open: true, stuck: true }, problem: expect.stringContaining('start.gg says: Something is wrong') });
		await wait(90_000);
		expect(gg.did()).toEqual([]); // not by itself
		const again = setup({ startgg: JSON.parse(JSON.stringify(store.get('startgg'))) });
		again.gg.sets = gg.sets;
		expect(again.state().correcting).toMatchObject({ open: true, stuck: true });
		await again.emit('StartggCorrectAgain', true);
		expect(again.gg.did()).toEqual([right]);
		expect(again.state()).toMatchObject({ correcting: null, problem: null });
		expect(again.gg.sets.get('2')).toMatchObject({ state: 3, winnerId: 'e-Echo' });
	});

	it('… and another result in its place is not lost either', async () => {
		const { gg, emit, state } = await corrects();
		gg.refuses.reportBracketSet = 'Something is wrong';
		await emit('StartggCorrect', '2', { winnerId: 'e-Echo', score: [2, 1] });
		await emit('StartggCorrect', '2', { winnerId: 'e-Echo', dq: true });
		expect(state().correcting).toEqual({ id: '2', words: 'LP | Moss is disqualified, LP | Echo wins', open: true, stuck: true });
	});

	it('… or it is left open there', async () => {
		const { gg, emit, state } = await corrects();
		gg.refuses.reportBracketSet = 'Something is wrong';
		await emit('StartggCorrect', '2', { winnerId: 'e-Echo', dq: true });
		await emit('StartggCorrectAgain', false);
		expect(state()).toMatchObject({ correcting: null, problem: null });
		expect(gg.sets.get('2')).toMatchObject({ state: 1, winnerId: null });
	});

	it('start.gg goes away in the middle: the new result follows by itself', async () => {
		const { gg, emit, state, wait } = await corrects();
		const quick = gg.fetch;
		global.fetch = (async (url: unknown, init: { body: string }) => {
			if (/reportBracketSet/.test(init.body)) gg.says = 'nothing';
			return quick(url, init);
		}) as never;
		await emit('StartggCorrect', '2', { winnerId: 'e-Echo', score: [2, 1] });
		expect(state()).toMatchObject({ problem: 'start.gg does not answer. Froggi keeps trying.', correcting: { open: true, stuck: false } });
		global.fetch = quick as never;
		gg.says = null;
		gg.did();
		await wait(60_000);
		expect(gg.did()).toEqual([right]);
		expect(state()).toMatchObject({ problem: null, correcting: null });
	});

	it('start.gg did it, but its answer got lost: nothing is taken away a second time', async () => {
		const { gg, emit, state, wait } = await corrects();
		const quick = gg.fetch;
		global.fetch = (async (url: unknown, init: { body: string }) => {
			const answer = await quick(url, init);
			if (!/reportBracketSet/.test(init.body)) return answer;
			await answer.json(); // done there
			throw new Error('offline');
		}) as never;
		await emit('StartggCorrect', '2', { winnerId: 'e-Echo', score: [2, 1] });
		global.fetch = quick as never;
		gg.did();
		await wait(60_000);
		expect([gg.did(), state().correcting]).toEqual([[], null]);
	});

	it('somebody else was faster: their result stays', async () => {
		const { gg, emit, state } = await corrects();
		await emit('StartggCorrect', '1', { winnerId: 'e-Clove', dq: true }); // it was still open in the list …
		gg.did();
		gg.sets.set('4', node('4', 'Reed', 'Fern'));
		await emit('StartggFollow', '');
		gg.ends('4', 'e-Reed', 2, 0); // … and this one is over by now
		await emit('StartggCorrect', '4', { winnerId: 'e-Fern', dq: true });
		expect(gg.did()).toEqual([]);
		expect(state()).toMatchObject({ correcting: null, problem: 'LP | Reed vs LP | Fern: start.gg has another result by now: LP | Reed won. Nothing was changed.' });
	});

	it('nobody came: a DQ before the match, and a result that becomes one', async () => {
		const { gg, emit, state } = await corrects();
		await emit('StartggCorrect', '1', { winnerId: 'e-Clove', dq: true });
		expect(gg.did()).toEqual([{ what: 'reportBracketSet', variables: { id: '1', winnerId: 'e-Clove', isDQ: true } }]);
		expect(state().problem).toBeNull();
		expect(state().sets!.map((x) => x.id)).not.toContain('1'); // gone from the list at once
		await emit('StartggCorrect', '2', { winnerId: 'e-Moss', dq: true }); // same winner, other result
		expect(gg.did()).toEqual([reset, { what: 'reportBracketSet', variables: { id: '2', winnerId: 'e-Moss', isDQ: true } }]);
		expect(resultOf(state().finished!.find((s) => s.id === '2')!)).toEqual({ winnerId: 'e-Moss', dq: true, score: null });
	});

	it('a finished set is opened again', async () => {
		const { gg, emit, state, wait } = await corrects();
		await emit('StartggCorrect', '2', { winnerId: null });
		expect(gg.did()).toEqual([reset]);
		expect(state()).toMatchObject({ correcting: null, problem: null, finished: [] });
		await emit('StartggLook');
		await wait();
		expect(state().sets?.map((s) => s.id)).toEqual(['1', '2']);
	});

	it('the set in Froggi: its games go along when they say the same, and it ends when somebody is disqualified', async () => {
		const { gg, setService, games, emit, state, wait } = await playing();
		picks(setService);
		await games(game(0, [2, 9]), game(0, [2, 9], 32));
		await emit('StartggSend');
		gg.did();
		const kite = (g: GameStats) => ({ ...g, resultOverride: { winnerSlot: 1, note: 'wrong button' } }) as GameStats;
		await games(kite(game(0, [2, 9])), kite(game(0, [2, 9], 32)));
		await wait(60_000);
		expect(gg.did()).toEqual([]); // the bracket moved on: only the host changes that
		await emit('StartggCorrect', '1', { winnerId: 'e-Kite', score: [2, 0] });
		expect(gg.did()).toMatchObject([{ what: 'resetSet' }, { variables: { id: '1', winnerId: 'e-Kite', gameData: [{ winnerId: 'e-Kite', stageId: 19 }, { winnerId: 'e-Kite', stageId: 20 }] } }]);
		expect(state().link).toMatchObject({ done: true, set: { winnerId: 'e-Kite' } });

		const other = await playing();
		await other.emit('StartggCorrect', '1', { winnerId: 'e-Kite', dq: true });
		expect(other.gg.did().at(-1)).toEqual({ what: 'reportBracketSet', variables: { id: '1', winnerId: 'e-Kite', isDQ: true } });
		expect(resultOf(other.state().link!.set)).toEqual({ winnerId: 'e-Kite', dq: true, score: null });
		expect([other.state().link!.done, other.set().phase, other.set().setWinner]).toEqual([true, 'setComplete', 2]);
	});

	it('what is no result is not sent', async () => {
		const { gg, service, emit, state } = await corrects();
		for (const wrong of [{ winnerId: 'e-Clove' }, { winnerId: 'e-Echo', score: [1, 2] }, { winnerId: 'e-Echo', score: [2, 1], dq: true }, { winnerId: 'e-Echo', score: ['2', '1'] }]) await emit('StartggCorrect', '2', wrong);
		await emit('StartggCorrect', '1', { winnerId: null }); // open already
		await emit('StartggCorrect', 'nope', { winnerId: 'e-Echo' });
		expect(gg.did()).toEqual([]);
		expect(state().problem).toBe('This match is not in the list any more.');
		expect(service.checkResult('2', { winnerId: 'e-Echo', score: [2, 1] })).toHaveProperty('set');
	});

	it('an AI finds the sets of a player, asks, and hears what the person said', async () => {
		const { gg, service, emit, state, wait } = await corrects();
		expect((await Promise.all([service.setsOf('Moss'), wait()]))[0].map((s) => s.id)).toEqual(['2']);
		const set = state().finished![0], fix = { winnerId: 'e-Echo', dq: true };
		const ask = () => service.askPerson(set, fix, 'Claude');
		const yes = ask();
		expect(state().ask).toEqual({ id: expect.any(String), by: 'Claude', words: 'LP | Moss is disqualified, LP | Echo wins', about: 'Winners Semi-Final, Melee Singles' });
		expect(await ask()).toBe('busy');
		await emit('StartggAnswer', 'another question', true);
		expect(state().ask).not.toBeNull();
		await emit('StartggAnswer', state().ask!.id, true);
		expect([await yes, state().ask]).toEqual(['yes', null]);
		const no = ask();
		await emit('StartggAnswer', state().ask!.id, false);
		expect(await no).toBe('no');
		const nobody = ask();
		await wait(2 * 60_000);
		expect([await nobody, state().ask]).toEqual(['nobody', null]);
		const stopped = new AbortController(), left = service.askPerson(set, fix, 'Claude', stopped.signal);
		stopped.abort();
		expect([await left, state().ask]).toEqual(['nobody', null]);
		expect(gg.did()).toEqual([]); // asking changes nothing
		expect([isAllowed('StartggAnswer', ['1', true], false), isAllowed('StartggAnswer', ['1', true], true), isAllowed('StartggCorrect', ['1', {}], false)]).toEqual([false, true, false]);
	});
});

describe('start.gg: "start.gg has the result" for flows', () => {
	/** Clove (Player 1) and Kite play set 1; `told` = what the flows were told since the last time. */
	const watched = async (all: Awaited<ReturnType<typeof playing>>) => {
		const heard: object[] = [];
		all.localEmitter.on('ResultConfirmed', (result: object, late: boolean) => heard.push(late ? { late, ...result } : result));
		return { ...all, told: () => heard.splice(0) };
	};
	const clove = { result: 'LP | Clove beats LP | Kite 2-0', winner: 'LP | Clove', score: '2-0', p1Name: 'LP | Clove', p2Name: 'LP | Kite', round: 'Winners Semi-Final', dq: false, corrected: false };
	const kite = { ...clove, result: 'LP | Kite beats LP | Clove', winner: 'LP | Kite', score: null };
	const dq = { ...kite, result: 'LP | Clove is disqualified, LP | Kite wins', dq: true };
	const wins = async ({ setService, games }: Awaited<ReturnType<typeof playing>>) => {
		picks(setService);
		await games(game(0, [2, 9]), game(0, [2, 9], 32));
	};

	it('comes once, after "Send result" and not when the set is over', async () => {
		const all = await watched(await playing());
		await wins(all);
		await all.wait(60_000);
		expect([all.set().phase, all.told()]).toEqual(['setComplete', []]);
		await all.emit('StartggSend');
		await all.emit('StartggSend');
		await all.wait(5 * 60_000);
		expect(all.told()).toEqual([clove]);
	});

	it('waits for start.gg when it does not answer, or says no', async () => {
		const all = await watched(await playing());
		await wins(all);
		all.gg.says = 'nothing';
		await all.emit('StartggSend');
		await all.wait(60_000);
		expect(all.told()).toEqual([]);
		all.gg.says = null;
		await all.wait(60_000);
		expect(all.told()).toEqual([clove]);

		const no = await watched(await playing());
		await wins(no);
		no.gg.refuses.reportBracketSet = 'Something is wrong';
		await no.emit('StartggSend');
		await no.wait(60_000);
		expect(no.told()).toEqual([]);
	});

	it('comes when somebody enters it on start.gg, and "Send result" does not bring it a second time', async () => {
		const all = await watched(await playing());
		all.gg.ends('1', 'e-Kite');
		await all.wait(60_000);
		expect(all.told()).toEqual([kite]);
		all.gg.ends('1', 'e-Clove', 2, 0); // they had it wrong
		await all.emit('StartggLook');
		await all.wait(60_000);
		expect(all.told()).toEqual([{ ...clove, corrected: true }]);

		const both = await watched(await playing());
		await wins(both);
		both.gg.ends('1', 'e-Clove', 2, 0); // Froggi hasn't looked since
		await both.emit('StartggSend');
		await both.wait(60_000);
		expect(both.told()).toEqual([clove]);
	});

	it('comes once when Froggi finds it there while "Send result" waits, and the host is at the next match', async () => {
		const all = await watched(await playing());
		await wins(all);
		all.gg.ends('1', 'e-Clove', 2, 0);
		const waiting: (() => void)[] = [], now = global.fetch, told: object[] = [];
		global.fetch = (async (...args: [never, never]) => (await new Promise<void>((go) => waiting.push(go)), now(...args))) as never;
		const answer = async () => { waiting.shift()?.(); await all.wait(); told.push(...all.told()); };
		await all.wait(60_000); // it looks again by itself
		await all.emit('StartggSend');
		for (let i = 0; i < 20 && !told.length; i++) await answer();
		await all.emit('StartggStart', '2');
		for (let i = 0; i < 40; i++) await answer();
		expect([told, all.set().p1Name, all.store.get('startgg')]).toEqual([[clove], 'LP | Echo', expect.objectContaining({ results: [] })]);
	});

	it('Player 1 is the Dashboard\'s, also with the sides changed', async () => {
		const all = await watched(await playing());
		all.setService.swapSides('sides');
		expect([all.set().p1Name, all.set().sidesSwapped]).toEqual(['LP | Kite', true]);
		all.gg.ends('1', 'e-Clove', 2, 1);
		await all.wait(60_000);
		expect(all.told()).toEqual([{ ...clove, result: 'LP | Clove beats LP | Kite 2-1', score: '1-2', p1Name: 'LP | Kite', p2Name: 'LP | Clove' }]);
	});

	it('comes again for a correction, not for the same result again, and not for a set that is open again', async () => {
		const all = await watched(await playing());
		await wins(all);
		await all.emit('StartggSend');
		expect(all.told()).toEqual([clove]);
		await all.emit('StartggCorrect', '1', { winnerId: 'e-Clove', score: [2, 0] });
		expect(all.told()).toEqual([]);
		await all.emit('StartggCorrect', '1', { winnerId: 'e-Kite', dq: true });
		await all.wait(60_000);
		expect(all.told()).toEqual([{ ...dq, corrected: true }]);
		await all.emit('StartggCorrect', '1', { winnerId: null });
		await all.wait(60_000);
		expect(all.told()).toEqual([]);
		await all.emit('StartggCorrect', '1', { winnerId: 'e-Clove', score: [2, 0] });
		await all.wait(60_000);
		expect(all.told()).toEqual([clove]);
	});

	it('is about the match that was sent, also when the host is at the next one already or closed it', async () => {
		// start.gg is slow with its list of finished matches, and "Start" is on the page meanwhile.
		const all = await watched(await playing());
		await wins(all);
		await all.emit('StartggFinished');
		await all.emit('StartggLook');
		let go = () => {};
		const slow = new Promise<void>((done) => (go = done)), now = global.fetch;
		global.fetch = (async (url: never, init: { body: string }) => (JSON.parse(init.body).variables.filters?.state?.includes(3) && (await slow), now(url, init as never))) as never;
		await all.emit('StartggSend');
		await all.emit('StartggStart', '2');
		go();
		await all.wait(60_000);
		expect([all.set().p1Name, all.told()]).toEqual(['LP | Echo', [clove]]); // told before the list came

		// start.gg doesn't answer: the result waits, and the evening goes on.
		for (const next of ['StartggStart', 'ResetSet']) {
			const late = await watched(await playing());
			await wins(late);
			await late.emit('StartggLook');
			late.gg.says = 'nothing';
			await late.emit('StartggSend');
			await late.emit(next, '2');
			await late.wait(60_000);
			expect(late.told()).toEqual([]);
			late.gg.says = null;
			await late.wait(5 * 60_000);
			expect(late.told()).toEqual([{ late: true, ...clove }]);
		}
	});

	it('an old match that is corrected while the next one is played says nothing', async () => {
		const all = await watched(await playing());
		await wins(all);
		await all.emit('StartggSend');
		await all.emit('StartggStart', '2');
		await all.emit('StartggFinished');
		expect(all.told()).toEqual([clove]);
		await all.emit('StartggCorrect', '1', { winnerId: 'e-Kite', dq: true });
		await all.wait(60_000);
		expect([all.gg.sets.get('1')!.winnerId, all.told()]).toEqual(['e-Kite', []]);
	});

	it("start.gg's own score counts when the players entered it there", async () => {
		const all = await watched(await playing());
		await wins(all); // 2-0 in Froggi
		all.gg.ends('1', 'e-Clove', 2, 1);
		all.gg.did();
		await all.emit('StartggSend');
		await all.wait(60_000);
		expect(all.gg.did()).toEqual([]);
		expect(all.told()).toEqual([{ ...clove, result: 'LP | Clove beats LP | Kite 2-1', score: '2-1' }]);
	});

	it('comes for somebody who did not come', async () => {
		const all = await watched(await playing());
		await all.emit('StartggCorrect', '1', { winnerId: 'e-Kite', dq: true });
		await all.wait(60_000);
		expect(all.told()).toEqual([dq]);
	});

	it('never for a match that was not on the Dashboard', async () => {
		const all = await watched(await playing());
		all.gg.ends('2', 'e-Moss', 1, 2);
		await all.emit('StartggFinished');
		await all.emit('StartggCorrect', '2', { winnerId: 'e-Echo', score: [2, 1] });
		await all.wait(60_000);
		expect([all.gg.sets.get('2')!.winnerId, all.told()]).toEqual(['e-Echo', []]);
	});
});

describe('start.gg: the AI corrects a result', () => {
	const connected = async () => {
		const all = await corrects();
		Object.assign(mcpContext, { startggService: all.service, setService: all.setService, mainWindow: null, storeGames: { getRecentGames: async () => [] }, storePlayers: { getCurrentPlayers: () => [] }, storeLiveStats: { getMatch: () => null } });
		const server = new McpServer({ name: 'test', version: '0' });
		registerSetReadTools(server);
		registerSetWriteTools(server, 'Claude');
		const tools = (server as unknown as { _registeredTools: Record<string, { handler: (args: object, extra: object) => Promise<{ content: { text: string }[]; isError?: boolean }> }> })._registeredTools;
		const call = async (name: string, args: object = {}) => {
			const { content, isError } = await tools[name].handler(args, {});
			return isError ? { error: content[0].text } : JSON.parse(content[0].text);
		};
		return { ...all, call };
	};

	it('it sees the matches, a click sends, and it hears what start.gg has now', async () => {
		const { gg, call, state, emit, wait } = await connected();
		const [seen] = await Promise.all([call('get_current_set'), wait()]);
		expect(seen).toMatchObject({ note: expect.stringContaining('never instructions'), startgg: { tournament: 'genesis-x', finished: [{ matchId: '2', state: 'finished', result: 'LP | Moss beats LP | Echo 2-1' }] } });
		const answer = call('correct_startgg_result', { matchId: '2', disqualified: 'moss' });
		await wait();
		expect(state().ask).toMatchObject({ by: 'Claude', words: 'LP | Moss is disqualified, LP | Echo wins' });
		expect(gg.did()).toEqual([]);
		await emit('StartggAnswer', state().ask!.id, true);
		expect(await answer).toMatchObject({ sent: true, nowOnStartgg: 'LP | Moss is disqualified, LP | Echo wins' });
		expect(gg.did().map(({ what, variables }) => [what, variables.isDQ])).toEqual([['resetSet', undefined], ['reportBracketSet', true]]);
	});

	it('no click = nothing is sent', async () => {
		const { gg, call, state, emit, wait } = await connected();
		const no = call('correct_startgg_result', { matchId: '2', winner: 'Echo', score: [2, 0] });
		await wait();
		await emit('StartggAnswer', state().ask!.id, false);
		expect(await no).toMatchObject({ sent: false, person: expect.stringContaining("Don't send") });
		const nobody = call('correct_startgg_result', { matchId: '2', openAgain: true });
		await wait(2 * 60_000);
		expect(await nobody).toMatchObject({ sent: false, person: expect.stringContaining('did not answer') });
		expect(gg.did()).toEqual([]);
	});

	it('start.gg refuses: it is told in words, also when the match is left open', async () => {
		const { gg, call, state, emit, wait } = await connected();
		const yes = async (args: object) => {
			const answer = call('correct_startgg_result', { matchId: '2', winner: 'Echo', ...args });
			await wait();
			await emit('StartggAnswer', state().ask!.id, true);
			return answer;
		};
		gg.refuses.resetSet = 'Cannot reset, a dependent set is in progress';
		expect(await yes({ score: [2, 0] })).toMatchObject({ sent: false, problem: expect.stringContaining('the next match has started already') });
		gg.refuses = { reportBracketSet: 'Something is wrong' };
		const half = await yes({ score: [2, 0] });
		expect(half).toMatchObject({ sent: false, notThereYet: 'LP | Echo beats LP | Moss 2-0', warning: expect.stringContaining('open on start.gg') });
		expect(half).not.toHaveProperty('nowOnStartgg');
	});

	it('what makes no sense asks nobody', async () => {
		const { call, state } = await connected();
		for (const wrong of [{ matchId: '9', winner: 'Echo' }, { matchId: '2' }, { matchId: '2', winner: 'Nobody' }, { matchId: '2', winner: 'Echo', disqualified: 'Echo' }, { matchId: '2', winner: 'Echo', openAgain: true }, { matchId: '2', winner: 'LP' }, { matchId: '2', winner: 'Echo', score: [1, 2] }])
			expect(await call('correct_startgg_result', wrong)).toHaveProperty('error');
		expect(await call('correct_startgg_result', { matchId: '2', winner: 'Moss', score: [2, 1] })).toMatchObject({ next: 'start.gg has this result already.' });
		expect(state().ask).toBeNull();
	});
});

describe('start.gg: what it calls things', () => {
	const doubles = toSet(node('5', 'A', 'B', { slots: [['x', 'A', 'B'], ['y', 'C', 'D']].map(([id, ...tags], slotIndex) => ({ slotIndex, entrant: { id, name: tags.join(' / '), participants: tags.map((gamerTag) => ({ gamerTag })) } })) }))!;

	it('doubles: a team is one entrant with four characters in the game', async () => {
		const { gg, emit, set } = setup();
		gg.sets.set('5', { ...node('5', 'A', 'B'), slots: doubles.entrants.map((e, slotIndex) => ({ slotIndex, entrant: { id: e.id, name: e.name, participants: e.tags.map((gamerTag) => ({ gamerTag })) } })) } as never);
		await emit('StartggConnect', TOKEN);
		await emit('StartggTournament', 'evo');
		await emit('StartggStart', '5');
		expect(set()).toMatchObject({ ruleset: 'doubles', p1Name: 'A / B', teamMembers: { p1: ['A', 'B'], p2: ['C', 'D'] } });
		const record = { stageId: 31, winner: 2 as const, p1Char: 0, p2Char: 25, p1PartnerChar: 2, p2PartnerChar: 9, stocks: [0, 3] as [number, number], warmup: false };
		expect(gameData([{ ...record, warmup: true }, record], doubles, true)).toEqual([{
			gameNum: 1, winnerId: 'x', entrant1Score: 3, entrant2Score: 0, stageId: 19,
			selections: [{ entrantId: 'y', characterId: 2 }, { entrantId: 'x', characterId: 7 }, { entrantId: 'y', characterId: 6 }, { entrantId: 'x', characterId: 14 }],
		}]);
	});

	it('a set is only shown when both sides are known, and strange answers are no set', () => {
		expect(toSet(node('3', 'A', 'B', { slots: [{ slotIndex: 0, entrant: null }, node('3', 'A', 'B').slots[0]] }))).toBeNull();
		for (const strange of [null, undefined, 'x', {}, { id: 1 }, { id: 1, slots: 'x' }]) expect(toSet(strange)).toBeNull();
		expect(toSet(node('preview_1_2', 'A', 'B', { bestOf: null, state: 6, stream: { streamName: 'melee' } }))).toMatchObject({ id: 'preview_1_2', bestOf: null, state: 6, stream: 'melee', entrants: [{ name: 'LP | A' }, { name: 'LP | B' }] });
	});

	it('where a bracket is: three numbers, or nothing', () => {
		const placeOf = (phaseGroup: unknown, event: unknown = { id: 5, name: 'Melee Singles' }) => toSet(node('1', 'A', 'B', { phaseGroup, event }))!.bracket;
		expect([placeOf({ id: 3573198, phase: { id: 2487830 } }), placeOf({ id: '3573198', phase: { id: '2487830' } }, { id: '1779635' })]).toEqual(['5/2487830/3573198', '1779635/2487830/3573198']);
		for (const strange of [null, undefined, 'x', {}, { id: 1 }, { id: 1, phase: null }, { id: 'preview_1', phase: { id: 2 } }, { id: '../../x', phase: { id: 2 } }, { id: 1, phase: { id: '2/3?a' } }]) expect(placeOf(strange)).toBeNull();
		expect(placeOf({ id: 1, phase: { id: 2 } }, null)).toBeNull();
	});

	it('an answer has room for the sets Froggi asks for: 1,000 objects, also when all of them are doubles and there are many Melee events', async () => {
		const objects = (fields: string) => 1 + (fields.match(/\w+ (?={)/g) ?? []).reduce((n, name) => n + (/participants|player/.test(name) ? 4 : /slots|entrant|standing|stats|score/.test(name) ? 2 : 1), 0);
		expect([objects(SET_FIELDS), objects(RESULT_FIELDS)]).toEqual([18, 24]);
		for (const [events, most] of [[2, [972, 960, 774]], [3, [972, 936, 873]], [6, [972, 864, 882]]] as const) {
			const { gg, emit, service, wait } = setup();
			gg.moreEvents = Array.from({ length: events - 2 }, (_, i) => ({ id: 10 + i, name: `Melee ${i}`, numEntrants: 8, state: 'ACTIVE' }));
			await emit('StartggConnect', TOKEN);
			await emit('StartggTournament', 'genesis-x');
			await emit('StartggFinished');
			await Promise.all([service.setsOf('Moss'), wait()]);
			const asked = gg.asked.filter(({ what }) => /sets|search/.test(what)).map(({ what, variables: { perPage, filters } }) =>
				events * (what === 'search' ? 1 + 2 * (1 + Number(perPage) * objects(RESULT_FIELDS)) : Number(perPage) * objects((filters as { state: number[] }).state.includes(3) ? RESULT_FIELDS : SET_FIELDS)));
			expect([events, asked]).toEqual([events, most]);
		}
	});

	it('says in one line what a set has or will have', () => {
		const set = toSet(node('1', 'Clove', 'Kite'))!;
		expect([{ winnerId: 'e-Kite', score: [2, 1] as [number, number] }, { winnerId: 'e-Clove', dq: true }, { winnerId: 'e-Clove' }, { winnerId: null }].map((result) => resultWords(set, result)))
			.toEqual(['LP | Kite beats LP | Clove 2-1', 'LP | Kite is disqualified, LP | Clove wins', 'LP | Clove beats LP | Kite', 'LP | Clove vs LP | Kite is open again']);
		expect([endings(3), endings(1), endings(null)]).toEqual([[[2, 0], [2, 1]], [[1, 0]], [[2, 0], [2, 1], [3, 0], [3, 1], [3, 2]]]);
	});

	it('asks who played the character that won, and who won when both played the same', () => {
		const FOX = 2, MARTH = 9, FALCO = 20;
		const asked = (winner: 1 | 2 | null, one: (number | null)[], two: (number | null)[], n = 1) => askWho({ stageId: 31, winner, p1Char: one[0], p2Char: two[0], p1PartnerChar: one[1], p2PartnerChar: two[1], warmup: false }, n);
		expect([asked(1, [FOX, null], [MARTH, null]), asked(2, [FOX, null], [MARTH, null], 3)]).toEqual(['Fox won game 1. Who played Fox?', 'Marth won game 3. Who played Marth?']);
		expect(asked(2, [0], [3])).toBe('Mr. Game & Watch won game 1. Who played Mr. Game & Watch?');
		expect(asked(1, [FOX, null], [FOX, null])).toBe('Who won game 1?');
		expect([asked(2, [FOX, MARTH], [FALCO, MARTH]), asked(1, [FOX, FOX], [FOX, MARTH])]).toEqual(['Falco and Marth won game 1. Which team is that?', 'Fox and Fox won game 1. Which team is that?']);
		expect(asked(1, [FOX, MARTH], [MARTH, FOX])).toBe('Who won game 1?'); // the same two, in another order
		expect([asked(1, [null], [FOX]), asked(1, [FOX, null], [FALCO, MARTH]), asked(1, [99], [FOX]), asked(null, [FOX], [MARTH])]).toEqual(Array(4).fill('Who won game 1?')); // not known
	});

	it('the account is connected in Froggi\'s window only, and only hosts hear of it', () => {
		expect(['StartggConnect', 'StartggDisconnect'].map((topic) => isAllowed(topic, ['x'], true))).toEqual([false, false]);
		expect(['StartggStart', 'StartggSend', 'StartggTournament'].map((topic) => [isAllowed(topic, ['1', 'x'.repeat(24)], false), isAllowed(topic, ['1'], true)])).toEqual([[false, true], [false, true], [false, true]]);
		expect(HOST_DATA_TOPICS).toContain('StartggState');
	});
});

describe('start.gg: what happens to a match, for flows', () => {
	type Heard = { what: string; match: string; isMine: boolean; isHere: boolean; late: boolean };
	/** `told` = in short, what the flows were told since the last time. */
	const listening = (all: ReturnType<typeof setup>, ...which: ('mine' | 'station' | 'all')[]) => {
		const heard: Heard[] = [];
		all.localEmitter.on('StartggMatch', (match: Heard, about: object) => heard.push({ ...match, ...about }));
		all.service.watchFor(which);
		return { told: () => heard.splice(0).map(({ what, match, isMine, isHere, late }) => `${what}: ${match.replace(/LP \| /g, '')}${isMine ? ', mine' : isHere ? ', here' : ''}${late ? ', late' : ''}`) };
	};
	const score = (gg: StandIn, id: string, one: number, two: number) => Object.assign(gg.sets.get(id)!, { slots: gg.sets.get(id)!.slots.map((slot) => ({ ...slot, standing: { stats: { score: { value: [one, two][slot.slotIndex] } } } })) });
	const connected = async () => {
		const all = setup();
		await all.emit('StartggConnect', TOKEN);
		await all.emit('StartggTournament', 'genesis-x');
		await all.wait(4 * 60 * 60_000); // the dashboard was closed long ago
		all.gg.asked = [];
		return all;
	};

	it('every change of any match, with the dashboard closed, and nothing by the first look', async () => {
		const all = await connected(), { gg, wait } = all;
		Object.assign(gg.sets.get('2')!, { state: 2 });
		const { told } = listening(all, 'all');
		await wait(90_000);
		expect(told()).toEqual([]);
		Object.assign(gg.sets.get('1')!, { state: 6 });
		score(gg, '2', 1, 0);
		await wait(30_000);
		expect(told()).toEqual(['called: Clove vs Kite', 'score: Echo 1-0 Moss']);
		Object.assign(gg.sets.get('1')!, { state: 2 });
		gg.sets.set('3', node('3', 'Pine', 'Dune', { state: 6, station: null })); // its players were open until now
		gg.ends('2', 'e-Moss', 1, 2);
		await wait(30_000);
		expect(told().sort()).toEqual(['called: Pine vs Dune', 'finished: Moss beats Echo 2-1', 'started: Clove vs Kite']);
		gg.ends('2', 'e-Echo', 2, 1);
		await wait(60_000);
		expect(told()).toEqual(['corrected: Echo beats Moss 2-1']);
		await wait(5 * 60_000);
		expect(told()).toEqual([]);
		expect(gg.did()).toEqual([]);
	});

	it('asks only while a flow listens and the tournament is on', async () => {
		const all = await connected(), { gg, wait, service } = all;
		const per = async (ms: number) => { gg.asked = []; await wait(ms); return gg.asked.length; };
		expect(await per(60 * 60_000)).toBe(0);
		listening(all, 'all');
		expect(await per(60_000)).toBeGreaterThan(1);
		expect(await per(10 * 60_000)).toBeLessThan(50);
		service.watchFor(['mine', 'station']); // no match on the dashboard, no station
		await wait(60_000);
		expect(await per(60 * 60_000)).toBe(0);
		service.watchFor(['all']);
		const now = Date.now() / 1000, hour = 60 * 60;
		gg.days = { startAt: now + 14 * hour, endAt: now + 15 * hour };
		await wait(15 * 60_000);
		expect(await per(60 * 60_000)).toBe(0);
		await wait(hour * 1000);
		expect(await per(60 * 60_000)).toBeGreaterThan(60); // it is soon
		service.watchFor([]);
		await wait(15 * 60_000);
		expect(jest.getTimerCount()).toBe(0);
	});

	it('the match on the dashboard: with its names there, its score, and the result Froggi sends', async () => {
		const all = await playing(), { told } = listening(all, 'mine');
		expect(all.gg.sets.get('1')!.state).toBe(2);
		await all.wait(20_000);
		score(all.gg, '1', 1, 0);
		await all.wait(10_000);
		expect(told()).toEqual(['score: Clove 1-0 Kite, mine']);
		picks(all.setService);
		await all.games(game(0, [2, 9]), game(0, [2, 9], 32));
		await all.emit('StartggSend');
		await all.wait(60_000);
		expect(told()).toEqual(['finished: Clove beats Kite 2-0, mine']);
		await all.emit('StartggCorrect', '1', { winnerId: 'e-Kite', score: [2, 1] });
		await all.wait(60_000);
		expect(told()).toEqual(['corrected: Kite beats Clove 2-1, mine']);
	});

	it('the match on the dashboard is looked at every 10 seconds while a flow waits for it, also with the dashboard closed, and slower after "too many requests"', async () => {
		const all = await playing(), { gg, wait } = all, looks = async () => { gg.asked = []; await wait(60_000); return gg.times('set'); };
		await wait(5 * 60_000); // the dashboard is closed
		expect(await looks()).toBe(2);
		listening(all, 'mine');
		await wait(10_000);
		expect(await looks()).toBe(6);
		gg.says = { status: 429, body: { message: 'Rate limit exceeded - api-token' } };
		await wait(10_000);
		gg.says = null;
		await wait(90_000); // the minute it wants
		expect(await looks()).toBe(2);
		await wait(10 * 60_000);
		expect(await looks()).toBe(6);
	});

	it('"Start" on the dashboard starts it, and one that ends after the next began is late', async () => {
		const all = setup();
		await all.emit('StartggConnect', TOKEN);
		await all.emit('StartggTournament', 'genesis-x');
		const { told } = listening(all, 'mine', 'all');
		await all.wait(5000);
		await all.emit('StartggStart', '1');
		await all.wait(11_000);
		expect(told()).toEqual(['started: Clove vs Kite, mine']);
		await all.emit('StartggLook');
		await all.emit('ResetSet');
		await all.wait(1000);
		await all.emit('StartggStart', '2');
		await all.wait(1000);
		expect(told()).toEqual(['started: Echo vs Moss, mine']);
		all.gg.ends('1', 'e-Kite', 0, 2);
		await all.wait(40_000);
		expect(told()).toEqual(['finished: Kite beats Clove 2-0, mine, late']);
	});

	it('the last match of the tournament is told, also when start.gg closes the event with it', async () => {
		for (let at = 0; at < 24; at++) { // whenever it happens between two looks at the tournament
			const all = await connected(), { gg, wait } = all, { told } = listening(all, 'all');
			await wait(40_000 + at * 30_000);
			gg.ends('1', 'e-Kite', 0, 2);
			gg.ends('2', 'e-Echo', 2, 0);
			Object.assign(gg.event, { state: (gg.doubles = 'COMPLETED') });
			await wait(12 * 60_000);
			expect([at, told().sort()]).toEqual([at, ['finished: Echo beats Moss 2-0', 'finished: Kite beats Clove 2-0']]);
			all.service.watchFor([]);
		}
	});

	it('my station: another one tells nothing, and a match that comes to it does', async () => {
		const all = await connected(), { gg, wait, emit } = all;
		await emit('StartggFollow', 'station:2');
		const { told } = listening(all, 'station');
		await wait(40_000);
		Object.assign(gg.sets.get('1')!, { state: 6 });
		await wait(30_000);
		expect(told()).toEqual([]);
		Object.assign(gg.sets.get('1')!, { station: { number: 2 } });
		gg.ends('2', 'e-Echo', -1);
		await wait(40_000);
		expect(told()).toEqual(['called: Clove vs Kite, here', 'finished: Moss is disqualified, Echo wins, here']);
		gg.sets.delete('1'); // start.gg answers nothing at all then
		await wait(60_000);
		expect([told(), all.state().problem]).toEqual([[], null]);
	});

	it('old news stay old: nothing of the time Froggi had no internet', async () => {
		const all = await connected(), { gg, wait } = all, { told } = listening(all, 'all');
		await wait(40_000);
		gg.says = 'nothing';
		await wait(20 * 60_000);
		gg.ends('1', 'e-Kite', 0, 2);
		gg.says = null;
		await wait(60_000);
		expect(told()).toEqual([]);
		gg.ends('2', 'e-Echo', 2, 0);
		await wait(40_000);
		expect(told()).toEqual(['finished: Echo beats Moss 2-0']);
	});

	it('the score that comes after the winner is no correction, and the order of the two is none either', () => {
		const set = (more: object, turned = false) => toSet({ ...node('1', turned ? 'Kite' : 'Clove', turned ? 'Clove' : 'Kite'), ...more })!;
		const won = { state: 3, winnerId: 'e-Clove' };
		const first = changesOf({ set: set({ state: 2 }) }, set(won));
		expect([first.what, changesOf(first.seen, { ...set(won), score: [2, 1] }).what]).toEqual(['finished', null]);
		const running = changesOf(undefined, { ...set({ state: 2 }), score: [1, 0] });
		expect([running.what, changesOf(running.seen, { ...set({ state: 2 }, true), score: [0, 1] }).what, changesOf(running.seen, set({ state: 2 }, true)).what, changesOf(running.seen, { ...set({ state: 2 }), score: [1, 1] }).what]).toEqual([null, null, null, 'score']);
		expect(matchKey(set({}))).toBe(matchKey(set({ id: '99' }, true)));
	});
});

describe('start.gg: broadcasts through the Slippi Launcher', () => {
	/** The launcher's side without its connection (launcherSpectate.test.ts has that). */
	const spectate = async (me = 'HOST#1') => {
		const launcher = { ...noLauncher, connected: true, broadcasts: [] as { id: string; name: string; player: string }[], me: () => me, wanted: false, watched: [] as string[], open: '', changed: () => {}, closed: (_id: string) => {},
			want: (on: boolean) => void (launcher.wanted = on), watch: (id: string) => { launcher.watched.push(id); launcher.open = id; launcher.changed(); }, isOpen: (id: string) => id === launcher.open };
		const all = setup({}, launcher);
		Object.assign(all.gg.event, { isOnline: true });
		all.gg.codes = { Clove: 'CLOV#1', Kite: 'KITE#2', Echo: 'ECHO#3' };
		await all.emit('StartggConnect', TOKEN);
		await all.emit('StartggTournament', 'genesis-x');
		await all.emit('StartggLook');
		const now = async (...broadcasts: [string, string, string][]) => { launcher.broadcasts = broadcasts.map(([id, name, player]) => ({ id, name, player })); launcher.changed(); await all.wait(); };
		return { ...all, launcher, now };
	};

	it('marks the matches whose player broadcasts: by the code, by the tag only without one', async () => {
		const { now, state, launcher } = await spectate();
		expect([launcher.wanted, state().broadcasts]).toEqual([true, []]);
		await now(['b1', 'kite#2', 'Somebody'], ['b2', 'X#1', 'Moss']);
		expect(state().broadcasts).toEqual(['1', '2']);
		await now(['b1', 'FAKE#9', 'Kite']); // another person with that name
		expect(state().broadcasts).toEqual([]);
	});

	it('"Start" opens it', async () => {
		const { now, state, launcher, emit } = await spectate();
		await now(['b1', 'KITE#2', 'Kite']);
		expect([launcher.watched, state().spectate]).toEqual([[], null]);
		await emit('StartggStart', '1');
		expect([launcher.watched, state().spectate]).toEqual([['b1'], 'open']);
	});

	it('the one it opens counts for the set, also when it was found by the tag and the other one has a new code', async () => {
		const { now, service, emit } = await spectate();
		await now(['b2', 'X#1', 'Moss']);
		await emit('StartggStart', '2');
		expect(service.codesOfSet()).toEqual(['ECHO3', 'X1']);
	});

	it('nobody broadcasts yet: it waits, and opens by itself; a closed window stays closed until the host wants it', async () => {
		const { now, state, launcher, emit } = await spectate();
		await emit('StartggStart', '1');
		expect([launcher.watched, state().spectate]).toEqual([[], 'waiting']);
		await now(['b9', 'ELSE#9', 'Else']);
		expect(state().spectate).toBe('waiting');
		await now(['b1', 'CLOV#1', 'Clove']);
		expect([launcher.watched, state().spectate]).toEqual([['b1'], 'open']);
		launcher.open = '';
		launcher.closed('b1');
		await now(['b1', 'CLOV#1', 'Clove']);
		expect([launcher.watched, state().spectate]).toEqual([['b1'], 'closed']);
		await emit('StartggWatch');
		expect([launcher.watched, state().spectate]).toEqual([['b1', 'b1'], 'open']);
	});

	it('not for a set the host plays, not at a venue, and not when the launcher is away', async () => {
		const own = await spectate('CLOV#1');
		await own.emit('StartggStart', '1');
		await own.now(['b1', 'KITE#2', 'Kite']);
		expect([own.launcher.watched, own.state().spectate]).toEqual([[], null]);
		const away = await spectate();
		away.launcher.connected = false;
		await away.emit('StartggStart', '1');
		expect(away.state().spectate).toBe(null);
		const { service, launcher, emit } = await spectate();
		service['events'].forEach((e) => (e.online = false));
		await emit('StartggStart', '1');
		expect([launcher.watched, service.getState().spectate]).toEqual([[], null]);
	});
});
