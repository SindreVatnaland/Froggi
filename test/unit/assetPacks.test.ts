import "reflect-metadata";
import fs from 'fs';
import os from 'os';
import path from 'path';
import { AssetPackService } from '../../electron/services/assetPackService';
import { buildFroggiZip, hashFiles, isZip, readFroggiZip, readJsonEntry } from '../../electron/utils/froggiFile';
import { allPacks, BUILTIN_ASSET_PACKS, closeUpView, CROP_RATIO, HIGH_RATIO, isCrop, resolvePack, resolvePackImage, type AssetPack, type Crop } from '../../frontend/src/lib/models/types/assetPack';
import { MELEE_CHARACTER_SKINS } from '../../frontend/src/lib/models/constants/meleeCharacterSkins';

// Only the size of a PNG, from its header. Like Electron's, it can't read a WebP.
jest.mock('electron', () => {
	const picture = (buf: Buffer) => ({ isEmpty: () => buf.length < 24, getSize: () => (buf.length < 24 ? { width: 0, height: 0 } : { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) }) });
	return { app: {}, BrowserWindow: class {}, dialog: {}, nativeImage: { createFromBuffer: picture, createFromPath: (file: string) => picture(/\.png$/.test(file) && require('fs').existsSync(file) ? require('fs').readFileSync(file) : Buffer.alloc(0)) } };
});

const manifest = { format: 'froggi' as const, version: 1 as const, kind: 'asset-pack' as const, froggiVersion: 'test', createdAt: 'now' };

describe('.froggi files', () => {
	it('round-trips manifest, JSON and binary files', () => {
		const png = new Uint8Array([137, 80, 78, 71, 1, 2, 3]);
		const zip = buildFroggiZip(manifest, { 'packs/p1/manifest.json': Buffer.from('{"title":"T"}'), 'packs/p1/2/0.png': png });
		expect(isZip(zip)).toBe(true);
		const { manifest: m, files } = readFroggiZip(zip);
		expect(m.kind).toBe('asset-pack');
		expect(readJsonEntry<{ title: string }>(files, 'packs/p1/manifest.json')?.title).toBe('T');
		expect(Array.from(files['packs/p1/2/0.png'])).toEqual(Array.from(png));
		expect(files['manifest.json']).toBeUndefined();
	});

	it('rejects files that are not .froggi', () => {
		expect(() => readFroggiZip(buildFroggiZip(manifest, {}).slice(0, 4))).toThrow();
	});

	it('hashes identical content equally regardless of key order', () => {
		const a = { 'x/0.png': new Uint8Array([1]), 'y/1.png': new Uint8Array([2]) };
		const b = { 'y/1.png': new Uint8Array([2]), 'x/0.png': new Uint8Array([1]) };
		expect(hashFiles(a)).toBe(hashFiles(b));
		expect(hashFiles(a)).not.toBe(hashFiles({ ...a, 'x/0.png': new Uint8Array([9]) }));
	});
});

/** Where the hardest faces begin and end in their pictures: "character" or "character/costume". */
const FACES: Record<string, Record<string, [number, number]>> = {
	'builtin-render-left': { 4: [190, 348], 13: [395, 500], 14: [68, 342], 15: [158, 352], '15/3': [217, 411], 24: [155, 378] },
	'builtin-render-right': { 4: [45, 290], 13: [0, 130], '13/1': [31, 161], 15: [95, 527], '15/3': [95, 527], 24: [195, 562] },
};

describe('resolvePackImage', () => {
	const pack: AssetPack = { id: 'mine', title: 'Mine', builtIn: false, fallback: 'builtin-portrait', slots: { 2: { 0: '0.png', 1: '1.gif' } } };

	it('uses the exact skin when present', () => {
		expect(resolvePackImage([pack], 'mine', 2, 1, 'http://h')).toBe('http://h/public/asset-packs/mine/2/1.gif');
	});
	it('falls back to skin 0 of the same character', () => {
		expect(resolvePackImage([pack], 'mine', 2, 3, 'http://h')).toBe('http://h/public/asset-packs/mine/2/0.png');
	});
	it('falls back to the built-in fallback pack for missing characters', () => {
		expect(resolvePackImage([pack], 'mine', 9, 2)).toBe('/image/characters/9/2/portrait.png');
	});
	it('defaults to built-in stock icons (no pack / unknown pack)', () => {
		expect(resolvePackImage([], undefined, 20, 0)).toBe('/image/characters/20/0/stock.png');
		expect(resolvePackImage([], 'deleted-pack', 20, 0)).toBe('/image/characters/20/0/stock.png');
	});
});

