import { COL, MIN, ROW } from '../models/const';
import type { GridContentItem, GridContentItemConfig } from '../models/types/overlay';

// Where the elements of a layer stand, in whole units of the grid. Two of them never overlap.
export type Box = Pick<GridContentItemConfig, 'x' | 'y' | 'w' | 'h'>;

/** What every element has stored about its box, for a new one in the corner. */
export const newBox = (size: Pick<Box, 'w' | 'h'>): GridContentItemConfig =>
	({ fixed: false, resizable: true, draggable: true, customDragger: false, customResizer: false, min: { w: MIN, h: MIN }, max: { y: COL - MIN, h: COL + 1 }, x: 0, y: 0, ...size }) as GridContentItemConfig;

/** CSS for an element's place on a board of any size. */
export const placeOf = ({ x, y, w, h }: Box) => `left:${(x / COL) * 100}%;top:${(y / ROW) * 100}%;width:${(w / COL) * 100}%;height:${(h / ROW) * 100}%`;

const touch = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** The first free place, row by row from the top left. None: below everything. */
export function freePlace({ w, h }: Pick<Box, 'w' | 'h'>, items: Pick<GridContentItem, typeof COL>[]): Pick<Box, 'x' | 'y'> {
	const taken = items.map((i) => i[COL]);
	const rows = Math.max(1, ...taken.map((b) => b.y + b.h));
	for (let y = 0; y < rows; y++)
		for (let x = 0; x <= COL - Math.min(COL, w); x++) {
			const inTheWay = taken.find((b) => touch({ x, y, w, h }, b));
			if (!inTheWay) return { x, y };
			x = inTheWay.x + inTheWay.w - 1; // nothing fits before its right side
		}
	return { x: 0, y: rows };
}

/** The layer with one element's box changed. What would lie under it moves to the next free place. */
export function makeRoom<T extends Pick<GridContentItem, typeof COL | 'id'>>(items: T[], id: string, box: Box): T[] {
	const isUnder = (i: T) => i.id !== id && touch(i[COL], box);
	const put = (i: T, to: Partial<Box>): T => ({ ...i, [COL]: { ...i[COL], ...to } });
	const settled = items.filter((i) => !isUnder(i)).map((i) => (i.id === id ? put(i, box) : i));
	return items.map((i) => {
		if (i.id === id) return put(i, box);
		if (!isUnder(i)) return i;
		const moved = put(i, freePlace(i[COL], settled));
		settled.push(moved);
		return moved;
	});
}
