import Store from 'electron-store';
import type { AspectRatio, ElementPayload, GridContentItem, Layer, Overlay, OverlayClip, OverlayEditor, Scene, SharedOverlay } from '../../../frontend/src/lib/models/types/overlay';
import type { CustomElement } from '../../../frontend/src/lib/models/constants/customElement';
import { delay, inject, singleton } from 'tsyringe';
import type { ElectronLog } from 'electron-log';
import { MessageHandler } from '../messageHandler';
import { newId } from '../../utils/functions';
import { TypedEmitter } from '../../../frontend/src/lib/utils/customEventEmitter';
import { BrowserWindow, dialog } from 'electron';
import path from 'path';
import fs from 'fs';
import { LiveStatsScene, NotificationType } from '../../../frontend/src/lib/models/enum';
import { clamp, cloneDeep, isEqual, isNil, kebabCase, merge, pick } from 'lodash';
import { findFilesStartingWith, saveCustomFiles } from '../../utils/fileHandler';
import { COL, ROW } from '../../../frontend/src/lib/models/const';
import { around } from '../../../frontend/src/lib/utils/arrange';
import { freePlace, stepInside } from '../../../frontend/src/lib/utils/grid';
import { bringItems, putItems, takeItems } from '../../utils/overlayClipboard';
import { elementName } from '../../../frontend/src/lib/utils/elementKind';
import { buildGridItem, clampGridPosition, mergePayload, type GridPosition } from '../../utils/overlayItems';
import { ElectronFroggiStore } from './storeFroggi';
import { SqliteOverlay } from './../sqlite/sqliteOverlay';
import semver from 'semver'
import { OverlayEntity } from 'services/sqlite/entities/overlay/overlayEntity';
import { fillOverlayDefaults, dropEmptied, getNewOverlay, ontoFreeLayers, replaceElements, uniqueItemIds } from './../../utils/overlayHandler';
import { replaceElement } from '../../../frontend/src/lib/utils/replacedElements';
import { migrateOverlayTriggers } from '../../../frontend/src/lib/utils/elementTriggers';
import { extensionsOf, fileProblem } from '../../../frontend/src/lib/utils/overlayFiles';
import { ontoNewest } from '../../../frontend/src/lib/utils/sceneMerge';
import { layerOverlaps } from '../../../frontend/src/lib/utils/overlayWarnings';
import { listOf, MAX_ROWS, withRows } from '../../../frontend/src/lib/utils/overlayRows';
import { buildFroggiZip, FROGGI_EXT, isZip, readFroggiZip, readJsonEntry, safeName, wrongKindMessage } from '../../utils/froggiFile';
import { AssetPackService } from '../assetPackService';
import { SqliteOverlayHistory } from '../sqlite/sqliteOverlayHistory';
import { applyChange, changeContext, currentChangeSource, diffScenes, invertChange, type SceneChange } from '../../utils/overlayHistory';
import type { OverlayChangeEntity } from '../sqlite/entities/overlay/overlayChangeEntity';

/** Layers that come from another scene are new ones here: saved with their id they would be taken away there. */
const ownLayers = (scene: Scene | undefined, stored?: Scene | null) => {
	for (const layer of scene?.layers ?? []) if (layer.id && !stored?.layers.some((own) => own.id === layer.id)) layer.id = undefined;
};
/** "Paste earlier" in the editor goes back this far. */
const MOST_CLIPS = 10;
/** A scene with its layers in drawing order (`index`) — the order history diffs and undo steps use. */
const byIndex = (scene: Scene): Scene => ({ ...scene, layers: [...scene.layers].sort((a, b) => a.index - b.index) });

@singleton()
export class ElectronOverlayStore {
	/** Why the last setScene was refused (read by the MCP write tools), undefined when it saved. */
	sceneRejection: string | undefined;

	constructor(
		@inject('AppDir') private appDir: string,
		@inject('BrowserWindow') private mainWindow: BrowserWindow,
		@inject('Dev') private isDev: boolean,
		@inject('ElectronLog') private log: ElectronLog,
		@inject('ElectronStore') private store: Store,
		@inject('ClientEmitter') private clientEmitter: TypedEmitter,
		@inject(delay(() => MessageHandler)) private messageHandler: MessageHandler,
		@inject(delay(() => AssetPackService)) private assetPackService: AssetPackService,
		@inject(ElectronFroggiStore) private froggiStore: ElectronFroggiStore,
		@inject(SqliteOverlay) private sqliteOverlay: SqliteOverlay,
		@inject(SqliteOverlayHistory) private history: SqliteOverlayHistory,
	) {
		this.log.info('Initializing Obs Overlay Store');
		try { this.clips = JSON.parse(fs.readFileSync(this.clipsFile(), 'utf8')); } catch { /* nothing was copied yet */ }
		this.initDemoOverlays();
		this.migrateOverlays();
		this.initListeners();

		this.initSvelteListeners();
	}

	async getOverlays(): Promise<Record<string, OverlayEntity>> {
		const overlays = await this.sqliteOverlay.getOverlays()
		return overlays.reduce((acc, overlay) => {
			acc[overlay.id] = overlay;
			return acc;
		}, {} as Record<string, OverlayEntity>);
	}

	/** Demo overlays are read-only: edits are ignored (and the editor gets the stored copy back). Copy to edit. */
	/** An overlay's own files. */
	private filesOf(overlayId: string, ...folder: string[]) {
		return path.join(this.appDir, 'public', 'custom', safeName(overlayId), ...folder);
	}

	async setOverlay(value: Overlay) {
		// Its id names a folder: another device could send one that leads out of Froggi's.
		if (!value || safeName(String(value.id)) !== value.id || await this.sqliteOverlay.isDemo(value.id)) return this.emitOverlayUpdate();
		const { source, record } = currentChangeSource();
		const stored = await this.sqliteOverlay.getOverlay(value.id);
		for (const statsScene of Object.values(LiveStatsScene)) {
			if (value[statsScene]) value[statsScene].id = stored?.[statsScene]?.id; // its own scene, whatever the message says
			ownLayers(value[statsScene], stored?.[statsScene]);
		}
		const saved = await this.persistOverlay(value);
		// History only for edits of an existing overlay (create / copy / import start without one).
		if (stored && saved && record !== false) {
			for (const statsScene of Object.values(LiveStatsScene)) {
				if (stored[statsScene] && saved[statsScene]) await this.history.record(value.id, statsScene, diffScenes(stored[statsScene], byIndex(saved[statsScene])), source);
			}
		}
		await this.emitOverlayUpdate();
	}

	/** Save an overlay WITHOUT broadcasting. Use in bulk loops, then emit once at the end. */
	private async persistOverlay(value: Overlay) {
		if (!value) return null;
		const froggiVersion = this.froggiStore.getFroggiConfig().version ?? "0.0.0";
		const overlay = { ...value, froggiVersion } as Overlay;
		return this.sqliteOverlay.addOrUpdateOverlay(overlay);
	}

	getScene(overlayId: string, statsScene: string): Scene {
		return this.store.get(`obs.layout.overlays.${overlayId}.${statsScene}`) as Scene
	}

	/** `sent`: the page's own number of this change. The scene goes back with it, so the page knows that it is in there, or was refused. */
	async setScene(overlayId: string, statsScene: LiveStatsScene, scene: Scene, sent?: string): Promise<Scene | undefined> {
		return (await this.saveScene(overlayId, statsScene, scene, sent)).scene;
	}

