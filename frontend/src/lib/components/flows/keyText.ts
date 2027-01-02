// Relative imports: the tests use this file too.
import type { Flow, FlowNode } from '../../models/types/flow';
import { SENT_KEY } from '../../utils/appCall';
import { cardColors, exampleOf, foundNames, KEY_RE, keyInside, keyOrigins, keysBefore, knownKeyCheck, listShown, ownNames, SAMPLE_TOKENS, TRIGGER_TOKENS, triggersBefore, valuesByCard } from '../../utils/flowEngine';
import { alwaysEmpty, type AlwaysEmpty } from '../../utils/flowEmpty';
import { inShort, keyInfo, triggerSchema } from '../../utils/flowKeys';
import { wholeValue } from '../../utils/flowWhole';
import { sharedName } from '../../utils/sharedValues';
import { cardName, describe } from './flowOptions';
import { keyLabel, stateAbout, words, type ValueGroup } from '../../utils/flowLabels';

/** How a text shows its {{keys}}: the name of each, what it is, and whether anything fills it. */
export interface KeyNames {
	label: (key: string) => string;
	about: (key: string) => string;
	known: (key: string) => boolean;
	/** The key of a name somebody typed: {{Player name}}. */
	keyOf?: (name: string) => string | undefined;
	/** The list of the flow a text is, when it is just that: {{gameList}}. */
	list?: (text: string | undefined) => string | undefined;
	/** The cards a value comes from, or the one place of those that are always there. A flow's names have this: the dot on a value. */
	from?: (key: string) => ValueFrom[];
	example?: (key: string) => unknown;
	/** Another app sends it, and the example on its card doesn't have it. */
	isNotInExample?: (key: string) => boolean;
	/** It has nothing at the moment the flow starts, whatever happens. */
	empty?: (key: string) => AlwaysEmpty | undefined;
	/** The color of the card itself, when values come from it. */
	color?: number;
	/** {{user.name}} typed by hand, where another app can send a "user" with a "name": {{body.user.name}}. */
	asSent?: (name: string) => string | undefined;
}
export interface ValueFrom {
	/** Its id and color. Neither: always there. */
	card?: string;
	color?: number;
	text: string;
}
const ALWAYS: ValueFrom = { text: 'Always available' };

type WhenCards = Parameters<typeof keyLabel>[1];
const namesOf = (triggers: WhenCards = [], own: string[] = [], found: string[] = []): KeyNames => ({
	label: (key) => (found.includes(key) ? words(key) : keyLabel(key, triggers, own)),
	about: (key) => inShort(keyInfo(key, triggers)) || stateAbout(key) || '',
	known: () => true,
});

/** Outside a flow (an address): no When card says whose "Player name" it is. */
export const PLAIN_NAMES: KeyNames = namesOf();

const titleOf = (card: FlowNode, names: KeyNames): string => {
	if (card.kind === 'trigger') return keyWords(describe(card), names);
	const { key } = card.data as { key?: string };
	return `${cardName(card.kind, card.data)}${key?.trim() ? ` "${sharedName(key.trim())}"` : ''}`;
};
/** Where the values of a flow come from, as one card (or, without `nodeId`, the whole flow) sees them. */
function sources(flow: Pick<Flow, 'nodes' | 'edges'>, names: KeyNames, nodeId?: string): Required<Pick<KeyNames, 'from' | 'example' | 'isNotInExample' | 'asSent'>> {
	const groups = valuesByCard(flow, nodeId), colors = cardColors(flow);
	const makers = (key: string) => {
		const exact = groups.filter(({ keys }) => keys.includes(key));
		return (exact.length ? exact : groups.filter(({ card, keys }) => (SENT_KEY.test(key) ? card.kind === 'trigger' && card.data.type === 'appCall' : keys.some((k) => k !== 'body' && (key.startsWith(`${k}.`) || key.startsWith(`${k}[`)))))).map(({ card }) => card);
	};
	const sent = groups.flatMap(({ card }) => (card.kind === 'trigger' && card.data.type === 'appCall' ? [exampleOf(card.data)] : []));
	const inExample = (key: string) => sent.map((values) => values[key] ?? (key in values ? null : wholeValue(key, values) ?? undefined)).find((value) => value !== undefined);
	return {
		from: (key) => {
			const cards = makers(key);
			return cards.length ? cards.map((card) => ({ card: card.id, color: colors[card.id], text: titleOf(card, names) })) : /^(state|shared)(\.|$)/.test(key) ? [ALWAYS] : [];
		},
		example: (key) => {
			const [card] = makers(key);
			if (card?.kind === 'trigger') return card.data.type === 'appCall' ? inExample(key) : triggerSchema(card.data.type, SAMPLE_TOKENS).find((row) => row.key === key)?.example;
			return card || !key.startsWith('state') ? undefined : SAMPLE_TOKENS[key] ?? wholeValue(key, SAMPLE_TOKENS) ?? undefined;
		},
		isNotInExample: (key) => sent.length > 0 && key.startsWith('body.') && inExample(key) === undefined,
		asSent: (name) => (sent.length && SENT_KEY.test(`body.${name}`) && (name.includes('.') || groups.every(({ card }) => card.kind !== 'trigger' || card.data.type === 'appCall')) ? `body.${name}` : undefined),
	};
}

