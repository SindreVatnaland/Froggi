import 'reflect-metadata';
import http from 'http';
import type { AddressInfo } from 'net';
import type { Flow, FlowAction, FlowEdge, FlowNode, FlowTokens } from '../../frontend/src/lib/models/types/flow';
import { describe as inWords } from '../../frontend/src/lib/components/flows/flowOptions';
import { wholeFlow } from '../../frontend/src/lib/components/flows/keyText';
import { DEMO_FLOWS } from '../../frontend/src/lib/content/demoFlows';
import { answerKeys, answerTokens, answerValues, readAnswer } from '../../frontend/src/lib/utils/flowAnswer';
import { fillTemplate, flowForSharing, keyOrigins, keysBefore, knownKeyCheck, listFields, listShown, stepsToRun, validateFlow } from '../../frontend/src/lib/utils/flowEngine';
import { actionSchema } from '../../frontend/src/lib/utils/flowKeys';
import { evaluateFormula } from '../../frontend/src/lib/utils/formula';

jest.mock('electron', () => ({ app: { getPath: () => '/tmp', getVersion: () => '1.0.0' }, dialog: {} }));
jest.mock('electron-store', () => class { get = () => undefined; set = () => {}; delete = () => {}; });
/* eslint-disable @typescript-eslint/no-require-imports */
const { FlowService } = require('../../electron/services/flowService') as typeof import('../../electron/services/flowService');
const { SecretRequest } = require('../../electron/services/secretService') as typeof import('../../electron/services/secretService');
const { ElectronHighlightStore } = require('../../electron/services/store/storeHighlights') as typeof import('../../electron/services/store/storeHighlights');
const none: any = new Proxy({}, { get: (_, key) => (key === 'then' ? undefined : key === 'scope' ? () => none : () => undefined) });

type Request = Extract<FlowAction, { type: 'httpPost' }>;
const node = (id: string, data: object, kind: FlowNode['kind'] = 'action') => ({ id, kind, position: { x: 0, y: 0 }, data }) as FlowNode;
const request = (more: Partial<Request> = {}): Request => ({ type: 'httpPost', method: 'GET', url: 'https://example.com', body: 'trigger', key: 'drive', ...more });
/** A When card and then these, one after the other. `lines` = more of them. */
const flowOf = (cards: object[], lines: Partial<FlowEdge>[] = []): Flow => ({
	id: 'f', name: 'Pictures', enabled: true,
	nodes: [node('t', { type: 'gameStart' }, 'trigger'), ...cards.map((data, i) => node(`c${i + 1}`, data))],
	edges: [...cards.map((_, i) => ({ id: `e${i}`, source: i ? `c${i}` : 't', target: `c${i + 1}` })), ...(lines as FlowEdge[])],
});

const FILES = { kind: 'list', files: [{ id: 'a1', name: 'Nova.png', size: 3, owner: { name: 'Echo' }, tags: ['x', 'y'] }, { id: 'b2', name: 'Kite.png', size: 7 }] };

