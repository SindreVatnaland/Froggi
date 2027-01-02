import type { FlowTokens } from '../models/types/flow';

/** The keys of what another app sent ("Another app calls"). */
export const SENT_KEY = /^(body|query)\.\w+(\.\w+)*$/;
/** So long "Wait for a call" waits. */
export const WAIT_FOR_CALL_MS = 10 * 60_000;
/** What the card shows as an example until the person writes their own. */
export const SENT_EXAMPLE = '{ "user": "Nova", "message": "Hello" }';
/** Where the other app runs says which link it calls: this computer, this network, or one of the two from anywhere. */
export type CallLink = 'here' | 'network' | 'tailscale' | 'ngrok';

/** An example in its two parts: "?song=Lava" in its first line comes with the address, the rest is what is sent. */
export const partsOf = (example: string): { query: string; body: string } => {
	const [, query = '', body = ''] = example.match(/^(?:\?(.*)\n?)?([^]*)$/) ?? [];
	return { query, body };
};

const DEEPEST = 10;
/** Nobody writes a longer {{key}}. Together with the count, a call can't keep Froggi busy with values nobody reads. */
const LONGEST = 200;
function flatten(path: string, value: unknown, out: FlowTokens, depth = 0, left = { values: 2000 }): FlowTokens {
	if (path.length > LONGEST || left.values <= 0) return out;
	if (value === null || typeof value !== 'object') (out[path] = value as FlowTokens[string]), left.values--;
	// Lists count from 1, as everywhere in a flow. A name keeps only what a {{key}} can have.
	else if (depth < DEEPEST) for (const [name, inner] of Object.entries(value)) flatten(`${path}.${Array.isArray(value) ? Number(name) + 1 : name.replace(/\W+/g, '_')}`, inner, out, depth + 1, left);
	return out;
}

/** What another app sent, as values: {{body}} is the text as it came, {{body.song.title}} and {{body.list.1}} a part of JSON
 *  or of a form, {{query.song}} comes from the address. */
export function sentValues(text: string, form?: Record<string, unknown>, query: Record<string, unknown> = {}): FlowTokens {
	let data: unknown = form;
	try {
		data = JSON.parse(text.replace(/^\uFEFF/, '')); // also when it says it is a form: many programs say so by themselves
	} catch { /* a form, or plain text */ }
	const isObject = data !== null && typeof data === 'object';
	return { ...flatten('query', query, {}), ...(isObject && flatten('body', data, {})), body: typeof data === 'string' ? data : text };
}
