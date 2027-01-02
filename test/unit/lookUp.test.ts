import 'reflect-metadata';
import type { Flow, FlowAction, FlowFailure, FlowNode, FlowTokens } from '../../frontend/src/lib/models/types/flow';
import { describe as inWords } from '../../frontend/src/lib/components/flows/flowOptions';
import { flowNames, wholeFlow } from '../../frontend/src/lib/components/flows/keyText';
import { DEMO_FLOWS } from '../../frontend/src/lib/content/demoFlows';
import { calcKeys, fillSql, keyOrigins, keysBefore, knownKeyCheck, listFields, ownNames, validateFlow } from '../../frontend/src/lib/utils/flowEngine';
import { actionSchema } from '../../frontend/src/lib/utils/flowKeys';
import { beside, characterIn, CHARACTERS, columnsOf, LOOK_UPS, readyOf, versus } from '../../frontend/src/lib/utils/lookUp';
import { repeatCount } from '../../frontend/src/lib/utils/repeats';
import { InGameState } from '../../frontend/src/lib/models/enum';
import { mcpContext } from '../../electron/services/mcp/mcpContext';

const workers: { posted: { type: string; [key: string]: unknown }[]; say: (msg: unknown) => void }[] = [];
jest.mock('worker_threads', () => ({
	Worker: class {
		posted: { type: string }[] = [];
		say = (_: unknown) => {};
		constructor() { workers.push(this as never); }
		on = (name: string, fn: (msg: unknown) => void) => void (name === 'message' && (this.say = fn));
		postMessage = (msg: { type: string }) => void this.posted.push(msg);
	},
}));
/** Each query's process. It answers with the SQL, only 'ENDLESS' goes on until somebody stops it. */
const queries: { sql?: string; stopped?: true }[] = [];
jest.mock('electron', () => ({
	app: { getPath: () => '/tmp', getVersion: () => '1.0.0' }, dialog: {},
	utilityProcess: {
		fork: () => {
			const query: (typeof queries)[number] = {}, on: Record<string, (msg?: unknown) => void> = {};
			queries.push(query);
			return {
				once: (name: string, fn: () => void) => ((on[name] = fn), name === 'spawn' && fn()),
				postMessage: ([sql]: string[]) => ((query.sql = sql), sql !== 'ENDLESS' && on.message({ result: sql })),
				kill: () => (query.stopped = true),
			};
		},
	},
}));
jest.mock('electron-store', () => class { get = () => undefined; set = () => {}; delete = () => {}; });
/* eslint-disable @typescript-eslint/no-require-imports */
const { FlowService } = require('../../electron/services/flowService') as typeof import('../../electron/services/flowService');
const { ElectronHighlightStore } = require('../../electron/services/store/storeHighlights') as typeof import('../../electron/services/store/storeHighlights');
const { HistoryService } = require('../../electron/services/history/historyService') as typeof import('../../electron/services/history/historyService');
const none: any = new Proxy({}, { get: (_, key) => (key === 'then' ? undefined : key === 'scope' ? () => none : () => undefined) });

type LookUp = Extract<FlowAction, { type: 'lookUp' }>;
const node = (id: string, kind: FlowNode['kind'], data: unknown) => ({ id, kind, position: { x: 0, y: 0 }, data }) as FlowNode;
const card = (more: Partial<LookUp> = {}): LookUp => ({ type: 'lookUp', ...versus('Falco'), ...more });
/** Every 2 minutes, look up, write it on stream; an Error card beside it. */
const flowWith = (look: LookUp = card(), more: { minutes?: number; next?: FlowAction; cards?: FlowNode[] } & Partial<Flow> = {}): Flow => {
	const { minutes = 2, next = { type: 'setText', key: 'title', text: '{{percent}}% against Falco' }, cards = [], ...rest } = more;
	return {
		id: 'f', name: 'F', enabled: true,
		nodes: [node('t', 'trigger', { type: 'every', seconds: minutes * 60 }), node('look', 'action', look), node('next', 'action', next), node('oops', 'action', { type: 'setText', key: 'why', text: '{{error}}' }), ...cards],
		edges: [{ id: '1', source: 't', target: 'look' }, { id: '2', source: 'look', target: 'next' }, { id: '3', source: 'look', sourceHandle: 'error', target: 'oops' }],
		...rest,
	};
};