describe('what a site answers, as values', () => {
	it('JSON: every value under its whole name, every list in it a list', () => {
		const answer = readAnswer('drive', 200, FILES, 5);
		expect(answer.lists).toEqual({ 'drive.files': [{ added: 5, id: 'a1', name: 'Nova.png', size: 3, 'owner.name': 'Echo', 'tags.1': 'x', 'tags.2': 'y' }, { added: 5, id: 'b2', name: 'Kite.png', size: 7 }] });
		expect(answer.tokens).toEqual({ drive: JSON.stringify(FILES), 'drive.kind': 'list', 'drive.statusCode': 200 });
		expect(answer.shape).toEqual(['kind', 'files[]', 'files[].id', 'files[].name', 'files[].size', 'files[].owner.name', 'files[].tags.1', 'files[].tags.2']);
		const tokens = answerTokens(answer);
		expect(['{{drive.files.count}}', '{{drive.files.1.owner.name}}', '{{drive.files[0].tags.2}}', '{{drive.files[-1].id}}', '{{drive.files.last.name}}', '{{drive.files.9.id}}'].map((text) => fillTemplate(text, tokens, ''))).toEqual(['2', 'Echo', 'y', 'b2', 'Kite.png', '']);
	});

	it('a list in a list by its places: from 0 in brackets, from 1 with dots', () => {
		const tokens = { ...answerTokens(readAnswer('weather', 200, { days: [{ hours: [{ temp: 1 }, { temp: 2 }] }] })), i: 1 };
		expect(['{{weather.days[0].hours[i].temp}}', '{{weather.days.1.hours.2.temp}}', '{{weather.days[0].hours[9].temp ?? cold}}'].map((text) => fillTemplate(text, tokens, ''))).toEqual(['2', '2', 'cold']);
		expect(evaluateFormula('weather.days[0].hours[1].temp + {{weather.days[0].hours[0].temp}}', tokens, {})).toBe(3);
	});

	it('a list on its own, plain values, a number and a text', () => {
		const tokens = answerTokens(readAnswer('tags', 200, ['red', 'blue']));
		expect(tokens).toMatchObject({ tags: '["red","blue"]', 'tags.count': 2, 'tags.1': 'red', 'tags.last': 'blue' });
		expect(fillTemplate('{{tags[i]}}', { ...tokens, i: 1 })).toBe('blue');
		expect(readAnswer('posts', 200, [{ url: 'u' }]).shape).toEqual(['[]', '[].url']);
		expect(readAnswer('n', 200, 42)).toEqual({ tokens: { n: 42, 'n.statusCode': 200 }, lists: {}, shape: [] });
		expect(readAnswer('n', 200, 'Hello').tokens.n).toBe('Hello');
		expect(readAnswer('n').tokens).toEqual({ n: null, 'n.statusCode': null });
	});

	it('names nobody can write become some, and a site can’t change what every object has', () => {
		const answer = readAnswer('x', 200, JSON.parse('{"Temp (°C)": 1, "": 2, "__proto__": {"bad": 1}, "constructor": "Ferrari", "all": [{"__proto__": {"bad": 1}, "constructor": 3}]}'));
		expect(answerTokens(answer)).toMatchObject({ 'x.Temp_C_': 1, 'x._': 2, 'x.constructor': 'Ferrari', 'x.all.1.constructor': 3 });
		expect(({} as Record<string, unknown>).bad).toBeUndefined();
		expect(Object.getPrototypeOf(answer.lists['x.all'][0])).toBe(Object.prototype);
	});

	it('a huge or deep answer is cut, a list never in the middle of an item', () => {
		const answer = readAnswer('x', 200, { list: Array.from({ length: 30_000 }, (_, id) => ({ id, name: 'n' })), more: 1 });
		expect(answer.lists['x.list'].length).toBe(9_999);
		expect(answer.lists['x.list'].at(-1)).toMatchObject({ id: 9_998, name: 'n' });
		let deep: unknown = 1;
		for (let i = 0; i < 50; i++) deep = { a: deep };
		expect(readAnswer('x', 200, deep).shape).toEqual([]);
		expect(readAnswer('x', 200, Object.fromEntries(Array.from({ length: 500 }, (_, i) => [`k${i}`, i]))).shape).toHaveLength(60);
	});

	it('to pick from: in folds as the JSON has them', () => {
		const { rows, groups } = answerValues('drive', readAnswer('drive', 200, { ...FILES, now: { temp: 21.5 } }));
		expect(rows).toEqual([expect.objectContaining({ key: 'drive.kind', name: 'kind', value: 'list' }), expect.objectContaining({ key: 'drive.statusCode', value: 200 })]);
		expect(groups.map((g) => [g.name, g.hint, g.rows.map((r) => [r.key, r.value]), g.groups.map((one) => one.name)])).toEqual([['now', '', [['drive.now.temp', 21.5]], []], ['files', '2', [['drive.files.count', 2]], ['Number 1', 'Number 2']]]);
		expect(groups[1].groups[0]).toMatchObject({ hint: 'a1', rows: [{ key: 'drive.files.1.id' }, { key: 'drive.files.1.name' }, { key: 'drive.files.1.size' }], groups: [{ name: 'owner', rows: [{ key: 'drive.files.1.owner.name', value: 'Echo' }] }, { name: 'tags' }] });
		expect(answerValues('tags', readAnswer('tags', 200, ['red', 'blue'])).rows.map((r) => [r.key, r.name, r.value])).toEqual([['tags.count', 'How many', 2], ['tags.1', 'Number 1', 'red'], ['tags.2', 'Number 2', 'blue'], ['tags.statusCode', 'status code', 200]]);
		expect(answerValues('n', readAnswer('n', 200, 'Hello')).rows.map((r) => [r.key, r.value])).toEqual([['n', 'Hello'], ['n.statusCode', 200]]);
		// Whatever can be picked is really filled.
		const answer = readAnswer('drive', 200, { ...FILES, a: { b: [{ c: { d: 1 } }] } }), all = answerTokens(answer);
		const keys = (g: Pick<ReturnType<typeof answerValues>, 'rows' | 'groups'>): string[] => [...g.rows.map((r) => r.key), ...g.groups.flatMap(keys)];
		expect(keys(answerValues('drive', answer)).filter((key) => !(key in all))).toEqual([]);
		// Two names that become one, and an answer that is too long to show whole: no row twice, or the page can't draw them.
		const twice = keys(answerValues('x', readAnswer('x', 200, { 'a b': [1, 2], 'a-b': { count: 5, '1': 6 }, 'a_b': 7, statusCode: 'mine' })));
		expect(twice).toHaveLength(new Set(twice).size);
		expect(keys(answerValues('x', readAnswer('x', 200, Object.fromEntries(Array.from({ length: 5_000 }, (_, i) => [`k${i}`, i])))))).toHaveLength(501);
	});
});

