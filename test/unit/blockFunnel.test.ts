import express from 'express';
import http from 'http';
import type { AddressInfo } from 'net';
import fs from 'fs';
import path from 'path';
import { blockFunnel } from '../../electron/services/mcp/blockFunnel';

describe('the MCP is never reachable from the internet', () => {
	let server: http.Server;
	beforeAll((done) => {
		const app = express();
		app.use(blockFunnel);
		app.post('/froggi/mcp', (_req, res) => res.json({ ok: true }));
		server = app.listen(0, '127.0.0.1', () => done());
	});
	afterAll((done) => {
		server.close(() => done());
	});

	const post = (headers: Record<string, string>) =>
		fetch(`http://127.0.0.1:${(server.address() as AddressInfo).port}/froggi/mcp`, { method: 'POST', headers }).then((r) => r.status);

	it('refuses Tailscale Funnel requests, allows this computer and the own tailnet', async () => {
		expect(await post({ 'Tailscale-Funnel-Request': '?1' })).toBe(403);
		expect(await post({ 'Tailscale-Funnel-Request': '?1', 'Tailscale-User-Login': 'me' })).toBe(403);
		expect(await post({})).toBe(200);
		expect(await post({ 'Tailscale-User-Login': 'me', 'X-Forwarded-For': '100.64.0.1' })).toBe(200);
	});

	it('the MCP server mounts the block before every route, and no route skips the token', () => {
		const src = fs.readFileSync(path.join(__dirname, '../../../electron/services/mcp/mcpServerService.ts'), 'utf8');
		const block = src.indexOf('app.use(blockFunnel)');
		expect(block).toBeGreaterThan(-1);
		const posts = [...src.matchAll(/app\.(post|all|use)\([^\n]*handlePost/g)];
		expect(posts.length).toBeGreaterThan(0);
		for (const post of posts) {
			expect(post.index).toBeGreaterThan(block);
			expect(post[0]).toContain('requireToken(this.tokens), handlePost');
		}
	});
});
