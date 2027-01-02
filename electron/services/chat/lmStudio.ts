import { CHAT_EFFORTS, type ChatEffort, type ChatModel, type ChatSetup } from '../../../frontend/src/lib/models/types/chat';
import { chatInstructions, FROGGI_MCP_URL, tokensUsed, wordsIn, type ChatEngine, type ChatEvent } from './engine';

/**
 * LM Studio (0.4 or newer) = a model on the person's own computer, reached with one web request. LM Studio runs the
 * tools itself: the request names Froggi's MCP server and nothing else, so it has no other tools.
 */
const LM_STUDIO = 'http://127.0.0.1:1234/api/v1';
/** Froggi's tools and guides alone take about 25,000 tokens. */
const CONTEXT = 40_000;

interface LmModel {
	type: string;
	key: string;
	display_name?: string;
	max_context_length?: number | null;
	capabilities?: { vision?: boolean; trained_for_tool_use?: boolean; reasoning?: { allowed_options?: string[] } };
	loaded_instances?: { config?: { context_length?: number } }[];
}
const headers = (key: string | null) => ({ 'Content-Type': 'application/json', ...(key && { Authorization: `Bearer ${key}` }) });
const loaded = (model: LmModel) => model.loaded_instances?.length ?? 0;

async function listModels(key: string | null): Promise<LmModel[] | ChatSetup> {
	const response = await fetch(`${LM_STUDIO}/models`, { headers: headers(key), signal: AbortSignal.timeout(3000) }).catch(() => null);
	if (response?.status === 401) return 'not-signed-in';
	if (!response?.ok) return 'not-running';
	const { models = [] } = (await response.json()) as { models?: LmModel[] };
	const useful = models.filter((m) => m.type === 'llm' && m.capabilities?.trained_for_tool_use !== false);
	return useful.length ? useful.sort((a, b) => loaded(b) - loaded(a)) : 'no-model'; // the one that is loaded comes first
}

/** `more` = tokens for the tools of added servers. */
export function contextFor(model: LmModel | undefined, more = 0): number {
	const now = Math.max(0, ...(model?.loaded_instances ?? []).map((i) => i.config?.context_length ?? 0));
	return Math.min(Math.max(CONTEXT + more, now), model?.max_context_length || Infinity);
}

/** Each model has its own: some can only switch thinking on and off, others can't think at all. */
export const effortsOf = (model: LmModel) => (model.capabilities?.reasoning?.allowed_options ?? []).filter((e): e is ChatEffort => Object.hasOwn(CHAT_EFFORTS, e));

/** Its events of one answer (`stream: true`), one at a time. Its tool calls have no ids, but come one after another. */
export function lmStudioReader(): (event: any) => ChatEvent[] {
	let tool = 0;
	let calling = false;
	const call = (name: string, input: Record<string, unknown>): ChatEvent => {
		calling = true;
		return { type: 'tool', id: String(++tool), name, input };
	};
	const finish = (failed: boolean, output: unknown = '[]'): ChatEvent => {
		calling = false;
		let content: any[] = [];
		try {
			const parsed = JSON.parse(String(output));
			if (Array.isArray(parsed)) content = parsed;
		} catch { /* not a list of parts */ }
		const images = content.flatMap((c) => (c?.type === 'image' ? [`data:${c.mimeType ?? 'image/png'};base64,${c.data}`] : []));
		return { type: 'tool-done', id: String(tool), failed, images, text: wordsIn(content) };
	};
	return (event) => {
		const from = event.provider_info;
		if (from && (from.type !== 'ephemeral_mcp' || from.server_label !== 'froggi')) return [{ type: 'unsafe', what: from.plugin_id ?? from.server_label ?? from.type }];
		switch (event.type) {
			case 'model_load.start':
				return [{ type: 'start', kind: 'note' }, { type: 'words', text: 'Loading the model…' }];
			case 'reasoning.start':
				return [{ type: 'start', kind: 'note' }];
			case 'message.start':
				return [{ type: 'start', kind: 'text' }];
			case 'reasoning.delta':
			case 'message.delta':
				return [{ type: 'words', text: event.content }];
			// The arguments come in the next event, so the tool is shown from there.
			case 'tool_call.arguments':
				return [call(event.tool, event.arguments ?? {})];
			case 'tool_call.success':
				return [finish(false, event.output)];
			case 'tool_call.failure': // also for a tool that doesn't exist, which never started
				return calling ? [finish(true)] : [call(event.metadata?.tool_name ?? 'tool', {}), finish(true)];
			case 'error':
				return [{ type: 'error', text: lmStudioProblem(event.error) }];
			case 'chat.end':
				return [
					...(event.result?.response_id ? [{ type: 'conversation' as const, id: event.result.response_id }] : []),
					...tokensUsed([event.result?.stats?.input_tokens], event.result?.stats?.total_output_tokens),
				];
			default:
				return [];
		}
	};
}