	/** setScene + the history entry ids the save recorded (utils/overlayHistory.ts). */
	private async saveScene(overlayId: string, statsScene: LiveStatsScene, scene: Scene, sent?: string): Promise<{ scene?: Scene; entryIds: number[] }> {
		this.log.info("Update scene", overlayId, statsScene, scene.id);
		// Undo can bring back one from before.
		for (const item of scene.layers.flatMap((l) => l.items)) replaceElement(item);
		const { source, record } = currentChangeSource();
		this.sceneRejection = undefined;
		const stored = scene.id ? await this.sqliteOverlay.getScene(scene.id) : null;
		const answer = (now: Scene) => sent ? this.messageHandler.sendMessage('SceneUpdate', overlayId, statsScene, now, undefined, sent) : this.messageHandler.sendMessage('SceneUpdate', overlayId, statsScene, now);
		// Refused writes send the stored scene back so the editor drops the change.
		const refuse = (reason: string) => {
			this.sceneRejection = reason;
			this.log.warn("Scene update refused:", overlayId, statsScene, reason);
			if (stored) answer(stored);
			return { entryIds: [] };
		};
		if (await this.sqliteOverlay.isDemo(overlayId)) return refuse('demo overlays are read-only, duplicate it first');
		if (stored && !(await this.sqliteOverlay.hasScene(overlayId, statsScene, scene.id!))) {
			this.sceneRejection = 'that scene belongs to another overlay';
			return { entryIds: [] };
		}
		ownLayers(scene, stored);
		// Only NEW overlaps are refused, so older overlays that already have some stay editable.
		const before = layerOverlaps(stored);
		const added = [...layerOverlaps(scene)].filter((p) => !before.has(p));
		// In the editor the moved one goes to a free layer. An AI hears it, and has a tool of its own for it.
		// Undo and Redo go back to what was there, also where an old overlay had elements on top of each other.
		if (added.length && record !== false && !(source === 'manual' && ontoFreeLayers(scene, stored))) return refuse(`elements ${added.join(', ').replace(/\|/g, ' and ')} would overlap on one layer, put one of them on another layer`);

		if (source === 'manual' && record !== false) dropEmptied(scene, stored);
		for (const [index, layer] of scene.layers.entries()) {
			layer.index = index;
		};

		scene.layers.sort((a, b) => a.index - b.index);

		const updatedScene = await this.sqliteOverlay.addOrUpdateScene(scene);
		if (!updatedScene) return { entryIds: [] };
		const entryIds = stored && record !== false ? await this.history.record(overlayId, statsScene, diffScenes(stored, updatedScene), source) : [];
		answer(updatedScene);
		return { scene: updatedScene, entryIds };
	}

	/**
	 * Undo / redo ONE edit of a scene, strictly in order (utils/overlayHistory.ts): undo applies the newest
	 * live edit in reverse, redo re-applies the next redoable one; both are logged as entries (action undo |
	 * redo → the edit) and toggle the edit's undone mark. Nothing is removed. `untilId` (the AI's "back to
	 * entry X"; an undo / redo entry means its edit) undoes everything until X is undone. `whole` (the editor):
	 * every edit of the same save, so one click there is one step back.
	 */
	undoRedo(overlayId: string, statsScene: LiveStatsScene, opts: { redo?: boolean; untilId?: number; whole?: boolean } = {}): Promise<{ steps: number[] } | { error: string; steps?: number[] }> {
		// One at a time: a save takes a while, and a second Ctrl+Z must see the mark the first one set.
		// ponytail: one global queue — per-overlay queues if many overlays get undone at once.
		const run = this.undoQueue.then(() => this.undoRedoNow(overlayId, statsScene, opts));
		this.undoQueue = run.catch(() => undefined);
		return run;
	}
	private undoQueue: Promise<unknown> = Promise.resolve();

	private async undoRedoNow(overlayId: string, statsScene: LiveStatsScene, opts: { redo?: boolean; untilId?: number; whole?: boolean }): Promise<{ steps: number[] } | { error: string; steps?: number[] }> {
		const { source } = currentChangeSource();
		let untilId = opts.untilId;
		if (untilId !== undefined) {
			const [given] = await this.history.getByIds([untilId]);
			const [target] = given?.originId ? await this.history.getByIds([given.originId]) : [given];
			if (!target || target.overlayId !== overlayId || target.statsScene !== statsScene) return { error: `No history entry ${untilId} in ${statsScene} of this overlay` };
			if (target.undoneAt !== null) return { error: `Change ${target.id} is already undone` };
			untilId = target.id;
		}
		const waiting = await this.history.waiting(overlayId, statsScene, !!opts.redo);
		if (!waiting.length) return { error: opts.redo ? 'Nothing to redo' : 'Nothing to undo' };
		const other = opts.whole ? waiting.findIndex((row) => row.groupId !== waiting[0].groupId) : waiting.findIndex((row) => row.id === (untilId ?? waiting[0].id)) + 1;
		const steps = waiting.slice(0, other < 0 ? undefined : other).map((row) => row.id);
		const entries = new Map((await this.history.getByIds(steps)).map((entry) => [entry.id, entry]));
		const scene = (await this.sqliteOverlay.getOverlay(overlayId))?.[statsScene];
		if (!scene) return { error: 'Overlay or scene not found' };
		// One after the other, saved once: sixteen lines of a list are a hundred changes.
		let layers: Layer[] = scene.layers;
		const done: { entry: OverlayChangeEntity; change: SceneChange }[] = [];
		for (const id of steps) {
			const entry = entries.get(id);
			if (!entry) return { error: `No history entry ${id}` };
			const change = opts.redo ? entry.change : invertChange(entry.change);
			const applied = applyChange(layers, change);
			if ('error' in applied) return { error: `Can't ${opts.redo ? 'redo' : 'undo'} entry ${id}: ${applied.error}` };
			layers = applied.layers;
			done.push({ entry, change });
		}
		const saved = await changeContext.run({ source, record: false }, () => this.saveScene(overlayId, statsScene, { ...scene, layers } as Scene));
		if (!saved.scene) return { error: this.sceneRejection ?? 'The scene could not be saved' };
		for (const { entry, change } of done) await this.history.logUndoRedo(entry, opts.redo ? 'redo' : 'undo', source, change);
		return { steps };
	}

	async getOverlayById(overlayId: string): Promise<Overlay | undefined> {
		const overlays = await this.getOverlays()
		return overlays[overlayId]
	}

