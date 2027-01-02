import 'reflect-metadata';
import type { Flow, FlowNode } from '../../frontend/src/lib/models/types/flow';
import { whyNot } from '../../frontend/src/lib/components/flows/flowOptions';
import { averageOf, KEPT_RUNS, RunShow, timeText, tokensOf, withRun, withTime, type FlowRunStep, type FlowTiming, type RunStat, type ShownRun, type TokensUsed } from '../../frontend/src/lib/utils/flowRun';
import { mcpContext } from '../../electron/services/mcp/mcpContext';
jest.mock('electron-store', () => class { get = () => undefined; set = () => undefined; });
jest.mock('electron', () => ({ app: { getPath: () => '/tmp', getVersion: () => '1.0.0' }, dialog: {} }));
const { FlowService } = require('../../electron/services/flowService') as typeof import('../../electron/services/flowService');
const none: any = new Proxy({}, { get: (_, key) => (key === 'then' ? undefined : key === 'scope' ? () => none : () => undefined) });

const node = (id: string, kind: FlowNode['kind'], data: unknown) => ({ id, kind, position: { x: 0, y: 0 }, data }) as FlowNode;
const say = (id: string, message: string) => node(id, 'action', { type: 'log', message });
const line = (from: string, sourceHandle?: string) => ({ from, sourceHandle });
/** Each card with the line that leads there: [card, from, output]. */
const flowOf = (...cards: [FlowNode, ReturnType<typeof line>?][]): Flow => ({
	id: 'f', name: 'F', enabled: true, nodes: cards.map(([n]) => n),
	edges: cards.flatMap(([n, l]) => (l ? [{ id: `${l.from}>${n.id}`, source: l.from, target: n.id, ...(l.sourceHandle && { sourceHandle: l.sourceHandle }) }] : [])) as Flow['edges'],
});
const when = node('t', 'trigger', { type: 'appCall', example: '{ "user": "Nova" }' });
const percent = node('if', 'condition', { type: 'compare', left: '{{state.players.1.percent}}', op: '>=', right: '100' });

const setup = (isOpen = true) => {
	const heard: Record<string, (...args: any[]) => void> = {}, steps: FlowRunStep[] = [], sent: any[] = [], lines: string[] = [], timings: FlowTiming[] = [];
	const log = { scope: () => log, info: (...args: unknown[]) => lines.push(args.join(' ')), warn: () => {}, error: () => {} } as never;
	const repo = { find: async () => [], save: async () => {}, create: (x: unknown) => x, delete: async () => {} };
	const messages = { sendMessage: (topic: string, value: unknown) => sent.push([topic, value]), sendHostMessage: (topic: string, value: any) => (topic === 'FlowStep' ? steps.push(value) : topic === 'FlowTiming' && timings.push(value)) };
	const service = new FlowService(log, none, { on: (name: string, fn: () => void) => (heard[name] = fn) } as never, none, { initializing: Promise.resolve(), getRepository: () => repo } as never, messages as never, none, none, none, none, none, none, none, none, none, none, { usedNames: [], list: () => [], putAway: (v: string) => v } as never, { takeDiscord: () => undefined } as never, none);
	const game: Record<string, unknown> = { 'state.players.1.percent': 0 };
	service.stateTokens = () => ({ ...game }) as never;
	service['context'] = () => ({ players: [] }) as never;
	if (isOpen) service['editing'] = { id: 'f', card: null };
	const wait = (ms = 15) => new Promise((resolve) => setTimeout(resolve, ms));
	const save = async (flow: Flow) => { const r = await service.saveFlow(flow); if (!r.ok) throw new Error(r.problems.join()); };
	return {
		service, heard, steps, game, wait, save, timings, lines,
		/** What the page is told: "card state: words". */
		way: () => steps.map((s) => `${s.edge ? `${s.edge} ` : ''}${s.card ?? 'flow'} ${s.state}${s.detail ? `: ${s.detail}` : ''}`),
		result: () => sent.filter(([topic]) => topic === 'FlowTestResult').at(-1)?.[1],
	};
};
/** As if something happened: the flow as it is saved. */
const happens = (service: InstanceType<typeof FlowService>, tokens = { 'body.user': 'Kite' }) => service['handle']({ type: 'appCall', tokens } as never);