export function lmStudioProblem(error: { type?: string; message?: string } | undefined): string {
	const text = error?.message ?? 'LM Studio stopped with an error.';
	return /mcp/i.test(`${error?.type} ${text}`) ? `${text}\n\nIn LM Studio: **Developer**, then **Server Settings**, and turn on **Allow per-request MCPs**.` : text;
}

/** The `data:` lines of a stream of events, whatever pieces they arrive in. */
export async function* eventsOf(body: AsyncIterable<Uint8Array>): AsyncGenerator<any> {
	const decoder = new TextDecoder();
	let rest = '';
	for await (const piece of body) {
		const lines = (rest + decoder.decode(piece, { stream: true })).split(/\r?\n/);
		rest = lines.pop()!;
		for (const line of lines) if (line.startsWith('data:') && line.slice(5).trim().startsWith('{')) yield JSON.parse(line.slice(5));
	}
}

export const lmStudio: ChatEngine = {
	async check({ key }) {
		const models = await listModels(key);
		if (typeof models === 'string') return { setup: models, models: [] };
		return { setup: 'ready', models: models.map((m): ChatModel => ({ id: m.key, name: m.display_name ?? m.key, efforts: effortsOf(m), ...(m.capabilities?.vision === false && { blind: true }) })) };
	},

	ask({ key, model, effort, text, token, conversation, servers, phone, rules, blind, knows, without }, on) {
		const abort = new AbortController();
		const answer = async () => {
			const models = await listModels(key);
			const response = await fetch(`${LM_STUDIO}/chat`, {
				method: 'POST',
				headers: headers(key),
				signal: abort.signal,
				body: JSON.stringify({
					model,
					input: text,
					system_prompt: rules ?? chatInstructions(true, servers, phone, true, { blind, knows, without }),
					stream: true,
					context_length: contextFor(typeof models === 'string' ? undefined : models.find((m) => m.key === model), Math.ceil(servers.reduce((sum, { size }) => sum + size, 0) / 3)),
					...(rules ? { store: false } : { integrations: [{ type: 'ephemeral_mcp', server_label: 'froggi', server_url: FROGGI_MCP_URL, headers: { Authorization: `Bearer ${token}` } }] }),
					...(effort && { reasoning: effort }),
					...(conversation && { previous_response_id: conversation }),
				}),
			});
			if (!response.ok || !response.body) {
				const { error } = (await response.json().catch(() => ({}))) as { error?: { type?: string; message?: string } };
				return on({ type: 'error', text: lmStudioProblem(error) });
			}
			const read = lmStudioReader();
			for await (const event of eventsOf(response.body as unknown as AsyncIterable<Uint8Array>)) read(event).forEach(on);
		};
		return {
			done: answer().catch((err) => {
				if (!abort.signal.aborted) on({ type: 'error', text: err?.cause?.code === 'ECONNREFUSED' ? 'LM Studio is not running anymore.' : String(err?.message ?? err) });
			}),
			stop: () => abort.abort(),
		};
	},
};
