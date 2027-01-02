import { randomUUID } from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { CHAT_EFFORTS, CHAT_PROVIDERS, type ChatEffort, type ChatModel, type ChatProvider } from '../../../frontend/src/lib/models/types/chat';
import { chatInstructions, FROGGI_MCP_URL, TOKEN_VARIABLE, tokensUsed, TOOL_MINUTES, type ChatEngine, type ChatEvent, type ChatQuestion } from './engine';
import { askProgram, cleanEnvironment, emptyFolder, findPrograms, output, run, type Program } from './program';

/**
 * OpenCode = the person's own OpenCode, started once per message. It brings the models they set up there:
 * keys and sign-ins they made with /connect, their own providers (Ollama and the like). Its own free ones are left out
 * (`onlyInOpenCode`). Its settings folder is Froggi's own, so their plugins, MCP servers, agents and rules stay out; only their providers come along. Its own
 * tools are denied, Froggi's allowed (test/unit/chat.test.ts). A Claude plan can't be used there (Anthropic's rule).
 *
 * Version 2 is used when it is on this computer, else version 1. They share the command, not their settings.
 */
type Version = 1 | 2;
const own = (folder: string) => path.join(folder, 'opencode');
const FROGGI_TOOL = 'froggi_';
const NOTHING = { '*': 'deny' };
const ONLY_FROGGI = { ...NOTHING, [`${FROGGI_TOOL}*`]: 'allow' };
const rule = (action: string, resource: string, effect: 'allow' | 'deny') => ({ action, resource, effect });
const NOTHING_2 = [rule('*', '*', 'deny')];
const ONLY_FROGGI_2 = [...NOTHING_2, rule(`${FROGGI_TOOL}*`, '*', 'allow')];
const SEARCH_TOOL = 'websearch';

/** With the wrong settings it could have its own tools again, so only versions whose settings are tested may answer:
 *  1, and 2 from 2.5 (before that it kept a tool of its own). null = another one. */
export function versionOf(text: string): Version | null {
	const [, major = 0, minor = 0] = (text.trim().match(/^(?:opencode v)?(\d+)\.(\d+)\.\d+$/) ?? []).map(Number);
	return major === 1 ? 1 : major === 2 && minor >= 5 ? 2 : null;
}

/** Their settings file may have comments (opencode.jsonc). */
const withoutComments = (text: string) =>
	text.replace(/("(?:\\.|[^"\\])*")|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (_, string?: string) => string ?? '').replace(/,(\s*[}\]])/g, '$1');

interface TheirSettings {
	/** Version 2 reads these older names too. */
	both: { provider?: object; model?: unknown; enabled_providers?: string[]; disabled_providers?: string[] };
	/** Version 1 stops at a name it doesn't know, so these are only for version 2. */
	two: { providers?: object; policies?: ReturnType<typeof rule>[] };
}
/** The person's own providers and default model from their settings file. Nothing else of it. */
export function theirSettings(configHome = process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config')): TheirSettings {
	for (const name of ['opencode.json', 'opencode.jsonc', 'config.json']) {
		try {
			const { provider, model, enabled_providers, disabled_providers, providers, policies } = JSON.parse(withoutComments(fs.readFileSync(path.join(configHome, 'opencode', name), 'utf8')));
			return { both: { provider, model, enabled_providers, disabled_providers }, two: { providers, policies: Array.isArray(policies) ? policies.filter((p) => p?.action === 'provider.use') : undefined } };
		} catch { /* not there, or not readable: OpenCode's own providers still work */ }
	}
	return { both: {}, two: {} };
}

/** What the AI's rules depend on. With `rules` of its own (a flow's question) it has no tools. */
type RulesFor = Partial<Pick<ChatQuestion, 'servers' | 'phone' | 'small' | 'blind' | 'knows' | 'rules' | 'web'>>;