it('several matches that end at once run one after the other, and start.gg is only watched for a flow that is on', async () => {
	const { service, save, wait, lines } = setup(), watched: string[][] = [], order: string[] = [], run = service['run'].bind(service);
	service['startgg'] = { takeDiscord: () => undefined, watchFor: (which: string[]) => watched.push(which) } as never;
	const flow = flowOf([node('t', 'trigger', { type: 'startggMatch', what: 'any', which: 'all' })], [say('a', '{{match}}'), line('t')]);
	await save(flow);
	await save({ ...flow, name: 'Again' });
	service['run'] = async (...args) => { const { match } = args[2].tokens!; order.push(`${match} begins`); await wait(5); await run(...args); order.push(`${match} ends`); };
	for (const match of ['Nova vs Kite', 'Echo vs Moss']) service['handle']({ type: 'startggMatch', what: 'finished', isMine: false, isHere: false, late: false, tokens: { match } } as never);
	await wait(60);
	expect(order).toEqual(['Nova vs Kite begins', 'Nova vs Kite ends', 'Echo vs Moss begins', 'Echo vs Moss ends']);
	expect(lines.filter((text) => /vs/.test(text)).length).toBe(2);
	await save({ ...flow, enabled: false });
	expect(watched).toEqual([['all'], []]);
});

