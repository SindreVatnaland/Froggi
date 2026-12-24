import 'reflect-metadata';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { LiveStatsScene } from '../../frontend/src/lib/models/enum';
import type { FlowAction } from '../../frontend/src/lib/models/types/flow';
import { describe as inWords } from '../../frontend/src/lib/components/flows/flowOptions';
import { DEMO_FLOWS } from '../../frontend/src/lib/content/demoFlows';
import { isAllowed } from '../../frontend/src/lib/utils/authTopics';

const home = fs.mkdtempSync(path.join(os.tmpdir(), 'froggi-pictures-'));
const mockHome = home;
const mockDrawn = { empty: false, asked: [] as unknown[][] };
jest.mock('electron', () => ({ app: { getPath: () => mockHome, getVersion: () => '1.0.0' }, dialog: {} }));
jest.mock('electron-store', () => class { get = () => undefined; set = () => {}; delete = () => {}; });
jest.mock('../../electron/utils/overlayPicture', () => ({
	overlayPicture: async (...asked: unknown[]) => (mockDrawn.asked.push(asked), { png: Buffer.from('overlay'), empty: mockDrawn.empty }),
}));
/* eslint-disable @typescript-eslint/no-require-imports */
const { FlowService } = require('../../electron/services/flowService') as typeof import('../../electron/services/flowService');
const none: any = new Proxy({}, { get: (_, key) => (key === 'then' ? undefined : key === 'scope' ? () => none : () => undefined) });

/** The two cards that take a picture, on Froggi's own flow service. */
const overlays: Record<string, object> = { cup: { title: 'Cup: "Oslo" / 1v1', aspectRatio: { width: 16, height: 9 } }, old: { title: 'Old', deletedAt: '2026-01-01' } };
const obs = { asked: [] as unknown[], picture: async (source?: string) => (obs.asked.push(source), { png: Buffer.from('obs'), name: source || 'Game' }) };
const highlights = { made: (file: string) => `id of ${path.basename(file)}` };
const service = new FlowService(none, none, none, none, { initializing: new Promise(() => undefined) } as never, none, none, none, none, none, none, none, none, none, highlights as never, obs as never, { usedNames: [] } as never, none, { getOverlayById: async (id: string) => overlays[id] } as never);
const run = async (action: FlowAction) => {
	const event = { type: 'gameStart', tokens: { mine: 1 } as Record<string, unknown> };
	const said = await service['runAction'](DEMO_FLOWS[0], action, event as never);
	return { said, ...event.tokens } as { said: string; picture: string; picturePath: string; mine: number };
};
const refused = (action: FlowAction) => run(action).then(() => 'nothing', (err: Error) => err.message);

describe('the cards that take a picture', () => {
	afterAll(() => fs.rmSync(home, { recursive: true, force: true }));

	it('an overlay lands in Pictures/Froggi, named after it and the time, and the next cards get it', async () => {
		const got = await run({ type: 'overlayPicture', overlay: 'cup' });
		expect(path.dirname(got.picturePath)).toBe(path.join(home, 'Froggi'));
		expect(path.basename(got.picturePath)).toMatch(/^Cup Oslo 1v1 \d{4}-\d\d-\d\d \d\d\.\d\d\.\d\d\.png$/);
		expect(fs.readFileSync(got.picturePath, 'utf8')).toBe('overlay');
		expect(got).toMatchObject({ mine: 1, picture: `id of ${path.basename(got.picturePath)}`, said: `Picture saved: ${got.picturePath}` });
		// The page OBS shows, not the preview with example data.
		expect(mockDrawn.asked).toEqual([['cup', { width: 16, height: 9 }, { longSide: 1920, transparent: true }]]);
	});

	it('the scene on the card is drawn instead of the one on stream', async () => {
		mockDrawn.asked = [];
		await run({ type: 'overlayPicture', overlay: 'cup', scene: LiveStatsScene.PostSet });
		expect(mockDrawn.asked[0][0]).toBe('cup?scene=postSet');
	});

	it('two in the same second are two pictures', async () => {
		jest.useFakeTimers({ now: new Date('2026-12-23T19:42:10') });
		const names = [];
		for (const source of ['Cam', 'Cam', 'Cam']) names.push(path.basename((await run({ type: 'obsPicture', source })).picturePath));
		jest.useRealTimers();
		expect(names).toEqual(['Cam 2026-12-23 19.42.10.png', 'Cam 2026-12-23 19.42.10 2.png', 'Cam 2026-12-23 19.42.10 3.png']);
	});

	it('the folder on the card is used, and made when it is missing', async () => {
		const folder = path.join(home, 'My stream', 'Matchups');
		expect(path.dirname((await run({ type: 'overlayPicture', overlay: 'cup', folder: ` ${folder} ` })).picturePath)).toBe(folder);
		expect(path.dirname((await run({ type: 'obsPicture', source: '', folder })).picturePath)).toBe(folder);
	});

	it('OBS: what viewers see, or the source on the card', async () => {
		obs.asked = [];
		expect(path.basename((await run({ type: 'obsPicture', source: '' })).picturePath)).toMatch(/^Game /);
		const cam = await run({ type: 'obsPicture', source: 'Cam 1' });
		expect(path.basename(cam.picturePath)).toMatch(/^Cam 1 /);
		expect(fs.readFileSync(cam.picturePath, 'utf8')).toBe('obs');
		expect(obs.asked).toEqual(['', 'Cam 1']);
	});

	it('says why there is no picture', async () => {
		expect(await refused({ type: 'overlayPicture', overlay: 'gone' })).toMatch(/is gone/);
		expect(await refused({ type: 'overlayPicture', overlay: 'old' })).toMatch(/is gone/);
		mockDrawn.empty = true;
		expect(await refused({ type: 'overlayPicture', overlay: 'cup' })).toMatch(/shows nothing right now/);
		mockDrawn.empty = false;
		const file = path.join(home, 'a file');
		fs.writeFileSync(file, '');
		expect(await refused({ type: 'obsPicture', source: '', folder: path.join(file, 'x') })).toBe('Could not save the picture (ENOTDIR). Check the folder on the card');
	});

	it('reads as a sentence on the canvas, with the name of the overlay', () => {
		const card = (data: FlowAction) => inWords({ id: 'a', kind: 'action', position: { x: 0, y: 0 }, data }, (id) => (id === 'cup' ? 'My cup' : undefined));
		expect(card({ type: 'overlayPicture', overlay: 'cup', folder: '/Users/x/My stream/' })).toBe('Picture of "My cup", saved in "My stream"');
		expect(card({ type: 'overlayPicture', overlay: 'gone' })).toBe('Picture of "…"');
		expect(card({ type: 'overlayPicture', overlay: 'cup', scene: LiveStatsScene.PostSet })).toBe('Picture of "My cup" (Post set)');
		expect(card({ type: 'obsPicture', source: '', folder: 'D:\\Stream' })).toBe('Picture of what viewers see, saved in "Stream"');
		// The path has the account's name in it, and every device sees the message.
		expect(DEMO_FLOWS.flatMap((f) => f.nodes).filter((n) => /[pP]ath\}\}/.test(JSON.stringify({ ...n.data, file: null })))).toEqual([]);
	});

	it('only somebody at this computer can open the window for a folder', () => {
		expect(isAllowed('FolderChoose', [''], true)).toBe(false);
	});
});
