import 'reflect-metadata';
import { EventEmitter } from 'events';
import { runQuery, openHistoryDb, setMeta } from '../../electron/services/history/historyDb';
import { mcpContext } from '../../electron/services/mcp/mcpContext';
import { registerValueReadTools, registerValueWriteTools } from '../../electron/services/mcp/tools/values';
import { describe as inWords } from '../../frontend/src/lib/components/flows/flowOptions';
import { keyWords } from '../../frontend/src/lib/components/flows/keyText';
import type { Flow, FlowAction } from '../../frontend/src/lib/models/types/flow';
import { fillTemplate, validateFlow } from '../../frontend/src/lib/utils/flowEngine';
import { readyMade } from '../../frontend/src/lib/utils/flowLabels';
import { NOBODY, SAMPLE_GAME_STATE } from '../../frontend/src/lib/utils/flowState';
import { looksSecret, PEAK_KEY, sharedKey, sharedName, sharedTokens, typedValue, withoutBraces } from '../../frontend/src/lib/utils/sharedValues';

const quit: (() => void)[] = [];
jest.mock('electron', () => ({ app: { getPath: () => '/tmp', getVersion: () => '1.0.0', on: (_: string, fn: () => void) => quit.push(fn) }, dialog: {} }));
jest.mock('electron-store', () => class { get = () => undefined; set = () => {}; delete = () => {}; });
/* eslint-disable @typescript-eslint/no-require-imports */
const { FlowService } = require('../../electron/services/flowService') as typeof import('../../electron/services/flowService');
const { ElectronHighlightStore } = require('../../electron/services/store/storeHighlights') as typeof import('../../electron/services/store/storeHighlights');
const { MY_NUMBERS, SharedValuesService } = require('../../electron/services/sharedValues') as typeof import('../../electron/services/sharedValues');
const none: any = new Proxy({}, { get: (_, key) => (key === 'then' ? undefined : key === 'scope' ? () => none : () => undefined) });

/** What electron-store has on the disk: it goes on after a restart. */
const disk = (saved: Record<string, unknown> = {}) => ({ saved, get: (key: string) => structuredClone(saved[key]), set: (key: string, value: unknown) => (saved[key] = structuredClone(value)) });
const season = (ratingOrdinal: number, wins = 5) => ({ ratingOrdinal, wins, losses: 0 });
const ranked = (rating: number, more: object = {}) => ({ connectCode: 'NOVA#1', rating, rank: 'PLATINUM 2', totalSets: 30, seasons: [season(1500), season(1812.44), season(9999, 0)], ...more });
const setup = (store = disk()) => {
	const local = new EventEmitter(), client = new EventEmitter(), sent: any[] = [], notices: unknown[] = [];
	const history = { status: { state: 'idle', games: 0, me: null as string | null, importOnGameEnd: true }, rows: [{ won: 0, lost: 0, streak: null, best: null }] as object[], asked: 0 };
	const values = new SharedValuesService(none, store as never, local as never, client as never, { sendMessage: (topic: string, all: unknown) => (topic === 'SharedValues' ? sent : notices).push(all) } as never,
		{ getCurrentPlayerConnectCode: () => 'NOVA#1' } as never, { getStatus: () => history.status, query: async () => (history.asked++, { rows: history.rows }) } as never);
	return { values, local, client, sent, notices, store, history, rank: (rank: unknown) => local.emit('CurrentPlayer', { rank }) };
};
afterEach(() => void (mcpContext.sharedValues = undefined));

