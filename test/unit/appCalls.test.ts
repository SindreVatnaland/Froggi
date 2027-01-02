import 'reflect-metadata';
import http from 'http';
import type { AddressInfo } from 'net';
import type { Flow } from '../../frontend/src/lib/models/types/flow';
import { keyWords, flowNames } from '../../frontend/src/lib/components/flows/keyText';
import { sentValues } from '../../frontend/src/lib/utils/appCall';
import { HOST_DATA_TOPICS, isAllowed } from '../../frontend/src/lib/utils/authTopics';
import { flowForImport, flowForSharing, keysBefore, stepsToRun, validateFlow } from '../../frontend/src/lib/utils/flowEngine';
import { calledExample, withoutSent } from '../../frontend/src/lib/utils/flowWhole';
import { exampleOf } from '../../frontend/src/lib/utils/flowEngine';
import { AppCalls } from '../../electron/utils/appCalls';

const mockKept: Record<string, unknown> = {};
jest.mock('electron', () => ({ app: { getPath: () => '/tmp', getVersion: () => '1.0.0' }, dialog: {} }));
jest.mock('electron-store', () => class { get = (key: string) => mockKept[key]; set = (key: string, value: unknown) => { mockKept[key] = value; }; delete = () => {}; });
/* eslint-disable @typescript-eslint/no-require-imports */
const { FlowService } = require('../../electron/services/flowService') as typeof import('../../electron/services/flowService');
const none: any = new Proxy({}, { get: (_, key) => (key === 'then' ? undefined : key === 'scope' ? () => none : () => undefined) });

const flow = (id = 'f', more: Partial<Flow> = {}): Flow => ({
	id, name: 'Now playing', enabled: true,
	nodes: [
		{ id: 't', kind: 'trigger', position: { x: 0, y: 0 }, data: { type: 'appCall', example: '{"song": {"title": "Moss"}}' } },
		{ id: 'a', kind: 'action', position: { x: 0, y: 0 }, data: { type: 'log', message: '{{body.song.title}}' } },
	],
	edges: [{ id: 'e', source: 't', target: 'a' }],
	...more,
});

/** Froggi's flow service with a database that keeps nothing. `ran` = what the flows did, `lines` = its log. */
const setup = () => {
	const ran: string[] = [], lines: unknown[] = [], sent: [string, unknown][] = [], heard: Record<string, (...args: any[]) => void> = {};
	const write = (...args: unknown[]) => void lines.push(...args), log = { info: write, warn: write, error: write, scope: () => log };
	const repo = { find: async () => [], save: async () => {}, create: (x: unknown) => x, delete: async () => {} };
	const service = new FlowService(log as never, none, { on: (name: string, fn: () => void) => (heard[name] = fn) } as never, none, { initializing: Promise.resolve(), getRepository: () => repo } as never, { sendMessage: (topic: string, value: unknown) => sent.push([topic, value]), sendHostMessage: () => undefined } as never, none, none, none, none, none, none, none, none, none, none, { usedNames: [], putAway: () => null, list: () => [] } as never, none, none);
	service.stateTokens = () => ({}) as never;
	const runAction = service['runAction'].bind(service);
	service['runAction'] = async (...args: Parameters<typeof runAction>) => (ran.push(String(await runAction(...args))), '');
	return { service, ran, lines, sent, heard, token: (card = 'f/t') => (service['addresses'] as Record<string, string>)[card] };
};

/** The route as Express has it: what comes after /in. */
const serve = async (calls: AppCalls) => {
	const server = http.createServer((req, res) => ((req.url = req.url!.replace(/^\/in/, '')), void calls.answer(req, res)));
	await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
	const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
	return { base, call: (path: string, init?: RequestInit) => fetch(`${base}/in/${path}`, init), close: () => (server.closeAllConnections(), server.close()) };
};

