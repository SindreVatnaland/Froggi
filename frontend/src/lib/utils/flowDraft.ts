import type { Flow, FlowEdge, FlowNode } from '../models/types/flow';

/** What an AI did to a flow that isn't saved yet: one Undo takes all of it back. */
export interface AiChange {
	/** "Claude" */
	by: string;
	/** The cards it added or changed. */
	cards: string[];
	/** How many it took away. */
	removed: number;
	/** The flow without and with what the AI did. */
	before: Flow;
	after: Flow;
}

/** What the person has on the canvas of a flow and didn't save. Froggi keeps it (flowService.drafts), and an AI works on it. */
export interface FlowDraft {
	flow: Flow;
	/** The saved flow it was made from (`flowText`): another one by now = it was saved somewhere else meanwhile. */
	base: string;
	ai?: AiChange;
}

/** The same settings, however they are written: a card fills in its fields as it opens (a number as text, an empty name). */
const tidy = (value: unknown): unknown => {
	if (typeof value === 'number') return String(value);
	if (!value || typeof value !== 'object') return value === '' || value === null ? undefined : value;
	const found = Array.isArray(value) ? value.map(tidy) : Object.fromEntries(Object.keys(value).sort().map((key) => [key, tidy((value as Record<string, unknown>)[key])] as const).filter(([, v]) => v !== undefined));
	return Object.keys(found).length ? found : undefined;
};
/** Not the names in an answer: a test writes those, nobody edits them. */
const cardText = ({ kind, data }: FlowNode) => JSON.stringify([kind, tidy({ ...data, answer: undefined })]);
const same = (a?: FlowNode, b?: FlowNode) => (a && b ? cardText(a) === cardText(b) : a === b);
export const sameCard = (a: FlowNode, b: FlowNode) => same(a, b);
const place = ({ position }: FlowNode) => `${Math.round(position.x)},${Math.round(position.y)}`;
const lineOf = (e: FlowEdge) => `${e.source}>${e.target}>${e.sourceHandle === 'true' ? '' : (e.sourceHandle ?? '')}`;

/** What counts as an edit: name, on or off, cards, where they stand, and lines. */
export const flowText = (f: Flow | undefined): string => (f ? JSON.stringify([f.name.trim(), !!f.enabled, f.nodes.map((n) => [n.id, cardText(n), place(n)]).sort(), f.edges.map(lineOf).sort()]) : '');

/** What a run is about: cards and lines, wherever they stand, on or off. */
export const wayText = (f: Flow | undefined): string => (f ? JSON.stringify([f.nodes.filter((n) => n.kind !== 'note').map((n) => [n.id, cardText(n)]).sort(), f.edges.map(lineOf).sort()]) : '');

export interface Merged {
	flow: Flow;
	/** The cards `theirs` added or changed, and how many it took away. */
	cards: string[];
	removed: number;
	/** The cards both changed: `mine` stayed. */
	kept: string[];
}

/** Two versions of a flow made from the same `base`, card by card and line by line. What both changed stays as it is in `mine`. */
export function mergeFlow(base: Flow, theirs: Flow, mine: Flow): Merged {
	const byId = (f: Flow) => new Map(f.nodes.map((n) => [n.id, n]));
	const was = byId(base), other = byId(theirs), own = byId(mine);
	const cards: string[] = [], kept: string[] = [], nodes: FlowNode[] = [];
	let removed = 0;
	for (const id of new Set([...own.keys(), ...other.keys(), ...was.keys()])) {
		const b = was.get(id), t = other.get(id), m = own.get(id);
		let card = m;
		if (!same(b, t) && !same(t, m)) {
			if (!same(b, m)) kept.push(id);
			else if (t) cards.push(id), (card = m ? { ...t, position: m.position } : t);
			else removed++, (card = undefined);
		}
		if (card && b && t && m && place(b) !== place(t) && place(b) === place(m)) card = { ...card, position: t.position };
		if (card) nodes.push(card);
	}
	const lines = (f: Flow) => new Map(f.edges.map((e) => [lineOf(e), e]));
	const wasLines = lines(base), otherLines = lines(theirs), ownLines = lines(mine);
	// A card that stayed although `theirs` took it away keeps its lines.
	const stays = (e: FlowEdge) => [e.source, e.target].some((id) => kept.includes(id) && !other.has(id));
	const edges = mine.edges.filter((e) => otherLines.has(lineOf(e)) || !wasLines.has(lineOf(e)) || stays(e));
	for (const [line, edge] of otherLines) {
		if (wasLines.has(line) || ownLines.has(line)) continue;
		edges.push(edges.some((e) => e.id === edge.id) ? { ...edge, id: line } : edge);
	}
	const pick = <K extends 'name' | 'enabled' | 'aiNote'>(key: K): Flow[K] => (theirs[key] !== base[key] && mine[key] === base[key] ? theirs[key] : mine[key]);
	const there = new Set(nodes.map((n) => n.id));
	return { flow: { ...mine, name: pick('name'), enabled: pick('enabled'), aiNote: pick('aiNote'), nodes, edges: edges.filter((e) => there.has(e.source) && there.has(e.target)) }, cards, removed, kept };
}

/** The AI changed it again: one Undo takes back both times, and leaves what the person did in between. */
export function aiChange(before: AiChange | undefined, mine: Flow, { flow, cards, removed }: Merged, by: string): AiChange {
	const there = new Set(flow.nodes.map((n) => n.id));
	return {
		by,
		cards: [...new Set([...(before?.cards ?? []), ...cards])].filter((id) => there.has(id)),
		removed: (before?.removed ?? 0) + removed,
		before: before ? mergeFlow(before.after, before.before, mine).flow : mine,
		after: flow,
	};
}
export const withoutAi = (now: Flow, ai: AiChange): Flow => mergeFlow(ai.after, ai.before, now).flow;

type Box = Pick<DOMRect, 'left' | 'right' | 'top' | 'bottom'>;
/** Is one of these cards in the picture? Its middle has to be: a corner says nothing. */
export const isSeen = (view: Box, cards: Box[]): boolean =>
	cards.some((c) => (c.left + c.right) / 2 > view.left && (c.left + c.right) / 2 < view.right && (c.top + c.bottom) / 2 > view.top && (c.top + c.bottom) / 2 < view.bottom);

/** "Claude changed 2 cards" */
export const aiChangeWords = ({ by, cards, removed }: AiChange): string => {
	const count = cards.length + removed;
	return `${by} changed ${count ? `${count} card${count === 1 ? '' : 's'}` : 'this flow'}`;
};