describe('the values all flows share', () => {
	it('a name becomes its key, in every language, and is read back', () => {
		expect(['Season wins', ' Mål ', 'shared.Goal', 'a - b!', 'スコア', '{{}}', ''].map(sharedKey)).toEqual(['shared.Season_wins', 'shared.Mål', 'shared.Goal', 'shared.a_b', 'shared.スコア', 'shared.', 'shared.']);
		expect(['shared.Season_wins', 'total', undefined].map(sharedName)).toEqual(['Season wins', 'total', '']);
		expect(['1700', ' 12.5 ', '-3', '007', '1.50', '1e999', 'Grand Finals', ' '].map(typedValue)).toEqual([1700, 12.5, -3, '007', '1.50', '1e999', 'Grand Finals', null]);
		expect([looksSecret('Goal', '1800'), looksSecret('OBS password', 'x'), looksSecret('Sponsor', 'https://froggi.gg')]).toEqual([false, true, false]);
	});

	it('are there after a restart, and an empty one keeps its name', () => {
		const { values, store, client, sent } = setup();
		client.emit('SharedValueSet', 'Season wins', 12);
		client.emit('SharedValueSet', 'shared.season_WINS', 13); // the same one
		client.emit('SharedValueSet', 'Event', 'Friday Weekly');
		client.emit('SharedValueSet', 'Event', null);
		client.emit('SharedValueSet', 'Goal', 1800);
		client.emit('SharedValueDelete', 'goal');
		expect(sent.at(-1).own).toEqual({ Season_wins: 13, Event: null });
		quit.at(-1)!(); // at once, not after its second
		expect(setup(store).values.current().own).toEqual(values.current().own);
	});

	it('take only what a value can be', () => {
		const { values, client, notices } = setup();
		for (const wrong of [undefined, {}, [1], true, NaN, Infinity]) values.set('x', wrong as never);
		expect(values.own).toEqual({ x: null });
		values.set('x', 'y'.repeat(5000));
		expect(values.own.x).toHaveLength(1000);
		expect([values.set('!?', 1), values.set({} as never, 1)]).toEqual([{ problem: expect.any(String) }, { name: 'object_Object' }]);
		values.remove('object_Object');
		for (let i = 0; i < 300; i++) values.set(`n${i}`, i);
		expect(Object.keys(values.own)).toHaveLength(200);
		expect(values.set('x', 1)).toEqual({ name: 'x' }); // one that is there can change
		client.emit('SharedValueSet', 'one more', 1);
		expect(notices).toEqual(['There is room for 200 values']); // whoever typed it hears why it isn't there
	});

	it('in a text on an overlay: live, and never with braces', () => {
		const tokens = sharedTokens({ me: { ...NOBODY, peakRating: 1723.8 }, own: { Goal: 1800, Mål: 'Topp 8', Sponsor: null } });
		const shown = (text: string) => withoutBraces(fillTemplate(text, tokens, ''));
		expect(['Peak: {{state.me.peakRating}}', '{{shared.goal}} / {{shared.Mål}}', '{{shared.gone}}{{shared.Sponsor}}{{state.me.rating}}', 'By {{shared.Sponsor ?? nobody}}', 'Best of {5}', 'A{{No such name}}{{shared.Season wins}}{{secret.homey}}{{}} B'].map(shown)).toEqual(['Peak: 1723.8', '1800 / Topp 8', '', 'By nobody', 'Best of {5}', 'A B']);
		expect(keyWords('Peak: {{state.me.peakRating}}, {{shared.Season_wins}}')).toBe('Peak: Your peak rating, Season wins');
		expect(readyMade(NOBODY).rows).toHaveLength(Object.keys(NOBODY).length);
	});
});

