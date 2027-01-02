import fs from 'fs';
import path from 'path';
import type { ChatModel, ChatUsage } from '../../../frontend/src/lib/models/types/chat';
import { chatInstructions, FROGGI_MCP_URL, kindOf, TOKEN_VARIABLE, tokensUsed, TOOL_MINUTES, wordsIn, type ChatAccess, type ChatEngine, type ChatEvent, type ChatQuestion } from './engine';
import { askProgram, cleanEnvironment, emptyFolder, findProgram, keepFile, output, signInWith, type Program } from './program';

/**
 * ChatGPT = the person's own Codex, started once per message with Froggi's own settings folder (CODEX_HOME), so their
 * personal settings, MCP servers and AGENTS.md stay out. They sign in once for Froggi (`codex login`) or use an API key.
 */
const home = (folder: string) => path.join(folder, 'codex');

/** Everything Codex can do by itself, switched off. Its read-only sandbox stays on as well. */
const OFF = [
	'shell_tool', 'unified_exec', 'goals', 'view_image', 'plugins', 'apps', 'hooks', 'image_generation', 'browser_use', 'browser_use_external',
	'computer_use', 'in_app_browser', 'tool_suggest', 'sleep_tool', 'skill_mcp_dependency_install', 'remote_plugin', 'plugin_sharing',
	'workspace_dependencies', 'shell_snapshot', 'model_catalog_lookup', 'model_catalog_in_context', 'defer_async_user_messaging', 'guardian_approval', 'auth_elicitation',
];
export const codexSettings = (instructionsFile: string) => `approval_policy = "never"
sandbox_mode = "read-only"
web_search = "disabled"
model_instructions_file = ${JSON.stringify(instructionsFile)}
project_doc_max_bytes = 0
tool_output_token_limit = 60000

[agents]
enabled = false

[skills]
include_instructions = false

[skills.bundled]
enabled = false

[analytics]
enabled = false

[mcp_servers.froggi]
url = "${FROGGI_MCP_URL}"
bearer_token_env_var = "${TOKEN_VARIABLE}"
default_tools_approval_mode = "approve"
tool_timeout_sec = ${TOOL_MINUTES * 60}
required = true

[features]
${OFF.map((name) => `${name} = false`).join('\n')}
`;

type RulesFor = Partial<Pick<ChatQuestion, 'servers' | 'phone' | 'small' | 'blind' | 'knows' | 'rules' | 'web'>>;
/** A phone's answers and a flow's have rules of their own, and can be written at the same time as the window's. */
const instructionsFile = (folder: string, question: RulesFor = {}) => path.join(home(folder), `instructions${kindOf(question)}.md`);

/** Looked at again every time: whatever an older Froggi or a login left there doesn't count. Without a question (a check, the login) the rules stay. */
const prepareFolder = (folder: string, question?: RulesFor) => {
	fs.mkdirSync(home(folder), { recursive: true });
	const rules = instructionsFile(folder, question);
	if (question || !fs.existsSync(rules)) keepFile(rules, question?.rules ?? chatInstructions(false, question?.servers, question?.phone, question?.small, question));
	keepFile(path.join(home(folder), 'config.toml'), codexSettings(instructionsFile(folder)));
};
const environment = (program: Program, { key, folder }: ChatAccess, extra: Record<string, string> = {}) =>
	cleanEnvironment(program, { CODEX_HOME: home(folder), ...(key && { CODEX_API_KEY: key }), ...extra });

const MODELS: ChatModel[] = [{ id: '', name: 'Standard', efforts: ['low', 'medium', 'high', 'xhigh'] }]; // the efforts every model has

/** `file` = other instructions than the ones in its settings. A flow gets no tools: Froggi's own MCP server stays out. A search gets the web alone. */
export const codexArguments = ({ conversation, model, effort, rules, web }: Pick<ChatQuestion, 'conversation' | 'model' | 'effort' | 'rules' | 'web'>, file?: string) => [
	'exec', '--json', '--skip-git-repo-check',
	...(model ? ['--model', model] : []),
	...(effort ? ['--config', `model_reasoning_effort="${effort}"`] : []),
	...(file ? ['--config', `model_instructions_file=${JSON.stringify(file)}`] : []),
	...(rules ? ['--config', 'mcp_servers.froggi.enabled=false', '--config', 'mcp_servers.froggi.required=false'] : []),
	...(web ? ['--config', 'web_search="live"'] : []),
	...(conversation ? ['resume', conversation] : []),
	'-',
];

/** What it may do on its own: anything else means a switch above no longer works. */
const HARMLESS = ['agent_message', 'reasoning', 'error', 'tool_call', 'todo_list'];

