import 'reflect-metadata';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { drawnFont, isVideoFile, offText, ownFont, preloadPlan, shownScene, wholeBox, withPlaces } from '../../frontend/src/lib/utils/overlayAssets';
import { extensionsOf, fileKind, fileProblem, isFileFor, newFileName } from '../../frontend/src/lib/utils/overlayFiles';
import { attachProblem, reportFileKind } from '../../frontend/src/lib/utils/reportFiles';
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

it('draws an element that starts above the picture or between two rows on whole rows', () => {
	expect(wholeBox({ x: 10.4, y: -3, w: 20.6, h: 0.2 })).toEqual({ x: 10, y: 0, w: 21, h: 1 });
	expect(wholeBox({ x: -5, y: 12, w: 40, h: 30 })).toEqual({ x: -5, y: 12, w: 40, h: 30 });
});

it('a layer stays where it is drawn while others are added, moved or taken away; the next scene takes over by order', () => {
	const from = (last: ReturnType<typeof withPlaces<{ id?: number }>>, ...ids: (number | undefined)[]) => withPlaces(ids.map((id) => ({ id })), last);
	const places = (layers: { place: unknown }[]) => layers.map(({ place }) => place);
	const scene = from([], 1, 2, 3), [top, middle, back] = places(scene);
	const added = from(scene, 1, 9, 2, 3);
	expect(places(added)).toEqual([top, expect.anything(), middle, back]);
	expect(new Set(places(added)).size).toBe(4);
	expect(places(from(added, 3, 9, 1))).toEqual([back, added[1].place, top]);
	// Another scene, from the back: two layers where the two in the back were.
	expect(places(from(scene, 20, 21))).toEqual([middle, back]);
	// Layers without ids, or two with the same: never the same place twice, or nothing at all would be drawn.
	for (const ids of [[undefined, undefined, undefined], [1, undefined, undefined], [1, 1, 2]]) expect(places(from(scene, ...ids))).toEqual([top, middle, back]);
});