describe('What another app sent', () => {
	it('JSON becomes values, whatever it says it is; lists count from 1; odd names are made to fit a key', () => {
		expect(sentValues('{"song": {"title": "Moss"}, "tags": ["a", {"b": 2}], "Is it-on": true, "none": null}')).toEqual({ body: expect.any(String), 'body.song.title': 'Moss', 'body.tags.1': 'a', 'body.tags.2.b': 2, 'body.Is_it_on': true, 'body.none': null });
		expect(sentValues('{"a": 1}', { '{"a": 1}': '' })).toEqual({ body: '{"a": 1}', 'body.a': 1 });
	});
	it('a form, plain text and the address too', () => {
		expect(sentValues('a=1', { a: '1' }, { song: 'x' })).toEqual({ body: 'a=1', 'body.a': '1', 'query.song': 'x' });
		expect(sentValues('Hello there')).toEqual({ body: 'Hello there' });
		expect(sentValues('\uFEFF{"text": "Hi"}')).toMatchObject({ 'body.text': 'Hi' }); // as Windows writes files
		expect(sentValues('"Hello"')).toEqual({ body: 'Hello' });
		expect(sentValues('')).toEqual({ body: '' });
	});
	it('nesting without an end stops', () => {
		expect(Object.keys(sentValues('['.repeat(30000) + ']'.repeat(30000)))).toEqual(['body']);
		// One long name with a long list would be gigabytes, and thousands of values are nobody's.
		expect(Object.keys(sentValues(JSON.stringify({ ['n'.repeat(20000)]: Array(20000).fill(0), a: 1 })))).toEqual(['body.a', 'body']);
		expect(Object.keys(sentValues(JSON.stringify(Array(30000).fill(0)))).length).toBe(2001);
	});
});

describe('a flow from an earlier version, with a card that an AI made up', () => {
	it('can be switched off, but not on or changed', async () => {
		const { service } = setup(), old = flow('old', { nodes: [...flow().nodes, { id: 'x', kind: 'action', position: { x: 0, y: 0 }, data: { type: 'obsStartStream' } } as never] });
		service['flows'] = [old];
		expect(await service.saveFlow({ ...old, enabled: false })).toMatchObject({ ok: true, flow: { enabled: false } });
		expect(await service.saveFlow({ ...old, enabled: true })).toMatchObject({ ok: false });
		expect(await service.saveFlow({ ...old, enabled: false, nodes: old.nodes.slice(1) })).toMatchObject({ ok: false });
	});
});

