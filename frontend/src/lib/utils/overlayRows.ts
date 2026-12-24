import { cloneDeep } from 'lodash';
import { COL, ROW } from '../models/const';
import { VisibilityOption } from '../models/types/animationOption';
import type { ElementPayload, GridContentItem, Layer } from '../models/types/overlay';
import { rowMeaning } from './tournament';

// A list on an overlay is made of ordinary elements: everything with the same payload.row is one line of it, on whatever
// layers. This changes how many lines there are.

/** start.gg's lists only know their first 32. */
export const MAX_ROWS = 32;
/** Between two columns. */
const GAP = 8;

/** The list an element is a line of ('' = none). A box is one of the top players' when it waits for its row to be filled. */
export const listOf = (item: { elementId: number; data?: { visibility?: Pick<ElementPayload['visibility'], 'selectedOptions'> } }): string =>
	rowMeaning(item.elementId) || (item.data?.visibility?.selectedOptions?.some((group) => group[VisibilityOption.StartggRowFilled]) ? '1 is the best' : '');
const rowOf = (item: GridContentItem) => item.data.row ?? 1;

/** Where the lines stand now. A line's place is that of the element every line has. */
function standing(items: GridContentItem[]) {
	const rows = [...new Set(items.map(rowOf))].sort((a, b) => a - b);
	const lines = rows.map((row) => items.filter((item) => rowOf(item) === row));
	const last = lines[lines.length - 1];
	const same = (last.find((item) => rowMeaning(item.elementId)) ?? last[0]).elementId;
	const at = lines.map((line) => (line.find((item) => item.elementId === same) ?? line[0])[COL]);
	const left = Math.min(...items.map((i) => i[COL].x)), right = Math.max(...items.map((i) => i[COL].x + i[COL].w));
	const top = Math.min(...items.map((i) => i[COL].y)), bottom = Math.max(...items.map((i) => i[COL].y + i[COL].h));
	/** The upper left corner of each line. */
	const corners = at.map(({ x, y }) => ({ x: x - at[0].x + left, y: y - at[0].y + top }));
	const starts = corners.filter((corner, i) => !i || corner.y <= corners[i - 1].y); // back at the top = the next column
	const each = starts[1] ? corners.indexOf(starts[1]) : lines.length;
	const pitch = each > 1 ? (corners[each - 1].y - top) / (each - 1) : bottom - top;
	const high = Math.min(pitch, bottom - corners[each - 1].y);
	return { rows, lines, corners, starts, pitch, high, left, top, width: right - starts[starts.length - 1].x, all: { w: right - left, h: bottom - top } };
}

/** How many lines and columns the list has that this element is in. */
export function rowsOf(layers: Layer[], list: string) {
	const items = layers.flatMap((layer) => layer.items).filter((item) => listOf(item) === list);
	if (!list || !items.length) return null;
	const { rows, starts } = standing(items);
	return { rows: rows.length, columns: starts.length };
}

/**
 * The same list with this many lines. It keeps its place: the lines get lower or higher, and narrower when there are more columns. New
 * lines are copies of the last one (`copy` gives an element its own id and files), so a first place that looks different stays the only one.
 * A list of one line grows downwards.
 */
export function withRows(layers: Layer[], list: string, count: number, columns: number | undefined, copy: (item: GridContentItem) => GridContentItem): Layer[] {
	const now = standing(layers.flatMap((layer) => layer.items).filter((item) => listOf(item) === list));
	const across = Math.min(columns ?? now.starts.length, count), each = Math.ceil(count / across);
	const one = now.lines.length === 1;
	const w = one ? Math.min(COL - now.left, across * now.width + (across - 1) * GAP) : now.all.w;
	const h = one ? Math.min(ROW - now.top, each * now.all.h) : now.all.h;
	const kept = across === now.starts.length;
	const width = kept ? now.width : (w - (across - 1) * GAP) / across;
	const between = now.pitch - now.high, gap = Math.min(between, h / each / 4), pitch = (h + gap) / each;
	const scale = { x: width / now.width, y: (pitch - gap) / now.high };

	/** The element, moved with its line to where line `row` belongs now. */
	const place = (item: GridContentItem, line: number, row: number): GridContentItem => {
		const from = now.corners[line], column = Math.floor(row / each);
		const x = kept ? now.starts[column].x : now.left + column * (width + GAP), y = now.top + (row % each) * pitch;
		const box = item[COL];
		// Every line gets the same sizes, and rounding down never makes two elements overlap.
		const down = (n: number) => Math.floor(n + 1e-6);
		const bx = down(x) + down((box.x - from.x) * scale.x), by = down(y) + down((box.y - from.y) * scale.y);
		const bw = Math.max(1, down(box.w * scale.x)), bh = Math.max(1, Math.min(down(box.h * scale.y), ROW - by)); // a first line that is higher than the others
		return { ...item, [COL]: { ...box, x: bx, y: by, w: bw, h: bh }, data: { ...item.data, row: row + 1 } };
	};
	const last = now.lines.length - 1;
	/** A new line's elements by the ones they are copies of. What watches another element of the line watches the copy. */
	const added = Array.from({ length: Math.max(0, count - now.lines.length) }, (_, i) => {
		const line = now.lines[last].map((item) => ({ from: item.id, made: copy(cloneDeep(item)) }));
		return new Map(
			line.map(({ from, made }) => {
				const data = line.reduce((text, other) => text.split(other.from).join(other.made.id), JSON.stringify(made.data));
				return [from, place({ ...made, data: JSON.parse(data) }, last, now.lines.length + i)];
			}),
		);
	});
	return layers.map((layer) => ({
		...layer,
		items: [
			...layer.items.flatMap((item) => {
				if (listOf(item) !== list) return [item];
				const line = now.rows.indexOf(rowOf(item));
				return line < count ? [place(item, line, line)] : [];
			}),
			...added.flatMap((line) => layer.items.flatMap((item) => line.get(item.id) ?? [])),
		],
	}));
}
