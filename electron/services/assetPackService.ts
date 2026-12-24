import { delay, inject, singleton } from 'tsyringe';
import type { ElectronLog } from 'electron-log';
import { app, BrowserWindow, dialog, nativeImage } from 'electron';
import fs from 'fs';
import path from 'path';
import { TypedEmitter } from '../../frontend/src/lib/utils/customEventEmitter';
import { MessageHandler } from './messageHandler';
import { NotificationType } from '../../frontend/src/lib/models/enum';
import { GROUND_STEP, allPacks, BUILTIN_ASSET_PACKS, framedSkin, isCrop, type AssetPack, type Crop } from '../../frontend/src/lib/models/types/assetPack';
import { MELEE_CHARACTER_SKINS } from '../../frontend/src/lib/models/constants/meleeCharacterSkins';
import { newId } from '../utils/functions';
import {
	buildFroggiZip,
	FROGGI_EXT,
	hashFiles,
	IMAGE_EXTS,
	normalizeImage,
	readFroggiZip,
	readJsonEntry,
	safeName, wrongKindMessage } from '../utils/froggiFile';

type PackManifest = Omit<AssetPack, 'builtIn' | 'builtinFile'>;
const builtIn = (id: string) => BUILTIN_ASSET_PACKS.find((pack) => pack.id === id);

/** `ground` of a picture (assetPack.ts). Empty for one Electron can't read (GIF, WebP). */
const groundOf = (data: Buffer): number[] => {
	const picture = nativeImage.createFromBuffer(data), { width, height } = picture.getSize();
	if (!width) return [];
	const pixels = picture.toBitmap(), shows = (x: number, y: number) => pixels[(y * width + x) * 4 + 3] > 40; // not a soft shadow
	return Array.from({ length: Math.ceil(width / GROUND_STEP) }, (_, column) => {
		const from = column * GROUND_STEP, to = Math.min(width, from + GROUND_STEP);
		for (let y = height - 1; y >= 0; y--) for (let x = from; x < to; x++) if (shows(x, y)) return height - 1 - y;
		return -1;
	});
};
export type SlotSource = { filePath?: string; picker?: boolean; base64?: string; url?: string };

/**
 * Character asset packs (see frontend/src/lib/models/types/assetPack.ts). Each custom pack is a folder
 * appData/public/asset-packs/<id>/ with manifest.json + <characterId>/<file>; the folder is the source
 * of truth (no database). Built-in packs never change (user, 2026-12-24) and live in the bundled frontend images. A copy of one
 * holds only what the person changed, so everything can be taken back.
 */
@singleton()
export class AssetPackService {
	private readonly dir: string;
	/** Built-in packs that were changed with beta.102, and the packs they became: overlays follow (StoreOverlay.migrateOverlays). */
	readonly moved: Record<string, string> = {};
	/** By pack: AssetPack.suggested. Not in the folder, so a pack never holds what nobody said yes to. */
	private readonly suggested = new Map<string, Record<string, Crop>>();

	constructor(
		@inject('AppDir') private appDir: string,
		@inject('RootDir') private rootDir: string,
		@inject('BrowserWindow') private mainWindow: BrowserWindow,
		@inject('ElectronLog') private log: ElectronLog,
		@inject('ClientEmitter') private clientEmitter: TypedEmitter,
		@inject(delay(() => MessageHandler)) private messageHandler: MessageHandler,
	) {
		this.dir = path.join(this.appDir, 'public', 'asset-packs');
		fs.mkdirSync(this.dir, { recursive: true });
		this.keepChangedFrames();
		this.initEventListeners();
		this.log.info('Initializing Asset Pack Service');
	}

	// ── Read ────────────────────────────────────────────────────────────────

	/** beta.102 could move the frames of a built-in pack. What somebody moved there becomes a pack of their own, and stays in their packs that show Froggi's behind their own pictures. */
	private keepChangedFrames() {
		for (const own of this.changedBuiltIns()) {
			const crops = this.readManifest(own.id)?.crops ?? {}, packs = this.getPacks();
			if (!Object.keys(crops).length) continue;
			// It is there already when Froggi was closed before the overlays were saved.
			const made = packs.find((p) => p.copy && p.fallback === own.id && JSON.stringify(p.crops) === JSON.stringify(crops)), id = made?.id ?? newId();
			if (!made) this.writeManifest({ id, title: `${own.title}, my close-ups`, slots: {}, fallback: own.id, copy: true, crops, createdAt: new Date().toISOString() });
			for (const { builtIn: _, suggested: __, ...pack } of packs) if (pack.fallback === own.id && pack.id !== id)
				this.writeManifest({ ...pack, crops: { ...Object.fromEntries(Object.entries(crops).filter(([character]) => !pack.slots[character])), ...pack.crops } });
			this.moved[own.id] = id;
		}
	}
	/** The built-in packs beta.102 left a folder for. By its very name: elsewhere "Builtin-…" is a pack of the person's. */
	private changedBuiltIns = () => { const folders = fs.readdirSync(this.dir); return BUILTIN_ASSET_PACKS.filter((pack) => folders.includes(pack.id)); };