describe('/in/<token>', () => {
	let s: ReturnType<typeof setup>, web: Awaited<ReturnType<typeof serve>>, now = 0;
	beforeEach(async () => {
		for (const key of Object.keys(mockKept)) delete mockKept[key];
		now = 1e6;
		s = setup();
		await s.service.saveFlow(flow());
		web = await serve(new AppCalls((token) => s.service.calledCard(token), () => now));
	});
	afterEach(() => web.close());
	const status = async (path: string, init?: RequestInit) => (await web.call(path, init)).status;

	it('runs the flow with what was sent: JSON, a form, both kinds, and plain text', async () => {
		const res = await web.call(s.token(), { method: 'POST', body: '{"song": {"title": "Echo"}}' });
		expect([res.status, await res.json()]).toEqual([200, { ok: true }]);
		now += 2000;
		const form = new FormData();
		form.append('song.title', 'Kite');
		for (const body of [new URLSearchParams({ 'song.title': 'Nova' }), form]) {
			await s.service.saveFlow({ ...flow(), nodes: flow().nodes.map((n) => (n.id === 'a' ? ({ ...n, data: { type: 'log', message: '{{body.song_title}} {{query.x}}' } } as never) : n)) });
			expect(await status(`${s.token()}?x=1%202`, { method: 'POST', body })).toBe(200);
		}
		await s.service.saveFlow({ ...flow(), nodes: flow().nodes.map((n) => (n.id === 'a' ? ({ ...n, data: { type: 'log', message: '{{body}}' } } as never) : n)) });
		expect(await status(s.token(), { method: 'POST', body: 'Hi' })).toBe(200);
		expect(s.ran).toEqual(['Logged: Echo', 'Logged: Nova 1 2', 'Logged: Kite 1 2', 'Logged: Hi']);
	});

	it('GET works, and a key in what was sent is never filled', async () => {
		await s.service.saveFlow({ ...flow(), nodes: flow().nodes.map((n) => (n.id === 'a' ? ({ ...n, data: { type: 'log', message: '{{query.t}}' } } as never) : n)) });
		expect(await status(`${s.token()}?t={{state.links.ngrok}}`)).toBe(200);
		expect(s.ran).toEqual(['Logged: {{state.links.ngrok}}']);
	});

	it('a wrong token, a flow that is off or gone and another method: the same 404, and nothing runs', async () => {
		const token = s.token();
		const answers = [await web.call('x'.repeat(43)), await web.call(''), await web.call(`${token}/more`), await web.call(token, { method: 'PUT', body: '{}' }), await web.call(token, { method: 'OPTIONS' })];
		await s.service.saveFlow(flow('f', { enabled: false }));
		answers.push(await web.call(token));
		await s.service.deleteFlow('f');
		answers.push(await web.call(token));
		expect(await Promise.all(answers.map(async (a) => [a.status, await a.text()]))).toEqual(answers.map(() => [404, '{"error":"Not found"}']));
		expect(s.ran).toEqual([]);
	});

	it('no answer lets a website in', async () => {
		for (const res of [await web.call(s.token(), { headers: { Origin: 'https://example.com' } }), await web.call('wrong', { method: 'OPTIONS', headers: { Origin: 'https://example.com', 'Access-Control-Request-Method': 'POST' } })]) res.headers.forEach((_, name) => expect(name).not.toMatch(/^access-control/));
	});

	it('64 KB may come, more may not, also when it does not say how much it is', async () => {
		expect(await status(s.token(), { method: 'POST', body: 'x'.repeat(65536) })).toBe(200);
		expect(await status(s.token(), { method: 'POST', body: 'x'.repeat(65537) })).toBe(413);
		const parts = new ReadableStream({ start: (c) => (Array.from({ length: 5 }, () => c.enqueue(new Uint8Array(16384))), c.close()) });
		expect(await web.call(s.token(), { method: 'POST', body: parts, duplex: 'half' } as RequestInit).then((r) => r.status, () => 413)).toBe(413);
		expect(s.ran).toHaveLength(1);
	});

	it('five calls a second, each address by itself; none of them is dropped', async () => {
		await s.service.saveFlow(flow('g'));
		const many = await Promise.all(Array.from({ length: 7 }, () => status(s.token())));
		expect(many.sort()).toEqual([200, 200, 200, 200, 200, 429, 429]);
		expect(s.ran).toHaveLength(5);
		expect(await status(s.token('g/t'))).toBe(200);
		now += 1001;
		expect(await status(s.token())).toBe(200);
	});

	it('who guesses has to wait, this computer and others go on', async () => {
		const from = (who: string) => ({ headers: { 'X-Forwarded-For': who } });
		for (let i = 0; i < 30; i++) expect(await status(`guess${i}`, from('203.0.113.7'))).toBe(404);
		expect(await status('guess', from('203.0.113.7'))).toBe(429);
		expect(await status(s.token(), from('203.0.113.8'))).toBe(200);
		for (let i = 0; i < 40; i++) await status('an-old-address');
		expect(await status(s.token())).toBe(200);
		now += 60001;
		expect(await status('guess', from('203.0.113.7'))).toBe(404);
	});

	it('only the card that was called starts', async () => {
		const two = flow();
		two.nodes.push({ ...two.nodes[0], id: 't2' } as never, { id: 'b', kind: 'action', position: { x: 0, y: 0 }, data: { type: 'log', message: 'other' } });
		two.edges.push({ id: 'e2', source: 't2', target: 'b' });
		await s.service.saveFlow(two);
		await status(s.token('f/t2'));
		expect(s.ran).toEqual(['Logged: other']);
		expect(stepsToRun(two, { type: 'appCall', card: 't', tokens: {} }, {} as never).map((step) => step.nodeId)).toEqual(['a']);
	});

	it('"Wait for a call" shows the next one, also while the flow is off or the card is new, and only then', async () => {
		const called = () => s.sent.filter(([topic]) => topic === 'FlowCalled').map(([, call]) => call);
		await s.service.saveFlow(flow('f', { enabled: false }));
		s.heard.FlowWaitForCall('f', 't', true);
		expect([await status(`${s.token()}?x=1`, { method: 'POST', body: '{"song": "Echo"}' }), await status(s.token())]).toEqual([200, 404]); // the second one: nobody waits
		expect([called(), s.ran]).toEqual([[{ flowId: 'f', card: 't', example: '?x=1\n{\n  "song": "Echo"\n}', at: expect.any(String) }], []]);
		const draft = flow('f', { enabled: false });
		draft.nodes.push({ ...draft.nodes[0], id: 'new' } as never);
		s.heard.FlowEdit({ id: 'f', draft: { flow: draft, base: '' }, card: 'new', isOpen: true });
		expect(await status(s.token('f/new'))).toBe(404);
		s.heard.FlowWaitForCall('f', 'new', true);
		expect([await status(s.token('f/new')), called().length, s.ran]).toEqual([200, 2, []]);
		await s.service.saveFlow(flow());
		now += 2000;
		s.heard.FlowWaitForCall('f', 't', true);
		expect([await status(s.token()), called().length, s.ran.length]).toEqual([200, 3, 1]); // on: it runs too
	});

	it('"Try it" calls the card the way another app does, and says what came of it', async () => {
		const told: unknown[][] = [], links = { localResource: web.base, externalResource: 'http://127.0.0.1:1' };
		s.service['storeSettings'] = new Proxy({}, { get: (_, key) => () => (key === 'getLocalUrl' ? links : undefined) }) as never;
		Object.assign(s.service['messageHandler'], { sendInitMessage: (...args: unknown[]) => told.push(args), getTailscaleStatus: () => ({}), getTailscaleUrl: () => web.base, getNgrokUrl: () => undefined });
		const tryIt = async (link = 'here', example = '{"song": {"title": "Kite"}}', card = 't', device?: string) => {
			const before = told.length;
			s.heard.FlowCallTry('f', card, link, example, device);
			while (told.length === before) await new Promise((resolve) => setTimeout(resolve, 5));
			return told.at(-1);
		};
		// On: it really runs, and a page that waits for another app's call goes on waiting.
		s.heard.FlowWaitForCall('f', 't', true);
		expect(await tryIt('here', undefined, 't', 'phone')).toEqual(['phone', 'FlowCallTried', { card: 't', runs: true }]);
		expect([s.ran, s.sent.some(([topic]) => topic === 'FlowCalled')]).toEqual([['Logged: Kite'], false]);
		s.heard.FlowWaitForCall('f', 't', false);
		// Off, or a card that isn't saved: it only arrives.
		await s.service.saveFlow(flow('f', { enabled: false }));
		expect(await tryIt('here', '?song=Lava')).toEqual([undefined, 'FlowCallTried', { card: 't', runs: false }]);
		const draft = flow();
		draft.nodes.push({ ...draft.nodes[0], id: 'new' } as never);
		s.heard.FlowEdit({ id: 'f', draft: { flow: draft, base: '' }, card: 'new', isOpen: true });
		expect((await tryIt('here', '', 'new'))?.[2]).toEqual({ card: 'new', runs: false });
		expect([await status(s.token()), s.ran]).toEqual([404, ['Logged: Kite']]); // and only for that one call
		// The link leads nowhere, there is none, nobody made one up, it leads to something else, or Froggi has had enough.
		for (const link of ['network', 'tailscale', 'ngrok', 'http://example.com']) expect((await tryIt(link))?.[2]).toEqual({ card: 't', problem: "This link doesn't answer" });
		const other = http.createServer((_, res) => res.end('<h1>Welcome</h1>'));
		await new Promise<void>((done) => other.listen(0, '127.0.0.1', done));
		links.externalResource = `http://127.0.0.1:${(other.address() as AddressInfo).port}`;
		expect((await tryIt('network'))?.[2]).toEqual({ card: 't', problem: "Froggi isn't at this link" });
		other.close();
		now += 2000;
		for (let i = 0; i < 5; i++) await tryIt();
		expect((await tryIt())?.[2]).toEqual({ card: 't', problem: 'Called too often. Wait a second.' });
		expect(JSON.stringify([s.lines, told])).not.toContain(s.token());
	});

	it('only one page waits for a call: the one before it hears that', () => {
		const told: unknown[][] = [];
		Object.assign(s.service['messageHandler'], { sendInitMessage: (...args: unknown[]) => told.push(args) });
		s.heard.FlowWaitForCall('f', 't', true);
		s.heard.FlowWaitForCall('f', 't', true); // the same page again
		expect(told).toEqual([]);
		s.heard.FlowWaitForCall('f', 't', true, 'phone');
		expect(told).toEqual([[undefined, 'FlowWaitTaken']]);
		s.heard.FlowWaitForCall('f', 't', false); // it is closed: the other one goes on
		expect(s.service['waitsFor']).toMatchObject({ card: 'f/t', device: 'phone' });
		s.heard.FlowWaitForCall('f', 't', false, 'phone');
		s.heard.FlowWaitForCall('f', 't', true);
		expect([told.length, s.service['waitsFor']]).toEqual([1, expect.objectContaining({ device: undefined })]);
	});

	it('a new address stops the old one', async () => {
		const old = s.token();
		s.heard.FlowNewAddress('f', 't');
		expect(s.token()).not.toBe(old);
		expect([await status(old), await status(s.token())]).toEqual([404, 200]);
		s.heard.FlowNewAddress('f', 'a'); // no such card: nothing is made
		expect(Object.keys(s.service['addresses'] as object)).toEqual(['f/t']);
	});

	it('never logs the token', async () => {
		await status(s.token());
		await status(`${s.token()}x`);
		expect(JSON.stringify(s.lines)).toContain('Another app called the flow');
		expect(JSON.stringify(s.lines)).not.toContain(s.token());
	});
});

