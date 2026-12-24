import 'reflect-metadata';
import { spawn, type ChildProcess } from 'child_process';
import express from 'express';
import { strFromU8, unzipSync } from 'fflate';
import fs from 'fs';
import http from 'http';
import type { AddressInfo } from 'net';
import os from 'os';
import path from 'path';
import readline from 'readline';
import { blockFunnel } from '../../electron/services/mcp/blockFunnel';
import { extensionWithToken, McpTokens, NO_ACCESS, NO_ACCESS_CODE, requireToken } from '../../electron/services/mcp/mcpTokens';
import { oldMcpPaths } from '../../electron/services/mcp/tailscaleServe';

const ROOT = path.join(__dirname, '../../..');
const memoryStore = () => {
	const data: Record<string, unknown> = {};
	return { data, get: (key: string) => data[key], set: (key: string, value: unknown) => void (data[key] = JSON.parse(JSON.stringify(value))) };
};
const newTokens = () => {
	const store = memoryStore();
	return { store, tokens: new McpTokens(store as never) };
};
const INITIALIZE = { jsonrpc: '2.0', id: 7, method: 'initialize', params: { clientInfo: { name: 'claude-code', version: '9' } } };

describe('MCP tokens', () => {
	it('every connection gets its own token, and only its hash is stored', () => {
		const { store, tokens } = newTokens();
		const a = tokens.create('cursor');
		const b = tokens.create('cursor');
		expect(a).not.toBe(b);
		expect(a).toMatch(/^frg_[A-Za-z0-9_-]{43}$/); // no characters a terminal or an address would need quoted
		expect(JSON.stringify(store.data)).not.toContain(a);
		expect(JSON.stringify(tokens.list())).not.toMatch(/hash|frg_/);
		expect(tokens.list().map((c) => c.app)).toEqual(['cursor', 'cursor']);
	});

	it('revoking one leaves the others alone', () => {
		const { tokens } = newTokens();
		const a = tokens.create('claude-code');
		const b = tokens.create('vscode');
		tokens.revoke(tokens.list()[0].id);
		expect(tokens.use(a)).toBe(false);
		expect(tokens.use(b)).toBe(true);
	});

	it('notes when it was used and by which app, saving at most once a minute', () => {
		const { store, tokens } = newTokens();
		const token = tokens.create('other');
		const save = jest.spyOn(store, 'set');
		tokens.use(token, 'my-app');
		expect(tokens.list()[0]).toMatchObject({ client: 'my-app', lastUsedAt: expect.any(String) });
		tokens.use(token);
		tokens.use(token, 'my-app');
		expect(save).toHaveBeenCalledTimes(1);
	});

	it('wrong, empty and damaged input is refused', () => {
		const { store, tokens } = newTokens();
		tokens.create('other');
		for (const bad of ['', 'frg_', 'undefined', tokens.list()[0].id]) expect(tokens.use(bad)).toBe(false);
		expect(tokens.use((store.data['mcp.tokens'] as { hash: string }[])[0].hash)).toBe(false); // the stored hash is no key
		store.data['mcp.tokens'] = 'broken';
		expect(tokens.list()).toEqual([]);
	});
});