describe('the names a lookup gives its columns', () => {
	it.each([
		['SELECT count(won) AS games, sum(won) as Won FROM my_games', ['games', 'Won']],
		["SELECT stage, g.mode, max(a, b) AS best -- the, best\nFROM my_games AS g WHERE x = 'a, FROM b'", ['stage', 'mode', 'best']],
		['WITH last AS (SELECT won, stage FROM my_games LIMIT 5) SELECT DISTINCT avg(won) AS rate FROM last', ['rate']],
		['SELECT (SELECT count(*) FROM games) AS all_games, 1 AS one', ['all_games', 'one']],
		['SELECT count(*), * FROM my_games', ['', '']],
		["SELECT 'it''s, me' AS text FROM a UNION SELECT b FROM c", ['text']],
		['', []],
	])('%s', (sql, names) => expect(columnsOf(sql)).toEqual(names));

	it('the ready ones all have some, and one for each character is known again', () => {
		for (const { about, sql } of LOOK_UPS) expect(validateFlow(flowWith(card({ about, sql }), { next: { type: 'log', message: 'x' } }))).toEqual([]);
		expect(LOOK_UPS.map(({ sql }) => readyOf(sql))).toEqual(LOOK_UPS.map((_, i) => i));
		expect(CHARACTERS).toHaveLength(26);
		expect(CHARACTERS.filter((name) => characterIn(versus(name).sql) !== name || readyOf(versus(name).sql) !== 0 || versus(name).about !== `Win rate against ${name}`)).toEqual([]);
		expect(readyOf(`${versus('Fox').sql} AND stage = 'Battlefield'`)).toBe(-1);
	});

	it('behind another card its values get a number instead of taking the place of that one’s, and it is still the ready one', () => {
		const first = columnsOf(versus('Falco').sql), second = beside(versus('Fox').sql, first);
		expect(columnsOf(second)).toEqual(['games_2', 'won_2', 'percent_2']);
		expect([characterIn(second), flowNames(flowWith(card({ sql: second })))('next').label('percent_2')]).toEqual(['Fox', 'Percent 2']);
		expect(columnsOf(beside(versus('Marth').sql, [...first, 'won_2']))).toEqual(['games_3', 'won_3', 'percent_3']);
		expect(LOOK_UPS.map(({ sql }) => readyOf(beside(sql, columnsOf(sql))))).toEqual(LOOK_UPS.map((_, i) => i));
		// The columns of one with a list are its items' values: they keep their names.
		expect(LOOK_UPS.filter(({ key }) => !key).filter(({ sql }) => beside(sql, ['stage', 'mode']) !== sql || columnsOf(beside(sql, columnsOf(sql))).some((name) => columnsOf(sql).includes(name)))).toEqual([]);
	});
});