export function openCodeSettings(version: Version, { both, two }: TheirSettings, rules?: RulesFor): string {
	const prompt = rules?.rules ?? chatInstructions(false, rules?.servers, rules?.phone, rules?.small, rules); // it passes Froggi's MCP instructions on itself
	const tools = !rules?.rules;
	const may = tools ? ONLY_FROGGI : rules.web ? { ...NOTHING, [SEARCH_TOOL]: 'allow' } : NOTHING;
	const may2 = tools ? ONLY_FROGGI_2 : rules.web ? [...NOTHING_2, rule(SEARCH_TOOL, '*', 'allow')] : NOTHING_2;
	const froggi = { type: 'remote', url: FROGGI_MCP_URL, oauth: false, headers: { Authorization: `Bearer {env:${TOKEN_VARIABLE}}` } };
	const wait = TOOL_MINUTES * 60_000;
	const always = { default_agent: 'froggi', share: 'disabled', lsp: false, formatter: false };
	if (version === 1) return JSON.stringify({
		...both, ...always,
		agent: { froggi: { mode: 'primary', prompt, permission: may } },
		permission: may,
		mcp: tools ? { froggi: { ...froggi, timeout: wait, enabled: true } } : {},
		autoupdate: false, snapshot: false,
	});
	return JSON.stringify({
		...both, ...two, ...always,
		agents: { froggi: { mode: 'primary', system: prompt, permissions: may2 } },
		permissions: may2,
		...(rules?.web && { websearch: { provider: 'exa' } }), // without a name it asks which service. This one is version 1's, and needs no account
		// What is denied here isn't even loaded or started.
		policies: [...(two.policies ?? []), ...['mcp.use', 'plugin.use', 'skill.use', 'websearch.use'].map((action) => rule(action, '*', 'deny')), ...(tools ? [rule('mcp.use', 'froggi', 'allow')] : rules.web ? [rule('websearch.use', '*', 'allow')] : [])],
		mcp: { servers: tools ? { froggi: { ...froggi, codemode: false, protocol: 'legacy', timeout: { startup: 30_000, catalog: 30_000, execution: wait } } } : {} },
		automations: false, experimental: { home_memory: false }, // both would run or ask an AI on their own
		update: 'disable', snapshots: false,
	});
}

export const openCodeEnvironment = (version: Version, program: Program, folder: string, extra: Record<string, string> = {}, rules?: RulesFor) =>
	cleanEnvironment(program, {
		XDG_CONFIG_HOME: path.join(own(folder), 'config'), // their sign-ins live elsewhere (XDG_DATA_HOME) and still work
		OPENCODE_TEST_HOME: path.join(own(folder), 'home'), // it reads ~/.opencode too (MCP servers, plugins), whatever else is set
		// Froggi keeps the chats itself, and nothing of a flow's question. Version 2 has the sign-ins in there too, so there they go to its archive.
		...(version === 1 ? { OPENCODE_DB: rules?.rules ? ':memory:' : path.join(own(folder), 'opencode.db') } : {}),
		OPENCODE_CONFIG_CONTENT: openCodeSettings(version, theirSettings(), rules),
		...(rules?.web && { OPENCODE_ENABLE_EXA: '1' }), // its search works with every provider then, without an account
		OPENCODE_DISABLE_PROJECT_CONFIG: '1', OPENCODE_DISABLE_CLAUDE_CODE: '1', OPENCODE_DISABLE_EXTERNAL_SKILLS: '1',
		OPENCODE_DISABLE_AUTOUPDATE: '1', OPENCODE_DISABLE_LSP_DOWNLOAD: '1', OPENCODE_DISABLE_SHARE: '1', OPENCODE_PURE: '1',
		...extra,
	});

/** A new conversation gets a fixed title: otherwise OpenCode asks a model for one, a second request per message.
 *  `server` = version 2's own server that answers (startServer). */
export const openCodeArguments = ({ conversation, model, effort }: Pick<ChatQuestion, 'conversation' | 'model' | 'effort'>, server?: string) => [
	'run', '--format', 'json', ...(server ? ['--server', server] : ['--pure', '--print-logs', '--log-level', 'ERROR']), '--agent', 'froggi',
	...(model ? ['--model', server && effort ? `${model}#${effort}` : model] : []),
	...(!server && effort ? ['--variant', effort] : []),
	...(conversation ? ['--session', conversation] : [...(server ? ['--archived'] : []), '--title', 'Froggi']),
];

/** A price of 0 says nothing: also models without a known price have it. */
const FREE = /(^|[^a-z])free([^a-z]|$)/i;
const asModel = (id: string, name: string, provider: string, efforts: string[], blind = false): ChatModel => {
	const free = FREE.test(id) || FREE.test(name);
	return { id, ...(blind && { blind }), name: free ? `${name.replace(/ ?\(?\bfree\)?$/i, '')} (${provider}, free)` : `${name} (${provider})`, efforts: efforts.filter((e): e is ChatEffort => Object.hasOwn(CHAT_EFFORTS, e)), ...(free && { free }) };
};
/** OpenCode's own free models only answer with OpenCode's own tools (commands, files), and the chat never has those: "Free models work in OpenCode"
 *  (both versions, tried 2026-12-27). They work in OpenCode's own window with Froggi connected (Settings). */