describe('The address of a card', () => {
	beforeEach(() => Object.keys(mockKept).forEach((key) => delete mockKept[key]));

	it('is long and random, stays when the flow is saved again and after a restart, and goes with the card', async () => {
		const s = setup();
		await s.service.saveFlow(flow());
		const token = s.token();
		expect(token).toMatch(/^[\w-]{43}$/);
		await s.service.saveFlow(flow('f', { name: 'Other name' }));
		expect(s.token()).toBe(token);
		expect(setup().token()).toBe(token);
		await s.service.saveFlow({ ...flow(), nodes: flow().nodes.map((n) => (n.id === 't' ? ({ ...n, data: { type: 'gameStart' } } as never) : ({ ...n, data: { type: 'log', message: 'x' } } as never))) });
		expect(mockKept['flows.addresses']).toEqual({});
	});

	it('is in no flow: not in a file, not for the AI, and an import gets its own', async () => {
		const s = setup();
		await s.service.saveFlow(flow());
		expect(JSON.stringify([s.service.getFlows(), flowForSharing(s.service.getFlow('f')!)])).not.toContain(s.token());
		const copy = flowForImport(flowForSharing(s.service.getFlow('f')!), ['f'], () => 'copy');
		await s.service.saveFlow({ ...copy, enabled: true });
		expect(s.token('copy/t')).toMatch(/^[\w-]{43}$/);
		expect(s.token('copy/t')).not.toBe(s.token());
	});

	it('is for the host only', () => {
		expect(HOST_DATA_TOPICS).toContain('FlowAddresses');
		for (const topic of ['FlowCalled', 'FlowCallTried', 'FlowWaitTaken'] as const) expect(HOST_DATA_TOPICS).toContain(topic);
		expect([isAllowed('FlowWaitForCall', ['f', 't', true], false), isAllowed('FlowCallTry', ['f', 't', 'here', ''], false)]).toEqual([false, false]);
		expect([isAllowed('FlowNewAddress', ['f', 't'], false), isAllowed('FlowNewAddress', ['f', 't'], true)]).toEqual([false, true]);
	});
});