describe('a "Look up in my games" card', () => {
	it('says what it looks up, never its SQL, and the clock says how often', () => {
		expect(inWords(node('a', 'action', card()))).toBe('Look up: Win rate against Falco');
		expect([1, 30, 60, 90, 120, 3600, 7200].map((seconds) => inWords(node('t', 'trigger', { type: 'every', seconds })))).toEqual(['Every second', 'Every 30 seconds', 'Every minute', 'Every 90 seconds', 'Every 2 minutes', 'Every hour', 'Every 2 hours']);
		expect([1, 30, 7, 3600, 7200, 86_400].map(repeatCount)).toEqual(['Runs 3,600 times an hour', 'Runs 120 times an hour', 'Runs about 514 times an hour', 'Runs once an hour', 'Runs 12 times a day', 'Runs once a day']);
	});

	it('its columns are values for the cards after it before it has ever run, with plain names', () => {
		const flow = flowWith(card({ sql: 'SELECT count(won) AS games, avg(won) AS win_rate FROM my_games' }), { next: { type: 'log', message: '{{win_rate}} {{games}}' } });
		expect(validateFlow(flow)).toEqual([]);
		expect(keysBefore(flow, 'next')).toEqual(expect.arrayContaining(['games', 'win_rate']));
		expect(keysBefore(flow, 'look')).not.toContain('games');
		expect(flowNames(flow)('next').label('win_rate')).toBe('Win rate');
		expect(wholeFlow(flow).label('games')).toBe('Games');
		expect(keyOrigins(flow, 'next')).toMatchObject({ win_rate: { type: 'lookUp', meaning: 'Win rate against Falco' } });
		expect(actionSchema(card()).map((r) => [r.key, r.label])).toEqual([['games', 'Games'], ['won', 'Won'], ['percent', 'Percent']]);
		expect([ownNames(flow), calcKeys(flow)]).toEqual([[], []]); // nothing to clear
	});

	it('with a list name its rows are a list of the flow', () => {
		const flow = flowWith(card({ sql: 'SELECT stage, count(*) AS games FROM my_games GROUP BY stage', key: 'stages' }), { next: { type: 'log', message: '{{stages.2.stage}} {{stages.count}}' } });
		expect(validateFlow(flow)).toEqual([]);
		expect(keysBefore(flow, 'next')).toEqual(expect.arrayContaining(['stage', 'stages', 'stages.count']));
		expect(listFields(flow, 'stages')).toEqual(['added', 'stage', 'games']);
		expect(knownKeyCheck(flow)('stages.1.games')).toBe(true);
		expect(calcKeys(flow)).toEqual(['stages', 'stages.count']);
	});

	it('what is wrong with it is said before it runs', () => {
		const wrong = (more: Partial<LookUp>, cards: FlowNode[] = []) => validateFlow(flowWith(card(more), { cards, next: { type: 'log', message: 'x' } }));
		expect(wrong({ sql: '', about: '' })).toEqual(['Look up in my games: choose what to look up', 'Look up in my games needs a name']);
		expect(wrong({ sql: 'SELECT count(*) FROM my_games' })).toEqual(['Look up in my games: every column needs a name (count(*) AS games)']);
		expect(wrong({ key: 'a list' })).toEqual([expect.stringContaining('a list needs a name')]);
		expect(wrong({}, [node('c', 'action', { type: 'calculate', key: 'won', formula: '1' })])).toEqual([expect.stringContaining('"won" is already the name of a Calculate or List card')]);
		expect(wrong({ sql: 'SELECT count(*) AS games FROM my_games WHERE stage = {{nothing}}' })).toEqual(['Unknown value: {{nothing}}']);
		expect([0, 1.5, 86_401, undefined, 1, 86_400].map((seconds) => validateFlow({ ...flowWith(), nodes: [node('t', 'trigger', { type: 'every', seconds }), ...flowWith().nodes.slice(1)] }).length)).toEqual([1, 1, 1, 1, 0, 0]);
	});
});

describe('values in the SQL', () => {
	const tokens = { name: `O'Nova"; DROP TABLE games; --`, code: 'NOVA#1', percent: 12.5, won: true, empty: null } as FlowTokens;
	it('are handed over beside it, never written into it', () => {
		expect(fillSql('SELECT 1 AS a WHERE n = {{name}} AND c = {{code}} AND p > {{percent}} AND w = {{won}}', tokens))
			.toEqual({ sql: 'SELECT 1 AS a WHERE n = ? AND c = ? AND p > ? AND w = ?', values: [tokens.name, 'NOVA#1', 12.5, 1] });
		expect(fillSql("n = '{{name}}' AND n LIKE '%{{code}}%' AND s = 'it''s' AND m = 'it''s {{code}}'", tokens))
			.toEqual({ sql: "n = ? AND n LIKE ? AND s = 'it''s' AND m = ?", values: [tokens.name, '%NOVA#1%', "it's NOVA#1"] });
	});
	it('one that is empty is nothing, or what stands after ??', () => {
		expect(fillSql("a = {{empty}} OR b LIKE '%{{gone}}%' OR c = {{empty ?? 5}} OR d = {{gone ?? Fox}}", tokens)).toEqual({ sql: 'a = ? OR b LIKE ? OR c = ? OR d = ?', values: [null, null, 5, 'Fox'] });
	});
	it('one in a comment doesn’t count', () => expect(fillSql('SELECT 1 AS a -- not {{name}}\nFROM b /* {{code}} */', tokens)).toEqual({ sql: 'SELECT 1 AS a  \nFROM b  ', values: [] }));
});

