import "reflect-metadata";
import fs from 'fs';
import os from 'os';
import path from 'path';
import { AssetPackService } from '../../electron/services/assetPackService';
import { buildFroggiZip, hashFiles, isZip, readFroggiZip, readJsonEntry } from '../../electron/utils/froggiFile';
import { allPacks, BUILTIN_ASSET_PACKS, closeUpView, CROP_RATIO, HIGH_RATIO, isCrop, resolvePack, resolvePackImage, type AssetPack, type Crop } from '../../frontend/src/lib/models/types/assetPack';
import { MELEE_CHARACTER_SKINS } from '../../frontend/src/lib/models/constants/meleeCharacterSkins';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { mcpContext } from '../../electron/services/mcp/mcpContext';
import { registerAssetPackReadTools, registerAssetPackWriteTools } from '../../electron/services/mcp/tools/assetPacks';
import { closeUpSheet } from '../../electron/utils/closeUpSheet';

const mockPages: string[] = [];
jest.mock('../../electron/utils/overlayPicture', () => ({ overlayPicture: async (page: string) => (mockPages.push(page), { png: Buffer.from('png') }) }));

/** Which pixels show in a picture, counted from its upper left corner. */
let mockShows = (_x: number, _y: number, _height: number) => true;

// Only the size of a PNG, from its header. Like Electron's, it can't read a WebP.
jest.mock('electron', () => {
	const bitmap = (width: number, height: number) => { const b = Buffer.alloc(width * height * 4); for (let i = 0; i < width * height; i++) b[i * 4 + 3] = mockShows(i % width, Math.floor(i / width), height) ? 255 : 0; return b; };
	const picture = (buf: Buffer) => ({ isEmpty: () => buf.length < 24, toJPEG: () => buf, toBitmap: () => bitmap(buf.readUInt32BE(16), buf.readUInt32BE(20)), getSize: () => (buf.length < 24 ? { width: 0, height: 0 } : { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) }) });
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
	it('in a copy a changed frame counts, the others stay as Froggi made them', () => {
		const copy: AssetPack = { id: 'copy', title: '', builtIn: false, copy: true, fallback: left.id, slots: {}, crops: { [FALCON]: [1, 2, 3] } };
		expect(resolvePack([copy], 'copy', FALCON, 4)).toMatchObject({ src: '/image/characters/0/4/vs-left.png', crop: [1, 2, 3] });
		expect(resolvePack([copy], 'copy', FOX, 3)).toEqual(resolvePack([], left.id, FOX, 3));
		// Froggi's own is the same for everybody, whatever is stored under its name.
		expect(resolvePack([{ ...copy, id: left.id }], left.id, FALCON, 4)).toEqual(resolvePack([], left.id, FALCON, 4));
	});
	it('in a copy one costume changes and the others stay; in a new pack costume 0 is for all that are missing', () => {
		const pack: AssetPack = { id: 'mine', title: '', builtIn: false, fallback: left.id, slots: { [FOX]: { 0: '0.png' } } };
		expect(resolvePackImage([{ ...pack, copy: true }], 'mine', FOX, 0)).toBe('/public/asset-packs/mine/2/0.png');
		expect(resolvePackImage([{ ...pack, copy: true }], 'mine', FOX, 2)).toBe('/image/characters/2/2/vs-left.png');
		expect(resolvePackImage([pack], 'mine', FOX, 2)).toBe('/public/asset-packs/mine/2/0.png');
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
		const PUFF = 15, HEADBAND = 3, moved: AssetPack = { id: 'copy', title: '', builtIn: false, copy: true, slots: {}, fallback: left.id, crops: { [PUFF]: [100, 50, 300] } };
		expect(resolvePack([moved], 'copy', PUFF, 0).crop).toEqual([100, 50, 300]);
		expect(resolvePack([moved], 'copy', PUFF, HEADBAND).crop).toEqual([159, 83, 300]);
	});
	it("a copy of Froggi's renders is drawn like them, until its frame is moved", () => {
		const KIRBY = 4, PUFF = 15, left = BUILTIN_ASSET_PACKS.find((p) => p.id === 'builtin-render-left')!;
		const copy: AssetPack = { id: 'copy', title: '', builtIn: false, fallback: left.id, slots: { [KIRBY]: { 0: '0.png' }, [PUFF]: { 0: '0.png', 3: '3.png' } }, crops: { ...left.crops } };
		for (const [who, costume, same] of [[KIRBY, 0, 0], [KIRBY, 2, 0], [PUFF, 0, 0], [PUFF, 3, 3]]) {
			const { src, ...drawn } = resolvePack([copy], 'copy', who, costume), { src: _, ...froggis } = resolvePack([], left.id, who, same);
			expect([src, drawn]).toEqual([`/public/asset-packs/copy/${who}/${same}.png`, froggis]);
			expect(drawn.high).toBeDefined();
		}
	});
	it('nobody floats in a high element with an own picture either: it ends where the character does', () => {
		const pack = (crop: Crop, ground?: number[]): AssetPack => ({ id: 'mine', title: '', builtIn: false, fallback: left.id, slots: { [FOX]: { 0: '0.png' } }, crops: { [FOX]: crop }, ...(ground && { ground: { [FOX]: ground } }) });
		// 40 pixels free below the feet, which are at 80 to 112; a hand hangs lower at the side, and there is nothing at the right.
		const ground = [10, 10, 60, 60, 60, 40, 44, 60, -1, -1, -1, -1];
		// Chest up, nearly whole, one that a person framed with room below, a picture with empty room, and a frame beside the character: the lower edge of the view, and how wide it is.
		for (const [crop, floor, wide, low] of [[[100, 400, 200], 0, 160], [[100, 30, 270], 0, 178], [[100, -20, 200], -20, 132], [[100, 100, 200], 40, 142, ground], [[180, 100, 100], 0, 80, ground]] as [Crop, number, number, number[]?][]) {
			const { crop: frame, high } = resolvePack([pack(crop, low)], 'mine', FOX, 0), [, top, width, tall] = closeUpView(frame!, high, HIGH_RATIO).split(' ').map(Number);
			expect([crop, -top - tall >= floor - 0.01, Math.round(width)]).toEqual([crop, true, wide]);
		}
	});
	it('a high element shows as much of a face as the person framed, and the body still reaches the lower edge', () => {
		for (const [id, people] of Object.entries(FACES))
			for (const [who, [from, to]] of Object.entries(people).filter(([who]) => !who.includes('/')))
				for (const size of [0.6, 0.7, 0.8, 0.9, 1.1, 1.3]) {
					const pack = BUILTIN_ASSET_PACKS.find((p) => p.id === id)!, [middle, bottom, height] = pack.crops![who], half = (height * size * CROP_RATIO) / 2;
					const moved: Crop = [middle, bottom + height * (1 - size), height * size], floor = bottom + pack.high![who][1] * height;
					const { crop, high } = resolvePack([{ ...pack, id: 'copy', builtIn: false, copy: true, fallback: id, crops: { [who]: moved } }], 'copy', Number(who), 0), [left, top, width, tall] = closeUpView(crop!, high, HIGH_RATIO).split(' ').map(Number);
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
	const computer = (dir = fs.mkdtempSync(path.join(os.tmpdir(), 'packs-'))) => {
		const sent: AssetPack[][] = [];
		const service = new (AssetPackService as any)(dir, dir, {}, { info: () => 0, error: () => 0 }, { on: () => 0 }, { sendMessage: (topic: string, packs: AssetPack[]) => topic === 'AssetPacks' && sent.push(packs) }) as AssetPackService;
		return { dir, service, sent, titles: () => service.getPacks().map((p) => p.title) };
	};

	const png = (width: number, height: number) => { const b = Buffer.alloc(24); b.writeUInt32BE(width, 16); b.writeUInt32BE(height, 20); return b; };

	it('nothing changes a pack that comes with Froggi', async () => {
		const { service, dir, sent } = computer(), all = JSON.stringify(allPacks(service.getPacks()));
		for (const { id } of BUILTIN_ASSET_PACKS) {
			expect(service.setCrop(id, FALCON, [10, 20, 30])).toHaveProperty('error');
			expect(service.setCrop(id, FALCON, null)).toHaveProperty('error');
			expect(service.updatePack(id, { title: 'Mine', fallback: 'builtin-stock' })).toHaveProperty('error');
			expect(await service.setSlot(id, FOX, 0, { base64: png(10, 10).toString('base64') })).toHaveProperty('error');
			expect(service.deletePack(id)).toBe(false);
			service.removeSlot(id, FOX, 0);
		}
		expect(JSON.stringify(allPacks(service.getPacks()))).toBe(all);
		expect(sent).toEqual([]);
		expect(fs.readdirSync(path.join(dir, 'public/asset-packs'))).toEqual([]);
	});
	it("a copy holds only what was changed, and everything can be taken back", async () => {
		const { service, dir, sent } = computer(), copy = service.duplicatePack(LEFT) as AssetPack, file = path.join(dir, 'public/asset-packs', copy.id);
		const drawn = (character: number, skin: number) => resolvePack(sent.at(-1)!, copy.id, character, skin), froggis = (character: number, skin: number) => resolvePack([], LEFT, character, skin);
		expect(copy).toMatchObject({ builtIn: false, copy: true, fallback: LEFT, slots: {}, crops: {} });
		expect(fs.readdirSync(file)).toEqual(['manifest.json']);
		for (const c of MELEE_CHARACTER_SKINS) c.skins.forEach((_, skin) => expect(drawn(c.id, skin)).toEqual(froggis(c.id, skin)));
		expect(service.setCrop(copy.id, FALCON, [10.4, 20, 30])).toEqual({ ok: true });
		expect(JSON.parse(fs.readFileSync(path.join(file, 'manifest.json'), 'utf8')).crops).toEqual({ [FALCON]: [10, 20, 30] });
		expect(drawn(FALCON, 0).crop).toEqual([10, 20, 30]);
		service.setCrop(copy.id, FALCON, null);
		expect(drawn(FALCON, 0)).toEqual(froggis(FALCON, 0));
		await service.setSlot(copy.id, FOX, 0, { base64: png(10, 10).toString('base64') });
		expect([drawn(FOX, 0).src, drawn(FOX, 1).src]).toEqual([`/public/asset-packs/${copy.id}/2/0.png`, froggis(FOX, 1).src]);
		service.removeSlot(copy.id, FOX, 0);
		expect(drawn(FOX, 0)).toEqual(froggis(FOX, 0));
		// A copy of the copy is one too, with its changes. Another pack behind it, and the frames made on the old pictures go.
		service.setCrop(copy.id, FOX, [1, 2, 3]);
		const again = service.duplicatePack(copy.id) as AssetPack;
		expect(service.getPack(again.id)).toMatchObject({ copy: true, fallback: LEFT, crops: { [FOX]: [1, 2, 3] } });
		service.updatePack(again.id, { fallback: 'builtin-render-right' });
		expect(resolvePack(service.getPacks(), again.id, FOX, 0)).toEqual(resolvePack([], 'builtin-render-right', FOX, 0));
	});
	it('frames that beta.102 let people move in a pack from Froggi are a copy after the update, once', () => {
		const { dir } = computer(), folder = path.join(dir, 'public/asset-packs', LEFT);
		fs.mkdirSync(folder); fs.writeFileSync(path.join(folder, 'manifest.json'), JSON.stringify({ id: LEFT, title: 'Default renders (left)', slots: {}, fallback: LEFT, crops: { [FALCON]: [10, 20, 30] } }));
		const { service } = computer(dir), mine = service.moved[LEFT];
		expect(resolvePack(service.getPacks(), LEFT, FALCON, 0)).toEqual(resolvePack([], LEFT, FALCON, 0));
		expect(resolvePack(service.getPacks(), mine, FALCON, 0).crop).toEqual([10, 20, 30]);
		expect(resolvePack(service.getPacks(), mine, FOX, 0)).toEqual(resolvePack([], LEFT, FOX, 0));
		// Closed before the overlays were saved: the next start has the same pack for them.
		expect(computer(dir).service.moved).toEqual({ [LEFT]: mine });
		service.forgetMoved();
		expect(fs.existsSync(folder)).toBe(false);
		const later = computer(dir).service;
		expect([later.moved, later.getPacks().map((p) => [p.id, p.title])]).toEqual([{}, [[mine, 'Default renders (left), my close-ups']]]);
	});
	it('after the update packs that show Froggi\'s renders behind their own pictures look as before, and a frame that was moved and taken back makes no pack', () => {
		const { dir } = computer(), all = path.join(dir, 'public/asset-packs'), pack = (id: string, manifest: object) => { fs.mkdirSync(path.join(all, id)); fs.writeFileSync(path.join(all, id, 'manifest.json'), JSON.stringify({ title: id, slots: {}, ...manifest })); };
		pack(LEFT, { fallback: LEFT, crops: { [FALCON]: [10, 20, 30], [FOX]: [40, 50, 60] } });
		pack('builtin-render-right', { fallback: 'builtin-render-right', crops: {} });
		pack('mine', { fallback: LEFT, slots: { [FOX]: { 0: '0.png' } }, crops: { [FOX]: [1, 2, 3] } });
		pack('other', { fallback: 'builtin-stock' });
		// Somebody's file with such a name is no pack of Froggi's.
		if (!fs.existsSync(path.join(all, 'BUILTIN-STOCK'))) pack('Builtin-Stock', { fallback: LEFT, copy: true, crops: { [FOX]: [7, 8, 9] } });
		const { service } = computer(dir);
		expect(Object.keys(service.moved)).toEqual([LEFT]);
		expect(service.getPack('mine')!.crops).toEqual({ [FALCON]: [10, 20, 30], [FOX]: [1, 2, 3] });
		expect(service.getPack('other')!.crops).toEqual({});
		service.forgetMoved();
		expect(fs.readdirSync(all).sort()).toEqual(['Builtin-Stock', service.moved[LEFT], 'mine', 'other'].sort());
		// Imported, it gets a name of its own.
		const { 'Builtin-Render-Left': id } = service.importPacksFromZip({ 'packs/Builtin-Render-Left/manifest.json': Buffer.from('{"title":"Theirs","slots":{},"fallback":"builtin-portrait"}') });
		expect(id).toMatch(/^e\w{8}$/);
	});
	it('an id that leads out of the folder is no pack: other folders stay as they are', async () => {
		const { service, dir } = computer(), site = path.join(dir, 'Documents', 'site'), all = () => fs.readdirSync(site, { recursive: true }).map(String).sort().map((name) => [name, fs.statSync(path.join(site, name)).isFile() && fs.readFileSync(path.join(site, name), 'utf8')]);
		fs.mkdirSync(path.join(site, '2'), { recursive: true }); fs.writeFileSync(path.join(site, 'manifest.json'), '{"title":"My site","slots":{"2":{"0":"0.png"}}}'); fs.writeFileSync(path.join(site, '2/0.png'), 'mine');
		const before = all(), picture = { base64: png(10, 10).toString('base64') };
		for (const id of ['../../Documents/site', '../asset-packs/../../Documents/site', '..', '.', '', '../../Documents/site/']) {
			expect(service.deletePack(id)).toBe(false);
			expect(service.setCrop(id, FOX, [1, 2, 3])).toHaveProperty('error');
			expect(service.updatePack(id, { title: 'Theirs' })).toHaveProperty('error');
			expect(service.duplicatePack(id)).toHaveProperty('error');
			expect(await service.setSlot(id, FOX, 0, picture)).toHaveProperty('error');
			service.removeSlot(id, FOX, 0);
			expect(service.packZipFiles(id)).toEqual({});
		}
		expect(all()).toEqual(before);
		// A shared file names its pack: that name stays a name.
		service.importPacksFromZip({ 'packs/../manifest.json': Buffer.from('{"title":"Out","slots":{}}'), 'packs/..\\..\\x/manifest.json': Buffer.from('{"title":"Out too","slots":{}}') });
		expect(fs.readdirSync(path.join(dir, 'public/asset-packs')).every((name) => /^[\w.-]+$/.test(name))).toBe(true);
		expect([fs.readdirSync(dir).sort(), fs.readdirSync(path.join(dir, 'public')), all()]).toEqual([['Documents', 'public'], ['asset-packs'], before]);
	});
	it('refuses what is no frame, no character and no pack', () => {
		const { service } = computer(), { id: mine } = service.duplicatePack(LEFT) as AssetPack;
		for (const [id, character, crop] of [[mine, FALCON, [1, 2, -3]], [mine, 26, [1, 2, 3]], ['none', FALCON, [1, 2, 3]]] as [string, number, any][]) expect(service.setCrop(id, character, crop)).toHaveProperty('error');
	});
	it('a shared overlay brings its close-ups as a copy, once, and leaves mine alone; also one from beta.102', () => {
		const from = computer(), to = computer(), copy = from.service.duplicatePack(LEFT) as AssetPack, mine = to.service.duplicatePack(LEFT) as AssetPack;
		from.service.setCrop(copy.id, FALCON, [10, 20, 30]); to.service.setCrop(mine.id, FOX, [7, 8, 9]);
		const old = { [`packs/${LEFT}/manifest.json`]: Buffer.from(JSON.stringify({ id: LEFT, title: 'Default renders (left)', slots: {}, fallback: LEFT, crops: { [FALCON]: [10, 20, 30] } })) };
		const { [LEFT]: id } = to.service.importPacksFromZip(old);
		expect(id).not.toBe(LEFT);
		expect(resolvePack(to.service.getPacks(), id, FALCON, 2)).toMatchObject({ src: '/image/characters/0/2/vs-left.png', crop: [10, 20, 30] });
		expect(to.service.getPack(mine.id)!.crops).toEqual({ [FOX]: [7, 8, 9] });
		// Again, and the same thing from somebody with this version: it is there already.
		expect(to.service.importPacksFromZip(old)).toEqual({ [LEFT]: id });
		expect(to.service.importPacksFromZip(from.service.packZipFiles(copy.id))).toEqual({ [copy.id]: id });
		expect(to.titles().sort()).toEqual(['Default renders (left) (2)', 'Default renders (left) - copy']);
		expect(from.service.packZipFiles(LEFT)).toEqual({}); // Froggi's own isn't sent
	});
	it('another picture ends the close-up only when it has another size', async () => {
		const { service, dir } = computer(), shipped = path.join(dir, 'build/image/characters', String(FOX));
		for (const skin of [0, 1]) { fs.mkdirSync(path.join(shipped, String(skin)), { recursive: true }); fs.writeFileSync(path.join(shipped, String(skin), 'vs-left.png'), png(700, 720)); }
		const copy = service.duplicatePack(LEFT) as AssetPack, frame = () => service.getPack(copy.id)!.crops![FOX];
		const put = (skin: number, picture: Buffer, ext = 'png') => service.setSlot(copy.id, FOX, skin, { base64: `data:image/${ext};base64,` + picture.toString('base64') });
		expect(await put(1, png(700, 720))).toHaveProperty('ok');
		expect(frame()).toEqual(BUILTIN_ASSET_PACKS.find((p) => p.id === LEFT)!.crops![FOX]);
		expect(await put(1, png(300, 300))).toHaveProperty('ok');
		expect(frame()).toBeUndefined();
		// Costume 0 is still Froggi's, with Froggi's frame.
		expect(resolvePack(service.getPacks(), copy.id, FOX, 0)).toEqual(resolvePack([], LEFT, FOX, 0));
		// Its frame goes with it; with a picture as large as Froggi's it stays.
		service.setCrop(copy.id, FOX, [1, 2, 3]); service.removeSlot(copy.id, FOX, 1);
		expect(frame()).toBeUndefined();
		await put(1, png(700, 720)); service.setCrop(copy.id, FOX, [1, 2, 3]); service.removeSlot(copy.id, FOX, 1);
		expect(frame()).toEqual([1, 2, 3]);
		await put(1, png(300, 300)); expect(frame()).toBeUndefined(); // and one whose size can't be read
		service.setCrop(copy.id, FOX, [1, 2, 3]); await put(1, png(300, 300), 'webp'); expect(frame()).toBeUndefined();
		// The picture a frame was made on is gone: Froggi's picture, with Froggi's frame.
		await put(0, png(300, 300)); service.setCrop(copy.id, FOX, [1, 2, 3]); service.removeSlot(copy.id, FOX, 0);
		expect(resolvePack(service.getPacks(), copy.id, FOX, 0)).toEqual(resolvePack([], LEFT, FOX, 0));
	});
	it('a frame made for a picture of another size counts for the person\'s pictures, and Froggi\'s beside them keep Froggi\'s', async () => {
		const { service, dir } = computer(), shipped = path.join(dir, 'build/image/characters', String(FOX));
		for (const skin of [0, 1, 2]) { fs.mkdirSync(path.join(shipped, String(skin)), { recursive: true }); fs.writeFileSync(path.join(shipped, String(skin), 'vs-left.png'), png(700, 720)); }
		const { id } = service.duplicatePack(LEFT) as AssetPack, pack = () => service.getPack(id)!, seen = (skin: number) => resolvePack(service.getPacks(), id, FOX, skin), froggis = (skin: number) => resolvePack([], LEFT, FOX, skin);
		const put = (skin: number, picture: Buffer) => service.setSlot(id, FOX, skin, { base64: picture.toString('base64') });
		await put(1, png(300, 300)); service.setCrop(id, FOX, [100, 110, 120]);
		expect([seen(0), seen(1).crop, seen(2)]).toEqual([froggis(0), [100, 110, 120], froggis(2)]);
		// The AI reads the numbers on the picture they are for, and sees no costume they don't count for.
		const sheet = closeUpSheet(service.getPacks(), id, [FOX]), cells = JSON.parse(decodeURIComponent(sheet.page).match(/const CELLS = (\[.*?\]);\n/s)![1]);
		expect([cells[0].name, cells[0].src, cells[0].boxes.map((b: { kind: string }) => b.kind)]).toEqual(['Fox, Red', expect.stringContaining(`/asset-packs/${id}/2/1.png`), ['now', 'example', 'high', 'high']]);
		// Another one of that size keeps the frame, also when the first one goes; a copy and a shared file have the same.
		await put(2, png(300, 300)); expect(seen(2).crop).toEqual([100, 110, 120]);
		service.removeSlot(id, FOX, 1); expect([seen(1), seen(2).crop]).toEqual([froggis(1), [100, 110, 120]]);
		const twin = service.duplicatePack(id) as AssetPack, there = computer().service, theirs = there.importPacksFromZip(service.packZipFiles(id))[id];
		expect(resolvePack(service.getPacks(), twin.id, FOX, 0)).toEqual(froggis(0));
		expect([resolvePack(there.getPacks(), theirs, FOX, 0).crop, resolvePack(there.getPacks(), theirs, FOX, 2).crop]).toEqual([froggis(0).crop, [100, 110, 120]]);
		service.removeSlot(id, FOX, 2); expect([pack().crops, pack().apart, pack().ground]).toEqual([{}, {}, {}]);
		// As large as Froggi's: one frame for all of them, as in a pack without own pictures.
		await put(1, png(700, 720)); service.setCrop(id, FOX, [400, 300, 200]);
		expect([seen(0).crop, seen(1).crop]).toEqual([[400, 300, 200], [400, 300, 200]]);
	});
	it("an AI's suggestion changes nothing before the yes, also in a pack from beta.102 with a picture of another size", async () => {
		const { service, dir } = computer(), shipped = path.join(dir, 'build/image/characters', String(FOX));
		for (const skin of [0, 1]) { fs.mkdirSync(path.join(shipped, String(skin)), { recursive: true }); fs.writeFileSync(path.join(shipped, String(skin), 'vs-left.png'), png(700, 720)); }
		const { id } = service.duplicatePack(LEFT) as AssetPack, file = path.join(dir, 'public/asset-packs', id, 'manifest.json');
		await service.setSlot(id, FOX, 1, { base64: png(300, 300).toString('base64') }); service.setCrop(id, FOX, [100, 110, 120]);
		const { apart, ...before } = JSON.parse(fs.readFileSync(file, 'utf8'));
		expect(apart).toEqual({ [FOX]: true });
		fs.writeFileSync(file, JSON.stringify(before));
		const later = computer(dir).service, seen = () => [0, 1].map((skin) => resolvePack(later.getPacks(), id, FOX, skin)), was = seen();
		later.setCrop(id, FOX, [1, 2, 3], true); expect(seen()).toEqual(was);
		later.answerSuggestion(id, false, FOX); expect(seen()).toEqual(was);
		later.setCrop(id, FOX, [1, 2, 3], true); later.answerSuggestion(id, true, FOX);
		expect(seen().map(({ crop }) => crop)).toEqual([resolvePack([], LEFT, FOX, 0).crop, [1, 2, 3]]);
	});
	it('a picture is measured when it is put in: where the character ends, not where the file does', async () => {
		const { service } = computer(), to = computer(), { id } = service.createPack('Mine', LEFT), ground = (of = service, pack = id) => of.getPack(pack)!.ground?.[FOX];
		const put = (skin: number, picture: Buffer, ext = 'png') => service.setSlot(id, FOX, skin, { base64: `data:image/${ext};base64,` + picture.toString('base64') });
		// 40 wide: a leg from 0 to 15 that ends 30 above the edge, one from 16 to 31 that ends 5 above it, nothing beside them.
		mockShows = (x, y, height) => (x < 16 ? height - 1 - y >= 30 : x < 32 && height - 1 - y >= 5);
		await put(0, png(40, 100)); expect(ground()).toEqual([30, 5, -1]);
		await put(1, png(20, 20)); expect(ground()).toEqual([30, 5, -1]); // the frame is made on costume 0
		expect((service.duplicatePack(id) as AssetPack).ground).toEqual({ [FOX]: [30, 5, -1] });
		expect(ground(to.service, to.service.importPacksFromZip(service.packZipFiles(id))[id])).toEqual([30, 5, -1]);
		await put(0, Buffer.from('RIFF WEBP'), 'webp'); expect(ground()).toEqual([]); // one Electron can't read ends at its edge
		service.removeSlot(id, FOX, 0); expect(ground()).toEqual([-1, 5]); // the frame is made on costume 1 now
		service.removeSlot(id, FOX, 1); expect(ground()).toBeUndefined();
		mockShows = () => true;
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

describe('the AI frames characters', () => {
	const LEFT = 'builtin-render-left', KIRBY = 4, FOX = 2;
	let overlays: Record<string, unknown> = {};
	/** What the page draws, out of its address. */
	const cells = (page: string) => JSON.parse(/const CELLS = (.*?);\n/s.exec(decodeURIComponent(page))![1]);
	const tools = () => {
		const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'packs-')), server = new McpServer({ name: 'test', version: '0' });
		mcpContext.assetPackService = new (AssetPackService as any)(dir, dir, {}, { info: () => 0, error: () => 0 }, { on: () => 0 }, { sendMessage: () => 0 }) as AssetPackService;
		mcpContext.overlayStore = { getOverlays: async () => overlays } as any;
		registerAssetPackReadTools(server); registerAssetPackWriteTools(server);
		mockPages.length = 0;
		return (name: string, args: object) => (server as any)._registeredTools[name].handler(args, {}) as Promise<{ isError?: boolean; content: { type: string; text: string }[] }>;
	};

	it('sees the picture, the frame, every costume and how Froggi did it', () => {
		const mine: AssetPack = { id: 'mine', title: '', builtIn: false, fallback: 'builtin-render-right', slots: { [FOX]: { 0: '</script>.png' } }, crops: { [FOX]: [100, 50, 200] } };
		const { page, width, height } = closeUpSheet([mine], 'mine', [KIRBY, FOX, FOX]), [fox, kirby] = cells(page);
		expect([width, height]).toEqual([2 * 744 + 8, 760]);
		expect(decodeURIComponent(page).match(/<\/script>/g)).toHaveLength(1);
		expect(fox).toMatchObject({ id: FOX, name: 'Fox', frame: [20, -250, 160, 200] });
		expect(fox.src).toMatch(/^http:\/\/127\.0\.0\.1:\d+\/public\/asset-packs\/mine\/2\//);
		expect(fox.boxes.map((b: { says: string }) => b.says)).toEqual(['In overlays now', "Froggi's, the example", 'In a high element', "Froggi's, high"]); // the other costumes show this very picture
		expect(fox.boxes[1].src).toMatch(/\/image\/characters\/2\/0\/vs-right\.png$/);
		expect(kirby.boxes).toHaveLength(4 + MELEE_CHARACTER_SKINS.find((c) => c.id === KIRBY)!.skins.length - 1);
		const costumes = (pack: Partial<AssetPack>) => cells(closeUpSheet([{ ...mine, ...pack }], 'mine', [FOX]).page)[0].boxes.slice(4).map((b: { says: string }) => b.says);
		expect([costumes({ slots: { [FOX]: { 0: '0.png', 2: '2.png' } } }), costumes({ copy: true })]).toEqual([['Blue'], ['Red', 'Blue', 'Green']]);
		expect(cells(closeUpSheet([], LEFT, MELEE_CHARACTER_SKINS.map((c) => c.id)).page)).toHaveLength(4);
		expect(closeUpSheet([], LEFT, [FOX])).toMatchObject({ width: 2 * 744, height: 2 * 760 }); // one alone is twice as large
	});
	it("frames several at once in a copy, sees the result, and is told how when the pack is Froggi's", async () => {
		const call = tools();
		const look = await call('get_asset_pack_close_ups', { packId: LEFT, characterIds: [FOX] });
		expect(look.content.map((c) => c.type)).toEqual(['image', 'text']);
		expect(look.content[1].text).toMatch(/whole face comes first[\s\S]*never changes[\s\S]*fromPackId[\s\S]*"character":"Fox","closeUp":\[/);
		expect(await call('set_asset_pack_close_up', { packId: LEFT, closeUps: [{ characterId: FOX, closeUp: [1, 2, 3] }] })).toMatchObject({ isError: true, content: [{ text: expect.stringMatching(/Duplicate it first/) }] });
		const { packId } = JSON.parse((await call('create_asset_pack', { fromPackId: LEFT, title: 'Mine' })).content[0].text);
		const set = await call('set_asset_pack_close_up', { packId, closeUps: [{ characterId: FOX, closeUp: [100, 50, 200] }, { characterId: KIRBY, closeUp: [200, 60, 300] }] });
		expect(JSON.parse(set.content[1].text)).toEqual({ ok: true, set: 2, usedIn: [] });
		expect(cells(mockPages.at(-1)!).map((c: { frame: number[] }) => c.frame)).toEqual([[20, -250, 160, 200], [80, -360, 240, 300]]);
		const { copy, characters } = JSON.parse((await call('get_asset_pack', { packId })).content[0].text);
		expect([copy, characters.find((c: { characterId: number }) => c.characterId === FOX)]).toEqual([true, { characterId: FOX, character: 'Fox', own: [], froggis: ['0 Default', '1 Red', '2 Blue', '3 Green'], closeUp: [100, 50, 200] }]);
		expect(characters[0]).not.toHaveProperty('closeUp'); // Froggi's picture with Froggi's frame: nothing to do
	});

	it('only suggests frames: they count after a yes, and a new picture ends them', async () => {
		const call = tools(), service = mcpContext.assetPackService!, png = Buffer.alloc(24); png.writeUInt32BE(40, 16); png.writeUInt32BE(40, 20);
		const suggest = (packId: string, ...characterIds: number[]) => call('suggest_asset_pack_close_ups', { packId, closeUps: characterIds.map((characterId) => ({ characterId, closeUp: [100, 50, 200] })) });
		expect(await suggest(LEFT, FOX)).toMatchObject({ isError: true, content: [{ text: expect.stringMatching(/Duplicate it first/) }] });
		const { packId } = JSON.parse((await call('create_asset_pack', { fromPackId: LEFT })).content[0].text);
		const now = () => { const { crops, suggested } = service.getPack(packId)!; return { crops, waiting: Object.keys(suggested ?? {}).map(Number) }; };

		const told = await suggest(packId, FOX, KIRBY);
		expect(JSON.parse(told.content[1].text)).toEqual({ ok: true, suggested: 2, page: `/obs/overlay/assets?pack=${packId}`, usedIn: [] });
		expect(cells(mockPages.at(-1)!)[0]).toMatchObject({ frame: [20, -250, 160, 200], boxes: [{ says: 'As you suggest it' }, {}, {}, {}, {}, {}, {}] });
		expect(now()).toEqual({ crops: {}, waiting: [FOX, KIRBY] });
		expect(resolvePack(service.getPacks(), packId, FOX, 0)).toEqual(resolvePack([], LEFT, FOX, 0)); // overlays show it as before
		expect(Buffer.from(service.packZipFiles(packId)[`packs/${packId}/manifest.json`]).toString()).not.toContain('suggested');
		expect((await call('get_asset_pack_close_ups', { packId, characterIds: [FOX] })).content[1].text).toContain('"suggested":[100,50,200]');

		service.answerSuggestion(packId, false, KIRBY);
		expect(now()).toEqual({ crops: {}, waiting: [FOX] });
		service.answerSuggestion(packId, true, null); // as it arrives from the page for all of them
		expect(now()).toEqual({ crops: { [FOX]: [100, 50, 200] }, waiting: [] });

		await suggest(packId, FOX, KIRBY);
		await call('set_asset_pack_close_up', { packId, closeUps: [{ characterId: FOX, closeUp: [1, 2, 3] }] }); // a yes in the chat, or a frame moved by hand
		expect(now()).toEqual({ crops: { [FOX]: [1, 2, 3] }, waiting: [KIRBY] });
		await call('set_asset_pack_slot', { packId, characterId: KIRBY, skinId: 0, base64: png.toString('base64') });
		expect(now().waiting).toEqual([]);
		await suggest(packId, FOX);
		service.updatePack(packId, { fallback: 'builtin-portrait' });
		expect(now().waiting).toEqual([]);
	});

	it("knows which characters to crop, and which of the person's overlays show them", async () => {
		const call = tools(), read = async (args: object) => JSON.parse((await call('get_asset_pack', args)).content[0].text);
		const { packId } = JSON.parse((await call('create_asset_pack', { title: 'Mine', fallback: LEFT })).content[0].text), png = Buffer.alloc(24); png.writeUInt32BE(40, 16); png.writeUInt32BE(40, 20);
		await call('set_asset_pack_slot', { packId, characterId: FOX, skinId: 0, base64: png.toString('base64') });
		const element = (assetPack: string, objectFit: string) => ({ data: { assetPack, image: { objectFit } } }), scene = (...items: object[]) => ({ layers: [{ items }] });
		overlays = {
			mine: { id: 'mine', title: 'My HUD', inGame: scene(element(packId, 'crop'), element(packId, 'contain'), element('other', 'crop')), postGame: scene(element(packId, 'crop')) },
			demo: { id: 'demo', title: 'Demo', isDemo: true, inGame: scene(element(packId, 'crop')) }, gone: { id: 'gone', title: 'Gone', deletedAt: 'now', inGame: scene(element(packId, 'crop')) },
		};
		const usedIn = [{ overlayId: 'mine', title: 'My HUD', characterElements: 3, showWholePicture: 1 }];
		expect(await read({ packId, only: 'own' })).toMatchObject({ usedIn, characters: [{ characterId: FOX, own: ['0 Default'], missing: ['1 Red', '2 Blue', '3 Green'], closeUp: 'none: shown whole' }] });
		expect((await read({ packId, only: 'missing' })).characters).toHaveLength(26);
		expect((await read({ packId: LEFT, only: 'missing' })).characters).toHaveLength(0);
		expect(JSON.parse((await call('set_asset_pack_close_up', { packId, closeUps: [{ characterId: FOX, closeUp: [20, 10, 20] }] })).content[1].text)).toEqual({ ok: true, set: 1, usedIn });
		expect((await call('get_asset_pack_close_ups', { packId, characterIds: [FOX] })).content[1].text).toContain(`Overlays with this pack: ${JSON.stringify(usedIn)}`);
		overlays = {};
	});
});

describe('Melee character skins', () => {
	it('covers all 26 characters with 4–6 skins each', () => {
		expect(MELEE_CHARACTER_SKINS).toHaveLength(26);
		for (const c of MELEE_CHARACTER_SKINS) expect(c.skins.length).toBeGreaterThanOrEqual(4);
		expect(MELEE_CHARACTER_SKINS.find((c) => c.name === 'Fox')?.skins).toEqual(['Default', 'Red', 'Blue', 'Green']);
	});
});
