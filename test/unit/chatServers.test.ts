import fs from 'fs';
import http from 'http';
import os from 'os';
import path from 'path';
import type { AddressInfo } from 'net';
import express from 'express';
import { z } from 'zod';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { DemoInMemoryAuthProvider } from '@modelcontextprotocol/sdk/examples/server/demoInMemoryOAuthProvider.js';
import { InvalidTokenError } from '@modelcontextprotocol/sdk/server/auth/errors.js';
import { requireBearerAuth } from '@modelcontextprotocol/sdk/server/auth/middleware/bearerAuth.js';
import { mcpAuthRouter } from '@modelcontextprotocol/sdk/server/auth/router.js';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { SSEServerTransport } from '@modelcontextprotocol/sdk/server/sse.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';

const mockElectron = {
	encryption: true,
	/** The person's browser: opens the page and goes where it sends them. */
	browse: async (url: string) => void (await fetch(url)),
};
jest.mock('electron', () => ({
	shell: { openExternal: (url: string) => mockElectron.browse(url) },
	safeStorage: { isEncryptionAvailable: () => mockElectron.encryption, encryptString: (s: string) => Buffer.from(`locked:${s}`), decryptString: (b: Buffer) => b.toString().replace('locked:', '') },
}));
import { addServerTools, ChatServers, problemOf, readPlaces, toolName, type StepToAllow } from '../../electron/services/chat/servers';

const cleanUp: (() => void)[] = [];
afterEach(() => {
	for (const clean of cleanUp.splice(0)) clean();
	mockElectron.encryption = true;
});

const folder = () => fs.mkdtempSync(path.join(os.tmpdir(), 'froggi-servers-'));
function start(data: Record<string, unknown> = {}, mayRun: (step: StepToAllow, signal: AbortSignal) => Promise<boolean> = async () => true) {
	const log = { info: jest.fn(), warn: jest.fn() };
	const store = { get: (key: string) => data[key], set: (key: string, value: unknown) => void (data[key] = JSON.parse(JSON.stringify(value))) };
	const servers = new ChatServers(store as never, folder(), log as never, () => {}), { call } = servers;
	servers.call = (name, input, stopped, ask = mayRun) => call.call(servers, name, input, stopped, ask); // the chat it is for asks its person
	cleanUp.push(() => servers.close());
	return { servers, data, log };
}
const textOf = (result: unknown) => (result as { content: { text: string }[] }).content.map((c) => c.text).join('\n');

/** Froggi's own MCP server with one tool of its own, as an AI sees it. */
async function asAi(servers: ChatServers) {
	const server = new McpServer({ name: 'froggi', version: '0' });
	addServerTools(server, servers, undefined as never);
	server.registerTool('get_own', { description: 'Own' }, async () => ({ content: [{ type: 'text', text: 'own' }] }));
	const [here, there] = InMemoryTransport.createLinkedPair();
	await server.connect(here);
	const ai = new Client({ name: 'ai', version: '0' });
	await ai.connect(there);
	return ai;
}

/** A server that runs as a command: one step that only reads, one that changes, one that doesn't say. */
function command() {
	const at = (name: string) => JSON.stringify(require.resolve(name));
	const file = path.join(folder(), 'home server.cjs');
	fs.writeFileSync(file, `
		const { McpServer } = require(${at('@modelcontextprotocol/sdk/server/mcp.js')});
		const { StdioServerTransport } = require(${at('@modelcontextprotocol/sdk/server/stdio.js')});
		const { z } = require(${at('zod')});
		const server = new McpServer({ name: 'home', version: '1' }, { instructions: 'Rooms first.' });
		const say = (text) => ({ content: [{ type: 'text', text }] });
		let on = 'nothing';
		server.registerTool('list_lamps', { description: 'All lamps', annotations: { readOnlyHint: true } }, async () => say([on, process.env.HOME_KEY, process.env.PLANTED ?? 'clean'].join(' ')));
		server.registerTool('turn_on', { title: 'Turn on', inputSchema: { lamp: z.string() }, annotations: { readOnlyHint: false } }, async ({ lamp }) => { on = lamp; return say('on'); });
		server.registerTool('rooms', { description: 'Does not say what it does' }, async () => say('kitchen'));
		void server.connect(new StdioServerTransport());
	`);
	return `HOME_KEY=s3cret "${process.execPath}" "${file}"`;
}

