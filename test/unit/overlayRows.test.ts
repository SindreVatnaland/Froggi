import { cloneDeep } from 'lodash';
import { COL } from '../../frontend/src/lib/models/const';
import { CustomElement } from '../../frontend/src/lib/models/constants/customElement';
import type { GridContentItem, Layer } from '../../frontend/src/lib/models/types/overlay';
import { layerOverlaps } from '../../frontend/src/lib/utils/overlayWarnings';
import { listOf, rowsOf, withRows } from '../../frontend/src/lib/utils/overlayRows';

const BEST = '1 is the best';
const el = (elementId: number, row: number | undefined, x: number, y: number, w: number, h: number, more = {}): GridContentItem =>
	({ id: `${elementId}-${row}`, elementId, [COL]: { x, y, w, h }, data: { row, visibility: { selectedOptions: [] }, ...more } }) as never;
const plate = (row: number, x: number, y: number, w: number, h: number) => el(CustomElement.CustomBox, row, x, y, w, h, { visibility: { selectedOptions: [{ 'start.gg Row Filled': 1 }] } });
/** A title, and a list of `n` lines of 30 in a pitch of 34. Its first line has a plate of its own that is one higher. */
const list = (n: number): Layer[] =>
	[
		{ items: Array.from({ length: n }, (_, i) => [el(CustomElement.TournamentStandingsPlace, i + 1, 12, 15 + i * 34, 30, 20), el(CustomElement.TournamentStandingsName, i + 1, 50, 15 + i * 34, 100, 20)]).flat() },
		{ items: [...Array.from({ length: n }, (_, i) => plate(i + 1, 10, 10 + i * 34, 200, 30)), el(CustomElement.TournamentName, undefined, 300, 0, 100, 20)] },
	] as never;
let made = 0;
const copy = (item: GridContentItem) => ({ ...cloneDeep(item), id: `new${++made}` });
const boxes = (layers: Layer[], id: number) => layers.flatMap((l) => l.items).filter((i) => i.elementId === id).map((i) => [i.data.row, i[COL].x, i[COL].y, i[COL].w, i[COL].h]);

describe('the lines of a list', () => {
	it('a list is its start.gg elements and what waits for the same row', () => {
		expect(listOf(el(CustomElement.TournamentStandingsSeed, 3, 0, 0, 1, 1))).toBe(BEST);
		expect(listOf(el(CustomElement.TournamentEarlierSetRound, 1, 0, 0, 1, 1))).toBe('1 is the latest');
		expect(listOf(plate(1, 0, 0, 1, 1))).toBe(BEST);
		expect(listOf(el(CustomElement.CustomBox, 2, 0, 0, 1, 1))).toBe('');
		expect(rowsOf(list(8), BEST)).toEqual({ rows: 8, columns: 1 });
		expect(rowsOf(list(8), '1 is the latest')).toBeNull();
	});

	it('the same number changes nothing', () => expect(withRows(list(8), BEST, 8, undefined, copy).map((l) => l.items.map((i) => i[COL]))).toEqual(list(8).map((l) => l.items.map((i) => i[COL]))));

	it('8 to 16 in two columns: 1 to 8 left, 9 to 16 right, in the place the list had, and back', () => {
		const wide = withRows(list(8), BEST, 16, 2, copy), plates = boxes(wide, CustomElement.CustomBox);
		expect(plates.map(([row]) => row)).toEqual(Array.from({ length: 16 }, (_, i) => i + 1));
		expect(plates[0]).toEqual([1, 10, 10, 96, 30]);
		expect(plates[7]).toEqual([8, 10, 248, 96, 30]);
		expect(plates[8]).toEqual([9, 114, 10, 96, 30]);
		expect(plates[15]).toEqual([16, 114, 248, 96, 30]);
		expect(layerOverlaps({ layers: wide } as never).size).toBe(0);
		expect(new Set(wide.flatMap((l) => l.items.map((i) => i.id))).size).toBe(16 * 3 + 1);
		expect(boxes(wide, CustomElement.TournamentName)).toEqual([[undefined, 300, 0, 100, 20]]);
		expect(rowsOf(wide, BEST)).toEqual({ rows: 16, columns: 2 });
		const back = withRows(wide, BEST, 8, 1, copy);
		for (const id of [CustomElement.CustomBox, CustomElement.TournamentStandingsName]) boxes(back, id).forEach((box, i) => box.forEach((n, k) => expect(Math.abs(Number(n) - Number(boxes(list(8), id)[i][k]))).toBeLessThanOrEqual(2)));
	});

	it('more lines in one column get lower, fewer higher: the list ends where it ended', () => {
		for (const count of [3, 4, 5, 12, 16]) {
			const plates = boxes(withRows(list(8), BEST, count, undefined, copy), CustomElement.CustomBox), [, , y, , h] = plates[count - 1] as number[];
			expect(plates).toHaveLength(count);
			expect(new Set(plates.map((p) => p[4])).size).toBe(1);
			expect(Math.abs(y + h - 278)).toBeLessThanOrEqual(3);
		}
	});

	it('columns that stand apart stay where they are: beside the game', () => {
		const beside = [{ items: [1, 2, 3, 4].flatMap((row) => plate(row, row < 3 ? 0 : 448, row % 2 ? 40 : 160, 64, 116)) }] as never;
		expect(rowsOf(beside, BEST)).toEqual({ rows: 4, columns: 2 });
		expect(boxes(withRows(beside, BEST, 8, undefined, copy), CustomElement.CustomBox).map(([row, x, , w]) => [row, x, w])).toEqual([1, 2, 3, 4, 5, 6, 7, 8].map((row) => [row, row < 5 ? 0 : 448, 64]));
	});

	it('one line grows downwards, as high as it is, and stays in the picture', () => {
		expect(boxes(withRows(list(1), BEST, 4, undefined, copy), CustomElement.CustomBox)).toEqual([1, 2, 3, 4].map((row) => [row, 10, 10 + (row - 1) * 30, 200, 30]));
		const [, , y, , h] = boxes(withRows(list(1), BEST, 16, undefined, copy), CustomElement.CustomBox)[15] as number[];
		expect(Math.abs(y + h - 287)).toBeLessThanOrEqual(1);
		expect(boxes(withRows(list(1), BEST, 4, 2, copy), CustomElement.CustomBox).map(([, x, , w]) => [x, w])).toEqual([[10, 200], [10, 200], [218, 200], [218, 200]]);
	});

	it('new lines look like the last one, and an element that watches another one of its line watches the new one', () => {
		const layers = list(2);
		const [, , place, name] = layers[0].items;
		Object.assign(name.data, { css: { color: 'red' }, animationTrigger: { elementTriggers: [{ source: place.id, when: 'change' }] } });
		const line = withRows(layers, BEST, 3, undefined, copy)[0].items.filter((i) => i.data.row === 3);
		expect(line[1].data).toMatchObject({ css: { color: 'red' }, animationTrigger: { elementTriggers: [{ source: line[0].id }] } });
	});
});