	/** The overlays are saved with the packs they follow now (StoreOverlay.migrateOverlays): what beta.102 left can go. */
	forgetMoved() {
		try {
			for (const own of this.changedBuiltIns()) fs.rmSync(path.join(this.dir, own.id), { recursive: true, force: true });
		} catch (e) {
			this.log.warn('The changed frames from beta.102 stay until the next start:', e);
		}
	}

	/** The person's packs (allPacks adds the built-in ones). */
	getPacks(): AssetPack[] {
		const packs: AssetPack[] = [];
		for (const id of fs.readdirSync(this.dir)) {
			const manifest = this.readManifest(id);
			if (manifest && !builtIn(id)) packs.push({ ...manifest, builtIn: false, suggested: this.suggested.get(id) });
		}
		return packs.sort((a, b) => a.title.localeCompare(b.title));
	}

	getPack(id: string): AssetPack | undefined {
		return allPacks(this.getPacks()).find((p) => p.id === id);
	}

	private readManifest(id: string): PackManifest | undefined {
		if (safeName(String(id)) !== id) return undefined; // another device or an AI could name a folder outside
		try {
			const m = JSON.parse(fs.readFileSync(path.join(this.dir, id, 'manifest.json'), 'utf8')) as PackManifest;
			const crops = Object.fromEntries(Object.entries(m.crops ?? {}).filter(([, crop]) => isCrop(crop)));
			return { ...m, id, slots: m.slots ?? {}, fallback: m.fallback || 'builtin-stock', crops };
		} catch {
			return undefined;
		}
	}

	private writeManifest(manifest: PackManifest) {
		fs.mkdirSync(path.join(this.dir, manifest.id), { recursive: true });
		fs.writeFileSync(path.join(this.dir, manifest.id, 'manifest.json'), JSON.stringify(manifest, null, 2));
	}

	emitPacks() {
		this.messageHandler.sendMessage('AssetPacks', this.getPacks());
	}

	private customOrError(id: string): PackManifest | { error: string } {
		if (builtIn(id)) return { error: 'Built-in packs are read-only. Duplicate it first.' };
		return this.readManifest(id) ?? { error: `No asset pack "${id}"` };
	}

	// ── Write ───────────────────────────────────────────────────────────────

	createPack(title: string, fallback = 'builtin-stock'): AssetPack {
		const manifest: PackManifest = { id: newId(), title: title.trim() || 'New asset pack', slots: {}, fallback, createdAt: new Date().toISOString() };
		this.writeManifest(manifest);
		this.emitPacks();
		return { ...manifest, builtIn: false };
	}

	duplicatePack(id: string): AssetPack | { error: string } {
		const source = this.getPack(id);
		if (!source) return { error: `No asset pack "${id}"` };
		const copy: PackManifest = { id: newId(), title: `${source.title} - copy`, slots: source.slots, fallback: source.fallback, copy: source.builtIn || source.copy, crops: source.builtIn ? {} : source.crops, apart: source.apart, ground: source.ground, createdAt: new Date().toISOString() };
		if (!source.builtIn) fs.cpSync(path.join(this.dir, id), path.join(this.dir, copy.id), { recursive: true });
		this.writeManifest(copy);
		this.emitPacks();
		return { ...copy, builtIn: false };
	}

	updatePack(id: string, patch: { title?: string; fallback?: string }): AssetPack | { error: string } {
		const m = this.customOrError(id);
		if ('error' in m) return m;
		if (patch.title?.trim()) m.title = patch.title.trim();
		if (patch.fallback && builtIn(patch.fallback) && patch.fallback !== m.fallback) {
			m.fallback = patch.fallback;
			m.crops = Object.fromEntries(Object.entries(m.crops ?? {}).filter(([character]) => m.slots[character])); // the others were made on other pictures
			for (const character of Object.keys(m.slots)) this.keepApart(m, Number(character));
			this.suggested.delete(id);
		}
		this.writeManifest(m);
		this.emitPacks();
		return { ...m, builtIn: false };
	}