describe('the cards after it', () => {
	const shape = readAnswer('drive', 200, { ...FILES, tags: ['x'] }).shape;
	const flow = flowOf([request({ answer: shape }), { type: 'log', message: 'x' }]);

	it('get its names, also before it has ever run, with a label each', () => {
		expect(keysBefore(flow, 'c2').filter((key) => key.startsWith('drive'))).toEqual(answerKeys(request({ answer: shape })));
		expect(answerKeys(request({ answer: shape }))).toEqual(['drive', 'drive.kind', 'drive.files', 'drive.files.count', 'drive.files.1.id', 'drive.files.1.name', 'drive.files.1.size', 'drive.files.1.owner.name', 'drive.files.1.tags.1', 'drive.files.1.tags.2', 'drive.tags', 'drive.tags.count', 'drive.tags.1', 'drive.statusCode']);
		const { label, about } = wholeFlow(flow);
		expect(['drive', 'drive.kind', 'drive.files.count', 'drive.files.1.owner.name', 'drive.files[number].id', 'drive.files[-1].id', 'drive.statusCode'].map(label)).toEqual(['drive', 'drive: kind', 'How many in drive.files', 'Number 1 in drive.files: owner.name', 'drive.files at number: id', 'Last in drive.files: id', 'drive: status code']);
		expect(about('drive.kind')).toBe('');
		expect(keyOrigins(flow, 'c2')['drive.files']).toEqual({ kind: 'action', type: 'httpPost', meaning: 'A list in the answer' });
		expect(actionSchema(request({ answer: shape })).map((row) => row.key)).toEqual(answerKeys(request({ answer: shape })));
		expect(listFields(flow, 'drive.files')).toEqual(['added', 'id', 'name', 'size', 'owner.name', 'tags.1', 'tags.2']);
		expect([listShown(flow, '{{drive.files}}'), listShown(flow, '{{drive.kind}}'), listShown(flow, '{{drive.other}}', ['drive.other'])]).toEqual(['drive.files', undefined, 'drive.other']);
		expect(inWords(node('c', request()))).toBe('GET example.com, saved as "drive"');
	});

	it('may use whatever a site can answer; without a name nothing is handed on', () => {
		const isKnown = knownKeyCheck(flowOf([request()]));
		expect(['drive', 'drive.a.b', 'drive.files[i].id', 'drives', 'other.a'].map(isKnown)).toEqual([true, true, true, false, false]);
		expect(answerKeys(request({ key: ' ', answer: shape }))).toEqual([]);
		// Whatever an AI writes there.
		expect(answerKeys(request({ answer: ['ok', '', 'a b', 5, '[]', '[].x.', null, 'l[].x'] as never }))).toEqual(['drive', 'drive.ok', 'drive.count', 'drive.1', 'drive.l', 'drive.l.count', 'drive.l.1.x', 'drive.statusCode']);
	});

	it('no name twice, or the page that lists them stops: a site has a "statusCode" of its own, or "a b" beside "a-b"', () => {
		expect(answerKeys(request({ answer: readAnswer('drive', 200, { statusCode: 1, 'a b': 1, 'a-b': [1] }).shape }))).toEqual(['drive', 'drive.statusCode', 'drive.a_b', 'drive.a_b.count', 'drive.a_b.1']);
	});

	it('its names stay home when the flow is shared', () => {
		expect(JSON.stringify(flowForSharing(flowOf([request({ answer: ['users.nova'] })])))).not.toContain('nova');
	});

	it('a name that something else has is refused', () => {
		const problems = (key: string, more: object[] = []) => validateFlow(flowOf([request({ key }), ...more]));
		expect(['weather', 'Weather_2', '', undefined as never].flatMap((key) => problems(key))).toEqual([]);
		for (const key of ['a name', '2x', 'a.b', '__proto__', 'constructor']) expect(problems(key)).toEqual([`The answer of a web request needs a name (letters, digits, _): "${key}"`]);
		// A name every object has, on a card that knows its answer: the page and the check only say it, they don't fall over it.
		for (const key of ['__proto__', 'constructor']) expect([answerKeys({ key, answer: ['[]', '[].url'] }), validateFlow(flowOf([request({ key, answer: ['[]', '[].url'] })])).length]).toEqual([[key, `${key}.count`, `${key}.1.url`, `${key}.statusCode`], 1]);
		for (const key of ['secret', 'state', 'shared', 'item', 'body', 'error', 'players', 'stage']) expect(problems(key)).toEqual([expect.stringContaining(`"${key}" is already the name of another value`)]);
		expect(problems('total', [{ type: 'calculate', key: 'total', formula: '1' }])).toHaveLength(1);
		expect(problems('line', [{ type: 'askAi', question: 'x', fields: [{ name: 'line', kind: 'text' }] }])).toHaveLength(1);
		expect(validateFlow(flowOf([request(), { type: 'list', op: 'addList', key: 'all', from: 'drive.files' }]))).toEqual([]);
	});

	it('formulas count and find in its lists, and what isn’t there is empty', () => {
		const answer = readAnswer('drive', 200, FILES), lists = answer.lists;
		const work = (formula: string, more: FlowTokens = {}) => evaluateFormula(formula, { ...answerTokens(answer), ...more }, lists);
		expect([work('count(drive.files, item.size > 5)'), work('sum(drive.files, {{item.size}})'), work('drive.files[1].size'), work('({{number}} + 1) % {{drive.files.count}}', { number: 1 })]).toEqual([1, 10, 7, 0]);
		expect([work('{{drive.wind}} + 1'), work('{{drive.files.9.size}} + 1'), work('count(drive.other)'), work('{{number}} % {{drive.other.count}}', { number: 4 })]).toEqual([1, 1, 0, 0]);
		expect(() => work('{{nobody.wind}} + 1')).toThrow('there is no {{nobody.wind}} here');
	});
});