const RECORD = { games: 64, won: 37, percent: 57.8125 };
/** Froggi's own flow service with a history that answers `rows` (or fails with it) after `takes` ms. */
const setup = (stored: Flow[] = []) => {
	const history = { rows: [RECORD] as Record<string, unknown>[] | string, takes: 0, games: 64, me: 'NOVA#1' as string | null };
	const asked: { sql: string; limit: number; values: unknown }[] = [], sent: [string, unknown][] = [], answers: unknown[] = [], heard: Record<string, (...args: any[]) => void> = {};
	const now = { runs: 0, most: 0 };
	mcpContext.historyService = {
		getStatus: () => ({ games: history.games, me: history.me }),
		latest: async (sql: string, limit: number, values: unknown) => {
			asked.push({ sql, limit, values });
			now.most = Math.max(now.most, ++now.runs);
			if (history.takes) await new Promise((resolve) => setTimeout(resolve, history.takes));
			now.runs--;
			if (typeof history.rows === 'string') throw new Error(history.rows);
			return { columns: [], rows: history.rows, truncated: false };
		},
	} as never;
	const state: Record<string, unknown> = {}, errors: unknown[][] = [];
	const log = { scope: () => log, info: () => {}, warn: () => {}, error: (...line: unknown[]) => errors.push(line) } as never;
	const repo = { find: async () => stored, save: async () => {}, create: (x: unknown) => x, delete: async () => {} };
	const store = new ElectronHighlightStore(none, none);
	const messages = { sendMessage: (topic: string, value: unknown) => sent.push([topic, value]), sendInitMessage: (...answer: unknown[]) => answers.push(answer), sendHostMessage: () => undefined };
	const service = new FlowService(log, none, { on: (name: string, fn: () => void) => (heard[name] = fn) } as never, none, { initializing: Promise.resolve(), getRepository: () => repo } as never, messages as never, none, none, none, none, none, none, none, none, store, none, { usedNames: [], putAway: () => null, list: () => [] } as never, none, none);
	service.stateTokens = () => ({ ...state }) as never;
	service['context'] = () => ({}) as never;
	/** Minutes go by, with everything that waits in between. */
	const pass = (minutes: number) => jest.advanceTimersByTimeAsync(minutes * 60_000);
	const failures = () => ((sent.filter(([topic]) => topic === 'FlowFailures').at(-1)?.[1] ?? []) as FlowFailure[]).map((f) => f.message);
	return { service, history, asked, answers, heard, state, now, errors, pass, failures, sent, texts: () => store.currentTexts() };
};