/** For a text about a whole flow (a problem in it, the result of a test): all its When cards and own values. */
export const wholeFlow = (flow: Pick<Flow, 'nodes' | 'edges'> | undefined): KeyNames => {
	if (!flow) return PLAIN_NAMES;
	const plain = namesOf(flow.nodes.flatMap((n) => (n.kind === 'trigger' ? [n.data.type] : [])), ownNames(flow), foundNames(flow));
	return { ...plain, from: sources(flow, plain).from };
};

/** The names as one card of a flow has them: from the When cards before it, and the flow's own values. */
export function flowNames(flow: Pick<Flow, 'nodes' | 'edges'>): (nodeId: string) => KeyNames {
	const own = ownNames(flow), found = foundNames(flow);
	const known = knownKeyCheck(flow);
	const byNode = new Map<string, KeyNames>();
	return (nodeId) => {
		const before = byNode.get(nodeId);
		if (before) return before;
		const plain = namesOf(triggersBefore(flow, nodeId), own, found);
		const card = flow.nodes.find((n) => n.id === nodeId);
		// Secrets only go into web requests. A note fills nothing in.
		const secrets = card?.kind === 'action' && card.data.type === 'httpPost';
		let origins: ReturnType<typeof keyOrigins> | undefined;
		const from = sources(flow, plain, nodeId);
		const names: KeyNames = {
			...from,
			color: cardColors(flow)[nodeId],
			label: plain.label,
			about: (key) => (origins ??= keyOrigins(flow, nodeId))[key]?.meaning ?? (SENT_KEY.test(key) && key.includes('.') && /^[[{]/.test(String(from.example(key) ?? '')) ? `Everything in ${plain.label(key)}, as JSON` : plain.about(key)),
			known: (key) => card?.kind === 'note' || (key.startsWith('secret.') ? secrets : known(key)),
			list: (text) => listShown(flow, text),
			empty: (key) => alwaysEmpty(flow, nodeId, key),
			// As under Insert: all When cards' values while no card leads here.
			keyOf: (name) =>
				[...keysBefore(flow, nodeId), ...triggersBefore(flow, nodeId).flatMap((t) => TRIGGER_TOKENS[t] ?? []), ...Object.keys(SAMPLE_TOKENS).filter((key) => key.startsWith('state.'))].find((key) => plain.label(key).toLowerCase() === name.toLowerCase()),
		};
		byNode.set(nodeId, names);
		return names;
	};
}

const PARTS: Record<string, string> = { count: 'How many', statusCode: 'Status code' };
/** What another app sent or a site answered, folded as its JSON is. `all` = the key of all of it, its last row. */
export function valueTree(keys: string[], all: string, names: KeyNames): Pick<ValueGroup, 'rows' | 'groups'> {
	const root: ValueGroup = { name: '', hint: '', rows: [], groups: [] };
	const isPart = (key: string) => keys.some((other) => other.startsWith(`${key}.`));
	for (const key of keys) {
		if (key === all || isPart(key)) continue; // a list is its heading
		const path = key.split('.'), last = path.pop()!;
		let at = root;
		path.forEach((part, i) => {
			if (!i && part === all) return;
			const name = !i && part === 'query' ? 'In the address' : /^\d+$/.test(part) ? `Number ${part}` : part;
			at = at.groups.find((g) => g.name === name) ?? at.groups[at.groups.push({ name, hint: '', key: i || part !== 'query' ? path.slice(0, i + 1).join('.') : undefined, rows: [], groups: [] }) - 1];
		});
		at.rows.push({ key, name: PARTS[last] ?? (/^\d+$/.test(last) ? `Number ${last}` : last), label: names.label(key), about: names.about(key), value: names.example?.(key) });
	}
	if (keys.includes(all)) root.rows.push({ key: all, name: all === 'body' ? names.label(all) : 'Everything it answered', label: names.label(all), about: names.about(all), value: undefined });
	return { rows: root.rows, groups: root.groups };
}
/** Does what this card hands on have the shape of JSON? Then the key of all of it. */
export const treeKey = ({ data }: FlowNode): string | undefined => (data.type === 'appCall' ? 'body' : data.type === 'httpPost' ? data.key?.trim() : undefined);

/** "Percent", or "Percent, or 0" for {{percent ?? 0}}. */
const nameOf = (names: KeyNames, key: string, other?: string) => names.label(key) + (other === undefined ? '' : `, or ${other.trim() || 'nothing'}`);

const escapeHtml = (text: string) => text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** How a value looks: the dot of the card it comes from, a globe when it is always there, a lock, or that nothing fills it. */
export const valueClass = (names: KeyNames, key: string): string => {
	const [from] = names.known(key) ? names.from?.(key) ?? [] : [];
	return `value${key.startsWith('secret.') ? ' value-secret' : ''}${names.known(key) ? '' : ' value-unknown'}${from && (from.color || !from.card) ? ` value-from ${fromClass(from)}` : ''}`;
};
/** For a dot (or the globe) by itself: <span class="from {fromClass(from)}">. */
export const fromClass = (from: ValueFrom): string => (from.card ? DOTS[from.color! - 1] : 'from-always');
/** Written out: Tailwind leaves out what it doesn't find in the code. */
const DOTS = ['from-1', 'from-2', 'from-3', 'from-4', 'from-5', 'from-6'];

/**
 * A text as HTML, every {{key}} in it as a small label with its name (`.value` in app.css). For {@html …}.
 * `field` = for KeyField: there a label is a button, which every browser treats as one sign, like a picture.
 */
export const keyHtml = (text: string | null | undefined, names: KeyNames = PLAIN_NAMES, field = false): string => {
	const html = String(text ?? '')
		.split(KEY_RE)
		.map((part, i, parts) => {
			if (i % 3 === 0) return escapeHtml(part);
			if (i % 3 === 2) return ''; // what the key before it uses while it is empty
			const secret = part.startsWith('secret.');
			const about = secret ? 'A stored password, token or address' : names.about(part);
			const looks = `class="${valueClass(names, part)}"${about && !names.from ? ` title="${escapeHtml(about)}"` : ''}`;
			const name = escapeHtml(nameOf(names, part, parts[i + 1]));
			return field ? `<input type="button" tabindex="-1" ${looks} data-key="${escapeHtml(keyInside(part, parts[i + 1]))}" value="${name}">` : `<span ${looks}${names.from ? ` data-value="${escapeHtml(part)}"` : ''}>${name}</span>`;
		})
		.join('');
	// "Percent%" stays on one line.
	return field ? html : html.replace(/(<span class="value[^<]*<\/span>)([^\s\w<&]{1,3})/g, '<span class="whitespace-nowrap">$1$2</span>');
};

/** The same as plain words, for a message that can't show labels. */
export const keyWords = (text: string, names: KeyNames = PLAIN_NAMES): string => String(text ?? '').replace(KEY_RE, (_, key: string, other?: string) => nameOf(names, key, other));