	/**
	 * Downloads a font file from a URL and saves it under the overlay's font dir, returning the saved
	 * filename to use as `font.src`. https only; accepts only real font files (.ttf/.otf/.woff/.woff2
	 * by extension or content-type), capped at 5MB. Used by MCP overlay-write tools.
	 */
	async downloadFont(overlayId: string, url: string, fileName?: string): Promise<{ fileName: string } | { error: string }> {
		const overlay = await this.getOverlayById(overlayId);
		if (isNil(overlay)) return { error: `No overlay with id "${overlayId}"` };

		let u: URL;
		try { u = new URL(url); } catch { return { error: 'Invalid URL' }; }
		if (u.protocol !== 'https:') return { error: 'Font URL must be https' };

		const FONT_EXT_BY_CT: Record<string, string> = {
			'font/ttf': '.ttf', 'application/x-font-ttf': '.ttf', 'application/font-sfnt': '.ttf',
			'font/otf': '.otf', 'application/x-font-otf': '.otf',
			'font/woff': '.woff', 'application/font-woff': '.woff',
			'font/woff2': '.woff2', 'application/font-woff2': '.woff2',
		};
		const ALLOWED = extensionsOf('font');
		const urlExt = path.extname(u.pathname).toLowerCase();

		let res: Response;
		try { res = await fetch(url); } catch (e) { return { error: `Download failed: ${(e as Error).message}` }; }
		if (!res.ok) return { error: `Download failed: HTTP ${res.status}` };

		const ct = (res.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase();
		const ext = ALLOWED.includes(urlExt) ? urlExt : FONT_EXT_BY_CT[ct];
		if (!ext) return { error: 'Not a font file. Expected .ttf/.otf/.woff/.woff2 (by URL extension or content-type)' };

		const buf = Buffer.from(await res.arrayBuffer());
		if (buf.length > 5 * 1024 * 1024) return { error: 'Font too large (>5MB)' };
		if (buf.length === 0) return { error: 'Downloaded font is empty' };

		const rawBase = fileName ?? path.basename(u.pathname, urlExt);
		const base = rawBase.replace(/\.[^.]*$/, '').replace(/[^a-zA-Z0-9_-]/g, '') || 'font';
		const saveDir = this.filesOf(overlayId, 'font');
		fs.mkdirSync(saveDir, { recursive: true });
		const finalName = this.freeName(saveDir, base, ext, buf);
		fs.writeFileSync(path.join(saveDir, finalName), buf);
		this.log.info('Downloaded overlay font', overlayId, finalName, `${buf.length}b`);
		return { fileName: finalName };
	}

	/** A page that is open goes on showing the file it has under a name: another file gets a name of its own, the same one keeps it. */
	private freeName(dir: string, base: string, ext: string, file: Buffer): string {
		const there = path.join(dir, `${base}${ext}`);
		return !fs.existsSync(there) || fs.readFileSync(there).equals(file) ? `${base}${ext}` : `${base}-${newId()}${ext}`;
	}

	/**
	 * Resolves a Google Fonts family (e.g. "Bebas Neue", optional weight) to its TTF file URL via the
	 * Google Fonts CSS API — non-browser clients get TTF URLs. Also accepts fonts.google.com specimen
	 * links and fonts.googleapis.com CSS links.
	 */
	async resolveGoogleFont(nameOrLink: string, weight?: number): Promise<{ url: string; family: string } | { error: string }> {
		let family = nameOrLink.trim();
		let cssUrl: string | undefined;
		try {
			const u = new URL(family);
			if (u.hostname === 'fonts.google.com') {
				const m = /\/specimen\/([^/?#]+)/.exec(u.pathname);
				if (!m) return { error: 'Use a fonts.google.com/specimen/<Font> link or just the font name' };
				family = decodeURIComponent(m[1].replace(/\+/g, ' '));
			} else if (u.hostname === 'fonts.googleapis.com') {
				cssUrl = u.toString();
				family = (u.searchParams.get('family') ?? 'font').split(':')[0];
			}
		} catch {
			// not a URL — a plain family name
		}
		cssUrl ??= `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family).replace(/%20/g, '+')}${weight ? `:wght@${weight}` : ''}&display=swap`;
		let css: string;
		try {
			const res = await fetch(cssUrl);
			if (res.status === 400) return { error: `Google Fonts has no font named "${family}"${weight ? ` in weight ${weight}` : ''}. Check the spelling on fonts.google.com` };
			if (!res.ok) return { error: `Google Fonts lookup failed: HTTP ${res.status}` };
			css = await res.text();
		} catch (e) {
			return { error: `Google Fonts lookup failed: ${(e as Error).message}` };
		}
		const url = /url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/.exec(css)?.[1];
		return url ? { url, family } : { error: `No downloadable file found for "${family}"` };
	}

	/** Copies a local font file (path, or chosen in a Froggi file dialog) into the overlay's font dir. */
	async saveFontFile(overlayId: string, source: { filePath?: string; picker?: boolean }, fileName?: string): Promise<{ fileName: string } | { error: string } | { canceled: true }> {
		if (!(await this.getOverlayById(overlayId))) return { error: `No overlay with id "${overlayId}"` };
		const ALLOWED = extensionsOf('font');
		let filePath = source.filePath;
		if (!filePath) {
			this.mainWindow.show();
			this.mainWindow.focus();
			const { canceled, filePaths } = await dialog.showOpenDialog(this.mainWindow, {
				title: 'Choose a font for the overlay',
				properties: ['openFile'],
				filters: [{ name: 'Fonts', extensions: ALLOWED.map((e) => e.slice(1)) }],
			});
			if (canceled || !filePaths[0]) return { canceled: true };
			filePath = filePaths[0];
		}
		const ext = path.extname(filePath).toLowerCase();
		if (!ALLOWED.includes(ext)) return { error: 'Not a font file. Use .ttf, .otf, .woff or .woff2' };
		try {
			const problem = fileProblem(path.basename(filePath), fs.statSync(filePath).size);
			if (problem) return { error: problem };
			const base = (fileName ?? path.basename(filePath, ext)).replace(/[^a-zA-Z0-9_-]/g, '') || 'font';
			const saveDir = this.filesOf(overlayId, 'font');
			fs.mkdirSync(saveDir, { recursive: true });
			const finalName = this.freeName(saveDir, base, ext, fs.readFileSync(filePath));
			fs.copyFileSync(filePath, path.join(saveDir, finalName));
			this.log.info('Saved overlay font', overlayId, finalName);
			return { fileName: finalName };
		} catch (e) {
			return { error: `Could not read font: ${(e as Error).message}` };
		}
	}

	/**
	 * Stores an image or video for an overlay under public/custom/<overlayId>/image/ and returns the file name
	 * to reference (element `image.name`, or scene `background.customImage.name`). Exactly one source:
	 * an http(s) URL, a local file path, base64 data, or `picker` (opens a file dialog in Froggi for
	 * the user). Which files, and how big: OVERLAY_FILES. Used by MCP overlay-write tools.
	 */
	async saveOverlayImage(
		overlayId: string,
		source: { url?: string; filePath?: string; base64?: string; picker?: boolean },
		fileName?: string,
	): Promise<{ fileName: string } | { error: string } | { canceled: true }> {
		if (!(await this.getOverlayById(overlayId))) return { error: `No overlay with id "${overlayId}"` };
		const EXT_BY_CT: Record<string, string> = {
			'image/png': '.png', 'image/jpeg': '.jpg', 'image/gif': '.gif', 'image/webp': '.webp',
			'image/svg+xml': '.svg', 'image/avif': '.avif', 'video/mp4': '.mp4', 'video/webm': '.webm',
		};
		const ALLOWED = extensionsOf('image', 'video');

		let buf: Buffer;
		let ext = '';
		let baseName = fileName ?? '';
		try {
			if (source.url) {
				const u = new URL(source.url);
				if (u.protocol !== 'https:' && u.protocol !== 'http:') return { error: 'Image URL must be http(s)' };
				const res = await fetch(u);
				if (!res.ok) return { error: `Download failed: HTTP ${res.status}` };
				const ct = (res.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase();
				const urlExt = path.extname(u.pathname).toLowerCase();
				ext = ALLOWED.includes(urlExt) ? urlExt : EXT_BY_CT[ct] ?? '';
				buf = Buffer.from(await res.arrayBuffer());
				baseName ||= path.basename(u.pathname, urlExt);
			} else if (source.filePath || source.picker) {
				let filePath = source.filePath;
				if (!filePath) {
					this.mainWindow.show();
					this.mainWindow.focus();
					const { canceled, filePaths } = await dialog.showOpenDialog(this.mainWindow, {
						title: 'Choose an image for the overlay',
						properties: ['openFile'],
						filters: [{ name: 'Images and videos', extensions: ALLOWED.map((e) => e.slice(1)) }],
					});
					if (canceled || !filePaths[0]) return { canceled: true };
					filePath = filePaths[0];
				}
				ext = path.extname(filePath).toLowerCase();
				const problem = fileProblem(path.basename(filePath), fs.statSync(filePath).size); // before a huge one is read
				if (problem) return { error: problem };
				buf = fs.readFileSync(filePath);
				baseName ||= path.basename(filePath, ext);
			} else if (source.base64) {
				const m = /^data:([^;]+);base64,/.exec(source.base64);
				ext = (m && EXT_BY_CT[m[1]]) || path.extname(fileName ?? '').toLowerCase();
				buf = Buffer.from(source.base64.replace(/^data:[^,]*,/, ''), 'base64');
			} else {
				return { error: 'Provide one of url, filePath, base64 or picker' };
			}
		} catch (e) {
			return { error: `Could not read image: ${(e as Error).message}` };
		}
		if (ext === '.jpeg') ext = '.jpg';
		if (!ALLOWED.includes(ext)) return { error: 'Not a supported image or video (png/jpg/gif/webp/svg/avif, mp4/webm). Check the extension or content type' };
		const problem = fileProblem(`${baseName || 'The file'}${ext}`, buf.length);
		if (problem) return { error: problem };

		const base = baseName.replace(/\.[^.]*$/, '').replace(/[^a-zA-Z0-9_-]/g, '') || 'image';
		const saveDir = this.filesOf(overlayId, 'image');
		fs.mkdirSync(saveDir, { recursive: true });
		const finalName = this.freeName(saveDir, base, ext, buf);
		fs.writeFileSync(path.join(saveDir, finalName), buf);
		this.log.info('Saved overlay image', overlayId, finalName, `${buf.length}b`);
		return { fileName: finalName };
	}

	/**
	 * Patches a scene's config (active/fallback/font/background/scene-switch animation), leaving
	 * layers/items untouched. font/background/animation are deep-merged so a partial patch keeps the
	 * rest of the structure. Used by MCP overlay-write tools.
	 */
	async setSceneConfig(
		overlayId: string,
		statsScene: LiveStatsScene,
		patch: Partial<Pick<Scene, 'active' | 'fallback' | 'font' | 'background' | 'animation'>>,
	): Promise<Scene | undefined> {
		const overlay = await this.getOverlayById(overlayId);
		const scene = overlay?.[statsScene];
		if (isNil(overlay) || isNil(scene)) return;

		if (patch.active !== undefined) scene.active = patch.active;
		if (patch.fallback !== undefined) scene.fallback = patch.fallback;
		if (patch.font) scene.font = merge({}, scene.font, patch.font);
		if (patch.background) scene.background = merge({}, scene.background, patch.background);
		if (patch.animation) scene.animation = merge({}, scene.animation, patch.animation);

		return this.setScene(overlayId, statsScene, scene);
	}

	async createOverlay(aspectRatio: AspectRatio, title?: string): Promise<string> {
		const overlay = getNewOverlay(aspectRatio);
		if (title) overlay.title = title;
		await this.setOverlay(overlay);
		return overlay.id;
	}

	removeDuplicateItems(): void {
		const overlays = Object.values(this.getOverlays())
		overlays.forEach(this.removeDuplicateOverlayItems.bind(this))
	}

	async removeDuplicateItemsByOverlayId(overlayId: string): Promise<void> {
		const overlay = await this.getOverlayById(overlayId)
		if (isNil(overlay)) return;
		this.removeDuplicateOverlayItems(overlay)
	}

	removeDuplicateOverlayItems(overlay: Overlay): Overlay {
		Object.keys(LiveStatsScene)
			.filter(key => isNaN(Number(key)))
			.forEach(key => {
				const statsScene = LiveStatsScene[key as keyof typeof LiveStatsScene];
				overlay[statsScene].layers.forEach(layer => {
					layer.items = layer.items.reduce((acc: GridContentItem[], currentItem) => {
						const existingItem = acc.find(item => item.id === currentItem.id);
						if (!existingItem) {
							acc.push(currentItem);
						}
						return acc;
					}, []);
				});
			});

		this.setOverlay(overlay)

		return overlay;
	}

	/** An overlay's own settings (its name). The scenes that come with it are as old as the page that sends them: the ones here stay. */
	async updateOverlay(overlay: Overlay): Promise<void> {
		if (!overlay || overlay.isDemo) return;
		const stored = await this.getOverlayById(overlay.id);
		await this.setOverlay({ ...overlay, ...(stored && pick(stored, Object.values(LiveStatsScene))) });
	}

	/** Duplicates an overlay (scenes, layers, elements, custom files). Returns the new id. */
	async copyOverlay(overlayId: string, title?: string): Promise<string | undefined> {
		const overlay = await this.getOverlayById(overlayId);
		if (isNil(overlay)) return;

		const newOverlay = { ...overlay, id: newId(), title: title || `${overlay.title} - copy`, isDemo: false, deletedAt: null }
		Object.keys(LiveStatsScene)
			.filter(key => isNaN(Number(key)))
			.forEach(key => {
				const statsScene = LiveStatsScene[key as keyof typeof LiveStatsScene];
				if (!newOverlay[statsScene]) return;
				newOverlay[statsScene].layers.forEach(layer => {
					delete layer.id;
				})
				delete newOverlay[statsScene].id
			})

		await this.setOverlay(newOverlay);
		const source = this.filesOf(overlayId)
		const destination = this.filesOf(newOverlay.id)
		if (fs.existsSync(source)) {
			fs.cp(source, destination, { recursive: true }, (err => { if (err) this.log.error(err) }));
		}
		return newOverlay.id;
	}

	async uploadOverlay(overlay: Overlay, overlayId: string = newId()): Promise<void> {
		overlay.id = overlayId;
		this.clearOverlay(overlay)
		await this.setOverlay(overlay)
	}

	/** Soft delete: moves the overlay to Deleted Overlays (restorable). Files are kept. */
	async deleteOverlay(overlayId: string): Promise<boolean> {
		return this.setDeletedAt(overlayId, new Date().toISOString());
	}

	async restoreOverlay(overlayId: string): Promise<boolean> {
		return this.setDeletedAt(overlayId, null);
	}

	private async setDeletedAt(overlayId: string, deletedAt: string | null): Promise<boolean> {
		const overlay = await this.getOverlayById(overlayId);
		if (!overlay || (overlay.isDemo && deletedAt)) return false; // what comes with Froggi stays
		this.log.info(deletedAt ? 'Moving overlay to deleted:' : 'Restoring overlay:', overlayId);
		await this.sqliteOverlay.addOrUpdateOverlay({ ...overlay, deletedAt });
		await this.emitOverlayUpdate();
		return true;
	}

	/** Permanent delete — UI only (Deleted Overlays page), and only for already soft-deleted overlays. Never exposed to the MCP. */
	async deleteOverlayPermanently(overlayId: string): Promise<void> {
		const overlay = await this.getOverlayById(overlayId);
		if (!overlay?.deletedAt) return;
		await this.deleteOverlaySilent(overlayId);
		await this.emitOverlayUpdate();
	}

	/** Delete an overlay WITHOUT broadcasting. Use in bulk loops, then emit once at the end. */
	private async deleteOverlaySilent(overlayId: string): Promise<void> {
		await this.sqliteOverlay.deleteOverlayById(overlayId)
		await this.history.deleteForOverlay(overlayId)
		const source = this.filesOf(overlayId)
		fs.rm(source, { recursive: true, force: true }, (err => { if (err) this.log.error(err) }))
	}

	/** Copies of these in the first place where all of them fit as they stand to each other, in one step. Without one: a little beside them, on layers above. */
	async duplicateItems(overlayId: string, statsScene: LiveStatsScene, itemIds: string[]) {
		const scene = (await this.getOverlayById(overlayId))?.[statsScene], layers = takeItems(scene, itemIds);
		if (!scene || !layers.length) return;
		const group = around(layers.flat().map((item) => item[COL]));
		const own = scene.layers.filter((layer) => layer.items.some((item) => itemIds.includes(item.id)));
		const free = freePlace(group, own.flatMap((layer) => layer.items));
		const beside = (by: number) => stepInside([group], by, by);
		const [right, down] = free.y + group.h <= ROW ? [free.x - group.x, free.y - group.y] : beside(8).map((step, i) => step || beside(-8)[i]);
		const moved = layers.map((items) => items.map((item) => ({ ...item, [COL]: { ...item[COL], x: item[COL].x + right, y: item[COL].y + down } })));
		return this.putCopies(moved, this.filesOf(overlayId), overlayId, statsScene, scene.layers.indexOf(own.at(-1)!), false);
	}

	/** A copy with its own id and its own files: they are named after the element. */
	private copyItem(overlayId: string, item: GridContentItem): GridContentItem {
		const id = newId();
		const [from, to] = [item.id, id].map(kebabCase), text = JSON.stringify(item.data);
		for (const file of findFilesStartingWith(this.filesOf(overlayId), from)) {
			if (text.includes(path.basename(file))) fs.copyFileSync(file, path.join(path.dirname(file), path.basename(file).replace(from, to))); // not the ones it had before
		}
		const data = text.split(from).join(to).split(item.id).join(id);
		return { ...cloneDeep(item), id, data: JSON.parse(data) };
	}

	/** What was cut or copied in the editor, the newest first. Kept with its files (folder `clip-<id>`), so it can be pasted after a restart and after its overlay is gone. */
	clips: OverlayClip[] = [];
	private clipsFile = () => path.join(this.appDir, 'overlay-clips.json');

	async copyItems(overlayId: string, statsScene: LiveStatsScene, itemIds: string[], cut = false): Promise<void> {
		const overlay = await this.getOverlayById(overlayId);
		const scene = overlay?.[statsScene], layers = takeItems(scene, itemIds), items = layers.flat();
		if (!overlay || !scene || !items.length) return;
		const id = newId(), again = this.clips.find((clip) => isEqual(clip.layers, layers));
		const more = items.length - 1;
		const clip: OverlayClip = { id, name: `${elementName(items[0])}${more ? ` and ${more} more` : ''}`, cut: cut && !overlay.isDemo, overlayId, aspectRatio: overlay.aspectRatio, font: scene.font?.family, layers };
		bringItems(layers, new Map(), this.filesOf(overlayId), this.filesOf(`clip-${id}`));
		// Its files first: what is cut may take them along.
		if (cut && !overlay.isDemo) {
			const rest = scene.layers.map((layer) => ({ ...layer, items: layer.items.filter((item) => !itemIds.includes(item.id)) }));
			if (!(await this.setScene(overlayId, statsScene, { ...scene, layers: rest }))) return;
		}
		const all = [clip, ...this.clips.filter((other) => other !== again)], gone = [...all.slice(MOST_CLIPS), ...(again ? [again] : [])];
		this.clips = all.slice(0, MOST_CLIPS);
		fs.writeFileSync(this.clipsFile(), JSON.stringify(this.clips));
		for (const { id } of gone) fs.rmSync(this.filesOf(`clip-${id}`), { recursive: true, force: true });
		this.messageHandler.sendMessage('OverlayClips', this.clips);
	}

	async pasteItems(overlayId: string, statsScene: LiveStatsScene, layerIndex: number, clipId?: string): Promise<{ scene: Scene; itemIds: string[] } | undefined> {
		const clip = clipId ? this.clips.find(({ id }) => id === clipId) : this.clips[0];
		if (!clip) return;
		return this.putCopies(clip.layers, this.filesOf(`clip-${clip.id}`), overlayId, statsScene, layerIndex, clip.cut && clip.overlayId === overlayId);
	}

	/** Elements from one overlay, scene or layer to another, in one step there (MCP copy_overlay_elements). `move` takes them away where they were. */
	async transferItems(from: { overlayId: string; statsScene: LiveStatsScene; itemIds: string[] }, to: { overlayId: string; statsScene: LiveStatsScene; layerIndex: number }, move: boolean) {
		const scene = (await this.getOverlayById(from.overlayId))?.[from.statsScene], layers = takeItems(scene, from.itemIds);
		if (!scene || !layers.length) return;
		const isHere = from.overlayId === to.overlayId && from.statsScene === to.statsScene;
		const done = await this.putCopies(layers, this.filesOf(from.overlayId), to.overlayId, to.statsScene, to.layerIndex, move && from.overlayId === to.overlayId, move && from.overlayId === to.overlayId ? from.itemIds : []);
		if (!done || !move || isHere) return done;
		const rest = scene.layers.map((layer) => ({ ...layer, items: layer.items.filter((item) => !from.itemIds.includes(item.id)) }));
		return (await this.setScene(from.overlayId, from.statsScene, { ...scene, layers: rest })) ? done : undefined;
	}

	/** `keepIds`: they only change their place, so what watches them goes on. An id that is taken in the overlay gives a new one. `gone`: they leave their old place. */
	private async putCopies(layers: GridContentItem[][], files: string, overlayId: string, statsScene: LiveStatsScene, layerIndex: number, keepIds: boolean, gone: string[] = []) {
		const overlay = await this.getOverlayById(overlayId), scene = overlay?.[statsScene];
		if (!overlay || !scene || overlay.isDemo) return;
		const stored = { ...scene, layers: scene.layers.map((layer) => ({ ...layer })) };
		if (!scene.layers.length) scene.layers = [{ index: 0, items: [], id: undefined, preview: true, title: undefined } as unknown as Layer];
		const chosen = scene.layers[clamp(layerIndex, 0, scene.layers.length - 1)];
		for (const layer of scene.layers) layer.items = layer.items.filter((item) => !gone.includes(item.id));
		const taken = new Set(Object.values(LiveStatsScene).flatMap((live) => overlay[live]?.layers?.flatMap((layer) => layer.items.map((item) => item.id)) ?? []));
		const ids = new Map(layers.flat().filter(({ id }) => !keepIds || (taken.has(id) && !gone.includes(id))).map(({ id }) => [id, newId()] as const));
		const copies = bringItems(layers, ids, files, this.filesOf(overlayId));
		putItems(scene, copies, scene.layers.indexOf(chosen));
		if (gone.length) dropEmptied(scene, stored);
		const saved = await this.setScene(overlayId, statsScene, scene);
		return saved && { scene: saved, itemIds: copies.flat().map(({ id }) => id) };
	}

	/**
	 * Adds a new element to a layer. Auto-places in the first free grid space unless `position`
	 * is given, in which case it's placed at that grid coordinate/size (grid is COL x COL units).
	 * Used by MCP overlay-write tools.
	 */
	async addItemToLayer(
		overlayId: string,
		statsScene: LiveStatsScene,
		layerIndex: number,
		elementId: CustomElement,
		payload: ElementPayload,
		itemId: string = newId(),
		position?: GridPosition,
	): Promise<Scene | undefined> {
		const overlay = await this.getOverlayById(overlayId);
		const layer = overlay?.[statsScene]?.layers[layerIndex];
		if (isNil(overlay) || isNil(layer)) return;

		const newItem = buildGridItem(elementId, payload, layer.items, position, itemId);
		layer.items = [...layer.items, newItem];

		return this.setScene(overlayId, statsScene, overlay[statsScene]);
	}

	/**
	 * Adds several elements to one scene in a single save (one persist + one broadcast), so a whole
	 * HUD can be built in one MCP call. Each element auto-places unless it carries a `position`;
	 * auto-placement accounts for elements added earlier in the same batch. Skips entries whose
	 * layerIndex doesn't exist. Used by MCP overlay-write tools.
	 */
	async addItemsToScene(
		overlayId: string,
		statsScene: LiveStatsScene,
		items: { layerIndex: number; elementId: CustomElement; payload: ElementPayload; position?: GridPosition; id?: string }[],
	): Promise<{ scene: Scene; addedIds: string[] } | undefined> {
		const overlay = await this.getOverlayById(overlayId);
		const sceneObj = overlay?.[statsScene];
		if (isNil(overlay) || isNil(sceneObj)) return;

		const addedIds: string[] = [];
		for (const it of items) {
			const layer = sceneObj.layers[it.layerIndex];
			if (isNil(layer)) continue;
			const id = it.id ?? newId();
			const item = buildGridItem(it.elementId, it.payload, layer.items, it.position, id);
			layer.items = [...layer.items, item];
			addedIds.push(id);
		}

		const scene = await this.setScene(overlayId, statsScene, sceneObj);
		if (!scene) return;
		return { scene, addedIds };
	}

	/** Moves/resizes an existing element within its layer's grid. Used by MCP overlay-write tools. */
	async moveItemInLayer(
		overlayId: string,
		statsScene: LiveStatsScene,
		layerIndex: number,
		itemId: string,
		position: GridPosition,
	): Promise<Scene | undefined> {
		const overlay = await this.getOverlayById(overlayId);
		const layer = overlay?.[statsScene]?.layers[layerIndex];
		const item = layer?.items.find((item) => item.id === itemId);
		if (isNil(overlay) || isNil(layer) || isNil(item)) return;

		item[COL] = { ...item[COL], ...clampGridPosition(item[COL], position) };

		return this.setScene(overlayId, statsScene, overlay[statsScene]);
	}

	/** Merges a partial payload patch into an existing element. Used by MCP overlay-write tools. */
	async updateItemInLayer(
		overlayId: string,
		statsScene: LiveStatsScene,
		layerIndex: number,
		itemId: string,
		payloadPatch: Partial<ElementPayload>,
	): Promise<Scene | undefined> {
		const overlay = await this.getOverlayById(overlayId);
		const layer = overlay?.[statsScene]?.layers[layerIndex];
		const item = layer?.items.find((item) => item.id === itemId);
		if (isNil(overlay) || isNil(layer) || isNil(item)) return;

		item.data = mergePayload(item.data, payloadPatch);

		return this.setScene(overlayId, statsScene, overlay[statsScene]);
	}

	/** Removes an element from a layer. Used by MCP overlay-write tools. */
	async deleteItemFromLayer(
		overlayId: string,
		statsScene: LiveStatsScene,
		layerIndex: number,
		itemId: string,
	): Promise<Scene | undefined> {
		const overlay = await this.getOverlayById(overlayId);
		const layer = overlay?.[statsScene]?.layers[layerIndex];
		if (isNil(overlay) || isNil(layer)) return;

		layer.items = layer.items.filter((item) => item.id !== itemId);

		return this.setScene(overlayId, statsScene, overlay[statsScene]);
	}

	async duplicateSceneLayer(overlayId: string, statsScene: LiveStatsScene, layerIndex: number) {
		const overlay = await this.getOverlayById(overlayId);
		if (isNil(overlay) || !overlay?.[statsScene].layers.length) return;

		const duplicatedLayer: Layer = cloneDeep(overlay[statsScene].layers[layerIndex]);
		delete duplicatedLayer.id;

		duplicatedLayer.items = duplicatedLayer.items.map((item) => this.copyItem(overlayId, item))

		const layers: Layer[] = [...overlay[statsScene].layers];
		overlay[statsScene].layers = [
			...layers.slice(0, layerIndex),
			duplicatedLayer,
			...layers.slice(layerIndex),
		];

		return this.setScene(overlayId, statsScene, overlay[statsScene])
	}

	/** The list this element is a line of (without one: the scene's first list) gets so many lines and columns. null = there is no list. */
	async setRows(overlayId: string, statsScene: LiveStatsScene, itemId: string | undefined, rows: number, columns?: number): Promise<Scene | null | undefined> {
		const scene = (await this.getOverlayById(overlayId))?.[statsScene];
		if (!scene) return;
		const items = scene.layers.flatMap((layer) => layer.items);
		const list = (itemId ? items.filter((item) => item.id === itemId) : items).map(listOf).find(Boolean);
		if (!list) return null;
		return this.setScene(overlayId, statsScene, { ...scene, layers: withRows(scene.layers, list, clamp(rows, 1, MAX_ROWS), columns, (item) => this.copyItem(overlayId, item)) });
	}

	setCurrentOverlayEditor(overlayEditor: OverlayEditor) {
		this.log.info("Current overlay editor", overlayEditor);
		this.store.set('obs.layout.current', overlayEditor);
	}

	setCurrentItemId(itemId: string) {
		this.store.set('obs.layout.current.itemId', itemId);
	}

	async emitOverlayUpdate() {
		const overlays = await this.getOverlays();
		this.messageHandler.sendMessage('Overlays', overlays);
	}


	async addLayer(overlayId: string, statsScene: LiveStatsScene, sceneId: number, layerIndex: number) {
		this.log.debug("Adding layer", overlayId, statsScene)
		const scene = await this.sqliteOverlay.getScene(sceneId) as Scene
		if (!scene) return;

		const newLayer: Layer = {
			index: layerIndex,
			items: [],
			id: undefined,
			preview: true,
		};

		scene.layers = [
			...scene.layers.slice(0, layerIndex),
			newLayer,
			...scene.layers.slice(layerIndex),
		];

		await this.setScene(overlayId, statsScene, scene)
	}

	/** Move a layer from one index to another (others shift). Returns the saved scene. */
	async moveLayerTo(overlayId: string, statsScene: LiveStatsScene, fromIndex: number, toIndex: number): Promise<Scene | undefined> {
		const overlay = await this.getOverlayById(overlayId);
		const scene = overlay?.[statsScene];
		if (!scene || !scene.layers[fromIndex]) return;
		const [layer] = scene.layers.splice(fromIndex, 1);
		scene.layers.splice(Math.min(toIndex, scene.layers.length), 0, layer);
		return this.setScene(overlayId, statsScene, scene);
	}

	/** Name a layer (empty title clears it). Returns the saved scene. */
	async renameLayer(overlayId: string, statsScene: LiveStatsScene, layerIndex: number, title: string): Promise<Scene | undefined> {
		const overlay = await this.getOverlayById(overlayId);
		const scene = overlay?.[statsScene];
		if (!scene?.layers[layerIndex]) return;
		scene.layers[layerIndex].title = title.trim() || undefined;
		return this.setScene(overlayId, statsScene, scene);
	}

	/** Update overlay-level settings (title / description / aspect ratio). */
	async updateOverlaySettings(overlayId: string, settings: { title?: string; description?: string; aspectRatio?: AspectRatio; aiNote?: string }): Promise<Overlay | undefined> {
		const overlay = await this.getOverlayById(overlayId);
		if (!overlay) return;
		const updated = { ...overlay, ...Object.fromEntries(Object.entries(settings).filter(([, v]) => v !== undefined)) } as Overlay;
		await this.setOverlay(updated);
		return updated;
	}

	/** Insert `count` empty layers at `atIndex` (default: end = furthest back). Returns the saved scene. */
	async addLayersToScene(overlayId: string, statsScene: LiveStatsScene, count: number, atIndex?: number, titles?: string[]): Promise<Scene | undefined> {
		const overlay = await this.getOverlayById(overlayId);
		const scene = overlay?.[statsScene];
		if (!scene) return;
		const index = Math.min(atIndex ?? scene.layers.length, scene.layers.length);
		const newLayers: Layer[] = Array.from({ length: count }, (_, i) => ({ index: 0, items: [], id: undefined, preview: true, title: titles?.[i] || undefined }));
		scene.layers = [...scene.layers.slice(0, index), ...newLayers, ...scene.layers.slice(index)];
		return this.setScene(overlayId, statsScene, scene);
	}

	async deleteLayer(overlayId: string, statsScene: LiveStatsScene, sceneId: number, layerId: number) {
		this.log.info("Delete layer", overlayId, statsScene)
		const scene = await this.sqliteOverlay.getScene(sceneId) as Scene
		if (!scene || scene.layers.length < 2) return; // a scene without layers shows nothing, not even its background

		scene.layers = scene.layers.filter((layer) => layer.id !== layerId);

		// The save drops the layer (orphanedRowAction: delete).
		await this.setScene(overlayId, statsScene, scene)
	}

	async moveLayer(
		overlayId: string,
		statsScene: LiveStatsScene,
		sceneId: number,
		layerIndex: number,
		relativeSwap: number
	) {
		this.log.debug("Moving layer", overlayId, statsScene, sceneId, layerIndex, relativeSwap);
		const scene = await this.sqliteOverlay.getScene(sceneId);
		if (!scene) return;

		const newIndex = layerIndex + relativeSwap;
		if (newIndex < 0 || newIndex >= scene.layers.length) return;
		[scene.layers[layerIndex], scene.layers[newIndex]] =
			[scene.layers[newIndex], scene.layers[layerIndex]];

		await this.setScene(overlayId, statsScene, scene);
	}

	initListeners() {
		this.store.onDidChange('obs.layout.current', (value) => {
			this.messageHandler.sendMessage('CurrentOverlayEditor', value as OverlayEditor);
		});
	}

	/** The editor's changes one after the other: each reads what the one before it saved. */
	private inOrder<A extends unknown[]>(change: (...args: A) => unknown) {
		return (...args: A): void => {
			this.changes = this.changes.then(() => change.apply(this, args)).catch((e) => this.log.error('Overlay change failed:', e));
		};
	}
	private changes: Promise<unknown> = Promise.resolve();
	/** A change by somebody else than the editor, in the same line. Never from something that runs in it already: it would wait for itself. */
	inTurn<T>(change: () => Promise<T>): Promise<T> {
		const done = this.changes.then(change);
		this.changes = done.catch(() => undefined); // the one who asked hears it
		return done;
	}

	private initSvelteListeners() {
		this.clientEmitter.on("RemoveDuplicateItems", this.removeDuplicateItems.bind(this));

		this.clientEmitter.on("RemoveDuplicateItemsByOverlayId", this.removeDuplicateItemsByOverlayId.bind(this));

		this.clientEmitter.on('OverlayUpdate', this.inOrder(this.updateOverlay));

		this.clientEmitter.on('SceneUpdate', this.inOrder(async (overlayId: string, statsScene: LiveStatsScene, scene: Scene, had?: Scene, sent?: string) => {
			const now = had?.id && had.id === scene.id ? await this.sqliteOverlay.getScene(scene.id) : null;
			await this.setScene(overlayId, statsScene, now ? ontoNewest(had!, scene, now) : scene, sent);
			// The element goes back to where it was: say why.
			if (this.sceneRejection) this.messageHandler.sendMessage('Notification', 'Elements can only overlap when they are on different layers.', NotificationType.Info, 5000);
		}));

		// Editor Ctrl+Z / Ctrl+Shift+Z: the frontend never sees the history — the result is a normal SceneUpdate.
		this.clientEmitter.on('OverlayUndo', this.inOrder((overlayId: string, statsScene: LiveStatsScene) => this.undoRedo(overlayId, statsScene, { whole: true }).then((r) => 'error' in r && this.log.info('Undo:', r.error))));
		this.clientEmitter.on('OverlayRedo', this.inOrder((overlayId: string, statsScene: LiveStatsScene) => this.undoRedo(overlayId, statsScene, { redo: true, whole: true }).then((r) => 'error' in r && this.log.info('Redo:', r.error))));

		this.clientEmitter.on('OverlayDuplicate', this.inOrder((overlayId: string) => this.copyOverlay(overlayId)));

		this.clientEmitter.on('OverlayDelete', this.deleteOverlay.bind(this));

		this.clientEmitter.on('OverlayRestore', this.restoreOverlay.bind(this));

		this.clientEmitter.on('OverlayDeletePermanent', this.deleteOverlayPermanently.bind(this));

		this.clientEmitter.on('OverlayCreate', this.createOverlay.bind(this));

		this.clientEmitter.on('SceneItemDuplicate', this.inOrder(this.duplicateItems))

		this.clientEmitter.on('OverlayCopy', this.inOrder(this.copyItems));

		this.clientEmitter.on('OverlayPaste', this.inOrder(this.pasteItems));

		this.clientEmitter.on('OverlayRows', this.inOrder(this.setRows));

		this.clientEmitter.on('LayerDelete', this.inOrder(this.deleteLayer))

		this.clientEmitter.on('LayerNew', this.inOrder(this.addLayer))

		this.clientEmitter.on('LayerDuplicate', this.inOrder(this.duplicateSceneLayer))

		this.clientEmitter.on('LayerMove', this.inOrder(this.moveLayer))

		this.clientEmitter.on('SelectedItemChange', this.setCurrentItemId.bind(this));

		this.clientEmitter.on('CurrentOverlayEditor', this.setCurrentOverlayEditor.bind(this));

		this.clientEmitter.on('OverlayDownload', (overlayId) => void this.changes.then(() => this.exportOverlay(overlayId)));
		this.clientEmitter.on('OverlayUpload', () => void this.importOverlayFile());
	}

	/** Elements with a pack that has another id now get that one. True = something changed. */
	private repointAssetPacks(overlay: Overlay, ids: Record<string, string>): boolean {
		let changed = false;
		for (const scene of Object.values(LiveStatsScene)) {
			for (const item of (overlay[scene]?.layers ?? []).flatMap((layer) => layer.items)) {
				const id = item.data?.assetPack && ids[item.data.assetPack];
				if (id && id !== item.data.assetPack) (item.data.assetPack = id), (changed = true);
			}
		}
		return changed;
	}

	/** Asset packs of an overlay's elements. */
	private usedAssetPacks(overlay: Overlay): string[] {
		const ids = new Set<string>();
		for (const scene of Object.values(LiveStatsScene)) {
			for (const layer of overlay[scene]?.layers ?? []) {
				for (const item of layer.items) {
					const pack = item.data?.assetPack;
					if (pack) ids.add(pack);
				}
			}
		}
		return [...ids];
	}

	/** Exports an overlay as a .froggi file: overlay.json + its custom images/fonts + every custom asset pack it uses. */
	async exportOverlay(overlayId: string) {
		const overlay = await this.getOverlayById(overlayId);
		if (!overlay) return;
		const { canceled, filePath } = await dialog.showSaveDialog(this.mainWindow, {
			defaultPath: `${safeName(overlay.title)}.${FROGGI_EXT}`,
			filters: [{ name: 'Froggi overlay', extensions: [FROGGI_EXT] }],
		});
		if (canceled || !filePath) return;
		fs.writeFileSync(filePath, this.overlayFile(overlay));
		this.messageHandler.sendMessage('Notification', `Exported "${overlay.title}"`, NotificationType.Success);
	}

	/** The .froggi file of an overlay. Without `assets` only how it is built, not its pictures, fonts and asset packs. */
	overlayFile(overlay: Overlay, assets = true): Uint8Array {
		const files: Record<string, Uint8Array> = { 'overlay.json': Buffer.from(JSON.stringify(overlay)) };
		const customDir = this.filesOf(overlay.id);
		const named = files['overlay.json'].toString(); // the folder also has the pictures of deleted elements, for undo
		if (assets && fs.existsSync(customDir)) {
			for (const sub of fs.readdirSync(customDir, { withFileTypes: true })) {
				if (!sub.isDirectory()) continue;
				for (const file of fs.readdirSync(path.join(customDir, sub.name), { withFileTypes: true })) {
					if (file.isFile() && named.includes(file.name)) files[`custom/${sub.name}/${file.name}`] = fs.readFileSync(path.join(customDir, sub.name, file.name));
				}
			}
		}
		if (assets) for (const packId of this.usedAssetPacks(overlay)) Object.assign(files, this.assetPackService.packZipFiles(packId));
		return buildFroggiZip({ format: 'froggi', version: 1, kind: 'overlay', froggiVersion: this.froggiStore.getFroggiConfig().version ?? '0.0.0', createdAt: new Date().toISOString() }, files);
	}

	/** Imports a .froggi overlay (with its asset packs) or a legacy .json overlay (base64 customFiles). */
	async importOverlayFile() {
		const { canceled, filePaths } = await dialog.showOpenDialog(this.mainWindow, {
			properties: ['openFile'],
			filters: [{ name: 'Froggi overlay', extensions: [FROGGI_EXT, 'json'] }],
		});
		if (canceled || !filePaths[0]) return;
		try {
			const data = fs.readFileSync(filePaths[0]);
			let overlay: Overlay;
			let writeFiles: (dir: string) => void;
			if (isZip(data)) {
				const { manifest, files } = readFroggiZip(data);
				if (manifest.kind !== 'overlay') {
					this.messageHandler.sendMessage('Notification', wrongKindMessage(manifest.kind), NotificationType.Warning);
					return;
				}
				const parsed = readJsonEntry<Overlay>(files, 'overlay.json');
				if (!parsed) throw new Error('overlay.json missing');
				overlay = parsed;
				// Restore its asset packs (reuse identical / copy different) and point elements at the result.
				this.repointAssetPacks(overlay, this.assetPackService.importPacksFromZip(files));
				writeFiles = (dir) => {
					for (const [name, content] of Object.entries(files)) {
						if (!name.startsWith('custom/')) continue;
						const target = path.join(dir, ...name.slice('custom/'.length).split('/').map(safeName));
						fs.mkdirSync(path.dirname(target), { recursive: true });
						fs.writeFileSync(target, content);
					}
				};
			} else {
				const { customFiles, ...legacy } = JSON.parse(data.toString('utf8')) as SharedOverlay;
				overlay = legacy;
				writeFiles = (dir) => customFiles && saveCustomFiles(dir, customFiles);
			}
			this.log.info(`Importing overlay "${overlay.title}" (made with Froggi ${overlay.froggiVersion || 'unknown'})`);
			// Files from older versions skip the startup migration (persist stamps the current
			// version), so migrate here: old layer order + any fields/scenes added since.
			if (semver.valid(overlay.froggiVersion) && semver.gt("0.9.20-beta.1", overlay.froggiVersion)) this.reverseLayers(overlay);
			fillOverlayDefaults(overlay);
			migrateOverlayTriggers(overlay);
			overlay.id = newId()
			overlay.deletedAt = null
			overlay.isDemo = false // the examples are the ones that come with Froggi
			writeFiles(this.filesOf(overlay.id));
			await this.uploadOverlay(overlay, overlay.id);
			this.messageHandler.sendMessage('Notification', `Imported "${overlay.title}"`, NotificationType.Success);
		} catch (e) {
			this.log.error('Overlay import failed:', e);
			this.messageHandler.sendMessage('Notification', 'Import failed. This file is no Froggi overlay.', NotificationType.Danger);
		}
	}

	private async initDemoOverlays() {

		const currentFroggiVersion = this.froggiStore.getFroggiConfig().version ?? "0.0.0"

		// Demos only change between app versions. Re-deleting and re-uploading every demo
		// on every launch is a full cascade rewrite per overlay — skip when already synced.
		// Demo authors can force a refresh with FROGGI_RESYNC_DEMOS=1.
		const forceResync = process.env.FROGGI_RESYNC_DEMOS === '1';
		if (!forceResync && this.froggiStore.getDemosSyncedVersion() === currentFroggiVersion) {
			this.log.info('Demo overlays already synced for this version — skipping');
			return;
		}

		const overlays = await this.getOverlays();

		// Delete + re-upload silently, then broadcast once at the end — emitting per item
		// re-reads every overlay's full graph and floods the renderer over IPC.
		for (const overlay of Object.values(overlays)) {
			if (!overlay.isDemo) continue;
			if (!semver.valid(overlay.froggiVersion)) {
				console.error(`Invalid version: ${overlay.froggiVersion}. Setting 0.0.0`);
				overlay.froggiVersion = "0.0.0";
			}

			if (semver.satisfies(currentFroggiVersion, `>=${overlay.froggiVersion}`) || this.isDev) {
				await this.deleteOverlaySilent(overlay.id);
			}
		}
		const overlayFiles = fs.readdirSync(path.join(__dirname, "/../../demo-overlays"));

		for (const file of overlayFiles) {
			try {
				const overlayRaw = fs.readFileSync(path.join(__dirname, "/../../demo-overlays", file), 'utf8');
				const overlay: Overlay = { ...JSON.parse(overlayRaw), isDemo: true } as Overlay;
				overlay.id = overlay.id || newId();
				this.clearOverlay(overlay);
				// Demo JSON may predate newer scenes (e.g. Strike Phase) — fill them so the editor and
				// the scene switcher always find every scene.
				fillOverlayDefaults(overlay);
				migrateOverlayTriggers(overlay);
				await this.persistOverlay(overlay);
			} catch (e) {
				this.log.error(e)
			}
		}
		this.froggiStore.setDemosSyncedVersion(currentFroggiVersion);
		await this.emitOverlayUpdate();
	}

	private async migrateOverlays(): Promise<void> {
		// if (this.isDev) return;
		this.log.info("Migrating overlays");
		const overlays = await this.getOverlays();

		const froggiVersion = this.froggiStore.getFroggiConfig().version ?? "0.0.0", { moved } = this.assetPackService;
		let anyChanged = false, allSaved = true;
		for (const overlay of Object.values(overlays)) {
			// Demos are fully managed by initDemoOverlays (delete + re-upload from JSON). Re-persisting
			// them here on every version bump was pointless AND piled up duplicate layers.
			if (overlay.isDemo) continue;
			// Only persist when something actually changed. Re-saving every overlay on
			// every startup triggers a full cascade rewrite of all scenes/layers per
			// overlay — slow, and pointless when the overlay is already current.
			let needsSave = false;

			if (!overlay.froggiVersion) {
				overlay.froggiVersion = froggiVersion;
				needsSave = true;
			}
			if (semver.gt("0.9.20-beta.1", overlay.froggiVersion)) {
				this.reverseLayers(overlay);
				needsSave = true;
			}

			// Add any scenes that didn't exist when this overlay was created.
			// Fresh template per overlay so each gets its own scene entity instances.
			const newOverlayTemplate = getNewOverlay();
			for (const key of Object.keys(LiveStatsScene)) {
				if (!isNaN(Number(key))) continue;
				const scene = LiveStatsScene[key as keyof typeof LiveStatsScene];
				if (!overlay[scene]) {
					// eslint-disable-next-line @typescript-eslint/no-explicit-any
					(overlay as any)[scene] = newOverlayTemplate[scene];
					needsSave = true;
				}
			}

			if (replaceElements(overlay)) needsSave = true;
			// Legacy "value changed" triggers → element triggers (utils/elementTriggers.ts).
			if (migrateOverlayTriggers(overlay)) needsSave = true;
			if (uniqueItemIds(overlay)) needsSave = true;
			if (this.repointAssetPacks(overlay, moved)) needsSave = true;
			if (Object.keys(moved).length) await this.history.repointAssetPacks(overlay.id, moved);

			if (overlay.froggiVersion !== froggiVersion) {
				overlay.froggiVersion = froggiVersion;
				needsSave = true;
			}

			if (!needsSave) continue;
			this.log.info("Migrating overlay", overlay.id, overlay.froggiVersion);
			if (!(await this.persistOverlay(overlay))) allSaved = false;
			anyChanged = true;
		}
		if (allSaved) this.assetPackService.forgetMoved(); // only now: closed before this, the next start does it again
		// Broadcast once after the whole pass, not per overlay.
		if (anyChanged) await this.emitOverlayUpdate();
	}



	private reverseLayers(overlay: Overlay) {
		this.log.info("Reversing layers for overlay", overlay.id);
		for (const key of Object.keys(LiveStatsScene)) {
			if (!isNaN(Number(key))) continue;
			const statsScene = LiveStatsScene[key as keyof typeof LiveStatsScene];
			const scene = overlay[statsScene];
			if (!scene?.layers) continue;
			scene.layers.sort((a, b) => a.index - b.index);
			scene.layers.reverse();
			for (const [index, layer] of scene.layers.entries()) {
				layer.index = index;
			}
		}
	}

	private clearOverlay(overlay: Overlay) {
		for (const key of Object.keys(LiveStatsScene)) {
			if (!isNaN(Number(key))) continue;
			const statsScene = LiveStatsScene[key as keyof typeof LiveStatsScene];
			const scene = overlay[statsScene];
			if (!scene) continue;
			for (const [index, layer] of scene.layers.entries()) {
				delete layer.id;
				layer.index = index;
			}
			delete scene.id;
		}
	}
}
