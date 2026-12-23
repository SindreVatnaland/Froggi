import 'reflect-metadata';
import { EventEmitter } from 'events';
import type { GameStats } from '../../frontend/src/lib/models/types/slippiData';
import type { StartggState } from '../../frontend/src/lib/models/types/startgg';
import { gameData, toSet } from '../../frontend/src/lib/utils/startgg';
import { HOST_DATA_TOPICS, isAllowed } from '../../frontend/src/lib/utils/authTopics';
import { ElectronSetService } from '../../electron/services/setService';
import { StartggService } from '../../electron/services/startggService';
import { ElectronStrikeStore } from '../../electron/services/store/storeStrike';

const mockSafe = { on: true };
jest.mock('electron', () => ({
	safeStorage: { isEncryptionAvailable: () => mockSafe.on, encryptString: (s: string) => Buffer.from(`locked:${s}`), decryptString: (b: Buffer) => b.toString().replace('locked:', '') },
}));

const TOKEN = 'the-token';
const realFetch = global.fetch;

/** A set as start.gg answers with it. */
const node = (id: string, a: string, b: string, more: Record<string, unknown> = {}) => ({
	id, state: 1, fullRoundText: 'Winners Semi-Final', bestOf: 3, winnerId: null, event: { id: 5, name: 'Melee Singles' }, station: { number: 1 }, stream: null,
	slots: [b, a].map((name, i) => ({ slotIndex: 1 - i, entrant: { id: `e-${name}`, name: `C9 | ${name}`, participants: [{ gamerTag: name }] } })), // not always in order
	...more,
});

/** start.gg, as far as Froggi asks it. */
class StandIn {
	sets = new Map([['1', node('1', 'Mango', 'Zain')], ['2', node('2', 'Cody', 'Hbox', { station: { number: 2 } })]] as [string, ReturnType<typeof node>][]);
	token = TOKEN;
	/** Said instead of an answer. */
	says: { status?: number; body?: unknown } | 'nothing' | null = null;
	asked: { what: string; variables: Record<string, unknown> }[] = [];

	private answer(what: string, v: Record<string, any>) {
		const open = [...this.sets.values()].filter((s) => s.state !== 3);
		const known = v.slug === 'tournament/genesis-x' || v.slug === 'tournament/evo';
		switch (what) {
			case 'account': return { currentUser: { player: { gamerTag: 'TO' }, tournaments: { nodes: [{ name: 'Old', slug: 'tournament/old', startAt: 1 }, { name: 'Genesis X', slug: 'tournament/genesis-x', startAt: 2 }] } } };
			case 'tournament': return { tournament: known ? { name: 'Evo', events: [{ id: 5 }], stations: { nodes: [{ number: 2, enabled: true }, { number: 1, enabled: true }, { number: 9, enabled: false }] }, streams: [{ id: 7, streamName: 'melee', enabled: true }] } : null };
			case 'queue': return { tournament: { streamQueue: [{ stream: { id: 7 }, sets: [{ ...node('u', 'Tweek', 'Light'), event: { id: 6, name: 'Ultimate Singles' } }, this.sets.get('2')] }] } };
			case 'sets': return { tournament: { events: [{ sets: { nodes: open.filter((s) => !v.filters.stationNumbers || v.filters.stationNumbers.includes((s.station as { number: number }).number)) } }] } };
			case 'set': return { set: this.sets.get(v.id) ?? null };
			case 'entrant': return { entrant: { paginatedSets: { nodes: [...this.sets.values()] } } };
			case 'markSetInProgress': Object.assign(this.sets.get(v.id)!, { state: 2 }); return { markSetInProgress: { id: v.id } };
			default: if (v.winnerId) Object.assign(this.sets.get(v.id)!, { state: 3, winnerId: v.winnerId }); return { reportBracketSet: [{ id: v.id }] };
		}
	}

