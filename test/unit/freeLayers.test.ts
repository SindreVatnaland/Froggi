import { dropEmptied, ontoFreeLayers } from '../../electron/utils/overlayHandler';
import type { Scene } from '../../frontend/src/lib/models/types/overlay';

type Item = [id: string, x: number, y: number, w?: number, h?: number];
const scene = (...layers: Item[][]) => ({ layers: layers.map((items, index) => ({ id: index + 1, index, preview: true, items: items.map(([id, x, y, w = 40, h = 20]) => ({ id, elementId: 1000, data: {}, 512: { x, y, w, h } })) })) }) as unknown as Scene;
const seen = (s: Scene) => s.layers.map((l) => l.items.map((i) => `${i.id}@${i[512].x},${i[512].y}`).join(' '));

describe('An element that is moved onto another one: the other stays, the moved one goes to a free layer', () => {
	it('on top of all: a layer of its own', () => {
		const now = scene([['name', 10, 10], ['score', 20, 15]]);
		expect(ontoFreeLayers(now, scene([['name', 10, 10], ['score', 100, 10]]))).toBe(true);
		expect(seen(now)).toEqual(['score@20,15', 'name@10,10']);
	});

	it('the nearest layer above with room there, not one that is hidden or taken', () => {
		const before = scene([['far', 200, 10]], [['taken', 15, 12]], [['name', 10, 10], ['score', 100, 10]]);
		const now = scene([['far', 200, 10]], [['taken', 15, 12]], [['name', 10, 10], ['score', 20, 15]]);
		expect(ontoFreeLayers(now, before)).toBe(true);
		expect(seen(now)).toEqual(['far@200,10 score@20,15', 'taken@15,12', 'name@10,10']);
		const hidden = scene([['far', 200, 10]], [['name', 10, 10], ['score', 20, 15]]);
		hidden.layers[0].preview = false;
		ontoFreeLayers(hidden, scene([['far', 200, 10]], [['name', 10, 10], ['score', 100, 10]]));
		expect(seen(hidden)).toEqual(['far@200,10', 'score@20,15', 'name@10,10']);
	});

	it('made larger until it touches two: one step, both stay', () => {
		const now = scene([['a', 0, 0], ['b', 60, 0], ['wide', 0, 10, 200, 20]]);
		expect(ontoFreeLayers(now, scene([['a', 0, 0], ['b', 60, 0], ['wide', 0, 40, 200, 20]]))).toBe(true);
		expect(seen(now)).toEqual(['wide@0,10', 'a@0,0 b@60,0']);
	});

	it('an old overlap stays as it is, and two that moved at once are nobody’s guess', () => {
		const old = () => scene([['a', 0, 0], ['b', 10, 10], ['c', 200, 0]]);
		const now = old();
		now.layers[0].items[2][512].x = 210;
		expect([ontoFreeLayers(now, old()), now.layers.length]).toEqual([true, 1]);
		expect(ontoFreeLayers(scene([['a', 5, 0], ['b', 10, 10]]), scene([['a', 100, 0], ['b', 200, 10]]))).toBe(false);
	});

	it('a layer that is empty after the move goes; a named one, one that was empty before and the last one stay', () => {
		const after = (change: (s: Scene) => void, before: Scene) => { const now = structuredClone(before); change(now); dropEmptied(now, before); return seen(now); };
		const up = (s: Scene) => void s.layers[0].items.push(...s.layers[1].items.splice(0));
		expect(after(up, scene([['a', 0, 0]], [['b', 100, 0]], []))).toEqual(['a@0,0 b@100,0', '']);
		expect(after((s) => { up(s); s.layers[1].title = 'Names'; }, scene([['a', 0, 0]], [['b', 100, 0]]))).toEqual(['a@0,0 b@100,0', '']);
		expect(after((s) => void s.layers[1].items.splice(0), scene([['a', 0, 0]], [['b', 100, 0]]))).toEqual(['a@0,0', '']); // deleted, not moved
	});
});
