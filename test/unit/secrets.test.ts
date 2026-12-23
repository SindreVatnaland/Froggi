import 'reflect-metadata';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import fs from 'fs';
import http from 'http';
import type { AddressInfo } from 'net';
import os from 'os';
import path from 'path';
import { EventEmitter } from 'events';
import { DEMO_FLOWS } from '../../frontend/src/lib/content/demoFlows';
import type { Flow, FlowAction } from '../../frontend/src/lib/models/types/flow';
import { WebhookEvent, type WebhookProfile } from '../../frontend/src/lib/models/types/webhook';
import { flowForImport, flowForSharing, hideFlow, validateFlow, webRequests } from '../../frontend/src/lib/utils/flowEngine';
import { flowProblems } from '../../frontend/src/lib/utils/flowProblems';
import { hideSecrets, looksRandom, nameFor, secretNeeds, secretProblem, secretsIn, siteOf, webhookProblems, type SecretInfo, type WebRequest } from '../../frontend/src/lib/utils/secrets';

const encryption = { on: true, refused: false };
jest.mock('electron', () => ({
	app: { getVersion: () => '1.0.0' },
	dialog: {},
	safeStorage: {
		isEncryptionAvailable: () => encryption.on,
		encryptString: (s: string) => {
			if (encryption.refused) throw new Error('User denied access');
			return Buffer.from(Buffer.from(s).toString('hex'));
		},
		decryptString: (b: Buffer) => Buffer.from(b.toString(), 'hex').toString(),
	},
}));
const settings: Record<string, unknown> = { 'migrations.sceneFlowInstalled': true, 'migrations.highlightsFlowInstalledV6': true };
jest.mock('electron-store', () => class { get = (key: string) => settings[key]; set = () => {}; delete = () => {}; });
for (const service of ['messageHandler', 'obs', 'store/storeLiveStats', 'store/storePlayers', 'store/storeSettings', 'store/storeStrike', 'store/storeCommands', 'store/storeGames', 'store/storeObs']) jest.doMock(`../../electron/services/${service}`, () => new Proxy({}, { get: () => class {} }));
/* eslint-disable @typescript-eslint/no-require-imports */
const { SecretService } = require('../../electron/services/secretService') as typeof import('../../electron/services/secretService');
const { FlowService } = require('../../electron/services/flowService') as typeof import('../../electron/services/flowService');
const { WebhookService } = require('../../electron/services/webhookService') as typeof import('../../electron/services/webhookService');
const { ElectronWebhookStore } = require('../../electron/services/store/storeWebhook') as typeof import('../../electron/services/store/storeWebhook');
const { SqliteOrm } = require('../../electron/services/sqlite/initiSqlite') as typeof import('../../electron/services/sqlite/initiSqlite');
const { FlowEntity } = require('../../electron/services/sqlite/entities/flow/flowEntity') as typeof import('../../electron/services/sqlite/entities/flow/flowEntity');
const { WebhookProfileEntity } = require('../../electron/services/sqlite/entities/automation/automationEntities') as typeof import('../../electron/services/sqlite/entities/automation/automationEntities');
const { mcpContext } = require('../../electron/services/mcp/mcpContext') as typeof import('../../electron/services/mcp/mcpContext');
const { froggiMcpServer } = require('../../electron/services/mcp/instructions') as typeof import('../../electron/services/mcp/instructions');
const { registerSecretReadTools, registerSecretWriteTools } = require('../../electron/services/mcp/tools/secrets') as typeof import('../../electron/services/mcp/tools/secrets');
const { registerWebhookWriteTools } = require('../../electron/services/mcp/tools/webhooks') as typeof import('../../electron/services/mcp/tools/webhooks');

/** Looks like a real token. Made here, not typed: GitHub blocks a push with something that looks like Slack's or Discord's. */
const token = (length: number, start = 'aB3xK9mQ7t') => start.repeat(10).slice(0, length);
const wait = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));