describe('Test', () => {
	it('goes the real way: the example, an And with the game as it is now, and only the way that is taken', async () => {
		const { save, service, way, result, game } = setup();
		await save({ ...flowOf([when], [percent, line('t')], [say('a', 'Hi {{body.user}}'), line('if')], [say('b', 'Low'), line('if', 'false')], [say('z', 'Nobody leads here')]), enabled: false });
		await service.testFlow('f');
		expect(way()).toEqual(['t done: user: Nova', 't>if if no: 0 is not at least 100', 'if>b b runs', 'if>b b done: Logged: Low', 'flow end']);
		game['state.players.1.percent'] = 110;
		await service.testFlow('f');
		expect(way().slice(5)).toEqual(['t done: user: Nova', 't>if if yes', 'if>a a runs', 'if>a a done: Logged: Hi Nova', 'flow end']);
		expect(result()).toMatchObject({ flowId: 'f', results: [{ action: 'log', ok: true, detail: 'Logged: Hi Nova' }] });
	});

	it('stops where an And says no, and goes on from there when the person wants it', async () => {
		const { save, service, heard, steps, result, wait, way } = setup();
		await save(flowOf([when], [percent, line('t')], [say('a', 'Hi'), line('if')]));
		await service.testFlow('f');
		expect(steps.at(-2)).toMatchObject({ card: 'if', state: 'no', stops: true });
		expect(result()).toMatchObject({ results: [], stopped: '0 is not at least 100' });
		heard.FlowTestGo('f', 'if');
		await wait();
		expect(way().slice(-3)).toEqual(['if>a a runs', 'if>a a done: Logged: Hi', 'flow end']);
		expect(result()).toEqual({ flowId: 'f', at: expect.any(String), results: [{ action: 'log', ok: true, detail: 'Logged: Hi' }] });
	});

	it('starts at the When card that is selected, or the one that leads to the selected card', async () => {
		const { save, service, steps } = setup();
		await save(flowOf([when], [node('t2', 'trigger', { type: 'gameEnd' })], [say('a', 'A'), line('t')], [say('b', 'B'), line('t2')]));
		for (const card of [null, 't2', 'b', 'a']) await service.testFlow('f', undefined, card);
		expect(steps.filter((s) => s.state === 'done').map((s) => s.card)).toEqual(['t', 'a', 't2', 'b', 't2', 'b', 't', 'a']);
	});

	it('on another device it doesn\'t wait for a timer, also on one Froggi has no password of', async () => {
		const { save, heard, steps, wait, result } = setup();
		await save(flowOf([when], [node('w', 'action', { type: 'timer', key: 'scene', seconds: 600 }), line('t')], [say('a', 'Hi'), line('w')]));
		for (const device of ['phone', '']) {
			steps.length = 0;
			heard.FlowTest('f', device);
			await wait(30);
			expect([device, steps.at(-1)?.state, result()?.results.length]).toEqual([device, 'end', 2]);
		}
	});

	it('a failed card says why, goes on at Error, and is no problem of the flow', async () => {
		const { save, service, way, result } = setup();
		await save(flowOf([when], [node('x', 'action', { type: 'lookUp', about: 'Games', sql: 'SELECT count(*) AS games FROM my_games' }), line('t')], [say('a', 'Not here'), line('x')], [say('e', 'Oops: {{error}}'), line('x', 'error')]));
		await service.testFlow('f');
		const reason = result().results[0].detail;
		expect(way().slice(1)).toEqual(['t>x x runs', `t>x x failed: ${reason}`, 'x>e e runs', `x>e e done: Logged: Oops: ${reason}`, 'flow end']);
		expect(service.getFailures()).toEqual([]);
	});

	it('waits at a timer with its own clock, "Go on now" goes on, and another test ends this one', async () => {
		const { save, service, heard, steps, way, wait, result } = setup();
		await save(flowOf([when], [node('w', 'action', { type: 'timer', key: 'scene', seconds: 600 }), line('t')], [say('a', 'Hi'), line('w')]));
		happens(service);
		await wait();
		heard.FlowTest('f');
		await wait();
		expect(steps.at(-1)).toMatchObject({ card: 'w', state: 'waits', isTest: true, until: expect.any(Number) });
		heard.FlowTestGo('f', 'w');
		await wait();
		expect(way().slice(-3)).toEqual(['w>a a runs', 'w>a a done: Logged: Hi', 'flow end']);
		expect([...service['timers'].keys()]).toEqual(['scene']); // the one of the real run
		heard.FlowTest('f');
		await wait();
		heard.FlowTest('f');
		await wait();
		expect(steps.filter((s) => s.state === 'end')).toHaveLength(2);
		heard.FlowTestGo('f', null);
		expect([steps.at(-1)!.state, result().results, service['timers'].size]).toEqual(['end', [], 1]);
		// A phone's page has no "Go on now": its test doesn't wait.
		heard.FlowTest('f', 'phone');
		await wait();
		expect(result().results.at(-1).detail).toBe('Logged: Hi');
		service['cancelTimer']('scene');
	});

	it('a flow that goes round and round ends its test', async () => {
		const { save, service, result } = setup();
		const round = flowOf([when], [say('a', 'Hi'), line('t')], [node('w', 'action', { type: 'timer', key: 'next', seconds: 600 }), line('a')]);
		await save({ ...round, edges: [...round.edges, { id: 'back', source: 'w', target: 'a' }] });
		await service.testFlow('f');
		expect(result().results.map((r: { detail: string }) => r.detail)).toEqual(['Logged: Hi', 'Then it starts over']);
	});
});