describe('a flow that saves one', () => {
	const calculate = (formula: string, key = 'shared.Points'): FlowAction => ({ type: 'calculate', key, formula });
	/** "Game starts", then these cards one after the other. */
	const flowOf = (id: string, ...cards: FlowAction[]): Flow => ({
		id, name: id, enabled: true,
		nodes: [{ id: '0', kind: 'trigger', position: { x: 0, y: 0 }, data: { type: 'gameStart' } }, ...cards.map((data, i) => ({ id: String(i + 1), kind: 'action' as const, position: { x: 0, y: 0 }, data }))],
		edges: cards.map((_, i) => ({ id: `e${i}`, source: String(i), target: String(i + 1) })),
	});
	const start = (...flows: Flow[]) => {
		const shared = setup(), results: any[] = [], store = new ElectronHighlightStore(none, none);
		mcpContext.sharedValues = shared.values;
		const secrets = { usedNames: [], list: () => [], request: () => ({ inContent: undefined, send: async (_: unknown, init: { body: string }) => (results.push(init.body), 'ok') }) };
		const service = new FlowService(none, none, none, none, { initializing: new Promise(() => undefined) } as never, { sendMessage: (topic: string, value: unknown) => topic === 'FlowTestResult' && results.push(value) } as never, none, none, none, none, none, none, none, none, store, none, secrets as never, none, none);
		service['context'] = () => ({}) as never;
		service['bodyFor'] = () => null;
		service.gameStateObject = () => ({ ...SAMPLE_GAME_STATE, me: shared.values.me });
		service['flows'] = flows;
		const run = async () => {
			service['lastRun'].clear();
			service['handle']({ type: 'gameStart' } as never);
			await new Promise((resolve) => setTimeout(resolve, 20));
		};
		return { ...shared, service, results, run, texts: () => store.currentTexts() };
	};

	it('two flows at the same time lose nothing, and each sees what the other saved', async () => {
		const up = calculate('{{shared.points}} + 1'); // "points" is "Points"
		const { values, run, texts, service } = start(flowOf('a', up, up, up), flowOf('b', up, up, up, { type: 'setText', key: 'points', text: '{{shared.Points}}' }));
		await run();
		expect(values.own).toEqual({ Points: 6 });
		await run();
		expect(values.own).toEqual({ Points: 12 });
		expect(texts()).toEqual({ points: '12' });
		expect(service['values'].get('a')).toBeUndefined(); // not a second one of the flow's own
	});

	it('in every way a formula and a condition are written, and an empty one is 0', async () => {
		const { values, run } = start(flowOf('a', calculate('{{shared.Mål}} + 1', 'shared.Mål'), calculate('shared.Mål * 2 + shared.gone', 'shared.b'), calculate('{{shared.gone ?? 7}} + {{state.me.winStreak}}', 'shared.c')));
		await run();
		expect(values.own).toEqual({ Mål: 1, b: 2, c: 7 });
		const flow = flowOf('a', calculate('1', 'shared.reached'));
		flow.nodes.push({ id: 'c', kind: 'condition', position: { x: 0, y: 0 }, data: { type: 'compare', left: '{{shared.goal}}', op: '<=', right: '{{shared.b}}' } });
		flow.edges = [{ id: '1', source: '0', target: 'c' }, { id: '2', source: 'c', target: '1' }];
		const other = start(flow);
		other.values.set('Goal', 3);
		other.values.set('b', 2);
		await other.run();
		expect(other.values.own).toEqual({ Goal: 3, b: 2 });
		other.values.set('b', 3);
		await other.run();
		expect(other.values.own.reached).toBe(1);
	});

	it('a question after a slow card reads what was saved while it ran', async () => {
		const flow = flowOf('a', { type: 'lookUp', sql: 'SELECT 1' } as never, calculate('1', 'shared.reached'));
		flow.nodes.push({ id: 'c', kind: 'condition', position: { x: 0, y: 0 }, data: { type: 'compare', left: '{{shared.Goal}}', op: '>=', right: '5' } });
		flow.edges = [{ id: '1', source: '0', target: '1' }, { id: '2', source: '1', target: 'c' }, { id: '3', source: 'c', target: '2' }];
		const { values, run, service } = start(flow), act = service['runAction'].bind(service);
		values.set('Goal', 1);
		service['runAction'] = async (from, action, event) => (action.type === 'lookUp' ? void values.set('Goal', 5) : act(from, action, event));
		await run();
		expect(values.own.reached).toBe(1);
	});

	it('text too, and Clear values leaves the name', async () => {
		const { values, run, texts } = start(flowOf('a', { type: 'setText', key: 'shared.Leader', text: '{{state.players.1.name}}' }, { type: 'setText', key: 'shared.Best', text: '1700' }, { type: 'clearValues', keys: 'shared.Goal' }));
		values.set('Goal', 5);
		await run();
		expect([values.own, texts()]).toEqual([{ Goal: null, Leader: SAMPLE_GAME_STATE.players[1].name, Best: 1700 }, {}]);
	});

	it('a test only says what it would be', async () => {
		const { values, service, results } = start(flowOf('a', calculate('{{shared.Points}} + 1'), { type: 'setText', key: 'more', text: '{{shared.Points}}' }));
		values.set('Points', 41);
		await service.testFlow('a');
		expect(values.own).toEqual({ Points: 41 });
		expect(results[0].results.map((r: { detail: string }) => r.detail)).toEqual(['Points = 42 (a test saves nothing under Values)', 'Text "more": 42']);
	});

	it('go only where somebody wrote them: not into a request by themselves', async () => {
		const { values, run, results } = start(flowOf('a', { type: 'httpPost', url: 'https://example.com', body: 'trigger' }, { type: 'httpPost', url: 'https://example.com', body: 'custom', template: 'Goal: {{shared.Goal}}' }));
		values.set('Goal', 1800);
		await run();
		expect([JSON.parse(results[0]).tokens['shared.Goal'], results[0].includes('1800'), results[1]]).toEqual([undefined, false, 'Goal: 1800']);
	});

	it('is checked and named like the others', () => {
		const problems = (...cards: FlowAction[]) => validateFlow(flowOf('a', ...cards));
		expect(problems(calculate('max({{shared.Points}}, {{state.me.rating}})'), calculate('1', 'shared.Mål'), { type: 'setText', key: 'shared.Goal', text: '{{shared.other}}' }, { type: 'clearValues', keys: 'shared.Goal' })).toEqual([]);
		expect([problems(calculate('1', 'shared.')), problems(calculate('1', 'shared')), problems({ type: 'setText', key: 'shared.', text: 'x' })].map((p) => p.length)).toEqual([1, 1, 1]);
		const words = (data: FlowAction) => inWords({ id: 'x', kind: 'action', position: { x: 0, y: 0 }, data });
		expect([words(calculate('1 + 1', 'shared.Season_wins')), words({ type: 'setText', key: 'shared.Goal', text: '1800' }), words({ type: 'setText', key: 'shared.Goal', text: '' })]).toEqual(['Season wins = 1 + 1', 'Goal = 1800', 'Goal = empty']);
	});
});