describe('A real call as the example', () => {
	it('gives the same values: JSON, a form, text and the address', () => {
		for (const sent of [sentValues('{"user": {"name": "Nova"}, "n": [1, 2]}', undefined, { song: 'A & B' }), sentValues('a b'), sentValues('', undefined, { x: '1' })]) {
			const { body, ...rest } = exampleOf({ type: 'appCall', example: calledExample(sent) });
			expect([rest, body?.toString().replace(/\s/g, '')]).toEqual([{ ...sent, body: undefined }, String(sent.body).replace(/\s/g, '')].map((v) => (typeof v === 'object' ? JSON.parse(JSON.stringify(v)) : v)));
		}
		expect(exampleOf({ type: 'appCall', example: calledExample(sentValues('song=Lava', { song: 'Lava' })) })).toMatchObject({ 'body.song': 'Lava' });
	});
	it('never keeps a password, and a shared flow has the names only', () => {
		const example = calledExample(sentValues('{"verification_token": "abc", "email": "nova@mail.example", "from": "Nova", "amount": 5}', undefined, { api_key: 'xyz' }));
		expect(example).not.toMatch(/abc|nova@|xyz/);
		expect(JSON.parse(withoutSent('{"from": "Nova", "amount": 5, "all": ["Kite"]}'))).toEqual({ from: 'text', amount: 1, all: ['text'] });
		const real = flow('f', { nodes: [{ id: 't', kind: 'trigger', position: { x: 0, y: 0 }, data: { type: 'appCall', example: `?who=Kite\n${example}`, calledAt: '2027-01-01T10:00:00.000Z' } }] });
		expect(JSON.stringify(flowForSharing(real))).not.toMatch(/Nova|Kite|2027/);
		expect(JSON.stringify(flowForSharing(flow()))).toContain('Moss'); // typed by hand: it stays
	});
	it('hides every kind of password, also a whole list of them, and nothing that only sounds like one', () => {
		const secret = { Authorization: 'Bearer abc', tokens: ['abc', 'abc'], credentials: { pass: 'abc', pwd: 'abc' }, accessKey: 'abc', stream_key: 'abc', session_id: 'abc', Cookie: 'abc', key: 'abc', auth: { user: 'abc' }, emails: ['abc@mail.example'] };
		expect(calledExample(sentValues(JSON.stringify(secret)))).not.toContain('abc');
		expect(calledExample(sentValues('', undefined, { key: 'abc', pass: 'abc', auth: 'abc', session: 'abc', who: 'Nova' }))).toBe('?key=hidden&pass=hidden&auth=hidden&session=hidden&who=Nova');
		const plain = { authorName: 'Nova', keyboard: 'K', monkey: 'DK', passes: 3, sessionName: 'Friday', keyword: 'gg' };
		expect(JSON.parse(calledExample(sentValues(JSON.stringify(plain))))).toEqual(plain);
	});
	it('stays short, also with thousands of names in it', () => {
		const many = Object.fromEntries(Array.from({ length: 5000 }, (_, i) => [`name${i}`, { text: 'x'.repeat(50) }]));
		const example = calledExample(sentValues(JSON.stringify({ users: many })));
		expect([example.length < 10_000, Object.keys(JSON.parse(example).users).length > 10]).toEqual([true, true]);
	});
	it('is still a real call when somebody changed a word in it', () => {
		const real = flow('f', { nodes: [{ id: 't', kind: 'trigger', position: { x: 0, y: 0 }, data: { type: 'appCall', example: '{"from": "Nova", "amount": 6}', calledAt: '' } }] });
		expect(JSON.stringify(flowForSharing(real))).not.toContain('Nova');
	});
});

describe('The values in the editor', () => {
	it('the example says which there are, any other name works too, and only in a flow with the card', () => {
		expect(keysBefore(flow(), 'a')).toEqual(['body.song.title', 'body']);
		expect(validateFlow(flow())).toEqual([]);
		const other = (type: 'appCall' | 'gameStart') => validateFlow({ ...flow(), nodes: [{ ...flow().nodes[0], data: { type } } as never, { id: 'a', kind: 'action', position: { x: 0, y: 0 }, data: { type: 'log', message: '{{body.anything.1}} {{query.x}}' } }] });
		expect(other('appCall')).toEqual([]);
		expect(other('gameStart')).toEqual(['Unknown values: {{body.anything.1}}, {{query.x}}']);
	});
	it('are named as the app calls them', () => {
		expect(keyWords('{{body.song.title}}, {{query.x}}, {{body}}', flowNames(flow())('a'))).toBe('song.title, In the address: x, Everything it sent');
	});
	it('Test runs with the example', async () => {
		const s = setup();
		await s.service.saveFlow(flow());
		await s.service.testFlow('f');
		expect(s.ran).toEqual(['Logged: Moss']);
	});
});