describe('close-ups', () => {
	const left = BUILTIN_ASSET_PACKS.find((p) => p.id === 'builtin-render-left')!, FALCON = 0, FOX = 2;

	it('every character has a frame in both renders, and the small stock icons have none', () => {
		for (const id of ['builtin-render-left', 'builtin-render-right'])
			for (const c of MELEE_CHARACTER_SKINS) expect(isCrop(BUILTIN_ASSET_PACKS.find((p) => p.id === id)!.crops?.[c.id])).toBe(true);
		expect(resolvePack([], 'builtin-stock', FOX, 0).crop).toBeUndefined();
	});
	it('a changed frame counts, the others stay as Froggi made them', () => {
		const changed: AssetPack = { ...left, slots: {}, crops: { [FALCON]: [1, 2, 3] } };
		expect(resolvePack([changed], left.id, FALCON, 4)).toMatchObject({ src: '/image/characters/0/4/vs-left.png', crop: [1, 2, 3] });
		expect(resolvePack([changed], left.id, FOX, 0).crop).toEqual(left.crops![FOX]);
		expect(allPacks([changed]).filter((p) => p.id === left.id)).toHaveLength(1);
	});
	it('an own pack has its own frames; a character it lacks comes with the frame of the pack behind it', () => {
		const mine: AssetPack = { id: 'mine', title: 'Mine', builtIn: false, fallback: left.id, slots: { [FOX]: { 0: '0.png' } }, crops: { [FOX]: [9, 9, 9] } };
		expect(resolvePack([mine], 'mine', FOX, 1).crop).toEqual([9, 9, 9]);
		expect(resolvePack([mine], 'mine', FALCON, 0).crop).toEqual(left.crops![FALCON]);
	});
	it('a box shows the frame, more beside it when it is wide, more of the body when it is high', () => {
		const frame: Crop = [100, 50, 100]; // 80 wide, its top at 150
		expect(closeUpView(frame)).toBe('60 -150 80 100');
		expect(closeUpView(frame, undefined, 2)).toBe('0 -150 200 100');
		expect(closeUpView(frame, undefined, 0.4)).toBe('60 -150 80 200');
	});
	it('nobody floats: a high box shows the character larger, and never what is below', () => {
		const frame: Crop = [100, 50, 100], numbers = (view: string) => view.split(' ').map((n) => Math.round(Number(n) * 10) / 10);
		expect(numbers(closeUpView(frame, [0.1, -0.2, 0.6], HIGH_RATIO))).toEqual([80, -150, 60, 110.2]);
		expect(numbers(closeUpView(frame, [0, 0, 0.6], HIGH_RATIO))).toEqual([70, -160.2, 60, 110.2]);
		expect(numbers(closeUpView(frame, [0, 0, 0.6], HIGH_RATIO / 2))).toEqual([70, -270.3, 60, 220.3]);
		expect(numbers(closeUpView(frame, [0.1, -0.2, 0.6], (CROP_RATIO + HIGH_RATIO) / 2))).toEqual([70, -150, 70, 104.1]);
		expect(closeUpView(frame, [0.1, -0.2, 0.6], 2)).toBe('0 -150 200 100');
	});
	it('the faces stay whole in every shape and costume: Kirby, Pikachu, Ice Climbers, Jigglypuff, Pichu', () => {
		for (const [id, people] of Object.entries(FACES))
			for (const [who, [from, to]] of Object.entries(people))
				for (const shape of [0.4, HIGH_RATIO, 0.6, 0.7, CROP_RATIO, 1.5]) {
					const [character, costume = 0] = who.split('/').map(Number), { crop, high } = resolvePack([], id, character, costume), [left, , width] = closeUpView(crop!, high, shape).split(' ').map(Number);
					expect([id, who, shape, left < from && left + width > to]).toEqual([id, who, shape, true]);
				}
	});
	it('a costume whose body is somewhere else in its picture takes the frame along, also one that a person moved', () => {
		const PUFF = 15, HEADBAND = 3, id = 'builtin-render-left', moved = { id, title: '', builtIn: true, slots: {}, fallback: id, crops: { [PUFF]: [100, 50, 300] as Crop } };
		expect(resolvePack([moved], id, PUFF, 0).crop).toEqual([100, 50, 300]);
		expect(resolvePack([moved], id, PUFF, HEADBAND).crop).toEqual([159, 83, 300]);
	});
	it("a copy of Froggi's renders is drawn like them, until its frame is moved", () => {
		const KIRBY = 4, PUFF = 15, left = BUILTIN_ASSET_PACKS.find((p) => p.id === 'builtin-render-left')!;
		const copy: AssetPack = { id: 'copy', title: '', builtIn: false, fallback: left.id, slots: { [KIRBY]: { 0: '0.png' }, [PUFF]: { 0: '0.png', 3: '3.png' } }, crops: { ...left.crops } };
		for (const [who, costume, same] of [[KIRBY, 0, 0], [KIRBY, 2, 0], [PUFF, 0, 0], [PUFF, 3, 3]]) {
			const { src, ...drawn } = resolvePack([copy], 'copy', who, costume), { src: _, ...froggis } = resolvePack([], left.id, who, same);
			expect([src, drawn]).toEqual([`/public/asset-packs/copy/${who}/${same}.png`, froggis]);
			expect(drawn.high).toBeDefined();
		}
		expect(resolvePack([{ ...copy, crops: { [KIRBY]: [1, 2, 3] } }], 'copy', KIRBY, 0)).toEqual({ src: '/public/asset-packs/copy/4/0.png', crop: [1, 2, 3] });
	});
	it('a high element shows as much of a face as the person framed, and the body still reaches the lower edge', () => {
		for (const [id, people] of Object.entries(FACES))
			for (const [who, [from, to]] of Object.entries(people).filter(([who]) => !who.includes('/')))
				for (const size of [0.6, 0.7, 0.8, 0.9, 1.1, 1.3]) {
					const pack = BUILTIN_ASSET_PACKS.find((p) => p.id === id)!, [middle, bottom, height] = pack.crops![who], half = (height * size * CROP_RATIO) / 2;
					const moved: Crop = [middle, bottom + height * (1 - size), height * size], floor = bottom + pack.high![who][1] * height;
					const { crop, high } = resolvePack([{ ...pack, crops: { [who]: moved } }], id, Number(who), 0), [left, top, width, tall] = closeUpView(crop!, high, HIGH_RATIO).split(' ').map(Number);
					const whole = left <= Math.max(from, middle - half) + 0.01 && left + width >= Math.min(to, middle + half) - 0.01;
					expect([id, who, size, whole, -top - tall >= floor - 0.01]).toEqual([id, who, size, true, true]);
				}
	});
	it('nothing measures an <svg>: Chromium 103 (OBS 30) gives the size of what is drawn in it', () => {
		const files = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(path.join(dir, f.name)) : f.name.endsWith('.svelte') ? [path.join(dir, f.name)] : []));
		expect(files(path.join(process.cwd(), 'frontend/src')).filter((f) => /<svg[^>]*bind:(content|border|client|device)/.test(fs.readFileSync(f, 'utf8')))).toEqual([]);
	});
	it('only three real numbers with a height are a frame', () => {
		for (const bad of [null, [1, 2], [1, 2, 0], [1, 2, -4], [1, 2, NaN], ['1', '2', '3'], {}]) expect(isCrop(bad)).toBe(false);
	});
});