it('the AI lists, adds, corrects and deletes them, but never a password', async () => {
	const tools: Record<string, (args: object) => Promise<{ content: { text: string }[]; isError?: boolean }>> = {};
	const server = { registerTool: (name: string, _: unknown, run: never) => (tools[name] = run) } as never;
	registerValueReadTools(server);
	registerValueWriteTools(server);
	const { values, rank } = setup();
	mcpContext.sharedValues = values;
	rank({ current: ranked(1651.4) });
	const says = async (name: string, args: object = {}) => (await tools[name](args)).content[0].text;
	expect(JSON.parse(await says('set_value', { name: 'Season wins', value: '12' }))).toEqual({ name: 'Season wins', use: '{{shared.Season_wins}}', value: 12 });
	expect(JSON.parse(await says('set_value', { name: 'Peak rating', value: 1950 }))).toEqual({ name: 'Your peak rating', value: 1950 });
	expect((await tools.set_value({ name: 'Homey token', value: 'abc' })).isError).toBe(true);
	const { yours, readyMade } = JSON.parse(await says('list_values'));
	expect(yours).toEqual([{ name: 'Season wins', use: '{{shared.Season_wins}}', value: 12 }]);
	expect(readyMade).toContainEqual({ name: 'Your peak rating', use: '{{state.me.peakRating}}', value: 1950 });
	expect(JSON.parse(await says('set_value', { name: 'season wins', value: null }))).toEqual({ deleted: 'season wins' });
	expect([(await tools.set_value({ name: 'season wins', value: null })).isError, values.own]).toEqual([true, {}]);
});