	deletePack(id: string): boolean {
		const m = this.customOrError(id);
		if ('error' in m) return false;
		fs.rmSync(path.join(this.dir, id), { recursive: true, force: true });
		this.suggested.delete(id);
		this.log.info('Deleted asset pack', id);
		this.emitPacks();
		return true;
	}

	/** A picture that comes with Froggi. */
	private bundledFile(pack: AssetPack | undefined, characterId: number, skinId: number): string {
		const base = [path.join(this.rootDir, 'build', 'image', 'characters'), path.join(this.rootDir, 'frontend', 'static', 'image', 'characters')].find((d) => fs.existsSync(d));
		return base ? path.join(base, String(characterId), String(skinId), pack?.builtinFile ?? 'stock.png') : '';
	}

	/** The size of the picture that shows for a costume now. NaN, never the same as another = one Electron can't measure (GIF, WebP). */
	private sizeShown(m: PackManifest, characterId: number, skinId: number): string | number {
		const own = m.slots[characterId]?.[skinId] ?? (m.copy ? undefined : m.slots[characterId]?.[0]);
		const { width, height } = nativeImage.createFromPath(own ? path.join(this.dir, m.id, String(characterId), own) : this.bundledFile(builtIn(m.fallback), characterId, skinId)).getSize();
		return width ? `${width} x ${height}` : NaN;
	}

	/** Sets `apart`: a frame can't fit Froggi's pictures and one with another size. */
	private keepApart(m: PackManifest, characterId: number) {
		const { [characterId]: _, ...others } = m.apart ?? {}, own = Object.keys(m.slots[characterId] ?? {}).map(Number);
		m.apart = own.some((skin) => this.sizeShown(m, characterId, skin) !== this.sizeShown({ ...m, slots: {} }, characterId, skin)) ? { ...others, [characterId]: true } : others;
	}

	/** A picture from the person. A close-up counts in the pixels of the one it was made on: another size, and the character shows whole again. */
	private putPicture(m: PackManifest, characterId: number, skinId: number, buf: Buffer, ext: string): { error: string } | undefined {
		const before = this.sizeShown(m, characterId, m.apart?.[characterId] ? framedSkin(m, characterId) : skinId), froggis = m.slots[characterId] ? undefined : builtIn(m.fallback)?.crops?.[characterId];
		const { [characterId]: frame = froggis, ...others } = m.crops ?? {}, failed = this.storeSlotFile(m, characterId, skinId, buf, ext);
		if (!failed) m.crops = frame && this.sizeShown(m, characterId, skinId) === before ? { ...others, [characterId]: frame } : others;
		if (!failed) {
			this.keepApart(m, characterId);
			this.dropSuggestion(m.id, [characterId]);
		}
		return failed;
	}

	private storeSlotFile(manifest: PackManifest, characterId: number, skinId: number, buf: Buffer, ext: string): { error: string } | undefined {
		const normalized = normalizeImage(buf, ext);
		if ('error' in normalized) return normalized;
		const charDir = path.join(this.dir, manifest.id, String(characterId));
		fs.mkdirSync(charDir, { recursive: true });
		const old = manifest.slots[characterId]?.[skinId];
		if (old) fs.rmSync(path.join(charDir, old), { force: true });
		const fileName = `${skinId}${normalized.ext}`;
		fs.writeFileSync(path.join(charDir, fileName), normalized.data);
		manifest.slots[characterId] = { ...(manifest.slots[characterId] ?? {}), [skinId]: fileName };
		if (skinId === framedSkin(manifest, characterId)) manifest.ground = { ...manifest.ground, [characterId]: groundOf(normalized.data) };
		return undefined;
	}