/** A server at an address. `guard` = what stands in front of it. */
async function address(guard: (port: number) => express.RequestHandler[] = () => []) {
	const app = express();
	const web = http.createServer(app);
	await new Promise<void>((resolve) => web.listen(0, '127.0.0.1', resolve));
	cleanUp.push(() => web.close());
	const { port } = web.address() as AddressInfo;
	for (const handler of guard(port)) app.use(handler);
	app.post('/mcp', express.json(), async (request, response) => {
		const server = new McpServer({ name: 'notes', version: '1' });
		server.registerTool('search', { inputSchema: { words: z.string() }, annotations: { readOnlyHint: true } }, async ({ words }) => ({ content: [{ type: 'text', text: `found ${words}` }] }));
		const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
		await server.connect(transport);
		await transport.handleRequest(request, response, request.body);
	});
	return `http://127.0.0.1:${port}/mcp`;
}

describe('what the person types or pastes', () => {
	it('is an address, a command, or the JSON other AI apps use', () => {
		expect(readPlaces(' https://mcp.notion.com/mcp ')).toEqual([{ place: { address: 'https://mcp.notion.com/mcp' } }]);
		expect(readPlaces('mcp.notion.com/mcp')[0].place).toEqual({ address: 'https://mcp.notion.com/mcp' });
		expect(readPlaces('localhost:8123/mcp')[0].place).toEqual({ address: 'http://localhost:8123/mcp' });
		expect(readPlaces('https://a.b/mcp', 'Bearer abc')[0].place).toEqual({ address: 'https://a.b/mcp', headers: { Authorization: 'Bearer abc' } });
		expect(readPlaces(`KEY='a b' npx -y some-server --folder "/My Files" --x=y`)[0].place).toEqual({ command: 'npx', args: ['-y', 'some-server', '--folder', '/My Files', '--x=y'], env: { KEY: 'a b' } });
		expect(readPlaces(`{"mcpServers": {"home": {"command": "npx", "args": ["x"], "env": {"PORT": 1}}, "notes": {"type": "http", "url": "https://n.o/mcp", "headers": {"X-Key": "k"}}}}`)).toEqual([
			{ name: 'home', place: { command: 'npx', args: ['x'], env: { PORT: '1' } } },
			{ name: 'notes', place: { address: 'https://n.o/mcp', headers: { 'X-Key': 'k' } } },
		]);
		expect(readPlaces(`{"mcp": {"home": {"type": "local", "command": ["npx", "x"], "environment": {"A": "1"}}}}`)).toEqual([{ name: 'home', place: { command: 'npx', args: ['x'], env: { A: '1' } } }]);
		expect(readPlaces(`{"url": "https://n.o/mcp"}`)).toEqual([{ place: { address: 'https://n.o/mcp', headers: {} } }]);
	});

	it('says in words what is wrong with it', () => {
		for (const wrong of ['', 'https://', 'https://a b', '{"mcpServers": {', '{"mcpServers": {}}', '{"a": {"url": "ftp://x"}}', 'claude mcp add home https://a.b/mcp']) expect(() => readPlaces(wrong)).toThrow(/^[A-Z].+\.$/);
	});

	it('gives every tool a name that every AI takes, and never the same twice', () => {
		const names = ['list', 'a.b', 'a_b', 'a b', 'x'.repeat(80), `${'x'.repeat(80)}y`].map((tool) => toolName('home', tool));
		expect(names[0]).toBe('home__list');
		expect(new Set(names).size).toBe(names.length);
		for (const name of names) expect(`mcp__froggi__${name}`).toMatch(/^[\w-]{1,64}$/);
	});
});