describe('close-ups on the computer', () => {
	const LEFT = 'builtin-render-left', FALCON = 0, FOX = 2;
	const computer = () => {
		const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'packs-')), sent: AssetPack[][] = [];
		const service = new (AssetPackService as any)(dir, dir, {}, { info: () => 0, error: () => 0 }, { on: () => 0 }, { sendMessage: (topic: string, packs: AssetPack[]) => topic === 'AssetPacks' && sent.push(packs) }) as AssetPackService;
		return { dir, service, sent, titles: () => service.getPacks().filter((p) => !p.builtIn).map((p) => p.title) };
	};

	it('a frame moved in a pack that comes with Froggi: only that is kept, and null brings Froggi\'s back', () => {
		const { service, dir, sent } = computer(), before = service.getPack(LEFT)!.crops![FALCON];
		expect(service.setCrop(LEFT, FALCON, [10.4, 20, 30])).toEqual({ ok: true });
		expect(JSON.parse(fs.readFileSync(path.join(dir, 'public/asset-packs', LEFT, 'manifest.json'), 'utf8')).crops).toEqual({ [FALCON]: [10, 20, 30] });
		expect(service.getPack(LEFT)).toMatchObject({ builtIn: true, title: 'Default renders (left)' });
		expect(resolvePack(sent.at(-1)!, LEFT, FALCON, 0).crop).toEqual([10, 20, 30]);
		service.setCrop(LEFT, FALCON, null);
		expect(service.getPack(LEFT)!.crops![FALCON]).toEqual(before);
	});
	it('refuses what is no frame, no character and no pack', () => {
		const { service } = computer();
		for (const [id, character, crop] of [[LEFT, FALCON, [1, 2, -3]], [LEFT, 26, [1, 2, 3]], ['none', FALCON, [1, 2, 3]]] as [string, number, any][]) expect(service.setCrop(id, character, crop)).toHaveProperty('error');
		expect(service.updatePack(LEFT, { title: 'Mine' })).toHaveProperty('error');
	});
	it('a shared overlay brings its close-ups as an own pack, once, and leaves mine alone', () => {
		const from = computer(), to = computer();
		from.service.setCrop(LEFT, FALCON, [10, 20, 30]); to.service.setCrop(LEFT, FOX, [7, 8, 9]);
		const files = from.service.packZipFiles(LEFT), { [LEFT]: id } = to.service.importPacksFromZip(files);
		expect(id).not.toBe(LEFT);
		expect(resolvePack(to.service.getPacks(), id, FALCON, 2)).toMatchObject({ src: '/image/characters/0/2/vs-left.png', crop: [10, 20, 30] });
		expect(to.service.getPack(LEFT)!.crops).toMatchObject({ [FOX]: [7, 8, 9] });
		expect(to.service.importPacksFromZip(files)).toEqual({ [LEFT]: id });
		expect(to.titles()).toEqual(['Default renders (left) (2)']);
	});
	it('the same close-ups on both computers need no new pack, and unchanged ones are not sent', () => {
		const from = computer(), to = computer();
		expect(from.service.packZipFiles(LEFT)).toEqual({});
		for (const each of [from, to]) each.service.setCrop(LEFT, FALCON, [10, 20, 30]);
		expect(to.service.importPacksFromZip(from.service.packZipFiles(LEFT))).toEqual({ [LEFT]: LEFT });
		expect(to.titles()).toEqual([]);
	});
	it('another picture ends the close-up only when it has another size', async () => {
		const png = (width: number, height: number) => { const b = Buffer.alloc(24); b.writeUInt32BE(width, 16); b.writeUInt32BE(height, 20); return b; };
		const { service, dir } = computer(), shipped = path.join(dir, 'build/image/characters', String(FOX));
		for (const skin of [0, 1]) { fs.mkdirSync(path.join(shipped, String(skin)), { recursive: true }); fs.writeFileSync(path.join(shipped, String(skin), 'vs-left.png'), png(700, 720)); }
		const copy = service.duplicatePack(LEFT) as AssetPack, frame = () => service.getPack(copy.id)!.crops![FOX];
		const put = (skin: number, picture: Buffer, ext = 'png') => service.setSlot(copy.id, FOX, skin, { base64: `data:image/${ext};base64,` + picture.toString('base64') });
		expect(Object.keys(copy.slots[FOX])).toEqual(['0', '1']);
		expect(await put(1, png(700, 720))).toHaveProperty('ok');
		expect(frame()).toEqual(BUILTIN_ASSET_PACKS.find((p) => p.id === LEFT)!.crops![FOX]);
		expect(await put(1, png(300, 300))).toHaveProperty('ok');
		expect(frame()).toBeUndefined();
		expect(service.getPack(copy.id)!.crops![FALCON]).toBeDefined();
		// Taken away first and then another one; and one whose size can't be read.
		service.setCrop(copy.id, FOX, [1, 2, 3]); service.removeSlot(copy.id, FOX, 1);
		expect(frame()).toEqual([1, 2, 3]);
		await put(1, png(300, 300)); expect(frame()).toBeUndefined();
		service.setCrop(copy.id, FOX, [1, 2, 3]); await put(1, png(300, 300), 'webp'); expect(frame()).toBeUndefined();
		// The last own picture gone: Froggi's picture, with Froggi's frame.
		service.setCrop(copy.id, FOX, [1, 2, 3]); for (const skin of [0, 1]) service.removeSlot(copy.id, FOX, skin);
		expect(resolvePack(service.getPacks(), copy.id, FOX, 0)).toEqual(resolvePack([], LEFT, FOX, 0));
	});
	it('an own pack takes its close-ups along; other close-ups are another pack', () => {
		const from = computer(), to = computer(), { id } = from.service.createPack('Mine', LEFT);
		from.service.setCrop(id, FOX, [1, 2, 3]);
		expect(to.service.importPacksFromZip(from.service.packZipFiles(id))).toEqual({ [id]: id });
		expect(to.service.getPack(id)!.crops).toEqual({ [FOX]: [1, 2, 3] });
		from.service.setCrop(id, FOX, [4, 5, 6]);
		expect(to.service.importPacksFromZip(from.service.packZipFiles(id))[id]).not.toBe(id);
		expect(to.titles().sort()).toEqual(['Mine', 'Mine (2)']);
	});
});

describe('Melee character skins', () => {
	it('covers all 26 characters with 4–6 skins each', () => {
		expect(MELEE_CHARACTER_SKINS).toHaveLength(26);
		for (const c of MELEE_CHARACTER_SKINS) expect(c.skins.length).toBeGreaterThanOrEqual(4);
		expect(MELEE_CHARACTER_SKINS.find((c) => c.name === 'Fox')?.skins).toEqual(['Default', 'Red', 'Blue', 'Green']);
	});
});