describe('"Repeats"', () => {
	beforeEach(() => void jest.useFakeTimers());
	afterEach(() => (jest.useRealTimers(), (mcpContext.historyService = undefined as never)));

	it('runs soon after the flow goes on, then again and again, until it is off or deleted', async () => {
		const { service, asked, texts, pass } = setup();
		await pass(0);
		await service.saveFlow(flowWith(card(), { enabled: false }));
		await pass(10);
		expect(asked).toHaveLength(0);
		await service.saveFlow(flowWith());
		expect(asked).toHaveLength(0);
		await pass(0.1);
		expect(asked).toHaveLength(1);
		expect(texts()).toEqual({ title: '57.813% against Falco' });
		await pass(6);
		expect(asked).toHaveLength(4);
		await service.saveFlow(flowWith(card(), { enabled: false }));
		await pass(10);
		expect(asked).toHaveLength(4);
		await service.saveFlow(flowWith());
		await pass(2.1);
		expect(asked).toHaveLength(6); // soon, and after 2 minutes
		await service.deleteFlow('f');
		await pass(10);
		expect(asked).toHaveLength(6);
		expect(jest.getTimerCount()).toBe(0);
	});

	it('saved again: another time starts it over, anything else waits for the next time', async () => {
		const { service, asked, texts, pass } = setup();
		await pass(0);
		await service.saveFlow(flowWith());
		await pass(1);
		await service.saveFlow(flowWith(card(), { next: { type: 'setText', key: 'title', text: '{{won}} of {{games}}' } }));
		await pass(0.5);
		expect([asked.length, texts().title]).toEqual([1, '57.813% against Falco']);
		await pass(0.7);
		expect([asked.length, texts().title]).toEqual([2, '37 of 64']);
		await service.saveFlow(flowWith(card(), { minutes: 30 }));
		await pass(0.1);
		expect(asked).toHaveLength(3);
		await pass(29);
		expect(asked).toHaveLength(3);
		await pass(1);
		expect(asked).toHaveLength(4);
	});

	it('goes on after a restart of Froggi, also one that was saved with minutes', async () => {
		const old = flowWith();
		old.nodes[0].data = { type: 'every', minutes: 2 } as never;
		const { asked, pass } = setup([old, flowWith(card(), { id: 'off', enabled: false })]);
		await pass(0.1);
		expect(asked).toHaveLength(1);
		await pass(2);
		expect(asked).toHaveLength(2);
	});

	it('never runs twice at the same time, also with two clocks: the next one waits its turn', async () => {
		const { service, history, asked, now, pass } = setup();
		await pass(0);
		history.takes = 90_000;
		const flow = flowWith(card(), { minutes: 1 });
		await service.saveFlow({ ...flow, nodes: [...flow.nodes, node('t2', 'trigger', { type: 'every', seconds: 60 })], edges: [...flow.edges, { id: '4', source: 't2', target: 'look' }] });
		await pass(10);
		expect(now.most).toBe(1);
		expect(asked.length).toBeGreaterThanOrEqual(6); // one after the other, without a break
		history.takes = 0;
		await pass(5);
		const before = asked.length;
		await pass(2);
		expect(asked.length - before).toBe(4); // and each clock is back to its minutes
	});

	it('a run that hangs doesn’t stop the clock for ever', async () => {
		const { service, history, asked, pass } = setup();
		await pass(0);
		history.takes = 2 ** 30;
		await service.saveFlow(flowWith());
		await pass(9);
		expect(asked).toHaveLength(1);
		await pass(2);
		expect(asked).toHaveLength(2);
	});
});

