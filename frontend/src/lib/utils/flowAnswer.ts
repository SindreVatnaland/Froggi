import { CALC_KEY, type FlowTokens } from '../models/types/flow';
import { listTokens, type ListItem, type ListValue } from './flowList';
import type { ValueGroup } from './flowLabels';

/**
 * What a web request answers ("Save the answer as"): {{name}} is all of it as text, {{name.current.temp}} a part of JSON, and
 * every list in it a list as a List card's, under its whole name: {{name.files.count}}, {{name.files.1.id}},
 * {{name.files[number].id}}, count(name.files). A list of plain values has them in {{name.tags.1}}.
 */
export interface Answer {
	/** Its single values. The lists' come from answerTokens. */
	tokens: FlowTokens;
	lists: Record<string, ListItem[]>;
	/** Its names for the card, without a value: "current.temp", "files[]" (a list), "files[].id" (what its items have). */
	shape: string[];
}

/** So many an answer of the longest size has (secretService.ts reads 1 MB). More would keep Froggi busy with what nobody reads. */
const MOST_VALUES = 20_000;
const MOST_NAMES = 60;
const DEEPEST = 10;
const LONGEST_NAME = 200;
const LONGEST_TEXT = 100_000;

/** `value`: what the site sent, JSON as it is and anything else as text (null = a picture, a file, nothing). */
export function readAnswer(name: string, status: number | null = null, value: unknown = null, now = Date.now()): Answer {
	const tokens: FlowTokens = {}, lists: Answer['lists'] = {}, shape = new Set<string>();
	let left = MOST_VALUES;
	const read = (path: string, inner: unknown, depth: number, put: (path: string, value: ListValue) => void, inList = false) => {
		if (path.length > LONGEST_NAME || depth > DEEPEST || left <= 0) return;
		if (inner === null || typeof inner !== 'object') {
			left--;
			put(path, inner as ListValue);
		} else if (Array.isArray(inner) && !inList) {
			shape.add(`${path}[]`);
			lists[path] = inner.flatMap((one, i) => {
				const item: ListItem = { added: now };
				read('', one, depth + 1, (field, v) => {
					item[field.slice(1) || 'value'] = v;
					if (field && i < 20) shape.add(`${path}[]${field}`);
				}, true);
				return left > 0 ? [item] : []; // no half item at the end
			});
		} else {
			// Places count from 1, as everywhere in a flow. A name keeps only what a {{key}} can have.
			for (const [key, part] of Object.entries(inner)) read(`${path}.${Array.isArray(inner) ? Number(key) + 1 : key.replace(/\W+/g, '_') || '_'}`, part, depth + 1, put, inList);
		}
	};
	read(name, value, 0, (path, v) => {
		tokens[path] = v;
		if (path !== name) shape.add(path);
	});
	const all = value !== null && typeof value === 'object' ? JSON.stringify(value) : value;
	return {
		tokens: { ...tokens, [name]: typeof all === 'string' ? all.slice(0, LONGEST_TEXT) : (all as ListValue), [`${name}.statusCode`]: status },
		lists,
		shape: [...shape].map((path) => path.slice(name.length).replace(/^\./, '')).slice(0, MOST_NAMES),
	};
}

/** Every value of an answer, those of its lists too. */
export const answerTokens = ({ tokens, lists }: Answer): FlowTokens => Object.assign({}, ...Object.entries(lists).map(([list, items]) => listTokens(list, items)), tokens);

type Card = { key?: string; answer?: string[] };
const nameOf = (card: Card) => String(card.key ?? '').trim();
/** What the card knows of its answer, by whole names: "drive.files[].id". An AI can write one too. */
const pathsOf = (card: Card): string[] =>
	(Array.isArray(card.answer) ? card.answer : []).filter((path) => typeof path === 'string' && /^(?!$)(\w+(\.\w+)*)?(\[\](\.\w+)*)?$/.test(path)).map((path) => `${nameOf(card)}${path.startsWith('[') ? '' : '.'}${path}`);

