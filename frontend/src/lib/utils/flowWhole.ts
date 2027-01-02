import type { FlowTokens } from '../models/types/flow';
import { groupOf, WHOLE_GROUPS } from './flowLabels';
import { SAMPLE_GAME_STATE } from './flowState';

/**
 * A whole structure as one value ("Insert all"): {{state}} is the game state, {{state.players.1}} a player, {{state.game}} the group
 * "Game" of "Insert a value", {{body.user}} a part of what another app sent, {{gameList}} a list. JSON, with exactly what is under
 * that name. The addresses of this computer are never in it: they go one by one. (Secrets are no values, see fillTemplate.)
 */
export function wholeValue(key: string, tokens: FlowTokens): string | null {
	if (key === 'shared' || key.startsWith('state.links')) return null;
	const group = Object.entries(WHOLE_GROUPS).find(([, whole]) => whole === key)?.[0];
	const inside = (at: string) => {
		const groups = group && groupOf(at);
		return groups ? groups === group || groups.startsWith(`${group}/`) : !group && at.startsWith(`${key}.`);
	};
	const keys = Object.keys(tokens).filter((at) => !at.startsWith('state.links.') && inside(at));
	if (!keys.length) return null;
	// A group with values from all over keeps their places: {{state.game}} has "stage" and "match" in it.
	const start = (group ? (key.startsWith('state.strike.') ? 'state.strike' : 'state') : key).split('.'), root: Branch = Object.create(null);
	const answer = `${key.split('.')[0]}.statusCode` in tokens;
	for (const at of keys) {
		const path = at.split('.').slice(start.length), last = path.pop()!;
		if (answer && last === 'added') continue; // Froggi's own, not the site's
		let branch: unknown = root;
		for (const part of path) branch = isBranch(branch) ? (branch[part] ??= Object.create(null)) : undefined;
		if (isBranch(branch)) branch[last] = tokens[at];
	}
	const whole = plain(root, start);
	return Array.isArray(whole) && !whole.length ? null : JSON.stringify(whole);
}

type Branch = Record<string, unknown>;
const isBranch = (value: unknown): value is Branch => value !== null && typeof value === 'object';

/** Lists are lists again: 1, 2, 3… in what an app sent, and a flow's own (they have a count). In the game state the example says it: Player 1 is no list. */
function plain(value: unknown, path: string[]): unknown {
	if (!isBranch(value)) return value;
	const { count, first: _first, last: _last, ...rest } = value, isOwnList = !/^(state|body|query)$/.test(path[0]) && typeof count === 'number' && (count === 0 ? Object.keys(rest).length === 0 : '1' in rest);
	const names = Object.keys(isOwnList ? rest : value), isList = names.length > 0 && names.every((_, i) => String(i + 1) in value);
	if (isOwnList || (isList && (path[0] !== 'state' || Array.isArray(path.slice(1).reduce<unknown>((at, part) => (isBranch(at) ? at[part] ?? at[0] : undefined), SAMPLE_GAME_STATE))))) return names.map((_, i) => plain(value[String(i + 1)], [...path, String(i + 1)]));
	return Object.fromEntries(Object.entries(value).map(([name, inner]) => [name, plain(inner, [...path, name])]));
}

const LONG = 4000;
/** What is never kept from a call: many apps send a password or an address along with it. */
const PRIVATE: [RegExp, string][] = [[/token|secret|password|signature|api_?key/i, 'hidden'], [/e-?mail/i, 'someone@example.com']];
/** A call as the card's example (flowEngine.ts, exampleOf): what came with the address in the first line, then the JSON. A form is JSON too. */
export function calledExample(tokens: FlowTokens): string {
	const body = String(tokens.body ?? ''), isForm = Object.keys(tokens).some((key) => key.startsWith('body.'));
	const safe = (name: string, value: unknown) => (typeof value === 'string' || typeof value === 'number' ? PRIVATE.find(([words]) => words.test(name))?.[1] ?? value : value);
	let data: unknown;
	try {
		data = JSON.parse(body.replace(/^\uFEFF/, ''));
	} catch {
		data = isForm ? JSON.parse(wholeValue('body', tokens) ?? '{}') : undefined;
	}
	const isLong = body.length > LONG; // enough of it to see what is in it
	const text = data === null || typeof data !== 'object' ? body.slice(0, LONG) : JSON.stringify(data, (name, value) => (isLong && Array.isArray(value) ? value.slice(0, 3) : isLong && typeof value === 'string' ? (safe(name, value) as string).slice(0, 200) : safe(name, value)), 2);
	const query = Object.entries(tokens).filter(([key]) => key.startsWith('query.')).map(([key, value]) => [key.slice(6), String(safe(key, value) ?? '')]);
	return [...(query.length ? [`?${new URLSearchParams(query)}`] : []), ...(text ? [text] : [])].join('\n');
}
/** The same example for somebody else: its names, without what was sent. */
export const withoutSent = (example: string): string => {
	const [, query, body] = example.match(/^(?:\?(.*)\n?)?([^]*)$/) ?? [];
	let text = body ? 'text' : '';
	try {
		const data = JSON.parse(body);
		if (data && typeof data === 'object') text = JSON.stringify(data, (_, value) => (typeof value === 'string' ? 'text' : typeof value === 'number' ? 1 : value), 2);
	} catch { /* plain text */ }
	return [...(query ? [`?${new URLSearchParams([...new URLSearchParams(query)].map(([name]) => [name, 'text']))}`] : []), ...(text ? [text] : [])].join('\n');
};