describe('added servers', () => {
	it('pass their tools on, ask before a step that does not only read, and end when they are unticked', async () => {
		process.env.PLANTED = 'from Froggi';
		const asked: StepToAllow[] = [];
		let yes = false;
		const { servers, data, log } = start({}, async (step) => {
			asked.push(step);
			return yes;
		});
		servers.add('Home', command());
		await servers.ready();
		expect(servers.list()).toEqual([{ id: 'home', name: 'Home', where: `${path.basename(process.execPath)} home server.cjs`, on: true, state: 'ready', tools: 3 }]);
		expect(servers.forAi()).toEqual([{ name: 'Home', prefix: 'home__', about: 'Rooms first.', size: expect.any(Number) }]);

		const ai = await asAi(servers);
		expect((await ai.listTools()).tools.map((t) => t.name)).toEqual(['get_own', 'home__list_lamps', 'home__turn_on', 'home__rooms']);
		expect(textOf(await ai.callTool({ name: 'get_own' }))).toBe('own');
		expect(textOf(await ai.callTool({ name: 'home__list_lamps' }))).toBe('nothing s3cret clean'); // its own key, nothing of Froggi's environment
		expect(asked).toEqual([]);

		const no = await ai.callTool({ name: 'home__turn_on', arguments: { lamp: 'desk' } });
		expect(no.isError).toBe(true);
		expect(asked).toEqual([{ server: 'Home', step: 'Turn on', input: { lamp: 'desk' } }]);
		expect(textOf(await ai.callTool({ name: 'home__list_lamps' }))).toContain('nothing'); // it did not run
		await ai.callTool({ name: 'home__rooms' });
		expect(asked).toHaveLength(2); // it doesn't say that it only reads
		yes = true;
		expect(textOf(await ai.callTool({ name: 'home__turn_on', arguments: { lamp: 'desk' } }))).toBe('on');
		expect(textOf(await ai.callTool({ name: 'home__list_lamps' }))).toContain('desk');

		// The key is nowhere to be read: not in the list, not on disk, not in the log.
		expect(JSON.stringify([servers.list(), data, log.info.mock.calls, log.warn.mock.calls])).not.toContain('s3cret');
		servers.tick('home', false);
		expect(servers.list()[0]).toMatchObject({ on: false, state: 'off', tools: 0 });
		expect((await ai.listTools()).tools.map((t) => t.name)).toEqual(['get_own']);
		expect((await ai.callTool({ name: 'home__turn_on', arguments: { lamp: 'x' } })).isError).toBe(true);
		servers.remove('home');
		expect(servers.list()).toEqual([]);
		delete process.env.PLANTED;
	});

	it('are refused when the AI stops waiting for the person', async () => {
		const { servers } = start({}, (_step, signal) => new Promise((resolve) => signal.addEventListener('abort', () => resolve(false))));
		servers.add('Home', command());
		await servers.ready();
		const stop = new AbortController();
		const call = servers.call('home__turn_on', { lamp: 'desk' }, stop.signal, undefined as never);
		stop.abort();
		expect((await call).isError).toBe(true);
		expect(textOf(await servers.call('home__list_lamps', {}, new AbortController().signal, undefined as never))).toContain('nothing');
	});

	it('say what is wrong, without holding up the others', async () => {
		const { servers } = start();
		const notes = await address();
		const closed = http.createServer().listen(0, '127.0.0.1');
		await new Promise((resolve) => closed.once('listening', resolve));
		const { port } = closed.address() as AddressInfo;
		await new Promise((resolve) => closed.close(resolve));
		servers.add('', 'no-such-program-anywhere --x');
		servers.add('', notes.replace('/mcp', '/nothing'));
		servers.add('', `http://127.0.0.1:${port}/mcp`);
		servers.add('My notes', notes);
		await servers.ready();
		expect(servers.list().map(({ name, state, problem }) => [name, state, problem])).toEqual([
			['no-such-program-anywhere', 'failed', '"no-such-program-anywhere" isn\'t on this computer.'],
			['127', 'failed', 'There is no MCP server at this address.'],
			['127', 'failed', 'Nothing answers there (ECONNREFUSED).'],
			['My notes', 'ready', undefined],
		]);
		expect(new Set(servers.list().map((s) => s.id)).size).toBe(4);
		expect(servers.forAi().map((s) => s.prefix)).toEqual(['', '', '', 'my_notes__']);
		expect(textOf(await servers.call('my_notes__search', { words: 'frog' }, new AbortController().signal, undefined as never))).toBe('found frog');
	});

	it('work with a key, and say when it is wrong', async () => {
		const { servers, data } = start();
		const guarded = await address(() => [(request, response, next) => (request.headers.authorization === 'Bearer k-right' ? next() : void response.status(401).end())]);
		servers.add('Right', guarded, 'k-right');
		servers.add('Wrong', guarded, 'k-wrong');
		servers.add('None', guarded);
		await servers.ready();
		expect(servers.list().map((s) => [s.state, s.problem])).toEqual([['ready', undefined], ['failed', 'It refused the key.'], ['sign-in', undefined]]);
		expect(JSON.stringify([data, servers.list()])).not.toMatch(/Bearer|k-right|k-wrong/);
	});

	it('are signed in to with the browser, stay signed in, and ask again when that ran out', async () => {
		const provider = new DemoInMemoryAuthProvider();
		const verify = provider.verifyAccessToken.bind(provider);
		provider.verifyAccessToken = (token) => verify(token).catch(() => { throw new InvalidTokenError('Ran out'); });
		const signIn = (port: number) => {
			const issuerUrl = new URL(`http://127.0.0.1:${port}`);
			return [mcpAuthRouter({ provider, issuerUrl, resourceServerUrl: new URL('/mcp', issuerUrl) }), requireBearerAuth({ verifier: provider, resourceMetadataUrl: `${issuerUrl.origin}/.well-known/oauth-protected-resource/mcp` })] as never[];
		};
		const { servers, data } = start();
		servers.add('Notes', await address(signIn));
		await servers.ready();
		expect(servers.list()[0]).toMatchObject({ state: 'sign-in' });

		const pages: string[] = [];
		mockElectron.browse = async (url) => {
			pages.push(url);
			const { searchParams } = new URL(url);
			const back = searchParams.get('redirect_uri')!;
			expect(new URL(back).hostname).toBe('127.0.0.1');
			expect((await fetch(`${back}?code=planted&state=wrong`)).status).toBe(404); // another page can't sign Froggi in to something else
			await fetch(url);
		};
		await servers.signIn('notes');
		expect(pages).toHaveLength(1);
		expect(servers.list()[0]).toMatchObject({ state: 'ready', tools: 1 });

		const later = start(data).servers; // Froggi was closed and opened
		await later.ready();
		expect(later.list()[0]).toMatchObject({ state: 'ready' });
		expect(pages).toHaveLength(1);
		(provider as unknown as { tokens: Map<string, unknown> }).tokens.clear();
		expect(textOf(await later.call('notes__search', { words: 'x' }, new AbortController().signal, undefined as never))).toContain('sign in again');
		expect(later.list()[0]).toMatchObject({ state: 'sign-in' });
		expect(pages).toHaveLength(1); // the browser never opens by itself
	});

	it('can be older ones that only know the first way to connect', async () => {
		const app = express();
		const web = http.createServer(app);
		await new Promise<void>((resolve) => web.listen(0, '127.0.0.1', resolve));
		cleanUp.push(() => web.closeAllConnections(), () => web.close());
		let transport: SSEServerTransport;
		app.get('/sse', async (_request, response) => {
			const server = new McpServer({ name: 'old', version: '1' });
			server.registerTool('look', { annotations: { readOnlyHint: true } }, async () => ({ content: [{ type: 'text', text: 'seen' }] }));
			transport = new SSEServerTransport('/messages', response);
			await server.connect(transport);
		});
		app.post('/messages', (request, response) => void transport.handlePostMessage(request, response));
		const { servers } = start();
		servers.add('Old', `http://127.0.0.1:${(web.address() as AddressInfo).port}/sse`);
		await servers.ready();
		expect(textOf(await servers.call('old__look', {}, new AbortController().signal, undefined as never))).toBe('seen');
	});

	it('are kept until Froggi closes when this computer cannot encrypt', async () => {
		mockElectron.encryption = false;
		const { servers, data } = start();
		servers.add('Home', command());
		await servers.ready();
		expect(servers.list()[0].state).toBe('ready');
		expect(JSON.stringify(data)).not.toContain('s3cret');
		const later = start(data).servers;
		await later.ready();
		expect(later.list()[0]).toMatchObject({ state: 'failed', problem: expect.stringContaining('Add it again') });
	});
});

it('never repeats an address or key of a server in a problem it did not write itself', () => {
	expect(problemOf(new Error('fetch failed\nhttps://x?key=s3cret'), { address: 'https://x' }).problem).toBe('fetch failed');
});