/** The lists of a card's answer and what their items have (nothing: plain values). */
export function answerLists(card: Card): Record<string, string[]> {
	const lists: Record<string, string[]> = Object.create(null); // somebody can type "constructor" as the name
	for (const [list, field] of pathsOf(card).flatMap((path) => (path.includes('[]') ? [path.split('[]')] : []))) (lists[list] ??= []).push(...(field ? [field.slice(1)] : []));
	return nameOf(card) ? lists : {};
}

/** What the cards after it can use: all of it, each value, how long each list is and its first item, and the status. */
export const answerKeys = (card: Card): string[] =>
	!nameOf(card) ? [] : [...new Set([ // a site can have a "statusCode" of its own, and "a b" beside "a-b" is one name
		nameOf(card),
		...pathsOf(card).filter((path) => !path.includes('[]')),
		...Object.entries(answerLists(card)).flatMap(([list, fields]) => [...(list === nameOf(card) ? [] : [list]), `${list}.count`, ...(fields.length ? fields.map((field) => `${list}.1.${field}`) : [`${list}.1`])]),
		`${nameOf(card)}.statusCode`,
	])];

/** What is wrong with the name of an answer. `taken` = what else this flow calls its values. */
export function answerProblems(card: Card, taken: string[]): string[] {
	const name = nameOf(card);
	if (!name) return [];
	if (!CALC_KEY.test(name) || name in {}) return [`The answer of a web request needs a name (letters, digits, _): "${name}"`]; // "constructor": a name every object has
	return ['error', 'secret', 'state', 'shared', 'item', 'body', 'query', ...taken].includes(name) ? [`"${name}" is already the name of another value. Give the answer of the web request its own`] : [];
}

/** An answer to pick from, folded as its JSON is: enough of a long one to see what is in it. */
export function answerValues(name: string, { tokens, lists, shape }: Answer): Pick<ValueGroup, 'rows' | 'groups'> {
	const SHOWN = { values: 500, lists: 50, items: 10 }, seen = new Set<string>(); // "a b" and "a-b" are one name
	const add = (to: ValueGroup, key: string, name: string, value: unknown) => {
		if (!seen.has(key)) to.rows.push({ key, name, label: key, value });
		seen.add(key);
	};
	const group = (name: string, hint: unknown = ''): ValueGroup => ({ name, hint: String(hint ?? ''), rows: [], groups: [] });
	const inside = (from: ValueGroup, path: string[]) =>
		path.reduce((at, part, i) => at.groups.find((g) => g.name === part) ?? at.groups[at.groups.push({ ...group(part), ...(from === root && { key: [root.name, ...path.slice(0, i + 1)].join('.') }) }) - 1], from);
	const put = (from: ValueGroup, path: string[], key: string, value: unknown) => add(inside(from, path.slice(0, -1)), key, path.at(-1)!, value);
	const root = group(name), isJson = shape.length > 0;
	for (const [key, value] of Object.entries(tokens).slice(0, SHOWN.values)) if (key !== `${name}.statusCode` && !(isJson && key === name)) put(root, key === name ? [name] : key.split('.').slice(1), key, value);
	for (const [list, items] of Object.entries(lists).slice(0, SHOWN.lists)) {
		const at = inside(root, list.split('.').slice(1)), fields = answerLists({ key: name, answer: shape })[list] ?? [];
		if (at !== root) at.hint = String(items.length);
		add(at, `${list}.count`, 'How many', items.length);
		items.slice(0, SHOWN.items).forEach((item, i) => {
			const name = `Number ${i + 1}`, key = `${list}.${i + 1}`;
			if (!fields.length) return add(at, key, name, item.value ?? null);
			const values = Object.entries(item).filter(([field]) => field !== 'added' || fields.includes('added')), one = group(name, values[0]?.[1]);
			for (const [field, value] of values) put(one, field.split('.'), `${key}.${field}`, value);
			at.groups.push(one);
		});
	}
	add(root, `${name}.statusCode`, 'status code', tokens[`${name}.statusCode`]);
	return { rows: root.rows, groups: root.groups };
}