/** One line of its output (`codex exec --json`). It hands over whole paragraphs, never single words. `web` = it may search. */
export function readCodex(line: string, web = false): ChatEvent[] {
	let message: any;
	try {
		message = JSON.parse(line);
	} catch {
		return [];
	}
	if (message.type === 'thread.started') return [{ type: 'conversation', id: message.thread_id }];
	if (message.type === 'turn.failed') return [{ type: 'error', text: String(message.error?.message ?? 'ChatGPT stopped with an error.') }];
	if (message.type === 'turn.completed') return tokensUsed([message.usage?.input_tokens], message.usage?.output_tokens); // what it still had from before is in it
	const item = message.item;
	if (!item || !String(message.type).startsWith('item.')) return [];
	if (item.type === 'mcp_tool_call' && item.server === 'froggi') {
		if (message.type === 'item.started') return [{ type: 'tool', id: item.id, name: item.tool, input: item.arguments ?? {} }];
		if (message.type !== 'item.completed') return [];
		const images = (item.result?.content ?? []).flatMap((c: any) => (c?.type === 'image' ? [`data:${c.mimeType};base64,${c.data}`] : []));
		return [{ type: 'tool-done', id: item.id, failed: item.status === 'failed', images, text: wordsIn(item.result?.content) }];
	}
	if (web && item.type === 'web_search') return [];
	if (!HARMLESS.includes(item.type)) return [{ type: 'unsafe', what: item.type === 'mcp_tool_call' ? `${item.server} ${item.tool}` : String(item.type) }];
	if (message.type !== 'item.completed') return [];
	if (item.type === 'agent_message') return [{ type: 'start', kind: 'text' }, { type: 'words', text: item.text }];
	if (item.type === 'reasoning') return [{ type: 'start', kind: 'note' }, { type: 'words', text: item.text ?? '' }];
	return []; // "error" items are warnings about settings; a real one comes as turn.failed
}

const limitName = (minutes: number) => (minutes === 10080 ? 'Week' : minutes % 1440 ? `${Math.round(minutes / 60)} hours` : `${minutes / 1440} days`);

/** How much of the plan is used, and whether it is a free one: only in the file Codex keeps of a conversation, not in its output. With an API key it is empty. */
export function readCodexUsage(session: string): Pick<ChatUsage, 'limits' | 'free'> {
	const line = session.split('\n').findLast((l) => l.includes('"token_count"'));
	const { primary, secondary, plan_type } = (line && JSON.parse(line).payload?.rate_limits) || {};
	const limits = [primary, secondary].flatMap((l) => (l?.window_minutes && l.resets_at ? [{ name: limitName(l.window_minutes), used: Math.round(l.used_percent), resetsAt: l.resets_at * 1000 }] : []));
	return { limits, ...(plan_type === 'free' && { free: true }) };
}

function usageOf(folder: string, conversation: string): ReturnType<typeof readCodexUsage> {
	const sessions = path.join(home(folder), 'sessions');
	const file = fs.readdirSync(sessions, { recursive: true, encoding: 'utf8' }).find((name) => name.endsWith(`${conversation}.jsonl`));
	return file ? readCodexUsage(fs.readFileSync(path.join(sessions, file), 'utf8')) : { limits: [] };
}

export const chatgpt: ChatEngine = {
	async check(access) {
		const program = await findProgram('codex');
		if (!program) return { setup: 'not-installed', models: MODELS };
		if (access.key) return { setup: 'ready', models: MODELS };
		prepareFolder(access.folder);
		const { code } = await output(program, ['login', 'status'], { cwd: path.join(access.folder, 'empty'), env: environment(program, access) });
		return { setup: code === 0 ? 'ready' : 'not-signed-in', models: MODELS };
	},

	/** Codex opens the browser itself and waits for the person. It writes the page's address too, for when no browser opens. */
	signIn: (access, onPage) =>
		signInWith(
			'codex',
			['login'],
			(program) => {
				prepareFolder(access.folder);
				return { cwd: path.join(access.folder, 'empty'), env: environment(program, { ...access, key: null }) };
			},
			(line) => {
				const page = /https:\/\/auth\.openai\.com\/\S+/.exec(line)?.[0];
				if (page) onPage?.(page);
			},
		),

	ask(question, on) {
		const prepare = (program: Program) => {
			prepareFolder(question.folder, question);
			return {
				args: codexArguments(question, question.phone || question.rules ? instructionsFile(question.folder, question) : undefined),
				options: { cwd: emptyFolder(question.folder, question.rules), env: environment(program, question, { [TOKEN_VARIABLE]: question.token }), input: question.text },
			};
		};
		let { conversation } = question;
		const running = askProgram(() => findProgram('codex'), 'Codex', prepare, (line) => readCodex(line, question.web), (event) => {
			if (event.type === 'conversation') conversation = event.id;
			on(event);
		});
		const tellUsage = () => {
			const usage = conversation && !question.key ? usageOf(question.folder, conversation) : null;
			if (usage?.limits.length || usage?.free) on({ type: 'usage', ...usage });
		};
		return { ...running, done: running.done.then(tellUsage).catch(() => {}) }; // no numbers is no reason to fail
	},
};
