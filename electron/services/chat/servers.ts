import { createHash, randomBytes } from 'crypto';
import fs from 'fs';
import http from 'http';
import type { AddressInfo } from 'net';
import path from 'path';
import { safeStorage, shell } from 'electron';
import type { ElectronLog } from 'electron-log';
import type Store from 'electron-store';
import { UnauthorizedError, type OAuthClientProvider } from '@modelcontextprotocol/sdk/client/auth.js';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { SSEClientTransport } from '@modelcontextprotocol/sdk/client/sse.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { OAuthClientInformationMixed, OAuthTokens } from '@modelcontextprotocol/sdk/shared/auth.js';
import { CallToolRequestSchema, ErrorCode, ListToolsRequestSchema, type CallToolResult, type Tool } from '@modelcontextprotocol/sdk/types.js';
import type { ChatServer } from '../../../frontend/src/lib/models/types/chat';
import { LONG_ANSWERS } from '../mcp/instructions';
import { TOOL_MINUTES, type ServerForAi } from './engine';
import { cleanEnvironment, searchPath } from './program';

/** Where a server is: an address, or a command that runs it on this computer. Can hold keys, so it is only stored locked. */
export type Place = { address: string; headers?: Record<string, string> } | { command: string; args: string[]; env?: Record<string, string> };
interface Private {
	place: Place;
	/** From signing in: what Froggi is called there, and its access. */
	client?: OAuthClientInformationMixed;
	tokens?: OAuthTokens;
}
interface Stored {
	id: string;
	name: string;
	where: string;
	on: boolean;
	/** `Private`, encrypted. '' = this computer can't encrypt: then it is kept until Froggi closes. */
	locked: string;
}
export interface StepToAllow {
	server: string;
	step: string;
	input: Record<string, unknown>;
	/** Not of a server: a look at the web, with one input. */
	web?: true;
}

const KEY = 'chat.servers';
const NAME_LENGTH = 50; // "mcp__froggi__" goes in front, and some AIs take 64
const START_MS = 60_000;
const DOWNLOAD_MS = 3 * 60_000; // a command may have to download itself first (npx), slow on some Windows computers
const SIGN_IN_MS = 5 * 60_000;

/**
 * What the person typed or pasted: an address, a command (`NAME=value npx -y some-server`), or the JSON that
 * instructions and other AI apps use, also with several servers. Throws in words for the person.
 */