describe('the MCP address', () => {
	const { tokens } = newTokens();
	let server: http.Server;
	let base: string;
	let reached: object;
	beforeAll((done) => {
		const app = express();
		app.use(blockFunnel);
		app.use(express.json());
		for (const p of ['/froggi/mcp', '/froggi/mcp/:token']) app.post(p, requireToken(tokens), (req, res) => {
			reached = res.locals.asker;
			res.json({ jsonrpc: '2.0', id: req.body.id, result: { reached: true } });
		});
		server = app.listen(0, '127.0.0.1', () => {
			base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/froggi/mcp`;
			done();
		});
	});
	afterAll((done) => {
		server.close(() => done());
	});
	const post = async (url: string, headers: Record<string, string> = {}, body: unknown = INITIALIZE) => {
		const res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) });
		return { status: res.status, body: await res.json() };
	};

	it('works with the token in the address or in a header', async () => {
		const token = tokens.create('claude-code');
		expect((await post(`${base}/${token}`)).body.result).toEqual({ reached: true });
		expect((await post(base, { Authorization: `Bearer ${token}` })).body.result).toEqual({ reached: true });
		expect(tokens.list().find((c) => c.app === 'claude-code')?.client).toBe('claude-code');
	});

	it('without a valid token the app gets an answer to its own request that says what to do', async () => {
		for (const url of [base, `${base}/frg_wrong`]) {
			expect(await post(url)).toEqual({ status: 200, body: { jsonrpc: '2.0', id: 7, error: { code: NO_ACCESS_CODE, message: NO_ACCESS } } });
		}
		expect((await post(base, { Authorization: 'Bearer ' })).body).not.toHaveProperty('result');
	});

	it('an answer of the chat knows who asked and when, whatever is written elsewhere meanwhile', async () => {
		const attached = () => null, before = Date.now(), one = tokens.temporary('phone', attached);
		await new Promise((done) => setTimeout(done, 5));
		const between = Date.now(), other = tokens.temporary('phone');
		await post(`${base}/${other.token}`);
		await post(`${base}/${one.token}`);
		expect(reached).toEqual({ caller: 'phone', askedAt: expect.any(Number), attached });
		const { askedAt } = reached as { askedAt: number };
		expect(askedAt >= before && askedAt < between).toBe(true);
		await post(`${base}/${tokens.create('other')}`);
		expect(reached).toMatchObject({ caller: 'app', askedAt: Infinity }); // only its own AI knows
	});

	it('a revoked app is locked out on its next request', async () => {
		const token = tokens.create('cursor');
		expect((await post(`${base}/${token}`)).body.result).toEqual({ reached: true });
		tokens.revoke(tokens.list().find((c) => c.app === 'cursor')!.id);
		expect((await post(`${base}/${token}`)).body.error.code).toBe(NO_ACCESS_CODE);
	});

	it('a valid token does not open it to the internet', async () => {
		const token = tokens.create('tailscale');
		expect((await post(`${base}/${token}`, { 'Tailscale-Funnel-Request': '?1' })).status).toBe(403);
	});

	describe('Claude Desktop extension', () => {
		let dir: string;
		const running: ChildProcess[] = [];
		beforeAll(() => (dir = fs.mkdtempSync(path.join(os.tmpdir(), 'froggi-mcpb-'))));
		afterAll(() => {
			running.forEach((p) => p.kill());
			fs.rmSync(dir, { recursive: true, force: true });
		});

		/** Unpacks the real packed extension like Claude does and sends it one request. */
		const ask = (mcpb: Uint8Array, name: string) => {
			const files = unzipSync(mcpb);
			const script = path.join(dir, `${name}.js`);
			fs.writeFileSync(script, files['server/index.js']);
			const env = JSON.parse(strFromU8(files['manifest.json'])).server.mcp_config.env;
			const child = spawn(process.execPath, [script], { env: { ...process.env, ...env, FROGGI_MCP_URL: base } });
			running.push(child);
			const answer = new Promise<{ result: { reached?: boolean; instructions?: string } }>((resolve) => readline.createInterface({ input: child.stdout! }).once('line', (l) => resolve(JSON.parse(l))));
			child.stdin!.write(JSON.stringify(INITIALIZE) + '\n');
			return answer;
		};

		it('carries its own token; one without a token tells Claude what to do', async () => {
			const packed = fs.readFileSync(path.join(ROOT, 'build_electron/electron/froggi.mcpb'));
			const token = tokens.create('claude-desktop');
			const [connected, old] = await Promise.all([ask(extensionWithToken(packed, token), 'new'), ask(packed, 'old')]);
			expect(connected.result.reached).toBe(true);
			expect(old.result.instructions).toBe(NO_ACCESS);
		});
	});
});

it('only Froggi\'s own old Tailscale entries are cleaned up', () => {
	const proxy = (Proxy: string) => ({ Proxy });
	const status = {
		Web: {
			'pc.ts.net:443': { Handlers: { '/': proxy('http://127.0.0.1:3200'), '/eb': proxy('http://127.0.0.1:5080/eb'), '/mcp': proxy('http://127.0.0.1:3300/mcp'), '/froggi/mcp': proxy('http://127.0.0.1:3300/froggi/mcp') } },
			'pc.ts.net:3300': { Handlers: { '/froggi/mcp': proxy('http://127.0.0.1:3300/froggi/mcp') } },
		},
	};
	expect(oldMcpPaths(status)).toEqual(['/mcp', '/froggi/mcp']);
	expect(oldMcpPaths({ Web: { 'pc.ts.net:443': { Handlers: { '/mcp': proxy('http://127.0.0.1:9000/mcp') } } } })).toEqual([]);
	expect(oldMcpPaths(null)).toEqual([]);
	expect(oldMcpPaths({})).toEqual([]);
});
