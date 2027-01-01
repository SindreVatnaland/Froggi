import { cloneDeep } from 'lodash';
import { COL } from '../../frontend/src/lib/models/const';
import { LiveStatsScene } from '../../frontend/src/lib/models/enum';
import type { Overlay, Scene } from '../../frontend/src/lib/models/types/overlay';
import { heard, heardAll, sending } from '../../frontend/src/lib/utils/heardScenes';
import { ontoNewest } from '../../frontend/src/lib/utils/sceneMerge';

const LIVE = LiveStatsScene.Menu;
const scene = (...layers: [id: number | undefined, ...items: [string, number][]][]) =>
	({ id: 1, active: true, layers: layers.map(([id, ...items]) => ({ id, index: 0, preview: true, title: null, items: items.map(([name, x]) => ({ id: name, elementId: 1, data: {}, [COL]: { x, y: 0, w: 20, h: 20 } })) })) }) as unknown as Scene;
const seen = ({ layers }: Scene) => layers.map(({ id, items }) => `${id ?? 'new'}: ${items.map((i) => `${i.id}@${i[COL].x}`).join(' ')}`);

describe('The editor and an AI change a scene at the same time', () => {
	it('a dragged element stays where it was let go while the AI\'s earlier steps come in, and after the answer Froggi\'s version counts', () => {
		const had = scene([1, ['nova', 0], ['kite', 50]]);
		heardAll({ one: { [LIVE]: had } as Overlay });
		const mine = scene([1, ['nova', 200], ['kite', 50]]), [base, sent] = sending('one', LIVE, mine);
		expect(base).toBe(had);
		const first = scene([2, ['echo', 90]], [1, ['nova', 0], ['kite', 80]]); // the AI's, from before
		expect(seen(heard('one', LIVE, first))).toEqual(['2: echo@90', '1: nova@200 kite@80']);
		expect(seen(heardAll({ one: { [LIVE]: first } as Overlay }).one[LIVE])).toEqual(['2: echo@90', '1: nova@200 kite@80']);
		// A second change before the answer, back to where it was: that one counts too.
		const back = sending('one', LIVE, scene([2, ['echo', 90]], [1, ['nova', 0], ['kite', 80]]));
		expect(seen(back[0]!)).toEqual(['2: echo@90', '1: nova@200 kite@80']);
		expect(seen(heard('one', LIVE, scene([2, ['echo', 90]], [1, ['nova', 200], ['kite', 80]]), sent))[1]).toBe('1: nova@0 kite@80');
		const last = scene([1, ['nova', 7]]);
		expect(heard('one', LIVE, last, back[1])).toBe(last);
	});

	it('only what the person did is done to the newest version, by id', () => {
		const had = scene([1, ['nova', 0], ['kite', 50]], [2, ['echo', 90]]);
		expect(ontoNewest(had, cloneDeep(had), had)).toEqual(had);
		// To another layer, whose number is another one now; and to one that is gone: it stays where it is.
		const moved = scene([1, ['kite', 50]], [2, ['echo', 90], ['nova', 0]]);
		expect(seen(ontoNewest(had, moved, scene([3, ['moss', 5]], [2, ['echo', 91]], [1, ['nova', 0], ['kite', 50]])))).toEqual(['3: moss@5', '2: echo@91 nova@0', '1: kite@50']);
		expect(seen(ontoNewest(had, moved, scene([1, ['nova', 0], ['kite', 50], ['echo', 90]])))).toEqual(['1: nova@0 kite@50 echo@90']);
		// New on a layer that is gone, a name that was taken away, a setting of the scene.
		const more = scene([1, ['nova', 0], ['kite', 50]], [2, ['echo', 90], ['moss', 120]]);
		more.active = false;
		had.layers[0].title = 'Names';
		const now = scene([1, ['nova', 0], ['kite', 50], ['echo', 90]]);
		now.layers[0].title = 'Names';
		const done = ontoNewest(had, more, now);
		expect([seen(done), done.active, done.layers[0].title]).toEqual([['1: nova@0 kite@50 echo@90 moss@120'], false, null]);
	});
});