	/** Sets one character/skin image from a local file, a Froggi file picker, base64 data or a URL. */
	async setSlot(id: string, characterId: number, skinId: number, source: SlotSource): Promise<{ ok: true; fileName: string } | { error: string } | { canceled: true }> {
		const m = this.customOrError(id);
		if ('error' in m) return m;
		const character = MELEE_CHARACTER_SKINS.find((c) => c.id === characterId);
		if (!character) return { error: `Unknown character id ${characterId} (0–25)` };
		if (skinId < 0 || skinId >= character.skins.length) return { error: `${character.name} has skins 0–${character.skins.length - 1}` };

		let buf: Buffer;
		let ext: string;
		try {
			if (source.url) {
				const res = await fetch(source.url);
				if (!res.ok) return { error: `Download failed: HTTP ${res.status}` };
				buf = Buffer.from(await res.arrayBuffer());
				const ct = (res.headers.get('content-type') ?? '').split(';')[0];
				ext = path.extname(new URL(source.url).pathname) || ({ 'image/png': '.png', 'image/jpeg': '.jpg', 'image/gif': '.gif', 'image/webp': '.webp' } as Record<string, string>)[ct] || '';
			} else if (source.base64) {
				const mime = /^data:([^;]+);base64,/.exec(source.base64)?.[1];
				ext = ({ 'image/png': '.png', 'image/jpeg': '.jpg', 'image/gif': '.gif', 'image/webp': '.webp' } as Record<string, string>)[mime ?? ''] ?? '.png';
				buf = Buffer.from(source.base64.replace(/^data:[^,]*,/, ''), 'base64');
			} else {
				let filePath = source.filePath;
				if (!filePath) {
					this.mainWindow.show();
					this.mainWindow.focus();
					const { canceled, filePaths } = await dialog.showOpenDialog(this.mainWindow, {
						title: `${character.name}, ${character.skins[skinId]} (skin ${skinId})`,
						properties: ['openFile'],
						filters: [{ name: 'Images', extensions: IMAGE_EXTS.map((e) => e.slice(1)) }],
					});
					if (canceled || !filePaths[0]) return { canceled: true };
					filePath = filePaths[0];
				}
				buf = fs.readFileSync(filePath);
				ext = path.extname(filePath);
			}
		} catch (e) {
			return { error: `Could not read image: ${(e as Error).message}` };
		}
		const failed = this.putPicture(m, characterId, skinId, buf, ext);
		if (failed) return failed;
		this.writeManifest(m);
		this.emitPacks();
		return { ok: true, fileName: m.slots[characterId][skinId] };
	}

	removeSlot(id: string, characterId: number, skinId: number) {
		const m = this.customOrError(id);
		if ('error' in m) return;
		const file = m.slots[characterId]?.[skinId];
		if (!file) return;
		const before = this.sizeShown(m, characterId, skinId), framed = framedSkin(m, characterId) === skinId;
		fs.rmSync(path.join(this.dir, id, String(characterId), file), { force: true });
		delete m.slots[characterId][skinId];
		if (!Object.keys(m.slots[characterId]).length) delete m.slots[characterId];
		if (framed) {
			// The frame was made on that picture: the next one of the person's, or Froggi's, has to be as large.
			const next = framedSkin(m, characterId), left = m.slots[characterId]?.[next];
			if (this.sizeShown(m, characterId, left ? next : skinId) !== before) delete m.crops?.[characterId];
			if (left) m.ground = { ...m.ground, [characterId]: groundOf(fs.readFileSync(path.join(this.dir, id, String(characterId), left))) };
			else delete m.ground?.[characterId];
		}
		this.keepApart(m, characterId);
		this.dropSuggestion(id, [characterId]);
		this.writeManifest(m);
		this.emitPacks();
	}

	/** The frame of a character's close-up. null = Froggi's own again (with a picture of the person: the whole picture). `suggest`: it only waits for the person's answer. */
	setCrop(id: string, characterId: number, crop: Crop | null, suggest = false): { error: string } | { ok: true } {
		const m = this.customOrError(id);
		if ('error' in m) return m;
		if (!MELEE_CHARACTER_SKINS.some((c) => c.id === characterId)) return { error: `Unknown character id ${characterId} (0–25)` };
		if (crop && !isCrop(crop)) return { error: 'A frame is [middle, bottom, height] in pixels' };
		const { [characterId]: _, ...others } = (suggest ? this.suggested.get(id) : m.crops) ?? {};
		const crops = crop ? { ...others, [characterId]: crop.map(Math.round) as Crop } : others;
		if (suggest) this.suggested.set(id, crops);
		else {
			this.keepApart(m, characterId); // packs from before don't have it
			this.writeManifest({ ...m, crops });
			this.dropSuggestion(id, [characterId]);
		}
		this.emitPacks();
		return { ok: true };
	}

	private dropSuggestion(id: string, characterIds: (number | string)[]) {
		const left = Object.entries(this.suggested.get(id) ?? {}).filter(([character]) => !characterIds.map(String).includes(character));
		if (left.length) this.suggested.set(id, Object.fromEntries(left));
		else this.suggested.delete(id);
	}