describe('a real run', () => {
	it('is told card by card while the flow is open, and nothing leaves Froggi when it is not', async () => {
		const { save, service, way, wait, steps, lines } = setup();
		await save(flowOf([when], [say('a', '{{body.user}}'), line('t')]));
		happens(service);
		await wait();
		expect(way()).toEqual(['t done: user: Kite', 't>a a runs', 't>a a done: Logged: Kite', 'flow end']);
		service['editing'] = null;
		happens(service);
		await wait(300);
		happens(service);
		await wait();
		expect(steps).toHaveLength(4);
		expect(lines.filter((l) => l.includes('Kite'))).toHaveLength(2); // the second came too soon
	});

	it('hides links to this computer', async () => {
		const { save, service, steps, wait } = setup();
		await save(flowOf([when], [say('a', 'https://nova.tail12.ts.net/set/p/1?k=abc123'), line('t')]));
		happens(service);
		await wait();
		expect(steps[2].detail).toBe('Logged: https://<link>/set/p/1?<private>');
	});

	it('hides what another app sent as a password, on the page and from an AI', async () => {
		const { save, service, steps, wait } = setup();
		await save(flowOf([when], [node('a', 'action', { type: 'httpPost', url: 'https://lights.example/x', body: 'custom', template: '{{body.token}} {{body.user}} {{body}}' }), line('t')]));
		service.record('f', true);
		happens(service, { 'body.token': 'abc123', 'body.auth.user': 'abc123', 'body.user': 'Kite', body: '{"token":"abc123","user":"Kite"}' } as never);
		await wait();
		const [run] = service.timingOf('f').recorded;
		expect(steps[0].detail).toBe('token: hidden\nauth.user: hidden\nuser: Kite');
		expect(run.steps.find((s) => s.state === 'runs')!.read).toEqual({ 'body.token': 'hidden', 'body.user': 'Kite', body: '{"token":"hidden","user":"Kite"}' });
		expect(JSON.stringify([steps, run])).not.toContain('abc123');
	});

	it('a web request with the event in it sends nothing of Froggi\'s own about the run', async () => {
		const { save, service, wait } = setup(), sent: any[] = [];
		service['secrets'].request = () => ({ send: async (_: unknown, { body }: { body: string }) => (sent.push(JSON.parse(body)), '200 OK') }) as never;
		await save(flowOf([node('t', 'trigger', { type: 'sceneChange' })], [node('a', 'action', { type: 'httpPost', url: 'https://lights.example/x', body: 'trigger' }), line('t')]));
		service['handle']({ type: 'sceneChange', scene: 'menu', tokens: { scene: 'menu' } } as never);
		await wait();
		expect(sent[0]).toMatchObject({ flow: 'F', trigger: 'sceneChange', payload: { type: 'sceneChange', scene: 'menu' } });
		expect(sent[0].payload).not.toHaveProperty('run');
	});
});

