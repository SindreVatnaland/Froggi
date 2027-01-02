import { randomUUID } from 'crypto';
import path from 'path';
import type { ChatEffort, ChatModel, ChatUsage } from '../../../frontend/src/lib/models/types/chat';
import { chatInstructions, FROGGI_MCP_URL, kindOf, TOKEN_VARIABLE, tokensUsed, TOOL_MINUTES, wordsIn, type ChatAccess, type ChatEngine, type ChatEvent, type ChatQuestion } from './engine';
import { askProgram, cleanEnvironment, emptyFolder, findProgram, keepFile, output, signInWith, type Program } from './program';

/**
 * Claude = the person's own, unchanged Claude Code, started once per message.
 *
 * With an API key (`--bare`) it only ever uses that key. Without one it uses the plan the person signed in to Claude Code
 * with, in Claude Code itself: Froggi only starts its sign-in, and never sees, keeps or passes on a login. That is what
 * Anthropic allows (code.claude.com/docs/en/legal-and-compliance): no login of Froggi's own, no requests past the program.
 */
const FROGGI_TOOL = 'mcp__froggi__';
const SEARCH_TOOL = 'WebSearch';
const efforts: ChatEffort[] = ['low', 'medium', 'high', 'xhigh', 'max'];
const MODELS: ChatModel[] = [
	{ id: 'opus', name: 'Opus', efforts },
	{ id: 'sonnet', name: 'Sonnet, faster', efforts },
	{ id: 'haiku', name: 'Haiku, fastest', efforts },
];

const lettersOf = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
/** Also written as "s a m". Only as a word of its own: these letters are in "it was a match" too. */
const isWordIn = (text: string, name: string) => new RegExp(`(?<![\\p{L}\\p{N}])${[...name].join('[^\\p{L}\\p{N}]*')}(?![\\p{L}\\p{N}])`, 'iu').test(text);
/** The address of the person's account. With a plan, Claude Code tells the AI this address with every question, and nothing
 *  turns that off (2.1.353). It stays in this file: only `givesAway` looks at it. */
let address = '';

const environment = (program: Program, { key, folder }: ChatAccess, extra: Record<string, string> = {}) =>
	cleanEnvironment(program, {
		CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1',
		CLAUDE_CODE_DISABLE_FILE_MENTIONS: '1', // "@/a/file" in a message would put what is in it into the question
		CLAUDE_CODE_DISABLE_AUTO_MEMORY: '1',
		// With a key it keeps everything in Froggi's own folder. A plan login lives in its normal folder.
		...(key && { ANTHROPIC_API_KEY: key, CLAUDE_CONFIG_DIR: path.join(folder, 'claude') }),
		...extra,
	});

/** No tools of its own, no personal settings, hooks, memory or other MCP servers: only Froggi's tools, and none for a flow (test/unit/chat.test.ts). */
export const claudeArguments = ({ conversation, model, effort, key, rules, web }: Pick<ChatQuestion, 'conversation' | 'model' | 'effort' | 'key' | 'rules' | 'web'>, files: { mcp: string; instructions: string }, newId: string) => [
	...(key && !web ? ['--bare'] : []), // without a web search (2.1.353). The key is used either way, and its folder is Froggi's
	'-p',
	'--output-format', 'stream-json', '--include-partial-messages', '--verbose',
	'--tools', web ? SEARCH_TOOL : '',
	'--strict-mcp-config', ...(rules ? [] : ['--mcp-config', files.mcp]),
	'--setting-sources', '',
	'--settings', '{"permissions":{"deny":["Read"]},"showThinkingSummaries":true}', // Read: the same for versions before 2.1.299. Its thoughts stand in the chat
	'--permission-mode', 'dontAsk', ...(web ? ['--allowedTools', SEARCH_TOOL] : rules ? [] : ['--allowedTools', `${FROGGI_TOOL}*`]),
	'--disable-slash-commands', '--no-chrome',
	'--system-prompt-file', files.instructions,
	'--model', model,
	...(effort ? ['--effort', effort] : []),
	...(conversation ? ['--resume', conversation] : ['--session-id', newId]),
];

/** The limits of a plan it can report. Others are about paying extra. */
const LIMITS: Record<string, string> = { five_hour: '5 hours', seven_day: 'Week', seven_day_opus: 'Week, Opus', seven_day_sonnet: 'Week, Sonnet' };