const onlyInOpenCode = (provider: string, price: number | undefined) => provider === 'opencode' && !price;
const theirsFirst = (models: ChatModel[], preferred?: string) => models.map((m) => (m.id === preferred ? { ...m, theirs: true } : m)).sort((a, b) => Number(!!b.theirs) - Number(!!a.theirs));

/** Version 1, `opencode models --verbose`: a "provider/model" line, then that model as JSON. Their default model comes first. */
export function readModels(text: string, preferred?: string): ChatModel[] {
	const models: ChatModel[] = [];
	for (const [, id, json] of text.matchAll(/^(\S+\/\S+)\n(\{[\s\S]*?\n\})$/gm)) {
		let model: any;
		try {
			model = JSON.parse(json);
		} catch {
			continue;
		}
		if (model.capabilities?.toolcall === false || model.status === 'deprecated') continue; // it can't use Froggi's tools
		if (onlyInOpenCode(model.providerID, model.cost?.input || model.cost?.output)) continue;
		models.push(asModel(id, String(model.name ?? id), model.providerID, Object.keys(model.variants ?? {}), model.capabilities?.input?.image === false));
	}
	return theirsFirst(models, preferred);
}

/** Version 2, `/api/model` and `/api/model/default` of its own server. */
export const readModels2 = (models: any[], preferred?: { providerID: string; id: string } | null): ChatModel[] =>
	theirsFirst(
		models
			.filter((m) => (m.type ?? 'chat') === 'chat' && m.capabilities?.tools !== false && m.status !== 'deprecated' && !onlyInOpenCode(m.providerID, m.cost?.reduce((sum: number, c: any) => sum + (c.input || 0) + (c.output || 0), 0)))
			.map((m) => asModel(`${m.providerID}/${m.id}`, String(m.name ?? m.id), m.providerID, (m.variants ?? []).map((v: any) => v.id), Array.isArray(m.capabilities?.input) && !m.capabilities.input.includes('image'))),
		preferred ? `${preferred.providerID}/${preferred.id}` : undefined,
	);

/** One line of its output (`opencode run --format json`), of both versions. A paragraph comes whole, a tool only when it is done. `web` = it may search. */
export function readOpenCode(line: string, web = false): ChatEvent[] {
	let message: any;
	try {
		message = JSON.parse(line);
	} catch {
		return []; // e.g. its note that it refused a permission
	}
	const part = message.part ?? {};
	switch (message.type) {
		case 'step_start':
			return message.sessionID ? [{ type: 'conversation', id: message.sessionID }] : [];
		case 'text':
			return [{ type: 'start', kind: 'text' }, { type: 'words', text: String(part.text ?? '') }];
		case 'tool_use': {
			const { status, input, output, error, attachments, metadata } = part.state ?? {};
			if (web && part.tool === SEARCH_TOOL) return [];
			if (!String(part.tool).startsWith(FROGGI_TOOL)) return status === 'completed' ? [{ type: 'unsafe', what: String(part.tool) }] : []; // refused: it doesn't have it
			const files: any[] = attachments ?? metadata?.content ?? [];
			const images = files.flatMap((f) => (String(f?.mime).startsWith('image/') && String(f.url ?? f.uri).startsWith('data:') ? [f.url ?? f.uri] : []));
			const id = String(part.callID ?? part.id);
			return [
				{ type: 'tool', id, name: part.tool.slice(FROGGI_TOOL.length), input: input ?? {} },
				{ type: 'tool-done', id, failed: status === 'error', images, text: String(output ?? error ?? '') },
			];
		}
		case 'step_finish':
			return [
				...(typeof part.cost === 'number' ? [{ type: 'cost' as const, dollars: part.cost, step: true }] : []),
				...tokensUsed([part.tokens?.input, part.tokens?.cache?.read, part.tokens?.cache?.write], part.tokens?.output),
			];
		case 'retry': // version 2 tries again for a minute, without internet for an hour: the person sees why it takes long
			return message.attempt === 2 ? [{ type: 'start', kind: 'note' }, { type: 'words', text: `Trying again: ${message.error?.message ?? 'no answer'}` }] : [];
		case 'error':
			return [{ type: 'error', text: String(message.error?.data?.message ?? message.error?.message ?? message.error?.name ?? 'OpenCode stopped with an error.') }];
		default:
			return [];
	}
}