describe('Timing', () => {
	it('counts runs and cards, waiting apart, also while nobody looks', async () => {
		const { save, service, wait } = setup(false);
		await save(flowOf([when], [say('a', 'Hi'), line('t')], [node('w', 'action', { type: 'timer', key: 'x', seconds: 0.1 }), line('a')], [say('b', 'Ho'), line('w')]));
		await service.testFlow('f');
		happens(service);
		await wait(150);
		const { whole, own, waiting, cards, recorded } = service.timingOf('f');
		expect([whole!.runs, cards.a.runs, cards.w.runs, cards.b.runs, recorded]).toEqual([2, 2, 2, 2, []]);
		expect(whole!.shortest).toBeGreaterThanOrEqual(99);
		expect(averageOf(waiting!)).toBeGreaterThanOrEqual(99);
		expect(averageOf(own!)).toBeLessThan(50);
		await service.deleteFlow('f');
		expect(service.timingOf('f')).toEqual({ flowId: 'f', cards: {}, isRecording: false, recorded: [] });
	});

	it('an Ask AI card: what its answers used, both tries together, and nothing when the AI doesn\'t say it', async () => {
		const { save, service, wait } = setup(false), says: TokensUsed[][] = [[{ in: 300, out: 40 }, { in: 320, out: 8 }], [], [{ in: 100, out: 11 }]];
		mcpContext.chatService = { askForFlow: async (...[, , , start, used]: Parameters<NonNullable<typeof mcpContext.chatService>['askForFlow']>) => (start!(), says.shift()!.forEach(used!), { line: 'Go!' }) } as never;
		await save(flowOf([when], [node('a', 'action', { type: 'askAi', question: '?', fields: [{ name: 'line', kind: 'text' }] }), line('t')], [say('b', '{{line}}'), line('a')]));
		const used = async () => (await service.testFlow('f'), await wait(), tokensOf(service.timingOf('f').tokens?.a));
		expect([await used(), await used(), await used()]).toEqual([{ in: 620, out: 48 }, { in: 620, out: 48 }, { in: 360, out: 30 }]);
		expect([service.timingOf('f').cards.a.runs, service.timingOf('f').tokens]).toEqual([3, { a: { in: 720, out: 59, answers: 2 } }]);
		mcpContext.chatService = undefined as never;
	});

	it('"Record runs" keeps what each card read and did, the same "No" only once', async () => {
		const { save, service, wait, game, heard, timings } = setup(false);
		await save(flowOf([when], [percent, line('t')], [say('a', 'Hi {{body.user}}'), line('if')]));
		heard.FlowTimingRequest('f');
		heard.FlowRecord('f', true);
		for (let i = 0; i < 3; i++) happens(service);
		await wait();
		game['state.players.1.percent'] = 120;
		happens(service);
		await wait(250);
		const { recorded, isRecording } = service.timingOf('f');
		expect([isRecording, recorded.map((r) => [r.times, r.steps.length])]).toEqual([true, [[1, 5], [3, 3]]]);
		expect(recorded[0].steps.find((s) => s.state === 'runs')!.read).toEqual({ 'body.user': 'Kite' });
		expect(recorded[1].steps[1]).toMatchObject({ state: 'no', read: { 'state.players.1.percent': 0 } });
		expect(timings.at(-1)!.recorded).toEqual(recorded);
		heard.FlowRecord('f', false);
		expect(service.timingOf('f').recorded).toEqual([]);
	});

	it('numbers and words', () => {
		const stat = [5, 1, 3].reduce<RunStat | undefined>(withTime, undefined)!;
		expect([stat, averageOf(stat)]).toEqual([{ runs: 3, shortest: 1, longest: 5, total: 9, last: 3 }, 3]);
		expect([0.01, 0.84, 9.96, 85.4, 2310, 65_000, 120_000, 5_400_000].map(timeText)).toEqual(['under 0.1 ms', '0.8 ms', '10 ms', '85 ms', '2.3 s', '1 min 5 s', '2 min', '1 h 30 min']);
		const ran = (run: number) => ({ run, at: '', isTest: false, ms: 1, steps: [{ flowId: 'f', run, isTest: false, card: 'a', edge: 'e', state: 'done' as const }] });
		const many = Array.from({ length: 30 }, (_, i) => ran(i)).reduce(withRun, [] as ReturnType<typeof withRun>);
		expect([many.length, many[0].run, many[0].times]).toEqual([KEPT_RUNS, 29, 1]);
	});

	it('why an And says no, in words', () => {
		const why = (d: unknown, ctx = {}, tokens = {}) => whyNot(d as never, { players: [], ...ctx } as never, tokens);
		const compare = (left: string, op: string, right: string) => why({ type: 'compare', left, op, right }, {}, { who: 'Nova', on: true });
		expect([compare('{{who}}', '==', 'Kite'), compare('{{who}}', '!=', 'nova'), compare('{{none}}', '==', 'Kite'), compare('{{who}}', 'contains', 'x'), compare('{{on}}', '==', 'no')]).toEqual(['Nova is not Kite', 'Nova is nova', 'Empty is not Kite', "Nova doesn't contain x", 'yes is not no']);
		expect(why({ type: 'playerPercent', player: 'p1' })).toBe('No game now');
		expect(why({ type: 'playerStocks', player: 'current' }, { currentPlayerSlot: 1, players: [{}, { stocks: 3 }] })).toBe('Your stocks: 3');
		expect(why({ type: 'obsStreaming', active: true })).toBe('OBS is not live');
	});
});

