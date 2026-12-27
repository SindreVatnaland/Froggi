import "reflect-metadata";
import fs from 'fs';
import path from 'path';
import { fillOverlayDefaults, getNewOverlay, uniqueItemIds } from '../../electron/utils/overlayHandler';
import { LiveStatsScene } from '../../frontend/src/lib/models/enum';
import type { Overlay } from '../../frontend/src/lib/models/types/overlay';
import { blurPixels } from '../../frontend/src/lib/utils/helper';
import { newElementSize } from '../../frontend/src/lib/utils/overlayElementDefaults';
import { percentColor } from '../../frontend/src/lib/utils/percentColor';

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

	it('a new overlay starts with a font made for numbers over a game; one from before scenes had a font keeps its look', () => {
		const fonts = (o: Overlay) => [...new Set(Object.values(LiveStatsScene).map((scene) => o[scene].font?.family))];
		expect(fonts(getNewOverlay())).toEqual(['Roboto Bold Italic']);
		const old = fillOverlayDefaults({ id: 'x', title: 'Old', inGame: { layers: [] }, menu: { layers: [], font: { family: 'Melee', src: '' } } } as unknown as Overlay);
		expect([old.inGame.font.family, old.menu.font.family]).toEqual(['default', 'Melee']);
	});

	it('a blur and the stage behind a game come along; an older overlay has neither', () => {
		const camera = (data: object) => ({ id: 'a', elementId: 3202, data });
		const scene = (data: object, background: object) => fillOverlayDefaults({ id: 'x', title: 'T', inGame: { background, layers: [{ index: 0, items: [camera(data)] }] } } as unknown as Overlay).inGame;
		const old = scene({}, { type: 'Image' });
		expect([old.layers[0].items[0].data.blur, old.layers[0].items[0].data.stageBehind, old.background.blur]).toEqual([0, undefined, undefined]);
		const now = scene({ blur: 12, stageBehind: true }, { type: 'Image', blur: 20 });
		expect([now.layers[0].items[0].data.blur, now.layers[0].items[0].data.stageBehind, now.background.blur]).toEqual([12, true, 20]);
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

	it('an own font is called after its element: a copy from beta.100, or one with a new id, gets its own and keeps the letters it is drawn with', () => {
		const text = (id: string, family: string, src = '') => ({ id, elementId: 1000, data: { font: { family, src } } });
		const items = [
			text('cfirst001', 'cfirst001', 'cfirst-001.otf'),
			text('ccopy0001', 'cfirst001', 'ccopy-0001.ttf'), // the first one got another file later: the copy was drawn with that one too
			text('cfirst001', 'cfirst001', 'cfirst-001.otf'),
			text('cplain001', 'Melee', 'cplain-001.ttf'),
			text('cother001', 'Arial', 'cother-001.ttf'),
		];
		const o = fillOverlayDefaults({ id: 'x', title: 'Old', [LiveStatsScene.InGame]: { layers: [{ index: 0, items }] } } as unknown as Overlay);
		const fonts = o.inGame.layers[0].items.map(({ id, data }) => [data.font.family === id ? 'its own' : data.font.family, data.font.src]);
		expect(fonts).toEqual([['its own', 'cfirst-001.otf'], ['its own', 'cfirst-001.otf'], ['its own', 'cfirst-001.otf'], ['Melee', 'cplain-001.ttf'], ['Arial', 'cother-001.ttf']]);
		expect(uniqueItemIds(o)).toBe(false);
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

it('a blur is the same part of the overlay in every size, and nonsense is none', () => {
	expect(blurPixels(20, 1080, 1920)).toBe(20);
	expect(blurPixels(20, 720, 1280) / 1280).toBeCloseTo(20 / 1920);
	expect(blurPixels(20, 1920, 1080) / 1920).toBeCloseTo(blurPixels(20, 480, 270) / 480);
	expect([undefined, null, NaN, 'much', {}, -5].map((blur) => blurPixels(blur, 1080, 1920))).toEqual([0, 0, 0, 0, 0, 0]);
	expect(blurPixels(1e9, 1080, 1920)).toBe(50);
});

it('a percent gets its color however the two are written: an AI also writes them short or see-through', () => {
	const at = (startColor: string, endColor: string, percent: number) => percentColor({ startColor, endColor }, percent);
	expect(at('#ffffff', '#6f1622', 0)).toBe('#ffffff');
	expect(at('#ffffff', '#6f1622', 999)).toBe('#6f1622');
	expect(at('#FFD400FF', '#FFD400FF', 120)).toBe('#ffd400'); // was purple
	expect(at('#fd0', '#fd0f', 120)).toBe('#ffdd00');
});