/** What its own /usage writes: "Current week (all models): 97% used · resets Jan 1, 2027 at 7pm (Europe/Oslo)". */
export function readClaudeUsage(text: string, now = new Date()): ChatUsage['limits'] {
	const names: Record<string, string> = { session: LIMITS.five_hour, 'week (all models)': LIMITS.seven_day, 'week (Opus only)': LIMITS.seven_day_opus, 'week (Sonnet only)': LIMITS.seven_day_sonnet };
	return [...text.matchAll(/^Current (.+?): (\d+)% used · resets (\w+ \d+)(?:, (\d{4}))? at (\d+)(?::(\d+))?([ap]m)/gm)].flatMap(([, id, used, day, year, hour, minute, half]) => {
		const resetsAt = Date.parse(`${day}, ${year ?? now.getFullYear()} ${hour}:${minute ?? '00'} ${half}`);
		return names[id] && resetsAt ? [{ name: names[id], used: Number(used), resetsAt }] : [];
	});
}
/** From this version on "/usage" is known to be answered by the program itself. An older one could send it to the AI as a question. */
const TELLS_USAGE = '2.1.353';

const imagesIn = (content: unknown): string[] =>
	Array.isArray(content) ? content.flatMap((c) => (c?.type === 'image' && c.source?.type === 'base64' ? [`data:${c.source.media_type};base64,${c.source.data}`] : [])) : [];

/** One line of its output (`--output-format stream-json`). `web` = it may search. */
export function readClaude(line: string, web = false): ChatEvent[] {
	let message: any;
	try {
		message = JSON.parse(line);
	} catch {
		return [];
	}
	const content: any[] = Array.isArray(message.message?.content) ? message.message.content : [];
	switch (message.type) {
		case 'system': {
			if (message.subtype !== 'init') return [];
			const foreign = [...(message.tools ?? []).filter((t: string) => !(web ? t === SEARCH_TOOL : t.startsWith(FROGGI_TOOL))), ...(message.mcp_servers ?? []).map((s: any) => s.name).filter((n: string) => n !== 'froggi')];
			if (foreign.length) return [{ type: 'unsafe', what: String(foreign[0]) }];
			const froggi = message.mcp_servers?.find((s: any) => s.name === 'froggi');
			if (['failed', 'needs-auth', 'disabled'].includes(froggi?.status)) return [{ type: 'error', text: "Claude can't reach Froggi's MCP server." }];
			return [{ type: 'conversation', id: message.session_id }]; // saved from here on, so the next message can go on with it
		}
		case 'stream_event': {
			const { type, content_block: block, delta } = message.event ?? {};
			if (type === 'content_block_start' && block?.type === 'text') return [{ type: 'start', kind: 'text' }];
			if (type === 'content_block_start' && block?.type === 'thinking') return [{ type: 'start', kind: 'note' }];
			if (type === 'content_block_delta' && delta?.type === 'text_delta') return [{ type: 'words', text: delta.text }];
			if (type === 'content_block_delta' && delta?.type === 'thinking_delta') return [{ type: 'words', text: delta.thinking }];
			return [];
		}
		case 'assistant':
			return content.flatMap((c): ChatEvent[] => (c.type === 'tool_use' && !(web && c.name === SEARCH_TOOL) ? [{ type: 'tool', id: c.id, name: c.name.replace(FROGGI_TOOL, ''), input: c.input ?? {} }] : []));
		case 'user':
			return content.flatMap((c): ChatEvent[] => (c.type === 'tool_result' ? [{ type: 'tool-done', id: c.tool_use_id, failed: !!c.is_error, images: imagesIn(c.content), text: wordsIn(c.content) }] : []));
		case 'rate_limit_event': { // with a plan only
			const windows: Record<string, { utilization?: number; resetsAt?: number }> = message.rate_limit_info?.unifiedWindows ?? {};
			const limits = Object.entries(LIMITS).flatMap(([id, name]) => {
				const { utilization, resetsAt } = windows[id] ?? {};
				return typeof utilization === 'number' && resetsAt ? [{ name, used: Math.round(utilization * 100), resetsAt: resetsAt * 1000 }] : [];
			});
			return limits.length ? [{ type: 'usage', limits }] : [];
		}
		case 'result': {
			const stopped = String(message.terminal_reason ?? '').startsWith('aborted');
			const events: ChatEvent[] = typeof message.total_cost_usd === 'number' ? [{ type: 'cost', dollars: message.total_cost_usd }] : [];
			const { usage } = message;
			events.push(...tokensUsed([usage?.input_tokens, usage?.cache_creation_input_tokens, usage?.cache_read_input_tokens], usage?.output_tokens));
			if (message.is_error && !stopped) events.push({ type: 'error', text: String(message.result ?? message.errors?.[0] ?? 'Claude stopped with an error.') });
			return events;
		}
		default:
			return [];
	}
}