describe('on the canvas', () => {
	beforeEach(() => void jest.useFakeTimers());
	afterEach(() => void jest.useRealTimers());
	const at = (run: number, card: string | undefined, state: FlowRunStep['state'], more: Partial<FlowRunStep> = {}): FlowRunStep => ({ flowId: 'f', run, isTest: false, card, state, ...more });
	const start = () => {
		let now: ShownRun | null = null;
		const show = new RunShow((run) => (now = run));
		return { show, now: () => now && `${now.id} ${Object.entries({ ...now.lines, ...Object.fromEntries(Object.entries(now.cards).map(([id, c]) => [id, c.state])) }).map(([id, state]) => `${id} ${state}`).join(', ')}${now.isOver ? ', over' : ''}` };
	};

	it('each card is lit for half a second, however fast the flow is', () => {
		const { show, now } = start();
		for (const step of [at(1, 't', 'done'), at(1, 'a', 'runs', { edge: 'l' }), at(1, 'a', 'done', { edge: 'l' }), at(1, undefined, 'end', { ms: 0.4 })]) show.add(step);
		expect(now()).toBe('1 t runs');
		jest.advanceTimersByTime(500);
		expect(now()).toBe('1 l runs, t done');
		jest.advanceTimersByTime(300);
		expect(now()).toBe('1 l done, t done, a runs');
		jest.advanceTimersByTime(499);
		expect(now()).toContain('a runs');
		jest.advanceTimersByTime(1);
		expect(now()).toBe('1 l done, t done, a done, over');
		expect(jest.getTimerCount()).toBe(0);
	});

	it('of the runs that come meanwhile the newest is next, a test at once and until it is over, and a real run that waits makes room', () => {
		const { show, now } = start();
		const run = (id: number, more: Partial<FlowRunStep> = {}) => (show.add(at(id, 't', 'done', more)), show.add(at(id, undefined, 'end', more)));
		for (const id of [1, 2, 3]) run(id);
		jest.advanceTimersByTime(500);
		expect(now()).toBe('1 t done, over');
		jest.advanceTimersByTime(1500);
		expect(now()).toBe('3 t runs');
		run(4, { isTest: true });
		expect(now()).toBe('4 t runs');
		jest.advanceTimersByTime(500);
		show.add(at(4, 'w', 'waits', { isTest: true })); // "Go on anyway": the same run goes on
		jest.advanceTimersByTime(500);
		expect(now()).toBe('4 t done, w waits');
		show.add(at(5, 't', 'done')), show.add(at(6, 't', 'done')), show.add(at(5, 'x', 'done')), show.add(at(6, 'w', 'waits'));
		jest.advanceTimersByTime(60_000);
		expect(now()).toBe('4 t done, w waits');
		show.add(at(4, 'w', 'done', { isTest: true })), show.add(at(4, undefined, 'end', { isTest: true }));
		jest.advanceTimersByTime(9000);
		expect(now()).toBe('6 t done, w waits'); // and nothing of 5
		run(7);
		expect(now()).toBe('7 t runs');
		show.add(at(6, 'w', 'done'));
		jest.advanceTimersByTime(5000);
		expect(now()).toBe('7 t done, over');
		show.clear();
		expect([now(), jest.getTimerCount()]).toEqual([null, 0]);
	});

	it('a card that is changed meanwhile ends what is shown: of that run nothing comes back, the next one is shown again', () => {
		const { show, now } = start();
		show.add(at(1, 't', 'done', { isTest: true })), show.add(at(1, 'a', 'runs', { isTest: true }));
		show.add(at(2, 't', 'done')); // it came meanwhile, from the flow as it was
		jest.advanceTimersByTime(600);
		show.drop();
		expect([now(), jest.getTimerCount()]).toEqual([null, 0]);
		for (const run of [1, 2]) show.add(at(run, 'a', 'done')), show.add(at(run, undefined, 'end'));
		jest.advanceTimersByTime(5000);
		expect(now()).toBe(null);
		show.add(at(3, 't', 'done'));
		expect(now()).toBe('3 t runs');
	});
});