	fetch = async (_url: unknown, init: any) => {
		const { query, variables } = JSON.parse(init.body);
		const what = /markSetInProgress|reportBracketSet/.exec(query)?.[0]
			?? (/currentUser/.test(query) ? 'account' : /streamQueue/.test(query) ? 'queue' : /stations\(/.test(query) ? 'tournament' : /entrant\(/.test(query) ? 'entrant' : /SetFilters/.test(query) ? 'sets' : 'set');
		this.asked.push({ what, variables });
		if (this.says === 'nothing') throw new Error('offline');
		if (this.says) return { ok: (this.says.status ?? 200) < 400, status: this.says.status ?? 200, json: async () => (this.says as { body: unknown }).body };
		if (init.headers.Authorization !== `Bearer ${this.token}`) return { ok: false, status: 400, json: async () => ({ success: false, message: 'Invalid authentication token' }) };
		return { ok: true, status: 200, json: async () => ({ data: this.answer(what, variables) }) };
	};

	/** What was asked since the last time, without the looking around. */
	did() {
		const list = this.asked.filter(({ what }) => ['markSetInProgress', 'reportBracketSet'].includes(what));
		this.asked = [];
		return list;
	}
}

const log = { info: jest.fn(), debug: jest.fn(), warn: jest.fn(), error: jest.fn() };

function setup(saved: Record<string, unknown> = {}) {
	const gg = new StandIn();
	global.fetch = gg.fetch as never;
	const clientEmitter = new EventEmitter();
	const localEmitter = new EventEmitter();
	const messageHandler = { sendMessage: (topic: string, ...payload: unknown[]) => void localEmitter.emit(topic, ...payload) };
	const store = new Map<string, unknown>(Object.entries(saved));
	const strikeStore = new ElectronStrikeStore(log as never, store as never, messageHandler as never);
	const liveStats = { setBestOf: jest.fn(), autoScene: jest.fn(), getGameSettings: () => undefined };
	const setService = new ElectronSetService(log as never, clientEmitter as never, localEmitter as never, strikeStore as never, { getRecentGames: async () => [], startOver: async () => undefined } as never, liveStats as never, messageHandler as never);
	const service = new StartggService(log as never, store as never, clientEmitter as never, localEmitter as never, messageHandler as never, setService);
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

/** Both pick on their phones: Mango (the first entrant) Fox, Zain Marth. */
const picks = (service: ElectronSetService, mango = 2, zain = 9) => {
	service.selectCharacter(1, mango);
	service.selectCharacter(2, zain);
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
		expect(state()).toEqual({ user: null, problem: null, tournaments: [], tournament: null, places: [], follow: '', sets: null, more: false, link: null });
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
		const asked = gg.asked.length;
		expect(asked).toBeLessThan(10);
		await wait(300_000);
		expect(gg.asked).toHaveLength(asked);
	});

	it('a called set of another event stands above everything nobody called yet', async () => {
		const { gg, emit, state } = setup();
		gg.sets.set('9', node('9', 'A & B', 'C & D', { state: 6 }));
		gg.sets.get('1')!.state = 2;
		gg.sets.set('3', node('3', 'Axe', 'Wizzy'));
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
		expect(set()).toMatchObject({ phase: 'charSelect', p1Name: 'C9 | Mango', p2Name: 'C9 | Zain', round: 'Winners Semi-Final', bestOf: 3, ruleset: 'singles' });
		expect(gg.did()).toEqual([{ what: 'markSetInProgress', variables: { id: '1' } }]);
		picks(setService);
		const one = { gameNum: 1, winnerId: 'e-Mango', entrant1Score: 2, entrant2Score: 0, stageId: 19, selections: [{ entrantId: 'e-Mango', characterId: 6 }, { entrantId: 'e-Zain', characterId: 14 }] };
		await games(game(0, [2, 9]));
		expect(gg.did()).toEqual([{ what: 'reportBracketSet', variables: { id: '1', gameData: [one] } }]);
		expect(state().link).toMatchObject({ sent: 1, done: false });
		await games(game(0, [2, 9]), game(0, [2, 9], 32));
		expect(set().phase).toBe('setComplete');
		const two = { ...one, gameNum: 2, stageId: 20 };
		expect(gg.did()).toEqual([{ what: 'reportBracketSet', variables: { id: '1', gameData: [one, two] } }]);
		expect(gg.sets.get('1')!.winnerId).toBeNull(); // the bracket has not moved
		await emit('StartggSend');
		expect(gg.did()).toEqual([{ what: 'reportBracketSet', variables: { id: '1', winnerId: 'e-Mango', gameData: [one, two] } }]);
		expect(state().link).toMatchObject({ sent: 2, done: true, set: { winnerId: 'e-Mango' } });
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
		expect(gg.did()).toEqual([{ what: 'reportBracketSet', variables: { id: '1', winnerId: 'e-Mango', isDQ: true } }]);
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
		await emit('StartSet', 'C9 | Mango', 'C9 | Zain', 3); // the same two again, at once
		expect(state().link).toBeNull();
		gg.says = null;
		gg.asked = [];
		await wait(60_000);
		expect(gg.did()).toEqual([{ what: 'reportBracketSet', variables: { id: '1', winnerId: 'e-Mango' } }]);
		expect(store.get('startgg')).toMatchObject({ results: [] });
	});

	it('a game that is changed while the result waits: the new winner goes out, or none when the set goes on', async () => {
		const { gg, setService, games, emit, state, wait } = await playing();
		picks(setService);
		const [one, two] = [game(0, [2, 9]), game(0, [2, 9], 32)];
		await games(one, two);
		gg.says = 'nothing';
		await emit('StartggSend');
		const zain = (g: GameStats) => ({ ...g, resultOverride: { winnerSlot: 1, note: 'wrong button' } }) as GameStats;
		await games(one, zain(two));
		expect([setService.getState().phase, state().link!.sending]).toEqual(['stageBan', false]);
		await games(zain(one), zain(two));
		await emit('StartggSend');
		gg.says = null;
		gg.asked = [];
		await wait(60_000);
		expect(gg.did().at(-1)!.variables).toMatchObject({ winnerId: 'e-Zain', gameData: [{ winnerId: 'e-Zain' }, { winnerId: 'e-Zain' }] });
	});

	it('a result that is taken back on start.gg: the set goes on there too', async () => {
		const { gg, setService, games, emit, state, wait } = await playing();
		picks(setService);
		await games(game(0, [2, 9]));
		Object.assign(gg.sets.get('1')!, { state: 3, winnerId: 'e-Zain' }); // the wrong line on the bracket page
		await emit('StartggLook');
		await wait(60_000);
		expect(state().link!.done).toBe(true);
		Object.assign(gg.sets.get('1')!, { state: 2, winnerId: null });
		gg.did();
		await emit('StartggLook');
		await wait(60_000);
		expect(gg.did()).toMatchObject([{ variables: { gameData: [{ winnerId: 'e-Mango' }] } }]);
		expect(state().link).toMatchObject({ sent: 1, done: false });
	});

	it('games of an earlier try are taken away', async () => {
		const { gg, emit, wait } = await playing();
		await emit('ResetSet');
		await emit('StartggLook');
		Object.assign(gg.sets.get('1')!, { state: 2, games: [{ id: 1 }] });
		gg.did();
		await emit('StartggStart', '1');
		await wait(60_000);
		expect(gg.did()).toEqual([{ what: 'reportBracketSet', variables: { id: '1', gameData: [] } }]);
	});

	it('a pool that began at another setup: the set has a new id by now, and is marked there', async () => {
		const { gg, emit, state } = setup();
		gg.sets = new Map([['preview_1', node('preview_1', 'Mango', 'Zain')]]);
		await emit('StartggConnect', TOKEN);
		await emit('StartggTournament', 'evo');
		gg.sets = new Map([['77', node('77', 'Mango', 'Zain')]]);
		await emit('StartggStart', 'preview_1');
		expect([gg.did(), state().link!.set.id, state().problem]).toEqual([[{ what: 'markSetInProgress', variables: { id: '77' } }], '77', null]);
	});

	it('the first entrant sits on the higher port: the games and the winner still go to the right people', async () => {
		const { gg, setService, set, games, emit } = await playing();
		picks(setService);
		gg.did();
		await games(game(2, [9, 2])); // Zain's Marth on port 1, Mango's Fox wins on port 3
		expect(set().p2Name).toBe('C9 | Mango');
		expect(gg.did()).toEqual([{ what: 'reportBracketSet', variables: { id: '1', gameData: [{ gameNum: 1, winnerId: 'e-Mango', entrant1Score: 2, entrant2Score: 0, stageId: 19, selections: [{ entrantId: 'e-Zain', characterId: 14 }, { entrantId: 'e-Mango', characterId: 6 }] }] } }]);
		await games(game(2, [9, 2]), game(2, [9, 2]));
		await emit('StartggSend');
		expect(gg.sets.get('1')!.winnerId).toBe('e-Mango');
	});

	it('nobody can tell who sits where: nothing goes out until the host says who won game 1', async () => {
		const { gg, games, emit, state, wait } = await playing();
		gg.did();
		await games(game(0));
		await games(game(0), game(0));
		expect(gg.did()).toEqual([]);
		await emit('StartggSend');
		expect([state().problem, gg.did()]).toEqual(['Say first who won game 1.', []]);
		await emit('StrikePeople', true);
		await emit('StrikePeople', true); // tapped twice
		await wait(1000);
		expect(gg.did()[0].variables).toMatchObject({ gameData: [{ winnerId: 'e-Zain' }, { winnerId: 'e-Zain' }] });
		await emit('StartggSend');
		expect(gg.sets.get('1')!.winnerId).toBe('e-Zain');
	});

	it('a game the host changes or deletes goes out again, also after a restart', async () => {
		const { gg, setService, store, games, emit } = await playing();
		picks(setService);
		await games(game(0, [2, 9]));
		gg.did();
		await games({ ...game(0, [2, 9]), resultOverride: { winnerSlot: 1, note: 'wrong button' } } as GameStats);
		expect(gg.did()).toMatchObject([{ variables: { gameData: [{ winnerId: 'e-Zain' }] } }]);
		await games();
		expect(gg.did()).toMatchObject([{ variables: { gameData: [] } }]);
		picks(setService); // the set began again
		await games(game(0, [2, 9]));

		const again = setup(Object.fromEntries(store));
		again.gg.sets.get('1')!.state = 2; // as it was
		await again.wait(30_000);
		expect(again.gg.did()).toMatchObject([{ variables: { id: '1', gameData: [{ winnerId: 'e-Mango' }] } }]);
		expect(again.state().link).toMatchObject({ sent: 1 });
		await emit('ResetSet');
	});

	it('somebody ends it on start.gg: Froggi stops sending and shows the next ones', async () => {
		const { gg, state, emit, wait, setService, games } = await playing();
		picks(setService);
		Object.assign(gg.sets.get('1')!, { state: 3, winnerId: 'e-Zain' });
		await emit('StartggLook');
		await wait(30_000);
		expect(state()).toMatchObject({ link: { done: true, set: { winnerId: 'e-Zain' } }, sets: [{ id: '2' }] });
		gg.did();
		await games(game(0, [2, 9]));
		await wait(60_000);
		expect(gg.did()).toEqual([]);
	});

	it('never overwrites another result, or a set with other players', async () => {
		for (const [change, problem] of [
			[{ state: 3, winnerId: 'e-Zain' }, 'start.gg already has a result: C9 | Zain won. Change it there.'],
			[{ slots: node('1', 'Mango', 'Hbox').slots }, 'This set has other players on start.gg now. Nothing was sent.'],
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
		gg.sets = new Map([['77', node('77', 'Mango', 'Zain', { state: 2 })], ['78', node('78', 'Mango', 'Zain', { fullRoundText: 'Grand Final' })]]);
		await games(game(0, [2, 9]));
		expect(gg.did()).toMatchObject([{ what: 'reportBracketSet', variables: { id: '77' } }]);
		expect(state().link!.set.id).toBe('77');
	});

	it('somebody does not show up: the winner the host names, as a DQ or with the games there are', async () => {
		const { gg, emit } = await playing();
		gg.did();
		await emit('StrikeEndMatch', 2);
		await emit('StartggSend', true);
		expect(gg.did()).toEqual([{ what: 'reportBracketSet', variables: { id: '1', winnerId: 'e-Zain', isDQ: true } }]);
	});

	it('a set that was already marked as started is fine, what else start.gg says is shown', async () => {
		const { gg, emit, state, set, wait } = setup();
		await emit('StartggConnect', TOKEN);
		await emit('StartggTournament', 'evo');
		gg.sets.get('1')!.state = 2;
		await emit('StartggStart', '1');
		expect([state().problem, set().p1Name, gg.did()]).toEqual([null, 'C9 | Mango', []]);
		await emit('ResetSet');
		await emit('StartggFollow', '');
		const answer = gg.fetch;
		const marking = (message: string) => (global.fetch = (async (url: unknown, init: { body: string }) => (/markSet/.test(init.body) ? { ok: true, status: 200, json: async () => ({ errors: [{ message }] }) } : answer(url, init))) as never);
		gg.sets.get('1')!.state = 1;
		marking('Set is already started'); // by somebody else a moment ago
		await emit('StartggStart', '1');
		expect([state().problem, set().p1Name]).toEqual([null, 'C9 | Mango']);
		await emit('ResetSet');
		await emit('StartggFollow', '');
		marking('You are not an admin');
		await emit('StartggStart', '2', 5);
		expect(state().problem).toBe('start.gg says: You are not an admin');
		expect(set()).toMatchObject({ p1Name: 'C9 | Cody', bestOf: 5 }); // the players can begin anyway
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
		expect(set()).toMatchObject({ p1Name: 'C9 | Cody' });
		await emit('ResetSet');
		expect(state().link).toBeNull();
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
		expect(toSet(node('preview_1_2', 'A', 'B', { bestOf: null, state: 6, stream: { streamName: 'melee' } }))).toMatchObject({ id: 'preview_1_2', bestOf: null, state: 6, stream: 'melee', entrants: [{ name: 'C9 | A' }, { name: 'C9 | B' }] });
	});

	it('the account is connected in Froggi\'s window only, and only hosts hear of it', () => {
		expect(['StartggConnect', 'StartggDisconnect'].map((topic) => isAllowed(topic, ['x'], true))).toEqual([false, false]);
		expect(['StartggStart', 'StartggSend', 'StartggTournament'].map((topic) => [isAllowed(topic, ['1', 'x'.repeat(24)], false), isAllowed(topic, ['1'], true)])).toEqual([[false, true], [false, true], [false, true]]);
		expect(HOST_DATA_TOPICS).toContain('StartggState');
	});
});