type Request = Extract<FlowAction, { type: 'httpPost' }>;
const flowOf = (request: Partial<Request>, more: Partial<Flow> = {}): Flow => ({
	id: 'f1', name: 'Test', enabled: true,
	nodes: [
		{ id: 't', kind: 'trigger', position: { x: 0, y: 0 }, data: { type: 'gameStart' } },
		{ id: 'a', kind: 'action', position: { x: 0, y: 0 }, data: { type: 'httpPost', url: 'https://api.example.com/hit', body: 'trigger', ...request } as Request },
	],
	edges: [{ id: 'e', source: 't', target: 'a' }],
	...more,
});
const profileOf = (more: Partial<WebhookProfile> = {}): WebhookProfile => ({ id: 'w1', name: 'Hook', url: 'https://api.example.com/hook', enabled: true, authType: 'none', bearerToken: '', clientId: '', clientSecret: '', loginUrl: '', events: [WebhookEvent.GameStart], ...more });

describe('what counts as a secret', () => {
	/** Every value that is taken out, with where it may go. */
	const taken = (request: WebRequest) => {
		const values: Record<string, string[]> = {};
		const hidden = hideSecrets(request, (value, sites) => { values[value] = sites; return nameFor(sites[0]); });
		return { hidden, values };
	};

	it.each([
		[`https://webhook.homey.app/${token(24, '5f1a2b3c')}/froggi?tag=1`, 'https://webhook.homey.app/{{secret.homey}}/froggi?tag=1'],
		[`https://discord.com/api/webhooks/1234567890123456789/${token(68)}`, 'https://discord.com/api/webhooks/1234567890123456789/{{secret.discord}}'],
		[`https://hooks.slack.com/services/T01ABCDEF/B02ABCDEF/${token(24)}`, 'https://hooks.slack.com/services/T01ABCDEF/B02ABCDEF/{{secret.slack}}'],
		[`https://maker.ifttt.com/trigger/froggi_win/with/key/${token(22)}`, 'https://maker.ifttt.com/trigger/froggi_win/with/key/{{secret.ifttt}}'],
		[`https://api.telegram.org/bot123456789:${token(35)}/sendMessage`, 'https://api.telegram.org/{{secret.telegram}}/sendMessage'],
		[`http://192.168.1.50:8123/api/webhook/-${token(32)}`, 'http://192.168.1.50:8123/api/webhook/{{secret.local}}'],
		['https://hook.example.co.uk/5f1a2b3c-4d5e-6f70-8192-a3b4c5d6e7f8', 'https://hook.example.co.uk/{{secret.example}}'],
		['https://api.example.com/hit?api_key=12345678&player={{playerName}}', 'https://api.example.com/hit?api_key={{secret.example}}&player={{playerName}}'],
	])('the private part of %s', (url, expected) => {
		const { hidden, values } = taken({ url });
		expect(hidden.url).toBe(expected);
		expect(Object.values(values)).toEqual([[new URL(url).origin]]);
		// The value goes back to the same place.
		expect(hidden.url.replace(/\{\{secret\.\w+\}\}/, Object.keys(values)[0])).toBe(url);
	});

	it.each([
		'https://example.com/api/tournament-overlay-controller/start', 'https://example.com/hooks/froggi_stock_lost_2026-12-21', 'http://homey.local/api/manager/logic/webhook/froggi',
		'http://192.168.1.50:8080/froggi?name=ThisIsAPlayerName', 'https://example.com/{{state.players.1.name}}?keyboard=1', 'https://example.com/u?author=Mango-Froggi', 'not an address',
	])('nothing in %s', (url) => expect(taken({ url })).toEqual({ hidden: { url }, values: {} }));

	it('tokens, headers by their name, and random values in a JSON text', () => {
		const { hidden, values } = taken({
			url: 'https://api.example.com/hit', bearerToken: 'short', template: `{"token": "${token(20)}", "key": "stock lost", "who": "{{playerName}}"}`,
			headers: [{ name: 'X-Api-Key', value: 'abc' }, { name: 'X-Who', value: 'Mango' }, { name: 'Authorization', value: 'Bearer {{secret.own}}' }],
		});
		expect(Object.keys(values)).toEqual(['short', 'abc', token(20)]);
		expect(hidden).toMatchObject({ bearerToken: '{{secret.example}}', template: '{"token": "{{secret.example}}", "key": "stock lost", "who": "{{playerName}}"}' });
		expect(hidden.headers).toEqual([{ name: 'X-Api-Key', value: '{{secret.example}}' }, { name: 'X-Who', value: 'Mango' }, { name: 'Authorization', value: 'Bearer {{secret.own}}' }]);
		// A second save finds nothing more, and a key that decides the site leaves everything as typed.
		expect(taken(hidden)).toEqual({ hidden, values: {} });
		expect(taken({ url: 'https://{{state.stage.name}}.example.com', bearerToken: 'short' }).values).toEqual({});
	});

	it("a login's secret is for its login and for the site its token goes to", () => {
		const oauth = { tokenUrl: 'https://login.example.org/token', clientId: 'froggi', clientSecret: 's3cret' };
		expect(taken({ url: 'https://api.example.com/hit', oauth }).values).toEqual({ s3cret: ['https://login.example.org', 'https://api.example.com'] });
	});

	it('nothing in the demo flows', () => {
		for (const flow of DEMO_FLOWS) expect(hideFlow(flow, () => 'no')).toEqual(flow);
	});

	it('names and sites', () => {
		expect(['https://webhook.homey.app', 'http://10.0.0.2:80', 'http://localhost:8080', 'https://froggi.co.uk', 'https://1password.com'].map((s) => nameFor(s))).toEqual(['homey', 'local', 'localhost', 'froggi', 'site_1password']);
		expect(nameFor('https://webhook.homey.app', ['homey', 'homey_2'])).toBe('homey_3');
		expect(siteOf('https://good.com@evil.com/x')).toBe('https://evil.com');
		expect(['good.com', 'ftp://good.com', 'https://{{playerName}}.com', 'https://', undefined].map((s) => siteOf(s))).toEqual([null, null, null, null, null]);
		expect(['stock-lost', 'aaaaaaaaaaaaaaaaaaaaaaaa', 'abcdefghijklmnopqrstuvwxyz', token(16)].map(looksRandom)).toEqual([false, false, false, true]);
		expect(secretProblem('homey', 'x', ['https://homey.app'], [])).toBeNull();
		expect([secretProblem('1x', 'x', ['https://homey.app'], []), secretProblem('x', ' ', [], []), secretProblem('x', 'a\nb', [], []), secretProblem('x', 'abc', [], [])].every(Boolean)).toBe(true);
	});
});