/** Version 1 says nothing while it tries again (a limit, no internet), only its log does. */
export function refusal(logLine: string): string | undefined {
	const said = /error\.error="(?:\w+: )?((?:\\.|[^"\\])+)/.exec(logLine)?.[1].replace(/\\(.)/g, '$1');
	return (said && (/"message": ?"([^"]+)/.exec(said)?.[1] ?? said))?.split(/(?<=[.!?]) /)[0].slice(0, 160);
}

/** Version 2 wherever it is installed, else version 1. */
async function findOpenCode(folder: string): Promise<(Program & { version: Version | null }) | null> {
	fs.mkdirSync(path.join(own(folder), 'config'), { recursive: true });
	let found: (Program & { version: Version | null }) | null = null;
	for (const program of await findPrograms('opencode')) {
		const version = versionOf((await output(program, ['--version'], { cwd: path.join(folder, 'empty'), env: openCodeEnvironment(1, program, folder) })).text);
		if (version === 2) return { ...program, version };
		if (!found?.version) found = { ...program, version };
	}
	return found;
}

/** Gives OpenCode itself Froggi's tools, whatever folder it is opened in. Version 1 always does that, and refuses the option. */
export const addFroggi = (url: string, version?: Version | null): string => `opencode mcp add froggi${version === 1 ? '' : ' --global'} --url "${url}"`;
export async function openCodeVersion(folder: string): Promise<Version | null | undefined> {
	fs.mkdirSync(path.join(folder, 'empty'), { recursive: true });
	return (await findOpenCode(folder))?.version;
}

/** The keys pasted in Froggi, the way OpenCode takes them. */
export const providerKeys = (key: string | null): Record<string, string> =>
	Object.fromEntries(Object.entries(JSON.parse(key ?? '{}') as Record<string, string>).map(([id, value]) => [CHAT_PROVIDERS[id as ChatProvider].variable, value]));

async function listModels(program: Program, folder: string, keys: Record<string, string>): Promise<ChatModel[]> {
	const { text } = await output(program, ['models', '--verbose'], { cwd: path.join(folder, 'empty'), env: openCodeEnvironment(1, program, folder, keys) });
	return readModels(text, String(theirSettings().both.model));
}

/** Version 2 as a server for Froggi alone (any free port, a new password). It ends when its input closes, so with
 *  Froggi at the latest. */
function startServer(program: Program, folder: string, extra: Record<string, string> = {}, rules?: RulesFor) {
	const password = randomUUID();
	let started = (_url: string) => {};
	const { done, stop } = run(program, ['serve', '--stdio', '--port', '0'], {
		cwd: emptyFolder(folder, rules?.rules), env: openCodeEnvironment(2, program, folder, { ...extra, OPENCODE_PASSWORD: password }, rules), input: null,
		onLine: (line) => started(line.match(/"url":\s*"([^"]+)"/)?.[1] ?? ''),
	});
	const url = new Promise<string>((resolve, reject) => {
		started = (found) => found && resolve(found);
		void done.then(({ problem }) => reject(new Error(problem || 'OpenCode did not start.')));
	});
	// A new connection each time: on a kept one, the fetch of Node 26 waits half a second for its replies, now and then 30.
	const headers = { Authorization: `Basic ${Buffer.from(`opencode:${password}`).toString('base64')}`, Connection: 'close' };
	const get = async (what: string) => (await (await fetch(`${await url}/api/${what}`, { headers })).json()).data;
	const forget = async (conversation: string) => void (await fetch(`${await url}/api/session/${conversation}`, { method: 'DELETE', headers }));
	return { url, password, get, forget, stop };
}
type Server = ReturnType<typeof startServer>;
const soon = () => new Promise((resolve) => setTimeout(resolve, 25));