it('an own font is drawn once its file is there: until then the scene\'s, and the scene\'s own one is the page\'s', () => {
	const own = LiveStatsScene.Menu, has = (...names: string[]) => Object.fromEntries(names.map((name) => [ownFont('ov1', name), {}]));
	const drawn = (family: string, scene: string, loaded = {}) => drawnFont('ov1', 'ename0001', family, scene, loaded);
	expect([drawn('Wix', 'Melee'), drawn('default', 'Melee'), drawn('default', 'default')]).toEqual(['Wix', 'Melee', 'default']);
	expect([drawn('ename0001', 'Melee'), drawn('ename0001', own), drawn('default', own)]).toEqual(['Melee', 'default', 'default']);
	expect(drawn('ename0001', own, has(own))).toBe("'ov1 menu'");
	expect(drawn('ename0001', own, has(own, 'ename0001'))).toBe("'ov1 ename0001'");
	expect(drawnFont('ov2', 'ename0001', 'default', own, has(own))).toBe('default'); // another overlay on the same page
	expect(drawn('efirst001', 'Melee', has('efirst001'))).toBe("'ov1 efirst001'"); // a copy from beta.100 names the first one's: an undo can bring it back
});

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

	it('a scene that is off: another one, or nothing', () => {
		const { Menu, InGame, PostGame, PostSet, StrikePhase, RankChange } = LiveStatsScene;
		const off = (fallback: LiveStatsScene) => scene({ active: false, fallback });
		const shows = (changes: Record<string, unknown>, live: LiveStatsScene) => shownScene({ ...overlay, ...changes } as any, live);
		// Menu's standard is Menu itself.
		expect(shows({ [Menu]: off(Menu) }, Menu)).toBeNull();
		expect(shows({ [Menu]: off(InGame) }, Menu)).toBe(InGame);
		// The one it names is off too: on from there, and a circle is nothing.
		expect(shows({ [PostGame]: off(PostSet), [PostSet]: off(InGame) }, PostGame)).toBe(InGame);
		expect(shows({ [PostGame]: off(PostSet), [PostSet]: off(PostGame) }, PostGame)).toBeNull();
		expect(shows({ [PostGame]: off(Menu), [Menu]: off(Menu) }, PostGame)).toBeNull();
		// A scene this overlay doesn't have, and no overlay yet.
		expect(shows({}, StrikePhase)).toBe(Menu);
		expect([shownScene(undefined, RankChange), shownScene({} as any, RankChange)]).toEqual([null, null]);
		expect(preloadPlan({ ...overlay, [Menu]: off(Menu) } as any, Menu, '').first).toEqual([]);
		expect([offText(overlay, Menu), offText(overlay, PostGame), offText({ ...overlay, [Menu]: off(Menu) } as any, Menu)]).toEqual([
			undefined,
			'Off. Menu is shown instead.',
			'Off. Nothing is shown.',
		]);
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

	it('a chosen file has its own name each time, and only the button that asked takes it', () => {
		const names = ['ename0001', 'ename0001-media', 'ename0001-rock', 'inGame'], files = names.map((name) => `${newFileName(name)}.png`);
		expect(files.map((file) => names.filter((name) => isFileFor(name, file, ['jpg', 'png'])))).toEqual(names.map((name) => [name]));
		expect(newFileName('ename0001')).not.toBe(newFileName('ename0001'));
		// By its ending, in capitals too: a scene's picture and its font are both called after the scene, and the new part of a name can hold any letters.
		const kinds = (file: string) => [['jpg', 'png'], ['otf', 'ttf']].map((types) => isFileFor('menu', file, types));
		expect(['menu-c0a1b2c3d.PNG', 'menu-cxittfksx.png', 'menu-cpngpngpn.TTF'].map(kinds)).toEqual([[true, false], [true, false], [false, true]]);
	});

	it('a chat also takes what helps with a report: replays, exported overlays, texts', () => {
		expect(['Game 1.SLP', 'a.froggi', 'b.txt', 'c.log', 'd.json', 'e.png', 'f.exe', 'slp', ''].map(reportFileKind)).toEqual(['replay', 'exported overlay', 'text', 'text', 'text', null, null, null, null]);
		const MB = 1024 * 1024;
		expect([attachProblem('a.slp', 10 * MB), attachProblem('a.png', 15 * MB)]).toEqual([null, null]);
		expect(attachProblem('a.slp', 10 * MB + 1)).toBe('"a.slp" is too big: up to 10 MB.');
		expect(attachProblem('a.log', 0)).toBe('"a.log" is empty.');
		expect(attachProblem('a.mp4', 50 * MB + 1)).toBe('"a.mp4" is too big: a video can be up to 50 MB.');
		expect(attachProblem('a.zip', 1)).toBe('"a.zip" can\'t be used. Froggi takes images, videos, fonts, replays, exported overlays and text files.');
	});

	it('takes a video of up to 50 MB from this computer, an image of up to 15', async () => {
		const appDir = fs.mkdtempSync(path.join(os.tmpdir(), 'froggi-files-'));
		const store = Object.assign(Object.create(ElectronOverlayStore.prototype), { appDir, log: { info: () => {} }, getOverlayById: async () => ({}) });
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

	it('another font or picture with a name that is taken gets its own', async () => {
		const appDir = fs.mkdtempSync(path.join(os.tmpdir(), 'froggi-files-')), filePath = path.join(appDir, 'Title.ttf');
		const store = Object.assign(Object.create(ElectronOverlayStore.prototype), { appDir, log: { info: () => {} }, getOverlayById: async () => ({}) }) as ElectronOverlayStore;
		const save = async (letters: string) => (fs.writeFileSync(filePath, letters), ((await store.saveFontFile('ov1', { filePath })) as { fileName: string }).fileName);
		const names = [await save('first'), await save('second')];
		expect(names).toEqual(['Title.ttf', expect.stringMatching(/^Title-\w+\.ttf$/)]);
		expect(await save('first')).toBe('Title.ttf'); // the same file for another scene: no second copy
		expect(names.map((name) => fs.readFileSync(path.join(appDir, 'public/custom/ov1/font', name), 'utf8'))).toEqual(['first', 'second']);
		fs.rmSync(appDir, { recursive: true });
	});

	it('knows video files', () => {
		expect([isVideoFile('a.MP4'), isVideoFile('b.webm'), isVideoFile('c.gif'), isVideoFile(undefined)]).toEqual([true, true, false, false]);
	});
});