describe('flows with secrets', () => {
	const secrets: SecretInfo[] = [{ name: 'homey', sites: ['https://webhook.homey.app'], added: true }, { name: 'gone', sites: ['https://api.example.com'], added: false }];

	it('only a web request can use one, and it is no unknown key there', () => {
		expect(validateFlow(flowOf({ url: '{{secret.homey}}', bearerToken: '{{secret.other}}' }))).toEqual([]);
		const problems = (data: FlowAction) => validateFlow({ ...flowOf({}), nodes: [flowOf({}).nodes[0], { id: 'a', kind: 'action', position: { x: 0, y: 0 }, data }] });
		expect(problems({ type: 'log', message: 'It is {{secret.homey}}' })).toEqual(['Secrets only work in "Send a web request"']);
		expect(problems({ type: 'calculate', key: 'secret', formula: '1' }).join()).toContain('"secret" is taken');
	});

	it('says what is missing: a value, or a site it may go to', () => {
		const needs = (request: Partial<Request>) => secretNeeds(webRequests(flowOf(request)), secrets);
		expect(needs({ url: 'https://webhook.homey.app/{{secret.homey}}' })).toEqual([]);
		expect(needs({ url: '{{secret.homey}}', bearerToken: '{{secret.homey}}' })).toEqual([]);
		expect(needs({ bearerToken: '{{secret.homey}}' })).toEqual([{ name: 'homey', added: true, sites: ['https://api.example.com'] }]);
		expect(needs({ headers: [{ name: 'X', value: 'Key {{secret.new}}' }] })).toEqual([{ name: 'new', added: false, sites: ['https://api.example.com'] }]);
		expect(needs({ bearerToken: '{{secret.gone}}' })).toEqual([{ name: 'gone', added: false, sites: [] }]);
		// A text that isn't sent needs nothing.
		expect(needs({ method: 'GET', body: 'custom', template: '{{secret.new}}' })).toEqual([]);
		// Flows → Problems says it too, for the flows that are on.
		const invalid = (enabled: boolean) => flowProblems([flowOf({ bearerToken: '{{secret.new}}' }, { enabled })], [], secrets).filter((p) => p.kind === 'invalid').map((p) => p.message);
		expect([invalid(true), invalid(false)]).toEqual([['"Test": The secret "new" isn\'t added yet'], []]);
	});

	it('what a webhook needs before it can be saved', () => {
		expect(webhookProblems(profileOf({ url: '{{secret.discord}}', authType: 'bearer', bearerToken: '{{secret.mine}}' }))).toEqual([]);
		expect(webhookProblems(profileOf({ name: ' ', url: 'example.com', authType: 'bearer', events: [] }))).toEqual(['a name', 'an address that starts with http:// or https://', 'the token', 'an event']);
		expect(webhookProblems(profileOf({ authType: 'oauth2', loginUrl: 'login', clientId: 'me' }))).toEqual(['a login address that starts with http:// or https://', 'the client ID and secret']);
	});

	it('a shared file has names only, and an imported one never gets a secret that is already here', () => {
		const shared = flowForSharing(flowOf({ url: `https://webhook.homey.app/${token(24)}/x`, bearerToken: token(30), headers: [{ name: 'Authorization', value: 'Bearer {{secret.homey}}' }, { name: 'X-Key', value: 'k{{playerName}}' }] }));
		expect(JSON.stringify(shared)).not.toMatch(/aB3x|k\{\{/);
		expect(secretsIn(webRequests(shared))).toEqual(['homey_2', 'homey', 'homey_3']);
		const imported = flowForImport(shared, [], () => 'x', ['homey', 'homey_2', 'homey_4']);
		expect(secretsIn(webRequests(imported)).filter((name) => ['homey', 'homey_2', 'homey_4'].includes(name))).toEqual([]);
		expect(new Set(secretsIn(webRequests(imported))).size).toBe(3);
	});
});

// The real services with a real web server: a value may only be seen by the site it was added for.
describe('Froggi with secrets', () => {
	const value = `${token(20)}/+"&`;
	const servers: http.Server[] = [];
	/** What this site got, and what it answers. */
	const site = async (answer: (req: { url: string; headers: http.IncomingHttpHeaders; body: string }) => { status?: number; headers?: Record<string, string>; text?: string } = () => ({})) => {
		const got: { method: string; url: string; headers: http.IncomingHttpHeaders; body: string }[] = [];
		const server = http.createServer(async (req, res) => {
			const body = Buffer.concat(await req.toArray()).toString();
			got.push({ method: req.method!, url: req.url!, headers: req.headers, body });
			const { status = 200, headers, text = 'ok' } = answer({ url: req.url!, headers: req.headers, body });
			res.writeHead(status, headers).end(text);
		});
		servers.push(server);
		await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
		return { got, origin: `http://127.0.0.1:${(server.address() as AddressInfo).port}` };
	};
	afterEach(() => {
		Object.assign(encryption, { on: true, refused: false });
		for (const server of servers.splice(0)) server.closeAllConnections(), server.close();
	});

	/** `folder` and `data` = what an earlier Froggi left behind. */
	async function start({ folder = fs.mkdtempSync(path.join(os.tmpdir(), 'froggi-secrets-')), data = {} as Record<string, unknown>, before }: { folder?: string; data?: Record<string, unknown>; before?: (sqlite: InstanceType<typeof SqliteOrm>) => Promise<unknown> } = {}) {
		const store = { get: (k: string) => data[k], set: (k: string, v: unknown) => void (data[k] = JSON.parse(JSON.stringify(v))), delete: (k: string) => void delete data[k] } as never;
		// Everything anybody could see: messages to the window and other devices, and the log.
		const seen: string[] = [];
		const note = (...args: unknown[]) => void seen.push(args.map((a) => (a instanceof Error ? a.stack : JSON.stringify(a))).join(' '));
		const log = { info: note, warn: note, error: note, scope: () => log } as never;
		const messageHandler = { sendMessage: note, sendHostMessage: note } as never;
		const client = new EventEmitter() as never as EventEmitter;
		const sqlite = new SqliteOrm(folder, true, log);
		await before?.(sqlite);
		const secrets = new SecretService(log, store, client as never, messageHandler);
		const webhooks = new ElectronWebhookStore(log, store, client as never, messageHandler, sqlite, secrets);
		const webhook = new WebhookService(log, new EventEmitter() as never, client as never, webhooks, {} as never, secrets, messageHandler);
		const flows = new FlowService(log, new EventEmitter() as never, client as never, {} as never, sqlite, messageHandler, {} as never, {} as never, {} as never, {} as never, {} as never, webhook, {} as never, {} as never, {} as never, {} as never, secrets, {} as never);
		Object.assign(flows, { stateTokens: () => ({}) });
		await wait(150);
		/** Saves the flow, runs its request once and gives the result as the editor sees it. */
		const run = async (request: Partial<Request>, tokens = {}) => {
			const saved = await flows.saveFlow(flowOf(request));
			if (!saved.ok) throw new Error(saved.problems.join());
			Object.assign(flows, { stateTokens: () => tokens });
			await flows.testFlow('f1');
			return (JSON.parse(seen.filter((s) => s.startsWith('"FlowTestResult"')).at(-1)!.slice('"FlowTestResult" '.length)) as { results: { ok: boolean; detail: string }[] }).results[0];
		};
		/** Not in any message, the log, the settings file, the database file or what an AI reads. */
		const nowhere = async (...values: string[]) => {
			await wait(150);
			const all = [...seen, JSON.stringify(data), JSON.stringify(flows.getFlows()), JSON.stringify(webhooks.getProfiles()), fs.readFileSync(path.join(folder, 'database.sqlite')).toString('latin1')].join('\n');
			for (const value of values) for (const form of [value, encodeURIComponent(value), JSON.stringify(value).slice(1, -1)]) expect(all.includes(form)).toBe(false);
		};
		return { folder, data, seen, client, messageHandler, secrets, webhooks, webhook, flows, run, nowhere };
	}

	it('a value goes to its site and is seen nowhere else', async () => {
		const { got, origin } = await site(({ headers, body }) => ({ text: `You sent ${headers.authorization} and ${body}` }));
		const froggi = await start();
		froggi.client.emit('SecretSave', 'mine', value, [origin]);
		expect(await froggi.run({ url: `${origin}/a/{{secret.mine}}?b`, bearerToken: '{{secret.mine}}', body: 'custom', template: '{{state.players.1.name}}: {{secret.mine}}' }, { 'state.players.1.name': 'I say {{secret.mine}}' })).toEqual({
			action: 'httpPost', ok: true,
			// Repeated by the site: its name. What somebody else wrote is never filled.
			detail: '200 OK: You sent Bearer {{secret.mine}} and I say {{secret.mine}}: {{secret.mine}}',
		});
		expect(got[0].headers.authorization).toBe(`Bearer ${value}`);
		expect(got[0].body).toBe(`I say {{secret.mine}}: ${value}`);
		await froggi.nowhere(value);
		expect(froggi.secrets.list()).toEqual([{ name: 'mine', sites: [origin], added: true }]);
	});

	it("a changed address doesn't get it, and the words about it don't have it", async () => {
		const mine = await site();
		const other = await site();
		const froggi = await start();
		froggi.secrets.save('mine', token(20), [mine.origin]);
		froggi.secrets.save('hook', `${mine.origin}/hook/${token(24)}`, []);
		for (const request of [
			{ url: `${other.origin}/{{secret.mine}}` }, { url: other.origin, bearerToken: '{{secret.mine}}' }, { url: other.origin, headers: [{ name: 'X-Any', value: '{{secret.mine}}' }] },
			{ url: other.origin, body: 'custom' as const, template: '{{secret.mine}}' }, { url: 'http://{{secret.mine}}.example.com' }, { url: `${other.origin}?to={{secret.hook}}` },
		]) {
			const { ok, detail } = await froggi.run(request);
			expect([ok, detail]).toEqual([false, expect.stringMatching(/^The secret "(mine|hook)" may only go to http:\/\/127\.0\.0\.1:\d+$/)]);
		}
		expect(other.got).toEqual([]);
		// A whole address as a secret works, and only the person can allow another site.
		expect(await froggi.run({ url: '{{secret.hook}}' })).toMatchObject({ ok: true });
		expect(mine.got[0].url).toBe(`/hook/${token(24)}`);
		froggi.client.emit('SecretAllow', 'mine', `${other.origin}/anything`);
		expect(await froggi.run({ url: other.origin, bearerToken: '{{secret.mine}}' })).toMatchObject({ ok: true });
		await froggi.nowhere(token(20), token(24));
	});

	it('answers and errors never have the value, whatever a site does with it', async () => {
		const long = 'x'.repeat(490);
		const { origin } = await site(({ url }) => ({
			status: url.includes('fail') ? 500 : 200,
			text: url.includes('cut') ? long + value : [value, encodeURIComponent(value), JSON.stringify({ value }), value.toUpperCase(), value.replace(/&/g, '&amp;').replace(/"/g, '&quot;')].join(' | '),
		}));
		const froggi = await start();
		froggi.secrets.save('mine', value, [origin]);
		froggi.secrets.save('hook', `${origin}/hook/${token(24)}?fail`, []);
		for (const url of [`${origin}/ok`, `${origin}/fail`, `${origin}/cut`]) await froggi.run({ url, bearerToken: '{{secret.mine}}' });
		expect(froggi.seen.join('\n')).toContain(`${long}{{secret.m`);
		expect(froggi.seen.join('\n').toLowerCase()).not.toContain(value.slice(0, 15).toLowerCase());
		// Nobody answers there: the words of the computer don't have the address.
		const dead = await site();
		await new Promise((resolve) => servers.pop()!.close(resolve));
		froggi.secrets.save('dead', `${dead.origin}/${token(24)}`, []);
		expect(await froggi.run({ url: '{{secret.dead}}' })).toMatchObject({ ok: false, detail: 'fetch failed (ECONNREFUSED)' });
		expect((await froggi.run({ url: 'https://{{state.players.1.name}}/{{secret.mine}}' }, { 'state.players.1.name': 'a b' })).detail).toMatch(/no web address/);
		await froggi.nowhere(value, token(24));
	});

	it('a site that sends the request on: the address and the sign-in stay behind, a body or own header is not sent on', async () => {
		const next = await site();
		const { origin } = await site(() => ({ status: 307, headers: { location: `${next.origin}/next` } }));
		const froggi = await start();
		froggi.secrets.save('mine', token(20), [origin]);
		expect(await froggi.run({ url: `${origin}/{{secret.mine}}`, bearerToken: '{{secret.mine}}' })).toMatchObject({ ok: true });
		expect(next.got).toHaveLength(1);
		expect(JSON.stringify(next.got)).not.toContain(token(20));
		for (const request of [{ headers: [{ name: 'X-Any', value: '{{secret.mine}}' }] }, { body: 'custom' as const, template: '{{secret.mine}}' }]) expect((await froggi.run({ url: origin, ...request })).detail).toMatch(/^307 .*sends on/);
		expect(next.got).toHaveLength(1);
	});

	it('OAuth: the secret and the access token only go where they may, also when the token is known already', async () => {
		let round = 0;
		const login = await site(({ body }) => (body.includes('client_secret=s3cret%21') ? { text: JSON.stringify({ access_token: `access-${++round}`, expires_in: 3600 }) } : { status: 401, text: JSON.stringify({ error_description: `s3cret! is wrong` }) }));
		const api = await site(({ headers }) => ({ status: headers.authorization === `Bearer access-${round}` && !(round === 1 && api.got.length === 2) ? 200 : 401, text: `got ${headers.authorization}` }));
		const other = await site();
		const froggi = await start();
		const oauth = { tokenUrl: `${login.origin}/token`, clientId: 'froggi', clientSecret: 's3cret!' };
		expect(await froggi.run({ url: api.origin, oauth })).toMatchObject({ ok: true, detail: '200 OK: got Bearer •••' });
		expect(froggi.secrets.list()).toEqual([{ name: 'local', sites: [login.origin, api.origin], added: true }]);
		// It was taken back: a new one, once.
		expect(await froggi.run({ url: api.origin, oauth })).toMatchObject({ ok: true });
		expect(login.got).toHaveLength(2);
		const hidden = { ...oauth, clientSecret: '{{secret.local}}' };
		expect((await froggi.run({ url: other.origin, oauth: hidden })).detail).toMatch(/^The secret "local" may only go to/);
		expect((await froggi.run({ url: api.origin, oauth: { ...hidden, tokenUrl: other.origin } })).detail).toMatch(/^The secret "local" may only go to/);
		expect(other.got).toEqual([]);
		await froggi.nowhere('s3cret!', 'access-1', 'access-2');
	});

	it('what is typed in moves over by itself, and the same value is stored once', async () => {
		const { got, origin } = await site();
		const froggi = await start();
		expect(await froggi.run({ url: `${origin}/${token(24)}`, bearerToken: 'typed-token' })).toMatchObject({ ok: true });
		expect(got[0]).toMatchObject({ url: `/${token(24)}`, headers: { authorization: 'Bearer typed-token' } });
		froggi.client.emit('SetWebhookProfile', profileOf({ url: `${origin}/hook`, authType: 'bearer', bearerToken: 'typed-token' }));
		expect(froggi.webhooks.getProfiles()[0].bearerToken).toBe((froggi.flows.getFlow('f1')!.nodes[1].data as Request).bearerToken);
		expect(froggi.secrets.list().map((s) => s.name)).toEqual(['local', 'local_2']);
		froggi.client.emit('TestWebhookProfile', 'w1');
		for (let i = 0; i < 40 && !got[1]; i++) await wait(50); // a busy computer takes its time
		expect(got[1]).toMatchObject({ url: '/hook', headers: { authorization: 'Bearer typed-token' } });
		expect(JSON.parse(got[1].body)).toMatchObject({ eventName: WebhookEvent.GameStart });
		await wait(500);
		expect(froggi.seen.join('\n')).toContain('Stored safely: ');
		await froggi.nowhere(token(24), 'typed-token');
	});

	it('flows and webhooks from before: moved at the first start, and gone from the files', async () => {
		const profile = profileOf({ authType: 'oauth2', url: 'https://api.example.com/hook', loginUrl: 'https://login.example.com/token', clientId: 'froggi', clientSecret: 'old-client-secret' });
		const old = await start({ before: async (sqlite) => {
			await sqlite.initializing;
			await sqlite.getRepository(FlowEntity).save({ ...flowOf({ bearerToken: 'old-bearer-token' }), format: 'any' } as never);
			await sqlite.getRepository(WebhookProfileEntity).save(profile);
		}, data: { 'webhook.profiles': [profile], 'migrations.webhookProfilesSqlite': true } });
		expect(old.webhooks.getProfiles()[0].clientSecret).toMatch(/^\{\{secret\.example(_2)?\}\}$/);
		expect(old.data['webhook.profiles']).toBeUndefined();
		await old.nowhere('old-bearer-token', 'old-client-secret');
		// The next start has them, and finds nothing more to move.
		const next = await start({ folder: old.folder, data: old.data });
		expect(next.secrets.list()).toEqual(old.secrets.list());
		expect(next.secrets.list()).toHaveLength(2);
	});

	it.each([['no password store', { on: false }], ['the person said no', { refused: true }]])('%s: nothing moves, and an added one is kept until Froggi closes', async (_, how) => {
		const { got, origin } = await site();
		Object.assign(encryption, how);
		const froggi = await start();
		expect(await froggi.run({ url: origin, bearerToken: 'typed-token' })).toMatchObject({ ok: true });
		expect((froggi.flows.getFlow('f1')!.nodes[1].data as Request).bearerToken).toBe('typed-token');
		froggi.client.emit('SecretSave', 'mine', 'by-hand', [origin]);
		expect(await froggi.run({ url: origin, bearerToken: '{{secret.mine}}' })).toMatchObject({ ok: true });
		expect(got.map((r) => r.headers.authorization)).toEqual(['Bearer typed-token', 'Bearer by-hand']);
		expect(JSON.stringify(froggi.data)).not.toContain('by-hand');
		const next = await start({ folder: froggi.folder, data: froggi.data });
		expect(next.secrets.list()).toEqual([{ name: 'mine', sites: [origin], added: false }]);
		expect((await next.run({ url: origin, bearerToken: '{{secret.mine}}' })).detail).toBe('The secret "mine" isn\'t added yet');
	});

	it('names, replacing and deleting', async () => {
		const { origin } = await site();
		const froggi = await start();
		await froggi.flows.saveFlow(flowOf({ url: 'https://webhook.homey.app/{{secret.homey}}' }));
		// "homey" waits for its value, so another one of that site gets the next name.
		await froggi.flows.saveFlow(flowOf({ url: `https://webhook.homey.app/${token(24)}` }, { id: 'f2' }));
		expect(froggi.secrets.list().map((s) => s.name)).toEqual(['homey_2']);
		froggi.client.emit('SecretSave', 'mine', 'one', [origin]);
		froggi.client.emit('SecretSave', 'mine', 'two', []); // replaced: keeps its sites
		froggi.client.emit('SecretSave', 'bad name', 'x', [origin]);
		froggi.client.emit('SecretSave', 'nowhere', 'x', []);
		expect(froggi.secrets.list().map((s) => [s.name, s.sites])).toEqual([['homey_2', ['https://webhook.homey.app']], ['mine', [origin]]]);
		froggi.client.emit('SecretDelete', 'mine');
		expect(froggi.data.secrets).toEqual({ homey_2: expect.anything() });
	});

	it('the AI sets a webhook up by name, opens the window for the value, and never gets to see it', async () => {
		const [mine, other] = [await site(), await site()];
		const froggi = await start();
		Object.assign(mcpContext, { flowService: froggi.flows, webhookStore: froggi.webhooks, secretService: froggi.secrets, messageHandler: froggi.messageHandler });
		const server = froggiMcpServer('0');
		for (const register of [registerSecretReadTools, registerSecretWriteTools, registerWebhookWriteTools]) register(server);
		const ai = new Client({ name: 'test', version: '0' });
		const [a, b] = InMemoryTransport.createLinkedPair();
		await Promise.all([server.connect(a), ai.connect(b)]);
		const heard: string[] = [];
		const tool = async (name: string, args = {}) => {
			const { content, isError } = (await ai.callTool({ name, arguments: args })) as { content: { text: string }[]; isError?: boolean };
			heard.push(content[0].text);
			return isError ? content[0].text : JSON.parse(content[0].text);
		};
		const made = await tool('save_webhook', { name: 'Lights', url: `${mine.origin}/{{secret.homey}}`, events: ['GameStart'] });
		expect(made).toMatchObject({ ok: true, enabled: false, secrets: ['homey'], missing: ['The secret "homey" isn\'t added yet'] });
		expect(await tool('ask_for_secret', { name: 'homey', site: `${mine.origin}/x`, why: 'Your Homey ID' })).toMatchObject({ use: '{{secret.homey}}' });
		expect(froggi.seen.at(-1)).toBe(`"SecretAsk" ${JSON.stringify({ name: 'homey', sites: [mine.origin], why: 'Your Homey ID' })}`);
		froggi.client.emit('SecretSave', 'homey', token(24), [mine.origin]);
		expect(await tool('list_secrets')).toMatchObject({ secrets: [{ name: 'homey', sites: [mine.origin], added: true, usedBy: ['Lights'] }], missing: [] });
		// A renewed token: the one that is there gets the new value, no second one beside it by accident.
		const asked = froggi.seen.length;
		expect(await tool('ask_for_secret', { name: 'homey_new', site: mine.origin })).toMatchObject({ asked: false, note: expect.stringContaining('"homey" for this site already') });
		expect(froggi.seen.length).toBe(asked);
		expect(await tool('ask_for_secret', { name: 'homey', site: mine.origin })).toMatchObject({ asked: true, replaces: 'homey' });
		expect(await tool('ask_for_secret', { name: 'homey_two', site: mine.origin, another: true })).toMatchObject({ asked: true, use: '{{secret.homey_two}}' });
		// "Another one" under the name of the first would replace it, and that value is gone for good.
		expect(await tool('ask_for_secret', { name: 'homey', site: mine.origin, another: true })).toMatchObject({ asked: false, note: expect.stringContaining('"homey" is taken') });
		// For another site it would take the place of the first value, which nobody can read back.
		expect(await tool('ask_for_secret', { name: 'homey', site: 'https://other.example.com' })).toMatchObject({ asked: false, note: expect.stringContaining('is the secret for') });
		// A card that is saved already waits for this one: it is a second secret, no slip.
		await tool('save_webhook', { name: 'Kitchen', url: `${mine.origin}/{{secret.homey_kitchen}}`, events: ['GameStart'] });
		expect(await tool('ask_for_secret', { name: 'homey_kitchen', site: mine.origin })).toMatchObject({ asked: true, use: '{{secret.homey_kitchen}}' });
		froggi.client.emit('TestWebhookProfile', made.webhookId);
		await wait(100);
		expect(mine.got.map((g) => g.url)).toEqual([`/${token(24)}`]);
		// It can send the webhook somewhere else, but not the secret.
		expect(await tool('save_webhook', { webhookId: made.webhookId, url: `${other.origin}/{{secret.homey}}` })).toMatchObject({ name: 'Lights', missing: [`The secret "homey" may not go to ${other.origin} yet`] });
		froggi.client.emit('TestWebhookProfile', made.webhookId);
		await wait(100);
		expect(other.got).toEqual([]);
		expect(await tool('save_webhook', { name: 'Nowhere', url: 'example.com' })).toBe('Not saved, it needs an address that starts with http:// or https://, an event');
		expect(await tool('ask_for_secret', { name: 'x', site: 'example' })).toContain('is no site');
		expect(heard.join()).not.toContain(token(24));
		await froggi.nowhere(token(24));
	});
});