/** Only its server tells what the models cost and which effort levels they have. */
async function listModels2(program: Program, folder: string, keys: Record<string, string>): Promise<ChatModel[]> {
	const server = startServer(program, folder, keys);
	const slow = setTimeout(server.stop, 60_000);
	try {
		for (let i = 0; i < 200 && !(await server.get('plugin'))?.length; i++) await soon(); // its providers come a moment later
		return readModels2(await server.get('model'), await server.get('model/default'));
	} finally {
		clearTimeout(slow);
		server.stop();
	}
}

/** It waits 2 seconds for an MCP server and then asks the AI without its tools. Froggi can be slower than that on a
 *  busy computer, so the question waits here. */
async function toolsConnected({ get }: Server) {
	for (const end = Date.now() + 60_000; Date.now() < end; await soon()) {
		const { status, error } = (await get('mcp'))?.find((s: any) => s.name === 'froggi')?.status ?? {};
		if (status === 'connected') return;
		if (status && status !== 'pending') throw new Error(`OpenCode can't reach Froggi's tools: ${error ?? status}`);
	}
	throw new Error("OpenCode can't reach Froggi's tools. Try again.");
}

/** Two that start at the same moment fail ("database is locked"), so one waits for the other. */
let listing: Promise<unknown> = Promise.resolve();
/** How long an answer has to start before the next OpenCode does. Not measured: longer when "database is locked" shows up. */
const HEAD_START_MS = 1500;

export const openCode: ChatEngine = {
	async check({ folder, key }) {
		const program = await findOpenCode(folder);
		if (!program) return { setup: 'not-installed', models: [] };
		if (!program.version) return { setup: 'unsupported', models: [] };
		const listed = listing.then(() => (program.version === 2 ? listModels2 : listModels)(program, folder, providerKeys(key)));
		listing = listed.catch(() => {});
		const models = (await listed).sort((a, b) => Number(!!b.free) - Number(!!a.free)); // OpenRouter alone has hundreds: the free ones first
		return { setup: models.length ? 'ready' : 'no-model', models };
	},

	ask(question, on) {
		const { folder, text: input } = question;
		if (!question.model) {
			on({ type: 'error', text: 'Pick a model for OpenCode first.' });
			return { done: Promise.resolve(), stop: () => {} };
		}
		const token = { ...providerKeys(question.key), [TOKEN_VARIABLE]: question.token };
		let server: Server | null = null;
		let asked = false;
		let refused = 0;
		const onProblem = (line: string) => {
			const why = refusal(line);
			if (why && line.includes('message="stream error"') && ++refused === 2) [{ type: 'start', kind: 'note' } as const, { type: 'words', text: `Trying again: ${why}` } as const].forEach(on);
			return why ?? (line.startsWith('timestamp=') ? '' : line);
		};
		const prepare = async ({ version, ...program }: Program & { version: Version | null }) => {
			if (!version) throw new Error('The chat works with OpenCode 2 (2.5 or newer) and OpenCode 1.');
			const before = listing;
			listing = before.then(() => new Promise((resolve) => setTimeout(resolve, HEAD_START_MS))); // the window and a phone can ask at once
			await before;
			const cwd = emptyFolder(folder, question.rules);
			if (version === 1) return { args: openCodeArguments(question), options: { cwd, env: openCodeEnvironment(1, program, folder, token, question), input, onProblem } };
			server = startServer(program, folder, token, question);
			// It would quietly start a new one: the person updated OpenCode or deleted the chat there.
			if (question.conversation && !(await server.get(`session/${question.conversation}`))) throw new Error(`OpenCode no longer has this chat. ${question.phone ? 'Start a new one' : 'Type /resume and open it again'} to go on.`);
			if (!question.rules) await toolsConnected(server);
			asked = true;
			return { args: openCodeArguments(question, await server.url), options: { cwd, env: openCodeEnvironment(2, program, folder, { OPENCODE_PASSWORD: server.password }), input } };
		};
		let { conversation } = question;
		const answer = askProgram(() => findOpenCode(folder), 'OpenCode', prepare, (line) => readOpenCode(line, question.web), (event) => {
			if (event.type === 'conversation') conversation = event.id;
			on(event);
		});
		/** Froggi keeps the chats, and version 2 has them in its archive. What a flow asked all evening would only fill that. */
		const tidy = async () => (question.rules && conversation ? server?.forget(conversation) : undefined);
		return {
			done: answer.done.then(tidy).catch(() => {}).then(() => server?.stop()),
			stop: () => {
				answer.stop();
				if (!asked) server?.stop(); // it still waits for Froggi's tools
			},
		};
	},
};