describe('a lookup in a flow', () => {
	beforeEach(() => void jest.useFakeTimers());
	afterEach(() => (jest.useRealTimers(), (mcpContext.historyService = undefined as never)));

	it('that finds nothing leaves the text on stream as it was, says why once, and the reason goes when it works again', async () => {
		const { service, history, errors, failures, texts, pass } = setup();
		await pass(0);
		await service.saveFlow(flowWith());
		await pass(0.1);
		const shown = texts().title;
		for (const [rows, why] of [[[], 'No games found'], [[{ games: 0, won: null, percent: null }], 'No games found'], ['no such column: wins', 'no such column: wins']] as [Record<string, unknown>[] | string, string][]) {
			history.rows = rows;
			await pass(4);
			expect(texts()).toEqual({ title: shown, why });
			expect(failures()[0]).toBe(why);
		}
		expect(failures()).toEqual(['no such column: wins', 'No games found']);
		expect(errors).toHaveLength(2);
		history.rows = [{ games: 65, won: 38, percent: 58 }];
		await pass(2);
		expect(texts().title).toBe('58% against Falco');
		expect(failures()).toEqual([]);
	});

	it('says what is missing: games, who you are, or an opponent', async () => {
		const { service, history, asked, state, failures, pass } = setup();
		await pass(0);
		const look = LOOK_UPS[1];
		history.games = 0;
		history.rows = [{ won: 0, lost: 0 }];
		await service.saveFlow(flowWith(card({ about: look.about, sql: look.sql }), { next: { type: 'setText', key: 'title', text: '{{won}} - {{lost}}' } }));
		await pass(0.1);
		expect(failures()).toEqual(['Froggi doesn\'t know who is playing right now']);
		await expect(service['rowsOf']('SELECT 1 AS a WHERE b = {{state.stage.name}}', {})).rejects.toThrow('Empty right now: Current stage');
		expect(asked).toHaveLength(0);
		Object.assign(state, { 'state.players.1.connectCode': 'NOVA#1', 'state.players.2.connectCode': "KITE#2' OR 1=1" });
		await pass(2);
		expect(failures()[0]).toBe('No games yet. Import your replays in Settings, Game history');
		expect(asked[0]).toMatchObject({ sql: expect.stringContaining('IN (?, ?)'), values: ['NOVA#1', "KITE#2' OR 1=1"] });
		Object.assign(history, { games: 9, me: null });
		await pass(2);
		expect(failures()[0]).toBe('Sign in to Slippi, so Froggi knows which player you are');
		history.me = 'NOVA#1';
		await pass(2);
		expect(failures()).toEqual([]); // 0 - 0 is an answer
		state['state.isTeams'] = true; // my_games has singles only: that would be the score against one of the two
		await pass(2);
		expect(failures()).toEqual(['This lookup is for singles']);
		// Froggi has just started and hasn't counted the games yet: what is found is found.
		Object.assign(history, { games: 0, me: null, rows: [{ won: 3, lost: 1 }] });
		state['state.isTeams'] = false;
		await pass(2);
		expect(failures()).toEqual([]);
	});

	it('keeps all rows as a list for the cards after it', async () => {
		const { service, history, texts, pass } = setup();
		await pass(0);
		history.rows = [{ stage: 'Battlefield', games: 9 }, { stage: 'Dream Land N64', games: 4 }];
		await service.saveFlow(flowWith(card({ sql: 'SELECT stage, count(*) AS games FROM my_games GROUP BY stage', key: 'stages' }), { next: { type: 'setText', key: 'title', text: '{{stage}}, then {{stages.2.stage}} of {{stages.count}}' } }));
		await pass(0.1);
		expect(texts().title).toBe('Battlefield, then Dream Land N64 of 2');
	});

	it('the cards beside it don’t wait, and off means nothing comes after it', async () => {
		const { service, history, texts, pass } = setup();
		await pass(0);
		history.takes = 10_000;
		const flow = flowWith(card(), { cards: [node('beside', 'action', { type: 'setText', key: 'beside', text: 'Go!' })] });
		flow.edges.push({ id: '4', source: 't', target: 'beside' });
		await service.saveFlow(flow);
		await pass(0.1);
		expect(texts()).toEqual({ beside: 'Go!' });
		await service.saveFlow({ ...flow, enabled: false });
		await pass(1);
		expect(texts()).toEqual({ beside: 'Go!' });
	});

	it('"Test" shows the numbers, and runs nothing behind a lookup that found none', async () => {
		const { service, history, sent, texts, pass } = setup();
		await pass(0);
		await service.saveFlow(flowWith(card(), { enabled: false }));
		const test = async () => (await service.testFlow('f'), (sent.at(-1)![1] as { results: { detail: string }[] }).results.map((r) => r.detail));
		expect((await test())[0]).toBe('Games: 64, Won: 37, Percent: 57.813');
		history.rows = [];
		expect(await test()).toEqual(['No games found', expect.stringContaining('"why"')]); // the text didn't fail, so it isn't there
		expect(texts().title).toBe('57.813% against Falco');
	});

	it('"Try it" answers who asked, also for a card that isn’t saved yet', async () => {
		const { history, heard, answers, pass } = setup();
		await pass(0);
		heard.FlowLookUp('new', versus('Fox').sql, 'phone');
		await pass(0);
		history.rows = 'near "SELCT": syntax error';
		heard.FlowLookUp('new', 'SELCT 1');
		await pass(0);
		expect(answers).toEqual([
			['phone', 'FlowLookedUp', { sql: versus('Fox').sql, rows: [{ ...RECORD, percent: 57.813 }] }],
			[undefined, 'FlowLookedUp', { sql: 'SELCT 1', problem: 'near "SELCT": syntax error' }],
		]);
	});

	it('the examples: ready to turn on', () => {
		for (const id of ['demo-win-rate', 'demo-sponsors']) expect(validateFlow(DEMO_FLOWS.find((f) => f.id === id)!)).toEqual([]);
	});

	it('the example with pictures shows 1, 2, 3 and 1 again', async () => {
		const { service, errors, failures, pass } = setup();
		await pass(0);
		await service.saveFlow({ ...DEMO_FLOWS.find((f) => f.id === 'demo-sponsors')!, id: 'f', enabled: true });
		for (const picture of [1, 2, 3, 1]) {
			await pass(picture === 1 && !errors.length ? 0.1 : 5);
			expect(failures()[0]).toContain(`${picture}.png"`); // no such file here: that is how the test sees which one
		}
	});
});

