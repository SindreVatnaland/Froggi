import "reflect-metadata";
import fs from 'fs';
import path from 'path';
import { fillOverlayDefaults, uniqueItemIds } from '../../electron/utils/overlayHandler';
import { LiveStatsScene } from '../../frontend/src/lib/models/enum';
import type { Overlay } from '../../frontend/src/lib/models/types/overlay';
import { newElementSize } from '../../frontend/src/lib/utils/overlayElementDefaults';

describe('fillOverlayDefaults (imported overlays)', () => {
	it('adds missing scenes, scene settings and element payload fields, keeps imported values', () => {
		const imported = {
			id: 'x',
			title: 'Old',
			[LiveStatsScene.InGame]: {
				active: true,
				layers: [{ index: 0, preview: true, items: [{ id: 'a', data: { css: { color: '#123456' } } }] }],
			},
		} as unknown as Overlay;
		const o = fillOverlayDefaults(imported);
		for (const scene of Object.values(LiveStatsScene)) expect(o[scene]?.layers.length).toBeGreaterThan(0);
		expect(o.inGame.animation.layerRenderDelay).toBe(60); // default delay between layers
		const data = o.inGame.layers[0].items[0].data;
		expect(data.css.color).toBe('#123456');
		expect(data.font.family).toBe('default');
		expect(o.inGame.layers[0].items[0].id).toBe('a');
		expect(o.aspectRatio).toEqual({ width: 16, height: 9 });
	});

	it('elements that share an id get their own; every demo already has them', () => {
		const item = (id: string, string: string) => ({ id, elementId: 1000, data: { string } });
		const layers = [[item('a', 'TIE'), item('b', 'x')], [item('a', 'TIME')]].map((items, index) => ({ index, items }));
		const o = fillOverlayDefaults({ id: 'x', title: 'Old', [LiveStatsScene.InGame]: { layers } } as unknown as Overlay);
		const items = o.inGame.layers.flatMap((l) => l.items);
		expect(new Set(items.map((i) => i.id)).size).toBe(3);
		expect(items.map((i) => [i.id === 'a', i.data.string])).toEqual([[true, 'TIE'], [false, 'x'], [false, 'TIME']]);
		expect(uniqueItemIds(o)).toBe(false); // nothing left to do

		const demos = path.join(process.cwd(), 'demo-overlays');
		const doubled = fs.readdirSync(demos).filter((f) => f.endsWith('.json') && uniqueItemIds(JSON.parse(fs.readFileSync(path.join(demos, f), 'utf8'))));
		expect(doubled).toEqual([]);
	});
});

it('a new element starts with the same shape in every overlay: words wide, pictures square', () => {
	const shape = (elementId: number, width: number, height: number) => {
		const { w, h } = newElementSize(elementId, { width, height });
		expect(w).toBeLessThanOrEqual(512);
		expect(h).toBeLessThanOrEqual(288);
		return ((w / 512) * width) / ((h / 288) * height);
	};
	for (const [width, height] of [[16, 9], [9, 16], [1, 1], [4, 3]]) {
		expect(shape(1001, width, height)).toBeCloseTo(4.4, 0); // a percent
		expect(shape(6001, width, height)).toBeCloseTo(1, 1); // a character icon
		expect(shape(9000, width, height)).toBeCloseTo(1, 1); // the Bingo board
	}
});