export const claude: ChatEngine = {
	async check(access) {
		const program = await findProgram('claude');
		if (!program) return { setup: 'not-installed', models: MODELS };
		if (access.key) return { setup: 'ready', models: MODELS };
		const { text } = await output(program, ['auth', 'status'], { cwd: path.join(access.folder, 'empty'), env: environment(program, access) });
		let status: { loggedIn?: boolean; email?: string } = {};
		try {
			status = JSON.parse(text); // the plan and the organization in it are nobody's business
		} catch { /* an old version without this command */ }
		address = String(status.email ?? '');
		return { setup: status.loggedIn === true ? 'ready' : 'not-signed-in', models: MODELS };
	},

	/** Costs nothing: the program asks for the numbers itself, no AI answers. */
	async usage(access) {
		const program = await findProgram('claude');
		if (!program || access.key) return [];
		// The limits count as traffic it can do without, so that switch is off here, and its reports and updates each on their own.
		const env = environment(program, access, { CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '', DISABLE_TELEMETRY: '1', DISABLE_ERROR_REPORTING: '1', DISABLE_AUTOUPDATER: '1' });
		const options = { cwd: path.join(access.folder, 'empty'), env };
		const version = /\d+\.\d+\.\d+/.exec((await output(program, ['--version'], options)).text)?.[0] ?? '';
		if (version.localeCompare(TELLS_USAGE, 'en', { numeric: true }) < 0) return [];
		const { text } = await output(program, ['-p', '/usage', '--output-format', 'json', '--no-session-persistence', '--tools', '', '--strict-mcp-config', '--setting-sources', '', '--no-chrome'], options);
		return readClaudeUsage(String(JSON.parse(text).result));
	},

	/** Also as "n o v a (at) example". A viewer whose words are in a flow's question could ask for it. */
	givesAway(answer, question, rules) {
		const [name, domain] = address.split('@');
		if (!domain) return false;
		// The address, even when its name alone is known: a viewer may write "Hey Nova, what is your address?"
		const whole = ['', 'at'].map((at) => lettersOf(name) + at + lettersOf(domain.split('.')[0]));
		const hasWhole = (text: string) => whole.some((letters) => lettersOf(text.replace(/\bdot\b/gi, '')).includes(letters));
		if (hasWhole(answer) && !hasWhole(question)) return true;
		// The person's name in it, unless the question says it, or it is a word Froggi uses itself (info@, stream@).
		const parts = name.toLowerCase().split(/[^\p{L}]+/u).filter((part) => part.length > 2);
		const known = lettersOf(question + rules);
		return parts.length > 0 && !parts.every((part) => known.includes(part)) && (isWordIn(answer, parts.join('')) || parts.every((part) => isWordIn(answer, part)));
	},

	/** Claude Code opens the browser itself, waits for the person and keeps the login. What it writes is nobody's business. */
	signIn: (access) => signInWith('claude', ['auth', 'login'], (program) => ({ cwd: path.join(access.folder, 'empty'), env: environment(program, { ...access, key: null }) })),

	ask(question, on) {
		const id = question.conversation ?? randomUUID();
		const prepare = (program: Program) => {
			const files = { mcp: path.join(question.folder, 'claude-mcp.json'), instructions: path.join(question.folder, `claude-instructions${kindOf(question)}.txt`) };
			// The token itself is only in the environment. --bare leaves an MCP server's own instructions out.
			keepFile(files.mcp, JSON.stringify({ mcpServers: { froggi: { type: 'http', url: FROGGI_MCP_URL, timeout: TOOL_MINUTES * 60_000, headers: { Authorization: `Bearer \${${TOKEN_VARIABLE}}` } } } }));
			keepFile(files.instructions, question.rules ?? chatInstructions(!!question.key, question.servers, question.phone, question.small, question));
			const extra: Record<string, string> = question.rules ? { CLAUDE_CODE_SKIP_PROMPT_HISTORY: '1' } : { [TOKEN_VARIABLE]: question.token };
			return { args: claudeArguments(question, files, id), options: { cwd: emptyFolder(question.folder, question.rules), env: environment(program, question, extra), input: question.text } };
		};
		return askProgram(() => findProgram('claude'), 'Claude Code', prepare, (line) => readClaude(line, question.web), on);
	},
};