describe('the game history', () => {
	beforeEach(() => void jest.useFakeTimers({ doNotFake: ['setImmediate'] }));
	afterEach(() => jest.useRealTimers());
	const setup = (addsGames = true) => {
		const heard: Record<string, ((...args: any[]) => void)[]> = {};
		const emitter = { on: (name: string, fn: () => void) => void (heard[name] ??= []).push(fn) } as never;
		const settings = { getReplayRootPath: () => '/replays', getCurrentPlayerConnectCode: () => 'NOVA#1' } as never;
		const service = new HistoryService('/tmp', none, { get: () => addsGames, set: () => {}, onDidChange: () => {} } as never, emitter, emitter, none, settings);
		const worker = workers.at(-1)!, emit = (name: string, ...args: unknown[]) => heard[name].forEach((fn) => fn(...args));
		const before = queries.length, asked = () => queries.length - before;
		/** A lookup as a flow does it. true = it was asked by now. */
		const look = () => void service.latest('SELECT 1 AS a', 1).catch(() => {});
		const goBy = async (ms: number) => (await jest.advanceTimersByTimeAsync(ms), await new Promise(setImmediate));
		return { service, worker, emit, asked, look, goBy };
	};

	it('new replays are imported by themselves a little after the start, unless that is off', async () => {
		const { worker, goBy, emit } = setup(), types = (w: { posted: { type: string }[] }) => w.posted.map(({ type }) => type).filter((type) => ['import', 'count'].includes(type));
		expect(types(worker)).toEqual([]);
		await goBy(30_000);
		expect(types(worker)).toEqual(['import']);
		const off = setup(false);
		await off.goBy(30_000);
		expect(types(off.worker)).toEqual(['count']);
		off.emit('HistoryImportOnGameEnd', true);
		expect(types(off.worker)).toEqual(['count', 'import']); // turned on: at once
		emit('HistoryImportOnGameEnd', false);
		expect(types(worker)).toEqual(['import']);
	});

	it('a lookup that never ends is stopped and fails alone: the next ones get their answers', async () => {
		const { service, goBy } = setup(), answers: unknown[] = [];
		for (const sql of ['ENDLESS', 'SELECT 1', 'ENDLESS', 'SELECT 2']) service.query(sql, 1).then((found) => answers.push(found), () => answers.push('failed'));
		await goBy(15_000);
		expect(answers).toEqual(['failed', 'SELECT 1']);
		await goBy(15_000);
		expect(answers).toEqual(['failed', 'SELECT 1', 'failed', 'SELECT 2']);
		expect(queries.slice(-4).every((query) => query.stopped)).toBe(true);
	});

	it('the game that just ended counts: a lookup waits until its replay is in, also one that is asked with "A set is over"', async () => {
		const { worker, emit, asked, look, goBy } = setup();
		look();
		await goBy(0);
		expect(asked()).toBe(1); // no game just ended
		emit('GameState', InGameState.End);
		look();
		await goBy(1000);
		emit('PostGameStats', { replayPath: 'a.slp' });
		await goBy(3000);
		expect([worker.posted.at(-1)!.type, asked()]).toEqual(['importFile', 1]);
		worker.say({ type: 'gameIsIn' });
		await goBy(0);
		expect(asked()).toBe(2);
	});

	it('a flow hears of the end first, and a game that somebody quit has no End', async () => {
		const { worker, emit, asked, look, goBy } = setup();
		look();
		emit('PostGameStats', { replayPath: 'a.slp' });
		await goBy(4000);
		expect(asked()).toBe(0);
		worker.say({ type: 'gameIsIn' });
		await goBy(0);
		expect(asked()).toBe(1);
	});

	it('it never waits for ever, and not for a game that isn’t added', async () => {
		const { emit, asked, look, goBy } = setup();
		emit('GameState', InGameState.End);
		look();
		await goBy(19_000);
		expect(asked()).toBe(0);
		await goBy(2000);
		expect(asked()).toBe(1);
		emit('GameState', InGameState.Time);
		look();
		emit('GameEndWithoutReplay');
		await goBy(0);
		expect(asked()).toBe(2);
		const off = setup(false);
		off.emit('GameState', InGameState.End);
		off.look();
		await off.goBy(0);
		expect(off.asked()).toBe(1);
	});
});