describe('a web request that saves its answer', () => {
	let site = '', reply: { status?: number; type?: string; body?: string | Buffer; never?: true } = {}, said: string[] = [];
	const got: { method: string; url: string; body: string }[] = [];
	const server = http.createServer(async (req, res) => {
		got.push({ method: req.method!, url: req.url!, body: Buffer.concat(await req.toArray()).toString() });
		if (req.url!.startsWith('/thumbnail?id=pic')) return void res.writeHead(200, { 'Content-Type': 'image/jpeg' }).end('x');
		if (!reply.never) res.writeHead(reply.status ?? 200, { 'Content-Type': reply.type ?? 'application/json' }).end(reply.body ?? JSON.stringify(FILES));
	});
	const heard: Record<string, (...args: any[]) => void> = {}, answers: unknown[][] = [], sent: [string, any][] = [];
	const log = { scope: () => log, info: (line: string) => said.push(line), warn: (...line: string[]) => said.push(line.join(' ')), error: (...line: string[]) => said.push(line.join(' ')) } as never;
	const repo = { find: async () => [], save: async () => {}, create: (x: unknown) => x, delete: async () => {} };
	const store = new ElectronHighlightStore(none, none);
	const HUSH = 'hush"123';
	const secrets = { usedNames: [], putAway: () => null, list: () => [], request: () => new SecretRequest(() => ({ value: HUSH, sites: [site] }) as never, new Map()) };
	const messages = { sendMessage: (topic: string, value: unknown) => sent.push([topic, value]), sendInitMessage: (...answer: unknown[]) => answers.push(answer), sendHostMessage: () => undefined, getPublicUrl: () => null };
	const service = new FlowService(log, none, { on: (name: string, fn: () => void) => (heard[name] = fn) } as never, none, { initializing: Promise.resolve(), getRepository: () => repo } as never, messages as never, none, none, none, none, none, none, none, none, store, none, secrets as never, none, none);
	service.stateTokens = () => ({}) as never;
	service['context'] = () => ({}) as never;
	const run = async (flow: Flow, tokens: FlowTokens = {}) => {
		said = [];
		const event = { type: 'gameStart', tokens } as never;
		await service['run'](flow, stepsToRun(flow, event, {} as never), event);
		return said.map((line) => line.replace(/^Flow "Pictures": /, ''));
	};
	const get = (more: Partial<Request> = {}) => request({ url: `${site}/files`, ...more });
	const note = (message: string) => ({ type: 'log', message });
	const failures = () => service.getFailures().map((f) => f.message);

	beforeAll(async () => {
		await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
		site = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
	});
	beforeEach(async () => {
		reply = {};
		got.length = answers.length = sent.length = 0;
		heard.FlowFailuresClear();
		service['answers'].clear();
	});
	afterAll(() => (server.closeAllConnections(), server.close()));

	it('hands its values to the cards after it, for GET and POST', async () => {
		for (const method of ['GET', 'POST']) {
			const flow = flowOf([get({ method }), note('{{drive.files.count}}: {{drive.files.1.name}}, {{drive.files[1].size}}, {{drive.statusCode}}'), { type: 'calculate', key: 'sizes', formula: 'sum(drive.files, item.size)' }, note('{{sizes}}')]);
			await service.saveFlow(flow);
			expect(await run(flow)).toEqual(['2: Nova.png, 7, 200', '10']);
		}
		expect(got.map((r) => r.method)).toEqual(['GET', 'POST']);
	});

	it('without a name nothing changes', async () => {
		const flow = flowOf([get({ key: undefined }), note('x')]), event = { type: 'gameStart', tokens: { a: 1 } };
		expect(await service['runAction'](flow, flow.nodes[1].data as Request, event as never)).toBe(`200 OK: ${JSON.stringify(FILES)}`);
		expect(event.tokens).toEqual({ a: 1 });
		reply = { type: 'text/plain', body: 'x'.repeat(3_000_000) };
		expect(await service['runAction'](flow, flow.nodes[1].data as Request, event as never)).toBe(`200 OK: ${'x'.repeat(500)}`);
	});

	it('the last good answer stays for the next runs, also while the site is down, and a new one takes its place whole', async () => {
		const flow = flowOf([get(), note('{{drive.files.count}} {{drive.kind}}')], [{ id: 'x', source: 'c1', target: 'c3', sourceHandle: 'error' }]);
		flow.nodes.push(node('c3', note('failed: {{drive.files.count}} {{drive.kind}}, {{drive.statusCode}}, {{drive}}, {{drive.why}}')), node('t2', { type: 'gameEnd' }, 'trigger'), node('c4', note('later: {{drive.files.last.id}}')));
		flow.edges.push({ id: 'y', source: 't2', target: 'c4' });
		await service.saveFlow(flow);
		const later = async () => ((said = []), await service['run'](flow, [{ nodeId: 'c4', action: flow.nodes[5].data as FlowAction }], { type: 'gameEnd', tokens: {} } as never), said.at(-1));
		expect(await later()).toBe('Flow "Pictures": later: –');
		expect(await run(flow)).toEqual(['2 list']);
		expect(await later()).toBe('Flow "Pictures": later: b2');
		reply = { status: 500, body: '{"why":"tired"}' };
		expect((await run(flow)).at(-1)).toBe('failed: 2 list, 500, {"why":"tired"}, tired');
		expect(failures()).toEqual(['500 Internal Server Error: {"why":"tired"}']);
		expect(await later()).toBe('Flow "Pictures": later: b2');
		reply = { body: '{"files":[{"id":"c3"}]}' };
		expect(await run(flow)).toEqual(['1 –']); // "kind" is gone
		expect(failures()).toEqual([]); // it works again
		const gone = flowOf([get({ url: 'http://127.0.0.1:1/' }), note('x')], [{ id: 'x', source: 'c1', target: 'c2', sourceHandle: 'error' }]);
		gone.edges.splice(1, 1);
		(gone.nodes[2].data as { message: string }).message = '{{drive.files.count}}, {{drive.statusCode}}, {{error}}';
		expect((await run(gone)).at(-1)).toMatch(/^1, –, fetch failed/);
	});

	it('an And card right behind a When card reads what earlier runs left: an answer, and a value of "Calculate"', async () => {
		const flow = flowOf([get(), { type: 'calculate', key: 'size', formula: 'drive.files.2.size' }]);
		flow.nodes.push(node('t2', { type: 'strikeAction', event: 'strike' }, 'trigger'), node('a', { type: 'compare', left: '{{drive.files.count}} {{size}}', op: '==', right: '2 7' }, 'condition'), node('c3', note('both are there')));
		flow.edges.push({ id: 'x', source: 't2', target: 'a' }, { id: 'y', source: 'a', target: 'c3' });
		await service.saveFlow(flow);
		await run(flow);
		service['handle']({ type: 'strikeAction', event: 'strike', tokens: {} } as never);
		await new Promise((done) => setTimeout(done, 20));
		expect(said.at(-1)).toBe('Flow "Pictures": both are there');
	});

	it('a Timer loop of another When card goes on with the newest answer, and one behind the request with its own', async () => {
		const flow = flowOf([get(), { type: 'timer', key: 'later {{stage}}', seconds: 0.1 }, note('{{stage}}: {{drive.files.count}}')]);
		flow.nodes.push(node('l', note('{{drive.files.count}} {{drive.files.last.id}} {{drive.files.2.id}} {{drive.kind}}')), node('w', { type: 'timer', key: 'loop', seconds: 0.1 }));
		flow.edges.push({ id: 'x', source: 'l', target: 'w' }, { id: 'y', source: 'w', target: 'l' });
		expect(await service.saveFlow(flow)).toMatchObject({ ok: true });
		await run(flow, { stage: 'Yoshi' });
		await service['run'](flow, [{ nodeId: 'l', action: flow.nodes[4].data as FlowAction }, { nodeId: 'w', action: flow.nodes[5].data as FlowAction }], { type: 'gameEnd', tokens: {} } as never);
		const before = [...said];
		reply = { body: '{"files":[{"id":"c3"}]}' };
		await run(flow, { stage: 'Fountain' });
		await new Promise((done) => setTimeout(done, 250));
		service['cancelTimer']('loop');
		const lines = [...before, ...said].filter((line) => !/timer/.test(line)).map((line) => line.replace(/^Flow "Pictures": /, ''));
		expect(lines).toEqual(expect.arrayContaining(['2 b2 b2 list', 'Yoshi: 2', 'Fountain: 1']));
		expect(lines.at(-1)).toBe('1 c3 – –'); // nothing of the answer before
	});

	it('a picture is no text, a long answer says so, and one that isn’t JSON is a text', async () => {
		const flow = flowOf([get(), note('[{{drive}}] {{drive.statusCode}}')]);
		await service.saveFlow(flow);
		reply = { type: 'image/png', body: Buffer.from('abc') };
		expect(await run(flow)).toEqual(['[–] 200']);
		reply = { type: 'application/octet-stream', body: Buffer.from([1, 0, 2]) };
		expect(await run(flow)).toEqual(['[–] 200']);
		reply = { type: 'text/html', body: '  Nova wins\n' };
		expect(await run(flow)).toEqual(['[Nova wins] 200']);
		reply = { status: 204, body: '' };
		expect(await run(flow)).toEqual(['[–] 204']);
		reply = { body: `["${'x'.repeat(1_100_000)}"]` };
		await run(flow);
		expect(failures()).toEqual(['The answer is too long (over 1 MB)']);
	});

	it('a site that never ends its answer runs out of time', async () => {
		const slow = http.createServer((_, res) => void res.writeHead(200).write('{"a":'));
		await new Promise<void>((done) => slow.listen(0, '127.0.0.1', done));
		await expect(new SecretRequest(none, new Map()).send(() => `http://127.0.0.1:${(slow.address() as AddressInfo).port}/`, { method: 'GET', seconds: 0.3, answered: () => undefined })).rejects.toThrow('No answer within 0.3s');
		slow.closeAllConnections();
		slow.close();
	});

	it('a secret that the site sends back never gets into a value, a name, the log or the test', async () => {
		const flow = flowOf([get({ url: `${site}/files?key={{secret.google}}` }), note('{{drive}} {{drive.echo}} {{drive.list.1.at}} {{drive.escaped}} {{drive.body}}')]);
		await service.saveFlow(flow);
		const escaped = [...HUSH].map((c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`).join('');
		reply = { body: `{"echo":${JSON.stringify(HUSH)},"escaped":"${escaped}","list":[{"at":"?key=${encodeURIComponent(HUSH)}"}],"body":${JSON.stringify(JSON.stringify({ key: HUSH }))},${JSON.stringify(HUSH)}:1}` };
		const lines = await run(flow);
		expect(got[0].url).toContain('hush%22123');
		expect(lines).toHaveLength(1);
		const tried = service['answers'].get('f/drive')!;
		await service.testFlow('f');
		heard.FlowRequestTry('f', flow.nodes[1].data, undefined);
		await new Promise((done) => setTimeout(done, 100));
		expect(answers).toHaveLength(1);
		const everything = JSON.stringify([lines, tried, sent, answers, service.getFlow('f')]);
		expect(everything).toContain('{{secret.google}}');
		expect(everything).not.toMatch(/hush/i);
		// Nor when a later request has that text in it: a value is never filled again.
		expect(tried.tokens['drive.echo']).toBe('{{secret.google}}');
		const next = flowOf([flow.nodes[1].data, get({ key: undefined, method: 'POST', body: 'custom', template: '{{drive.echo}}' })]);
		await run(next);
		expect(got.at(-1)!.body).toBe('{{secret.google}}');
	});

	it('nor does one with a "/" or a space in it, however a text writes it', async () => {
		const key = 'hu/sh hø+sh"\\', inUrl = encodeURIComponent(key), json = JSON.stringify(key).slice(1, -1), html = 'hu&#x2F;sh h&#248;+sh&quot;\\';
		// As it is, in an address (all of it, or as a browser sends it), read from one, in JSON (once, twice, as PHP writes it, in letters only), in HTML.
		const forms = [key, inUrl, inUrl.replace('%20', '+'), new URL(`${site}/?${key}`).search.slice(1), key.replace('+', ' '), json, JSON.stringify(json).slice(1, -1), json.replace('/', '\\/'), json.replace('ø', '\\u00f8'), html];
		const request = () => new SecretRequest(() => ({ value: key, sites: [site] }) as never, new Map()).send((secret) => `${site}/?key=${secret('google')}`, { method: 'GET' });
		for (const form of forms) {
			reply = { type: 'text/plain', body: `[${form}] hush` };
			expect([form, await request()]).toEqual([form, '200 OK: [{{secret.google}}] hush']);
		}
	});

	it('what one site answered doesn’t go to another with "The event that started the flow"', async () => {
		await run(flowOf([get(), get({ key: undefined, method: 'POST' })]), { stage: 'Battlefield' });
		expect(JSON.parse(got.at(-1)!.body).tokens).toEqual({ stage: 'Battlefield' });
	});

	it('the example with a Google Drive folder: one picture after the other, also while Google is down, and new ones come in', async () => {
		const demo = JSON.stringify(DEMO_FLOWS.find((f) => f.id === 'demo-drive-pictures')).replaceAll('https://www.googleapis.com', site).replaceAll('https://drive.google.com', site).replace('"seconds":10', '"seconds":0.1');
		const flow: Flow = { ...JSON.parse(demo), id: 'f', enabled: true }, start = async () => {
			const event = { type: 'every', card: 't', tokens: {} } as never;
			await service['run'](flow, stepsToRun(flow, event, {} as never), event);
		};
		expect(await service.saveFlow(flow)).toMatchObject({ ok: true });
		const shown = () => store.current().pictures?.clips[0].url.replace(/^.*id=|&.*$/g, ''), seen: (string | undefined)[] = [];
		const watch = async (ms: number) => {
			seen.length = 0;
			for (const end = Date.now() + ms; Date.now() < end; await new Promise((done) => setTimeout(done, 10))) if (shown() !== seen.at(-1)) seen.push(shown());
			return seen;
		};
		reply = { body: '{"files":[{"id":"pic1","name":"Nova"},{"id":"pic2","name":"Kite"},{"id":"pic3","name":"Echo"}]}' };
		await start();
		expect(got[0]).toEqual({ method: 'GET', body: '', url: "/drive/v3/files?q=%27FOLDER%27%20in%20parents%20and%20mimeType%20contains%20%27image/%27%20and%20trashed%20=%20false&orderBy=name&fields=files(id,name)&key=hush%22123" });
		expect((await watch(500)).slice(0, 4)).toEqual(['pic2', 'pic3', 'pic1', 'pic2']);
		expect(store.current().pictures.kind).toBe('image');
		reply = { status: 503 };
		await start();
		expect(new Set(await watch(400))).toEqual(new Set(['pic1', 'pic2', 'pic3']));
		reply = { body: '{"files":[{"id":"pic4"}]}' };
		while (shown() !== 'pic3') await new Promise((done) => setTimeout(done, 5)); // the third place: the shorter list has none
		await start();
		expect(new Set(await watch(300))).toEqual(new Set(['pic4']));
		service['cancelTimer']('next picture');
		await service.testFlow('f');
		expect(sent.findLast(([topic]) => topic === 'FlowTestResult')![1].results).toEqual(Array(4).fill(expect.objectContaining({ ok: true })));
		await service.deleteFlow('f'); // and its clock
	});

	it('a link that doesn’t end like a file is a picture when its site says so, and the one that was asked for last counts', async () => {
		const kinds = async (link: string) => (await store.setMedia('one', `${site}${link}`))?.kind;
		reply = { type: 'image/jpeg', body: 'x' };
		expect([await kinds('/thumbnail?id=a1&sz=w1920'), await kinds('/thumbnail?id=a1&sz=w1920'), await kinds('/a.mp4?x=1'), await kinds('/a.png')]).toEqual(['image', 'image', 'video', 'image']);
		expect(got).toHaveLength(1); // it knows by then
		reply = { type: 'video/mp4', body: 'x' };
		expect(await kinds('/download?id=b2')).toBe('video');
		reply = { type: 'image/png', status: 404 };
		expect(await kinds('/thumbnail?id=gone')).toBe('video');
		reply = { type: 'image/png' };
		await Promise.all([store.setMedia('one', `${site}/slow`), store.setMedia('one', 'https://example.com/b.png')]);
		await new Promise((done) => setTimeout(done, 50));
		expect(store.current().one.clips[0].url).toBe('https://example.com/b.png');
	});

	it('"Set media" plays a list of the answer, and a List card takes it over', async () => {
		reply = { body: '{"clips":[{"file":"https://example.com/a.mp4","end":4},{"file":"https://example.com/b.mp4","end":5}]}' };
		const flow = flowOf([get(), { type: 'setHighlightVideo', key: 'reel', path: '{{drive.clips}}' }, { type: 'list', op: 'addList', key: 'all', from: 'drive.clips' }, note('{{all.count}} {{all.2.file}}')]);
		expect(await service.saveFlow(flow)).toMatchObject({ ok: true });
		expect(await run(flow)).toEqual(['2 https://example.com/b.mp4']);
		expect(store.current().reel?.clips.map((clip) => clip.end)).toEqual([4, 5]);
	});

	it('"Test" keeps its names on the card, and what is behind a failed one doesn’t run', async () => {
		await service.saveFlow(flowOf([get(), note('x')]));
		await service.testFlow('f');
		expect((service.getFlow('f')!.nodes[1].data as Request).answer).toEqual(readAnswer('drive', 200, FILES).shape);
		expect(sent.findLast(([topic]) => topic === 'FlowTestResult')![1].results).toMatchObject([{ ok: true, detail: expect.stringContaining('200 OK') }, { ok: true }]);
		reply = { status: 404, body: 'nothing' };
		await service.testFlow('f');
		expect(sent.findLast(([topic]) => topic === 'FlowTestResult')![1].results).toEqual([{ action: 'httpPost', ok: false, detail: '404 Not Found: nothing' }]);
		expect((service.getFlow('f')!.nodes[1].data as Request).answer).toHaveLength(8);
	});

	it('"Test" and "Try it" have the values of the flow, and a test doesn’t count', async () => {
		const flow = flowOf([{ type: 'calculate', key: 'page', formula: '{{page}} + 1' }, get({ url: `${site}/files?page={{page}}` })]);
		await service.saveFlow(flow);
		await run(flow);
		await service.testFlow('f');
		heard.FlowRequestTry('f', flow.nodes[2].data, undefined);
		await new Promise((done) => setTimeout(done, 50));
		expect(got.map((r) => r.url)).toEqual(['/files?page=1', '/files?page=2', '/files?page=1']);
	});

	it('"Try it" answers only who asked, and keeps nothing', async () => {
		await service.saveFlow(flowOf([note('x')]));
		sent.length = 0;
		const ask = async (card: Request) => {
			answers.length = 0;
			heard.FlowRequestTry('f', card, 'phone');
			for (let i = 0; i < 200 && !answers.length; i++) await new Promise((done) => setTimeout(done, 10));
			return answers.at(-1);
		};
		expect(await ask(get({ key: 'files' }))).toEqual(['phone', 'FlowRequestTried', { name: 'files', shape: readAnswer('files', 200, FILES).shape, ...answerValues('files', readAnswer('files', 200, FILES)) }]);
		reply = { status: 403, body: 'no' };
		expect(await ask(get())).toEqual(['phone', 'FlowRequestTried', { name: 'drive', problem: '403 Forbidden: no' }]);
		expect([sent, service['answers'].size, service.getFlow('f')!.nodes.length]).toEqual([[], 0, 2]);
		// A saved card gets the names in it, as from "Test".
		await service.saveFlow(flowOf([get({ url: 'https://example.com/before' })]));
		reply = {};
		await ask(get());
		await new Promise((done) => setTimeout(done, 20));
		expect(service.getFlow('f')!.nodes[1].data).toEqual(get({ url: 'https://example.com/before', answer: readAnswer('drive', 200, FILES).shape }));
	});
});