describe('the ready-made ones', () => {
	it('your peak: the best season at first, then every new high, never the made-up rank of a replay', () => {
		const { values, rank, store } = setup();
		rank({ current: ranked(1651.4) });
		expect(values.me).toMatchObject({ rating: 1651.4, rank: 'Platinum 2', peakRating: 1812.4 }); // a season without a game has only its start number
		rank({ current: ranked(1651.4), new: ranked(1833.3, { isPredicted: true }) });
		expect(values.me).toMatchObject({ rating: 1833.3, peakRating: 1833.3 }); // at once, but what Slippi says then counts
		rank({ current: ranked(1830) });
		expect(values.me).toMatchObject({ rating: 1830, peakRating: 1830 });
		rank({ current: ranked(1830), new: ranked(2400, { isMock: true }) });
		rank({ current: ranked(1800) });
		expect(values.me).toMatchObject({ rating: 1800, peakRating: 1830 });
		quit.at(-1)!();
		expect(setup(store).values.me.peakRating).toBe(1830); // also before Slippi answers
	});

	it('the peak can be corrected, also down, but not under the rating of now', () => {
		const { values, rank, client } = setup();
		rank({ current: ranked(1651.4) });
		const correct = (rating: unknown) => (client.emit('SharedValueSet', PEAK_KEY, rating), values.me.peakRating);
		expect([correct(1950), correct(1700), correct(1500), correct('x'), correct(null)]).toEqual([1950, 1700, 1651.4, 1812.4, 1812.4]);
		expect(values.set(PEAK_KEY, -5)).toEqual({ problem: expect.any(String) });
	});

	it('without a ranked set there is no rating: 1100 is only where everybody starts', () => {
		const { values, rank } = setup();
		rank({ current: ranked(1100, { totalSets: 0, rank: 'NONE', seasons: [] }) });
		expect(values.me).toEqual(NOBODY);
	});

	it('the first sets of a season: a rating, and no rank or new peak before the fifth, like on Slippi', () => {
		const { values, rank } = setup(), after = (totalSets: number, rating: number, before = 1650) => (rank({ current: ranked(rating, { totalSets, rank: totalSets < 5 ? 'UNRANKED' : 'GOLD 3', seasons: [season(before), season(1900, 4)] }) }), values.me);
		expect(after(4, 1702)).toMatchObject({ rating: 1702, rank: null, peakRating: 1650 });
		expect(after(5, 1702)).toMatchObject({ rating: 1702, rank: 'Gold 3', peakRating: 1702 });
	});

	it('games: asked once for the same games, and nothing without "Add each game when it ends" or a name', async () => {
		const { values, local, history } = setup();
		const now = async (status: object) => (Object.assign(history.status, status), local.emit('HistoryStatus'), await new Promise(setImmediate), values.me);
		expect(await now({})).toEqual(NOBODY);
		history.rows = [{ won: 7, lost: 3, streak: 4, best: 11 }];
		expect(await now({ me: 'NOVA#1', games: 10 })).toMatchObject({ winsToday: 7, lossesToday: 3, winRateToday: 70, winStreak: 4, bestWinStreak: 11 });
		await now({ state: 'importing', games: 500 });
		await now({ state: 'idle', games: 10 });
		expect(history.asked).toBe(1);
		history.rows = [{ won: 0, lost: 0, streak: 4, best: 11 }];
		expect(await now({ games: 11 })).toMatchObject({ winsToday: 0, winRateToday: null });
		expect(await now({ importOnGameEnd: false })).toMatchObject({ winsToday: null, winStreak: null, bestWinStreak: 11 });
		expect(await now({ me: null })).toEqual(NOBODY);
	});

	it('a game counts the moment it ends, once, by the rules of the history: flows hear of it before the replay is read', async () => {
		const { values, local, history } = setup();
		const people = [{ playerIndex: 0, connectCode: 'nova#1' }, { playerIndex: 1, connectCode: 'KITE#2' }];
		const post = (playerIndex: number, stocksRemaining: number) => ({ post: { playerIndex, stocksRemaining, percent: 10 * playerIndex } });
		let nth = 0;
		/** Over with these stocks, mine first. `start` = the game start before it. */
		const over = (mine: number, other: number, more: object = {}, settings: object = {}, start = `game ${++nth}`) => {
			local.emit('GameSettings', { gameStartId: start });
			local.emit('PostGameStats', { gameEnd: { gameEndMethod: 2, placements: people.map(({ playerIndex }) => ({ playerIndex, position: (playerIndex === 0) === mine > other ? 0 : 1 })) }, lastFrame: { players: { 0: post(0, mine), 1: post(1, other) } }, postGameStats: null, settings: { players: people, ...settings }, ...more });
			const { winsToday, lossesToday, winRateToday, winStreak, bestWinStreak } = values.me;
			return [winsToday, lossesToday, winRateToday, winStreak, bestWinStreak];
		};
		const count = async (rows: object, games: number) => ((history.rows = [rows]), Object.assign(history.status, { me: 'NOVA#1', games }), local.emit('HistoryStatus'), await new Promise(setImmediate));
		expect(over(2, 0)).toEqual([null, null, null, null, null]); // nobody knows the games before it yet
		await count({ won: 1, lost: 0, streak: 1, best: 1 }, 10);
		expect(over(1, 0)).toEqual([2, 0, 100, 2, 2]);
		expect(over(1, 0, {}, {}, `game ${nth}`)).toEqual([2, 0, 100, 2, 2]); // told twice, or a set loaded from old replays
		expect(over(0, 3)).toEqual([2, 1, 67, 0, 2]);
		for (const other of [() => over(0, 0), () => over(4, 0, { isReplay: true }), () => over(4, 0, {}, { isSimulated: true }), () => over(4, 0, {}, { isTeams: true }), () => over(4, 0, {}, { players: [people[1], { playerIndex: 0, connectCode: 'MOSS#3' }] })]) expect(other()).toEqual([2, 1, 67, 0, 2]);
		await count({ won: 3, lost: 1, streak: 1, best: 5 }, 11); // what the history says then stays
		expect(values.me).toMatchObject({ winsToday: 3, lossesToday: 1, winRateToday: 75, winStreak: 1, bestWinStreak: 5 });
	});

	it('the rating stays while the history is silent, and goes with its player', async () => {
		const { values, local, rank } = setup();
		rank({ current: ranked(1651.4) });
		local.emit('HistoryStatus'); // it doesn't know yet who is signed in
		await new Promise(setImmediate);
		expect(values.me).toMatchObject({ rating: 1651.4, rank: 'Platinum 2', peakRating: 1812.4 });
		local.emit('CurrentPlayer', { connectCode: 'KITE#2' }); // another account, and Slippi doesn't answer
		expect(values.me).toEqual(NOBODY);
	});

	it('the numbers of a real history: a tie and a warm-up break no streak, and yesterday is not today', () => {
		const db = openHistoryDb(':memory:');
		const numbers = () => runQuery(db, MY_NUMBERS, 1).rows[0];
		setMeta(db, 'me_code', 'NOVA#1');
		expect(numbers()).toEqual({ won: 0, lost: 0, streak: null, best: null });
		const today = new Date();
		today.setHours(0, 0, 10, 0); // local, as the person counts
		let n = 0;
		const play = (days: number, results: string) => [...results].forEach((result) => {
			const at = new Date(today.getTime());
			at.setDate(at.getDate() - days);
			const id = db.prepare('INSERT INTO games (path, started_at, is_teams, player_count) VALUES (?, ?, 0, 2)').run(`${++n}.slp`, new Date(at.getTime() + n * 1000).toISOString()).lastInsertRowid;
			const won = { W: 1, L: 0 }[result] ?? null;
			for (const [code, w] of [['nova#1', won], ['KITE#2', won === null ? null : 1 - won]]) db.prepare('INSERT INTO players (game_id, connect_code, won) VALUES (?, ?, ?)').run(id, code, w);
		});
		play(3, 'WWLWWWW');
		play(1, 'WL');
		play(0, 'WW-W');
		expect(numbers()).toEqual({ won: 3, lost: 0, streak: 3, best: 5 });
		play(0, 'L');
		expect(numbers()).toEqual({ won: 3, lost: 1, streak: 0, best: 5 });
		db.close();
	});
});
