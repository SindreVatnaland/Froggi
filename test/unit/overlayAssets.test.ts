import 'reflect-metadata';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { isVideoFile, preloadPlan, shownScene } from '../../frontend/src/lib/utils/overlayAssets';
import { extensionsOf, fileKind, fileProblem } from '../../frontend/src/lib/utils/overlayFiles';
import { LiveStatsScene, SceneBackground } from '../../frontend/src/lib/models/enum';
import { CustomElement } from '../../frontend/src/lib/models/constants/customElement';

jest.mock('electron', () => ({ dialog: {}, app: {}, BrowserWindow: class {} }));
import { ElectronOverlayStore } from '../../electron/services/store/storeOverlay';

const scene = (over: Record<string, unknown> = {}, images: string[] = []) => ({
	active: true,
	fallback: LiveStatsScene.Menu,
	background: { type: SceneBackground.Color },
	layers: [{ items: images.map((name) => ({ elementId: CustomElement.CustomImage, data: { image: { name } } })) }],
	...over,
});

const overlay = {
	id: 'ov1',
	[LiveStatsScene.Menu]: scene({ background: { type: SceneBackground.ImageCustom, customImage: { name: 'menu bg.png' } } }, ['logo.png']),
	[LiveStatsScene.InGame]: scene({}, ['hud.png', 'loop.mp4']),
	[LiveStatsScene.PostGame]: scene({ active: false, fallback: LiveStatsScene.Menu }),
	[LiveStatsScene.PostSet]: scene({ background: { type: SceneBackground.Image, image: { src: 'stars.png' } } }, ['logo.png']),
} as any;

describe('overlay asset preloading', () => {
	it('loads the scene on screen first, then every other scene once', () => {
		const plan = preloadPlan(overlay, LiveStatsScene.InGame, 'http://x');
		expect(plan.first).toEqual(['http://x/public/custom/ov1/image/hud.png', 'http://x/public/custom/ov1/image/loop.mp4']);
		expect(plan.rest).toEqual(['http://x/public/custom/ov1/image/menu%20bg.png', 'http://x/public/custom/ov1/image/logo.png', '/image/backgrounds/stars.png']);
	});

	it('an inactive scene loads its fallback first', () => {
		expect(shownScene(overlay, LiveStatsScene.PostGame)).toBe(LiveStatsScene.Menu);
		expect(preloadPlan(overlay, LiveStatsScene.PostGame, '').first).toContain('/public/custom/ov1/image/logo.png');
	});

	it('says which files an overlay can use, and why not', () => {
		expect(['A.PNG', 'b.webm', 'c.woff2', 'd.zip', 'png'].map(fileKind)).toEqual(['image', 'video', 'font', undefined, undefined]);
		expect(extensionsOf('video', 'font')).toEqual(['.mp4', '.webm', '.ttf', '.otf', '.woff', '.woff2']);
		const MB = 1024 * 1024;
		expect([fileProblem('a.png', 15 * MB), fileProblem('a.mp4', 50 * MB), fileProblem('a.ttf', 5 * MB)]).toEqual([null, null, null]);
		expect(fileProblem('a.png', 15 * MB + 1)).toBe('"a.png" is too big: an image can be up to 15 MB.');
		expect(fileProblem('a.mp4', 50 * MB + 1)).toBe('"a.mp4" is too big: a video can be up to 50 MB.');
		expect(fileProblem('a.ttf', 5 * MB + 1)).toBe('"a.ttf" is too big: a font can be up to 5 MB.');
	});

	it('takes a video of up to 50 MB from this computer, an image of up to 15', async () => {
		const appDir = fs.mkdtempSync(path.join(os.tmpdir(), 'froggi-files-'));
		const store = { appDir, log: { info: () => {} }, getOverlayById: async () => ({}) };
		const save = (name: string, megabytes: number) => {
			const filePath = path.join(appDir, name);
			fs.writeFileSync(filePath, '');
			fs.truncateSync(filePath, megabytes * 1024 * 1024);
			return ElectronOverlayStore.prototype.saveOverlayImage.call(store as never, 'ov1', { filePath });
		};
		expect(await save('My clip.mp4', 20)).toEqual({ fileName: 'Myclip.mp4' });
		expect(fs.statSync(path.join(appDir, 'public/custom/ov1/image/Myclip.mp4')).size).toBe(20 * 1024 * 1024);
		expect(await save('long.mp4', 51)).toEqual({ error: '"long.mp4" is too big: a video can be up to 50 MB.' });
		expect(await save('photo.png', 16)).toEqual({ error: '"photo.png" is too big: an image can be up to 15 MB.' });
		fs.rmSync(appDir, { recursive: true });
	});

	it('knows video files', () => {
		expect([isVideoFile('a.MP4'), isVideoFile('b.webm'), isVideoFile('c.gif'), isVideoFile(undefined)]).toEqual([true, true, false, false]);
	});
});