	/** The person's answer to what an AI suggested: for one character, or for all. */
	answerSuggestion(id: string, yes: boolean, characterId?: number | null) {
		const m = this.customOrError(id);
		if ('error' in m) return;
		const answered = Object.entries(this.suggested.get(id) ?? {}).filter(([character]) => characterId == null || Number(character) === characterId); // left out, it arrives as null
		if (yes) for (const [character] of answered) this.keepApart(m, Number(character));
		if (yes && answered.length) this.writeManifest({ ...m, crops: { ...m.crops, ...Object.fromEntries(answered) } });
		this.dropSuggestion(id, answered.map(([character]) => character));
		this.emitPacks();
	}

	/** Bulk-fills a pack from a folder laid out as <characterId>/<skinId>.<ext>. */
	async importFolder(id: string) {
		const m = this.customOrError(id);
		if ('error' in m) return this.notify(m.error, NotificationType.Danger);
		const { canceled, filePaths } = await dialog.showOpenDialog(this.mainWindow, {
			title: 'Pictures named <character id>/<skin id>.png, for example 2/0.png',
			properties: ['openDirectory'],
		});
		if (canceled || !filePaths[0]) return;
		let count = 0;
		for (const ch of MELEE_CHARACTER_SKINS) {
			const charDir = path.join(filePaths[0], String(ch.id));
			if (!fs.existsSync(charDir)) continue;
			for (const file of fs.readdirSync(charDir)) {
				const skin = Number(path.parse(file).name);
				if (!Number.isInteger(skin) || skin < 0 || skin >= ch.skins.length) continue;
				if (!this.putPicture(m, ch.id, skin, fs.readFileSync(path.join(charDir, file)), path.extname(file))) count++;
			}
		}
		this.writeManifest(m);
		this.emitPacks();
		this.notify(count ? `Imported ${count} ${count === 1 ? 'picture' : 'pictures'}` : 'No pictures found. Name them <character id>/<skin id>.png, for example 2/0.png', count ? NotificationType.Success : NotificationType.Warning);
	}

	// ── .froggi sharing ─────────────────────────────────────────────────────

	/** Pack files keyed for a .froggi zip: packs/<id>/manifest.json + packs/<id>/<char>/<file>. */
	packZipFiles(id: string): Record<string, Uint8Array> {
		const m = this.readManifest(id);
		if (!m) return {};
		const files: Record<string, Uint8Array> = { [`packs/${id}/manifest.json`]: Buffer.from(JSON.stringify(m, null, 2)) };
		for (const [ch, skins] of Object.entries(m.slots)) {
			for (const file of Object.values(skins)) {
				const p = path.join(this.dir, id, ch, file);
				if (fs.existsSync(p)) files[`packs/${id}/${ch}/${file}`] = fs.readFileSync(p);
			}
		}
		return files;
	}

	async exportPack(id: string) {
		const m = this.customOrError(id);
		if ('error' in m) return this.notify(m.error, NotificationType.Danger);
		const { canceled, filePath } = await dialog.showSaveDialog(this.mainWindow, {
			defaultPath: `${safeName(m.title)}.${FROGGI_EXT}`,
			filters: [{ name: 'Froggi asset pack', extensions: [FROGGI_EXT] }],
		});
		if (canceled || !filePath) return;
		const zip = buildFroggiZip(
			{ format: 'froggi', version: 1, kind: 'asset-pack', froggiVersion: app.getVersion(), createdAt: new Date().toISOString() },
			this.packZipFiles(id),
		);
		fs.writeFileSync(filePath, zip);
		this.notify(`Exported "${m.title}"`, NotificationType.Success);
	}

