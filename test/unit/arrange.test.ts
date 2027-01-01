import { align, around, collide, equalGaps, fitsOn, frameOf, inTheWay, toLayer } from '../../frontend/src/lib/utils/arrange';
import { COL } from '../../frontend/src/lib/models/const';
import { touch } from '../../frontend/src/lib/utils/grid';
import type { Layer } from '../../frontend/src/lib/models/types/overlay';

const box = (x: number, y: number, w = 20, h = 10) => ({ x, y, w, h });
const layers = (...all: Record<string, ReturnType<typeof box>>[]) => all.map((items, index) => ({ id: index + 1, index, items: Object.entries(items).map(([id, b]) => ({ id, [COL]: b })) })) as unknown as Layer[];
const names = (all: Layer[]) => all.map(({ items }) => items.map(({ id }) => id).join(''));

describe('the frame', () => {
	it('is the same in every direction, ends at the edges and takes what it touches', () => {
		expect([frameOf({ x: 30, y: 40 }, { x: 10, y: 5 }), frameOf({ x: -9, y: 280 }, { x: 600, y: 400 })]).toEqual([box(10, 5, 20, 35), box(0, 280, 512, 8)]);
		const frame = frameOf({ x: 0, y: 0 }, { x: 25.5, y: 15 });
		expect([box(25, 14), box(26, 0), box(0, 15)].map((b) => touch(frame, b))).toEqual([true, false, false]);
	});
});

describe('lining up', () => {
	const three = { a: box(10, 0), b: box(100, 30, 40, 20), c: box(61, 90, 30, 11) };
	const xs = (boxes: Record<string, { x: number }>) => Object.values(boxes).map((b) => b.x), ys = (boxes: Record<string, { y: number }>) => Object.values(boxes).map((b) => b.y);
	it('on each of the six lines, inside the place they have', () => {
		expect([xs(align(three, 'left')), xs(align(three, 'center')), xs(align(three, 'right'))]).toEqual([[10, 10, 10], [65, 55, 60], [120, 100, 110]]);
		expect([ys(align(three, 'top')), ys(align(three, 'middle')), ys(align(three, 'bottom'))]).toEqual([[0, 0, 0], [46, 41, 45], [91, 81, 90]]);
		expect(ys(align(three, 'left'))).toEqual(ys(three));
	});
	it('the gaps are the same, the first stays and nothing grows', () => {
		const even = equalGaps(three, 'x');
		expect([even.a.x, even.c.x, even.b.x]).toEqual([10, 50, 100]); // 20 between each
		const odd = equalGaps({ a: box(0, 0), b: box(25, 0), c: box(75, 0), d: box(101, 0) }, 'x');
		expect(xs(odd)).toEqual([0, 33, 66, 99]); // 41 between three gaps: 13, the last comes closer
		expect(around(Object.values(equalGaps({ a: box(0, 0), b: box(5, 0), c: box(10, 0) }, 'x')))).toEqual(box(0, 0, 30));
	});
	it('tells when two of them would lie on each other, only on the same layer', () => {
		const row = { a: box(0, 0), b: box(50, 0) };
		expect([collide(layers(row), align(row, 'left')), collide(layers({ a: row.a }, { b: row.b }), align(row, 'left')), collide(layers(row), align(row, 'top'))]).toEqual([true, false, false]);
	});
});

describe('another layer', () => {
	const scene = layers({ a: box(0, 0), x: box(100, 0) }, { b: box(0, 20), c: box(10, 5) }, {});
	it('only where there is room for all of them', () => {
		expect([fitsOn(scene, ['a', 'b'], 2), fitsOn(scene, ['a', 'c'], 2), fitsOn(scene, ['b'], 0), fitsOn(scene, ['c'], 0), fitsOn(scene, ['a', 'x'], 1), fitsOn(scene, ['a', 'b'], 'new'), fitsOn(scene, ['a', 'c'], 'new')]).toEqual([true, false, true, false, false, true, false]);
	});
	it('they go there together, a new one lies above the highest of them', () => {
		expect([names(toLayer(scene, ['a', 'b'], 2)), names(toLayer(scene, ['a', 'b'], 'new')), names(toLayer(scene, ['b', 'c'], 'new'))]).toEqual([['x', 'c', 'ab'], ['ab', 'x', 'c', ''], ['ax', 'bc', '', '']]);
		expect(names(scene)).toEqual(['ax', 'bc', '']);
	});
	it('says which of the moved ones come onto one that stays', () => {
		expect([inTheWay(scene, { a: box(95, 0) }), inTheWay(scene, { a: box(95, 0), x: box(195, 0) }), inTheWay(scene, { b: box(95, 0) })]).toEqual([['a'], [], []]);
	});
});
