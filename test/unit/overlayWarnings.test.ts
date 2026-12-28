import fs from 'fs';
import path from 'path';
import { HIGHLIGHTS_WITH_CLIPS as HIGHLIGHTS_FLOW } from '../../frontend/src/lib/content/highlightsFlow';
import { CustomElement } from '../../frontend/src/lib/models/constants/customElement';
import { LiveStatsScene } from '../../frontend/src/lib/models/enum';
import type { Overlay } from '../../frontend/src/lib/models/types/overlay';
import { layerOverlaps, overlayWarnings, type OverlayWarning } from '../../frontend/src/lib/utils/overlayWarnings';

const load = (file: string) => JSON.parse(fs.readFileSync(path.join(__dirname, '../../../demo-overlays', file), 'utf8')) as Overlay;

describe('overlay warnings (editor + AI)', () => {
	it('Media / Highlight Replay elements: warned while no ENABLED flow fills their key', () => {
		const overlay = load('Highlights.json');
		const off = overlayWarnings(overlay, [{ ...HIGHLIGHTS_FLOW, enabled: false }]);
		const all = (w: typeof off): OverlayWarning[] => Object.values(w).flatMap((s) => Object.values(s ?? {}).flat());
		// The video and the replay say the same, so a layer shows one line with one button.
		expect(all(off).length).toBeGreaterThan(2);
		expect(new Set(all(off).map((w) => JSON.stringify(w)))).toEqual(new Set([JSON.stringify({ text: 'Nothing plays here yet: the flow "Highlights" is off.', flow: { id: 'highlights', name: 'Highlights' } })]));
		// Several would do: Froggi's own is the one to turn on.
		const copy = { ...HIGHLIGHTS_FLOW, id: 'flow-copy', enabled: false };
		expect(all(overlayWarnings(overlay, [copy, { ...HIGHLIGHTS_FLOW, enabled: false }]))[0].flow?.id).toBe('highlights');
		expect(all(overlayWarnings(overlay, [copy]))[0].flow?.id).toBe('flow-copy');
		const none = all(overlayWarnings(overlay, [])).map((w) => w.text);
		expect(none).toContain('Nothing plays here yet: no flow sets "game" (card "Set media").');
		expect(none).toContain('Nothing plays here yet: no flow fills the list "slippiReplayGame" (card "List").');
		// One that is on is enough, wherever it is in the list.
		const on = { ...HIGHLIGHTS_FLOW, enabled: true };
		const off2 = { ...HIGHLIGHTS_FLOW, enabled: false, name: 'My copy' };
		for (const flows of [[on], [on, off2], [off2, on]]) expect(overlayWarnings(overlay, flows)).toEqual({});
		// One "Set media" for several names; a name from before can have a comma in it.
		const sets = (key: string) => ({ ...on, nodes: [{ id: 'm', kind: 'action' as const, position: { x: 0, y: 0 }, data: { type: 'setHighlightVideo' as const, key, path: 'x.mp4' } }], edges: [] });
		const missing = (key: string) => [...new Set(all(overlayWarnings(overlay, [sets(key)])).flatMap((w) => w.text.match(/sets "(.+?)"/)?.[1] ?? []))];
		expect([missing('game, set, daily'), missing('game, set'), missing('game')]).toEqual([[], ['daily'], ['daily', 'set']]);
		for (const s of [LiveStatsScene.Menu, LiveStatsScene.PostGame, LiveStatsScene.PostSet]) for (const item of overlay[s].layers.flatMap((l) => l.items)) if (item.data.video) item.data.video.key = 'Top, best';
		expect(missing('Top, best')).toEqual([]);
	});

	it('an image without a file: nothing is on stream, the editor says so', () => {
		const overlay = load('Score.json'), item = overlay[LiveStatsScene.InGame].layers[0].items[0];
		item.elementId = CustomElement.CustomImage;
		item.data.image.name = '';
		expect(overlayWarnings(overlay, [])).toEqual({ [LiveStatsScene.InGame]: { [item.id]: [{ text: 'No picture here yet: choose a file.' }] } });
		item.data.image.name = 'logo.png';
		expect(overlayWarnings(overlay, [])).toEqual({});
	});

	it('element triggers watching an element that is gone', () => {
		const overlay = load('Score.json');
		const scene = overlay[LiveStatsScene.InGame];
		const item = scene.layers[0].items[0];
		item.data.animationTrigger.elementTriggers = [{ source: 'self', when: 'change' }, { source: 'deleted-item', when: 'increase' }];
		const w = overlayWarnings(overlay, [])[LiveStatsScene.InGame] ?? {};
		expect(w[item.id]).toEqual([{ text: 'Animation 1 watches an element that is no longer in this scene.' }]);
		item.data.animationTrigger.elementTriggers = [{ source: scene.layers[0].items[1].id, when: 'change' }];
		expect(overlayWarnings(overlay, [])).toEqual({});
	});
});

describe('layer overlaps', () => {
	const box = (id: string, x: number, y: number, w: number, h: number) => ({ id, 512: { x, y, w, h } });
	const scene = (...items: unknown[]) => ({ layers: [{ items }] }) as never;

	it('finds boxes that overlap on one layer (touching edges do not)', () => {
		expect([...layerOverlaps(scene(box('a', 0, 0, 10, 10), box('b', 5, 5, 10, 10), box('c', 10, 0, 5, 5)))]).toEqual(['a|b']);
	});

	it('the number fields under the board save only what someone types', () => {
		// A saved element comes back as a new value. Saving on that too kept old and new places replacing each other forever.
		const field = fs.readFileSync(path.join(process.cwd(), 'frontend/src/lib/components/input/NumberInput.svelte'), 'utf8');
		expect(field.split('onchange?.(').length - 1).toBe(1);
		expect(field).toMatch(/oninput=\{\(e\) => typed\(/);
		expect(field).not.toMatch(/\$effect|watch\(/); // nothing that runs when the value comes from outside
	});

	it('demo overlays: overlapping elements are on separate layers', () => {
		for (const file of fs.readdirSync(path.join(__dirname, '../../../demo-overlays')).filter((f) => f.endsWith('.json'))) {
			const overlay = load(file);
			for (const s of Object.values(LiveStatsScene)) expect([file, s, [...layerOverlaps(overlay[s])]]).toEqual([file, s, []]);
		}
	});
});