	/**
	 * Restores every pack found in .froggi zip files. A local pack with the same images and close-ups is used again;
	 * same id but different → import as a new pack ("<title> (2)"), local edits are never overwritten.
	 * Returns old→new id map (for overlays that reference the packs).
	 */
	importPacksFromZip(files: Record<string, Uint8Array>): Record<string, string> {
		const idMap: Record<string, string> = {};
		const packIds = new Set(Object.keys(files).filter((f) => f.startsWith('packs/')).map((f) => f.split('/')[1]));
		for (const packId of packIds) {
			const manifest = readJsonEntry<PackManifest>(files, `packs/${packId}/manifest.json`);
			if (!manifest) continue;
			const incoming: Record<string, Uint8Array> = {};
			for (const [name, data] of Object.entries(files)) {
				if (name.startsWith(`packs/${packId}/`) && !name.endsWith('/manifest.json')) incoming[name.slice(`packs/${packId}/`.length)] = data;
			}
			// beta.102 sends a built-in pack along when somebody moved frames in it: here that is a copy.
			const local = this.readManifest(packId) ?? builtIn(packId), copy = !!manifest.copy || !!builtIn(packId), fallback = manifest.fallback || 'builtin-stock';
			const looks = (p: Omit<AssetPack, 'builtIn'>) => JSON.stringify([p.fallback, !!p.copy, p.crops ?? {}]), incomingLooks = looks({ ...manifest, fallback, copy });
			const same = this.getPacks().filter((p) => looks(p) === incomingLooks).map((p) => p.id).sort((a, b) => Number(b === packId) - Number(a === packId)).find((id) => {
				const files = Object.entries(this.packZipFiles(id)).filter(([n]) => !n.endsWith('/manifest.json')).map(([n, data]) => [n.slice(`packs/${id}/`.length), data]);
				return hashFiles(Object.fromEntries(files)) === hashFiles(incoming);
			});
			if (same) {
				idMap[packId] = same;
				continue;
			}
			const target: PackManifest = {
				id: local || /^builtin/i.test(packId) ? newId() : safeName(packId) || newId(),
				title: local ? `${manifest.title} (2)` : manifest.title,
				slots: {},
				fallback,
				copy,
				crops: manifest.crops,
				createdAt: new Date().toISOString(),
			};
			for (const [ch, skins] of Object.entries(manifest.slots ?? {})) {
				for (const [skin, file] of Object.entries(skins)) {
					const data = incoming[`${ch}/${file}`];
					if (!data) continue;
					this.storeSlotFile(target, Number(ch), Number(skin), Buffer.from(data), path.extname(file));
				}
				this.keepApart(target, Number(ch));
			}
			this.writeManifest(target);
			idMap[packId] = target.id;
		}
		this.emitPacks();
		return idMap;
	}

	async importPackFile() {
		const { canceled, filePaths } = await dialog.showOpenDialog(this.mainWindow, {
			properties: ['openFile'],
			filters: [{ name: 'Froggi asset pack', extensions: [FROGGI_EXT] }],
		});
		if (canceled || !filePaths[0]) return;
		try {
			const { manifest, files } = readFroggiZip(fs.readFileSync(filePaths[0]));
			if (manifest.kind !== 'asset-pack') return this.notify(wrongKindMessage(manifest.kind), NotificationType.Warning);
			const map = this.importPacksFromZip(files);
			this.notify(`Imported ${Object.keys(map).length} asset pack(s)`, NotificationType.Success);
		} catch (e) {
			this.log.error('Asset pack import failed:', e);
			this.notify('Import failed. This file is no asset pack.', NotificationType.Danger);
		}
	}

	private notify(message: string, type: NotificationType) {
		this.messageHandler.sendMessage('Notification', message, type);
	}

	private initEventListeners() {
		this.clientEmitter.on('AssetPackCreate', (title: string) => void this.createPack(title));
		this.clientEmitter.on('AssetPackDuplicate', (id: string) => {
			const r = this.duplicatePack(id);
			if ('error' in r) this.notify(r.error, NotificationType.Danger);
		});
		this.clientEmitter.on('AssetPackUpdate', (id: string, title?: string, fallback?: string) => void this.updatePack(id, { title, fallback }));
		this.clientEmitter.on('AssetPackDelete', (id: string) => void this.deletePack(id));
		this.clientEmitter.on('AssetPackSetSlot', async (id: string, characterId: number, skinId: number) => {
			const r = await this.setSlot(id, characterId, skinId, { picker: true });
			if ('error' in r) this.notify(r.error, NotificationType.Danger);
		});
		this.clientEmitter.on('AssetPackRemoveSlot', (id: string, characterId: number, skinId: number) => this.removeSlot(id, characterId, skinId));
		this.clientEmitter.on('AssetPackSetCrop', (id: string, characterId: number, crop: Crop | null) => void this.setCrop(id, characterId, crop));
		this.clientEmitter.on('AssetPackSuggested', (id, yes, characterId) => this.answerSuggestion(id, yes, characterId));
		this.clientEmitter.on('AssetPackImportFolder', (id: string) => void this.importFolder(id));
		this.clientEmitter.on('AssetPackExport', (id: string) => void this.exportPack(id));
		this.clientEmitter.on('AssetPackImport', () => void this.importPackFile());
	}
}