export function readPlaces(text: string, key = ''): { name?: string; place: Place }[] {
	const given = text.trim();
	if (given.startsWith('{')) {
		let json: any;
		try {
			json = JSON.parse(given);
		} catch {
			throw new Error('This JSON is not complete. Copy all of it, from the first { to the last }.');
		}
		json = json.mcpServers ?? json.servers ?? json.mcp ?? json;
		const all: [string | undefined, any][] = json.url || json.command ? [[undefined, json]] : Object.entries(json);
		const words = (values?: object) => Object.fromEntries(Object.entries(values ?? {}).map(([name, value]) => [name, String(value)]));
		const found = all.flatMap(([name, server]): { name?: string; place: Place }[] => {
			if (/^https?:/i.test(server?.url)) return [{ name, place: { headers: words(server.headers), ...(readPlaces(server.url, key)[0].place as { address: string }) } }];
			const [command, ...args] = [server?.command ?? [], server?.args ?? []].flat().map(String); // OpenCode has them in one list
			return command ? [{ name, place: { command, args, env: words(server.env ?? server.environment) } }] : [];
		});
		if (!found.length) throw new Error('There is no server in this JSON.');
		return found;
	}
	const address = /^(localhost|127\.0\.0\.1)[:/]\S*$/i.test(given) ? `http://${given}` : /^[\w-]+(\.[\w-]+)+(:\d+)?\/\S*$/.test(given) ? `https://${given}` : given;
	if (/^https?:\/\//i.test(address)) {
		if (!URL.canParse(address) || /\s/.test(address)) throw new Error("That address isn't complete.");
		const bearer = key.trim().replace(/^Bearer\s+/i, '');
		return [{ place: { address, ...(bearer && { headers: { Authorization: `Bearer ${bearer}` } }) } }];
	}
	const words = (given.match(/(?:[^\s"']|"[^"]*"|'[^']*')+/g) ?? []).map((word) => word.replace(/"([^"]*)"|'([^']*)'/g, '$1$2'));
	const env: Record<string, string> = {};
	for (let set; (set = /^([A-Za-z_]\w*)=(.*)$/s.exec(words[0] ?? '')); words.shift()) env[set[1]] = set[2];
	const [command, ...args] = words;
	if (!command) throw new Error('Type the address or the command of the server.');
	// Started as it is, this would change the settings of that program instead.
	if (args[0] === 'mcp' && /^(claude|codex|gemini|opencode)$/.test(command)) throw new Error('Take only the address out of it, or the command after "--".');
	return [{ place: { command, args, env } }];
}

/** Shown in the list: nothing private. */
const whereOf = (place: Place) => ('address' in place ? new URL(place.address).host : [place.command, place.args.find((a) => !a.startsWith('-')) ?? ''].map((a) => (path.isAbsolute(a) ? path.basename(a) : a)).join(' ').trim().slice(0, 80));
const nameOf = (place: Place) => ('address' in place ? new URL(place.address).hostname.replace(/^(www|mcp|api)\./, '').split('.')[0] : (place.args.find((a) => /mcp|server/i.test(a)) ?? place.command).split(/[/\\]/).pop()!);

/** A name every AI takes. One that had to be changed gets a mark, so two never become the same. */
export const toolName = (server: string, tool: string) => {
	const name = `${server}__${tool}`;
	return /^[\w-]+$/.test(name) && name.length <= NAME_LENGTH ? name : `${name.replace(/[^\w-]/g, '_').slice(0, NAME_LENGTH - 5)}_${createHash('sha256').update(name).digest('hex').slice(0, 4)}`;
};

type Problem = { state: 'sign-in' | 'failed'; problem?: string };
/** `said` = the end of what a command wrote about errors. */
export function problemOf(err: unknown, place: Place, said = ''): Problem {
	const { code, message = String(err), cause } = err as { code?: unknown; message?: string; cause?: { code?: string } };
	const failed = (problem: string): Problem => ({ state: 'failed', problem });
	if ('address' in place) {
		if (err instanceof UnauthorizedError || code === 401) return place.headers ? failed('It refused the key.') : { state: 'sign-in' };
		if (code === 404 || code === 405) return failed('There is no MCP server at this address.');
		if (cause?.code) return failed(`Nothing answers there (${cause.code}).`);
	} else if (code === 'ENOENT') return failed(`"${place.command}" isn't on this computer.`);
	if (code === ErrorCode.RequestTimeout) return failed('It took too long to answer.');
	if (/dynamic client registration/i.test(message)) return failed('It only lets certain apps sign in. Use a key, if it has one.');
	return failed((said.trim().split('\n').at(-1) || message.split('\n')[0]).slice(0, 200));
}

const failed = (text: string): CallToolResult => ({ content: [{ type: 'text', text }], isError: true });

/**
 * The MCP servers the person added to the chat (/mcp). Froggi connects to them itself and passes their tools on inside
 * its own MCP server, so every AI can use them and still only sees Froggi. Only for Froggi's own chat, never for a
 * connected AI app. A tool that says it only reads runs by itself; any other one waits for the person (`mayRun`).
 */
export class ChatServers {
	/** What this computer can't encrypt: until Froggi closes. */
	private unsaved = new Map<string, Private>();
	private live = new Map<string, { client: Client; tools: Tool[] }>();
	private connecting = new Map<string, Promise<void>>();
	private problems = new Map<string, Problem>();
	private signingIn: { id: string; stop: () => void } | null = null;

	constructor(
		private store: Pick<Store, 'get' | 'set'>,
		/** Commands run in here. */
		private folder: string,
		private log: Pick<ElectronLog, 'info' | 'warn'>,
		private changed: () => void,
	) {}

	private stored(): Stored[] {
		const value = this.store.get(KEY);
		return Array.isArray(value) ? value : [];
	}

	private write(servers: Stored[]) {
		this.store.set(KEY, servers);
		this.changed();
	}

	private lock(id: string, secret: Private): string {
		this.unsaved.delete(id);
		if (safeStorage.isEncryptionAvailable()) return safeStorage.encryptString(JSON.stringify(secret)).toString('base64');
		this.unsaved.set(id, secret);
		return '';
	}

	private open(id: string): Private | null {
		const locked = this.stored().find((s) => s.id === id)?.locked;
		if (!locked) return this.unsaved.get(id) ?? null;
		try {
			return JSON.parse(safeStorage.decryptString(Buffer.from(locked, 'base64')));
		} catch {
			return null; // from another computer or user
		}
	}

	private stateOf({ id, on }: Stored): Pick<ChatServer, 'state' | 'problem'> {
		if (this.signingIn?.id === id) return { state: 'signing-in' };
		if (!on) return { state: 'off' };
		if (this.live.has(id)) return { state: 'ready' };
		return this.connecting.has(id) ? { state: 'connecting' } : this.problems.get(id) ?? { state: 'off' };
	}

	list(): ChatServer[] {
		return this.stored().map((server) => ({ id: server.id, name: server.name, where: server.where, on: server.on, tools: this.live.get(server.id)?.tools.length ?? 0, ...this.stateOf(server) }));
	}

	/** Throws in words for the person. */
	add(name: string, text: string, key?: string) {
		const servers = this.stored();
		const found = readPlaces(text, key);
		for (const { name: given, place } of found) {
			const title = ((found.length === 1 && name.trim()) || given || nameOf(place)).slice(0, 40);
			const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 20) || 'server';
			let id = slug;
			for (let n = 2; servers.some((s) => s.id === id); n++) id = `${slug}_${n}`;
			servers.push({ id, name: title, where: whereOf(place), on: true, locked: this.lock(id, { place }) });
		}
		this.write(servers);
		void this.ready();
	}

	remove(id: string) {
		this.disconnect(id);
		this.unsaved.delete(id);
		this.write(this.stored().filter((s) => s.id !== id));
	}

	tick(id: string, on: boolean) {
		if (!on) this.disconnect(id);
		this.write(this.stored().map((s) => (s.id === id ? { ...s, on } : s)));
		if (on) void this.connect(id);
	}

	private disconnect(id: string) {
		if (this.signingIn?.id === id) this.signingIn.stop();
		this.problems.delete(id);
		const live = this.live.get(id);
		this.live.delete(id);
		void live?.client.close().catch(() => {});
	}

	close() {
		this.signingIn?.stop();
		for (const id of [...this.live.keys()]) this.disconnect(id);
	}

	/** Is anything ticked? Then an answer waits for `ready` first. */
	get used(): boolean {
		return this.stored().some((s) => s.on);
	}

	/** Connects what is ticked. A slow one is left behind after `ms` and comes along in the next answer. */
	async ready(ms = 10_000) {
		let slow: NodeJS.Timeout | undefined;
		const all = Promise.all(this.stored().filter((s) => s.on).map((s) => this.connect(s.id)));
		await Promise.race([all, new Promise((resolve) => (slow = setTimeout(resolve, ms)))]);
		clearTimeout(slow);
	}

	/** Once, however often it is asked. Never throws: what went wrong is in the list. */
	private connect(id: string): Promise<void> {
		if (this.live.has(id)) return Promise.resolve();
		const running = this.connecting.get(id) ?? this.start(id).finally(() => {
			this.connecting.delete(id);
			this.changed();
		});
		if (!this.connecting.has(id)) {
			this.connecting.set(id, running);
			this.changed();
		}
		return running;
	}

	private async start(id: string) {
		this.problems.delete(id);
		const secret = this.open(id);
		if (!secret) return void this.problems.set(id, { state: 'failed', problem: "Its address can't be read on this computer. Add it again." });
		const { place, tokens } = secret;
		const errors = { text: '' };
		try {
			const client = await this.reach(place, tokens && this.signedIn(id), errors);
			const tools = await allTools(client).catch(async (err) => {
				await client.close().catch(() => {});
				throw err;
			});
			if (!this.stored().find((s) => s.id === id)?.on) return void client.close().catch(() => {}); // taken away meanwhile
			client.onclose = () => {
				if (this.live.get(id)?.client !== client) return;
				this.live.delete(id);
				this.changed();
			};
			this.live.set(id, { client, tools });
			this.log.info(`Chat server connected, ${tools.length} tools`);
		} catch (err) {
			const problem = problemOf(err, place, errors.text);
			this.problems.set(id, problem);
			this.log.warn(`Chat server not connected (${problem.state}):`, (err as { code?: unknown }).code ?? (err as Error).name); // its words can hold an address or key
		}
	}

	private transports(place: Place, authProvider?: OAuthClientProvider) {
		if ('command' in place) {
			fs.mkdirSync(this.folder, { recursive: true });
			return [() => new StdioClientTransport({ command: place.command, args: place.args, env: cleanEnvironment({ path: searchPath() }, place.env ?? {}), cwd: this.folder, stderr: 'pipe' })];
		}
		const url = new URL(place.address);
		const options = { authProvider, requestInit: { headers: place.headers } };
		return [() => new StreamableHTTPClientTransport(url, options), () => new SSEClientTransport(url, options)]; // older servers only know the second
	}

	private async reach(place: Place, authProvider: OAuthClientProvider | undefined, errors: { text: string }): Promise<Client> {
		let first: unknown;
		for (const make of this.transports(place, authProvider)) {
			const client = new Client({ name: 'froggi', version: '1' });
			const transport = make();
			let missing: unknown;
			client.onerror = (err) => (err as { code?: unknown }).code === 'ENOENT' && (missing = err); // on Windows it is only known after the start
			if (transport instanceof StdioClientTransport) transport.stderr?.on('data', (text) => (errors.text = (errors.text + text).slice(-1000)));
			try {
				await client.connect(transport, { timeout: 'command' in place ? DOWNLOAD_MS : START_MS });
				return client;
			} catch (err) {
				await client.close().catch(() => {});
				first ??= missing ?? err;
				if (![400, 404, 405].includes((err as { code?: number }).code ?? 0)) break;
			}
		}
		throw first;
	}

	/** The access from an earlier sign-in, renewed by itself. `browser` = the person is signing in now. */
	private signedIn(id: string, browser?: { address: string; state: string }): OAuthClientProvider {
		let verifier = '';
		let client = browser ? undefined : this.open(id)?.client;
		const redirectUrl = browser?.address ?? 'http://127.0.0.1/callback';
		return {
			redirectUrl,
			clientMetadata: { client_name: 'Froggi', redirect_uris: [redirectUrl], grant_types: ['authorization_code', 'refresh_token'], response_types: ['code'], token_endpoint_auth_method: 'none' },
			state: () => browser?.state ?? '',
			clientInformation: () => client,
			saveClientInformation: (information) => void (client = information),
			tokens: () => (browser ? undefined : this.open(id)?.tokens),
			saveTokens: (tokens) => {
				const secret = this.open(id);
				if (secret) this.write(this.stored().map((s) => (s.id === id ? { ...s, locked: this.lock(id, { ...secret, client, tokens }) } : s)));
			},
			redirectToAuthorization: async (url) => {
				if (!browser) throw new UnauthorizedError('The sign-in ran out');
				if (url.protocol !== 'https:' && url.hostname !== '127.0.0.1' && url.hostname !== 'localhost') throw new Error('Its sign-in page is not safe (no https).');
				await shell.openExternal(url.toString());
			},
			saveCodeVerifier: (text) => void (verifier = text),
			codeVerifier: () => verifier,
		};
	}

	/** Signs in with the person's own browser (OAuth). The server sends them back to a page here that only lives for this. */
	async signIn(id: string) {
		const secret = this.open(id);
		if (!secret || !('address' in secret.place)) return;
		this.signingIn?.stop();
		this.disconnect(id);
		const state = randomBytes(16).toString('hex');
		let done: (code: string | null) => void = () => {};
		const code = new Promise<string | null>((resolve) => (done = resolve));
		const page = http.createServer((request, response) => {
			const { pathname, searchParams } = new URL(request.url ?? '/', 'http://127.0.0.1');
			if (pathname !== '/callback' || searchParams.get('state') !== state) return void response.writeHead(404).end();
			const got = searchParams.get('code');
			response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(`<!doctype html><title>Froggi</title><body style="font: 18px system-ui; display: grid; place-content: center; height: 90vh">${got ? 'Signed in. You can go back to Froggi.' : 'Not signed in. You can close this page.'}`);
			done(got);
		});
		const mine = (this.signingIn = { id, stop: () => done(null) });
		const slow = setTimeout(() => done(null), SIGN_IN_MS);
		this.changed();
		try {
			await new Promise<void>((resolve, reject) => page.once('error', reject).listen(0, '127.0.0.1', resolve));
			const provider = this.signedIn(id, { address: `http://127.0.0.1:${(page.address() as AddressInfo).port}/callback`, state });
			const transport = this.transports(secret.place, provider)[0]() as StreamableHTTPClientTransport;
			const client = new Client({ name: 'froggi', version: '1' });
			await client.connect(transport, { timeout: START_MS }).catch((err) => {
				if (!(err instanceof UnauthorizedError)) throw err; // that one means: the browser is open now
			});
			const got = await code;
			if (got) await transport.finishAuth(got);
			else this.problems.set(id, { state: 'sign-in' });
			await client.close().catch(() => {});
		} catch (err) {
			this.problems.set(id, problemOf(err, secret.place));
			this.log.warn('Chat server sign-in failed:', (err as Error).name);
		}
		clearTimeout(slow);
		page.close();
		if (this.signingIn === mine) this.signingIn = null;
		if (!this.problems.has(id) && this.stored().find((s) => s.id === id)?.on) await this.connect(id);
		this.changed();
	}

	/** What is ticked and connected. */
	private usable() {
		return this.stored().flatMap(({ id, name, on }) => {
			const live = on && this.live.get(id);
			return live ? [{ id, name, ...live }] : [];
		});
	}

	/** What the AI is told about them. */
	forAi(): ServerForAi[] {
		const usable = this.usable();
		const room = Math.min(2000, Math.floor(8000 / usable.length)); // OpenCode gets it in an environment variable, and Windows cuts those off
		return this.stored().filter((s) => s.on).map(({ id, name }) => {
			const live = usable.find((s) => s.id === id);
			if (!live) return { name, prefix: '', size: 0 };
			return { name, prefix: `${id}__`, about: live.client.getInstructions()?.slice(0, room), size: JSON.stringify(live.tools.map(({ name, description, inputSchema }) => [name, description, inputSchema])).length };
		});
	}

	tools(): Tool[] {
		return this.usable().flatMap(({ id, tools }) => tools.map(({ name, title, description, inputSchema }) => ({ name: toolName(id, name), title, description, inputSchema, _meta: LONG_ANSWERS })));
	}

	has(name: string): boolean {
		return this.tools().some((tool) => tool.name === name);
	}

	/** `mayRun` asks the person who reads the chat it is for. */
	async call(name: string, input: Record<string, unknown>, stopped: AbortSignal, mayRun: (step: StepToAllow, signal: AbortSignal) => Promise<boolean>): Promise<CallToolResult> {
		const [found] = this.usable().flatMap((server) => server.tools.filter((tool) => toolName(server.id, tool.name) === name).map((tool) => ({ ...server, tool })));
		if (!found) return failed(`"${name}" isn't there anymore. The person sees their servers with /mcp.`);
		const { id, name: server, client, tool } = found;
		// The AI's own program gives up after TOOL_MINUTES: a yes after that would do something nobody waits for.
		const signal = AbortSignal.any([stopped, AbortSignal.timeout((TOOL_MINUTES - 0.5) * 60_000)]);
		const step = tool.title ?? tool.annotations?.title ?? tool.name;
		if (tool.annotations?.readOnlyHint !== true && !(await mayRun({ server, step, input }, signal))) return failed('The person did not allow this step. Do not try it again or another way: ask what they want instead.');
		try {
			const { content, structuredContent, isError } = (await client.callTool({ name: tool.name, arguments: input }, undefined, { signal, timeout: TOOL_MINUTES * 60_000 })) as CallToolResult;
			return { content: content?.length ? content : [{ type: 'text', text: JSON.stringify(structuredContent ?? 'Done') }], isError };
		} catch (err) {
			const problem = problemOf(err, this.open(id)?.place ?? { command: '', args: [] });
			if (problem.state === 'sign-in') {
				this.disconnect(id);
				this.problems.set(id, problem);
				this.changed();
				return failed(`${server} needs the person to sign in again: they type /mcp and press "Sign in".`);
			}
			return failed(`${server}: ${problem.problem}`);
		}
	}
}

async function allTools(client: Client): Promise<Tool[]> {
	if (!client.getServerCapabilities()?.tools) return [];
	const tools: Tool[] = [];
	let cursor: string | undefined;
	do {
		const page = await client.listTools({ cursor }, { timeout: START_MS });
		tools.push(...page.tools);
		cursor = page.nextCursor;
	} while (cursor && tools.length < 1000);
	return tools;
}

type Handler = (request: any, extra: any) => any;
/**
 * Puts their tools into Froggi's MCP server. `registerTool` only takes descriptions made here, theirs come ready-made, so
 * this steps in where the list and the calls are answered. Before the first `registerTool`.
 */
export function addServerTools(server: McpServer, servers: Pick<ChatServers, 'tools' | 'has' | 'call'>, mayRun: Parameters<ChatServers['call']>[3]) {
	const set = server.server.setRequestHandler.bind(server.server) as (schema: unknown, handler: Handler) => void;
	server.server.setRequestHandler = ((schema: unknown, handler: Handler) => {
		if (schema === ListToolsRequestSchema) {
			set(schema, async (request, extra) => {
				const own = await handler(request, extra);
				return { ...own, tools: [...own.tools, ...servers.tools()] };
			});
		} else if (schema === CallToolRequestSchema) {
			set(schema, (request, extra) => (servers.has(request.params.name) ? servers.call(request.params.name, request.params.arguments ?? {}, extra.signal, mayRun) : handler(request, extra)));
		} else set(schema, handler);
	}) as typeof server.server.setRequestHandler;
}
