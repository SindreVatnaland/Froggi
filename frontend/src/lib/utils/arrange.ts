import { COL, ROW } from '../models/const';
import type { Layer } from '../models/types/overlay';
import { touch, type Box } from './grid';

// Several elements at once in the editor: which ones a frame takes, lining them up, another layer.
export type Boxes = Record<string, Box>;
export type Side = 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom';

/** The smallest box around all of these. */
export function around(boxes: Box[]): Box {
	const x = Math.min(...boxes.map((b) => b.x)), y = Math.min(...boxes.map((b) => b.y));
	return { x, y, w: Math.max(...boxes.map((b) => b.x + b.w)) - x, h: Math.max(...boxes.map((b) => b.y + b.h)) - y };
}

/** The frame from where the pointer went down to where it is now, not past the edges. */
export function frameOf(from: { x: number; y: number }, to: { x: number; y: number }): Box {
	const [x1, x2] = [from.x, to.x].map((x) => Math.min(COL, Math.max(0, x))).sort((a, b) => a - b);
	const [y1, y2] = [from.y, to.y].map((y) => Math.min(ROW, Math.max(0, y))).sort((a, b) => a - b);
	return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
}

/** All on one line, inside the place they have together. */
export function align(boxes: Boxes, to: Side): Boxes {
	const all = around(Object.values(boxes));
	const at = (b: Box): Partial<Box> => ({
		left: { x: all.x }, center: { x: all.x + Math.round((all.w - b.w) / 2) }, right: { x: all.x + all.w - b.w },
		top: { y: all.y }, middle: { y: all.y + Math.round((all.h - b.h) / 2) }, bottom: { y: all.y + all.h - b.h },
	})[to];
	return Object.fromEntries(Object.entries(boxes).map(([id, b]) => [id, { ...b, ...at(b) }]));
}

/** The same whole number of units between each two. The first one stays, the last one comes a little closer where it doesn't divide. */
export function equalGaps(boxes: Boxes, axis: 'x' | 'y'): Boxes {
	const size = axis === 'x' ? 'w' : 'h';
	const order = Object.entries(boxes).sort(([, a], [, b]) => a[axis] + a[size] / 2 - b[axis] - b[size] / 2);
	const all = around(Object.values(boxes));
	const gap = Math.trunc((all[size] - order.reduce((sum, [, b]) => sum + b[size], 0)) / Math.max(1, order.length - 1));
	let next = all[axis];
	return Object.fromEntries(order.map(([id, b]) => {
		const at = next;
		next += b[size] + gap;
		return [id, { ...b, [axis]: at }];
	}));
}

/** Two of these on the same layer would lie on each other, and didn't before. */
export const collide = (layers: Layer[], boxes: Boxes): boolean =>
	layers.some(({ items }) => {
		const mine = items.filter(({ id }) => boxes[id]);
		return mine.some((a, i) => mine.slice(i + 1).some((b) => touch(boxes[a.id], boxes[b.id]) && !touch(a[COL], b[COL])));
	});

/** The moved ones that come onto an element of their layer that stays: Froggi puts each on a layer above (ontoFreeLayers). */
export const inTheWay = (layers: Layer[], boxes: Boxes): string[] =>
	layers.flatMap(({ items }) => items.filter((a) => boxes[a.id] && items.some((b) => !boxes[b.id] && touch(boxes[a.id], b[COL]) && !touch(a[COL], b[COL]))).map(({ id }) => id));

/** Is there room on that layer for all of them, each at its place? 'new': they only have to fit together. */
export function fitsOn(layers: Layer[], ids: string[], to: number | 'new'): boolean {
	const mine = layers.flatMap(({ items }, index) => items.filter(({ id }) => ids.includes(id)).map((item) => ({ item, index })));
	const others = to === 'new' ? [] : layers[to].items.filter(({ id }) => !ids.includes(id));
	return mine.every(({ item, index }, i) =>
		(index === to || !others.some((other) => touch(item[COL], other[COL]))) &&
		!mine.slice(i + 1).some((other) => other.index !== index && touch(item[COL], other.item[COL])));
}

/** They keep their places, on another layer. A new one lies right above the highest they were on. */
export function toLayer(layers: Layer[], ids: string[], to: number | 'new'): Layer[] {
	const moved = layers.flatMap(({ items }) => items.filter(({ id }) => ids.includes(id)));
	const highest = layers.findIndex(({ items }) => items.some(({ id }) => ids.includes(id)));
	const rest = layers.map((layer, i) => {
		const items = layer.items.filter(({ id }) => !ids.includes(id));
		return i === to ? { ...layer, items: [...items, ...moved] } : items.length === layer.items.length ? layer : { ...layer, items };
	});
	if (to === 'new') rest.splice(highest, 0, { id: undefined, index: highest, items: moved, preview: true, title: undefined } as unknown as Layer);
	return rest;
}
