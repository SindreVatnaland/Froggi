import { delay, inject, singleton } from 'tsyringe';
import type { ElectronLog } from 'electron-log';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { isEqual, omit } from 'lodash';
import { MessageHandler } from '../messageHandler';
import { videoDuration } from '../../utils/videoDuration';
import { MAX_REPLAY_FRAMES, MEDIA_ID, type HighlightClip, type HighlightFrames, type HighlightReel, type HighlightReels } from '../../../frontend/src/lib/utils/highlightReel';
import { HighlightLibrary } from '../highlightLibrary';
import { SqliteOrm } from '../sqlite/initiSqlite';
import { MediaFileEntity } from '../sqlite/entities/media/mediaFileEntity';
import { SlippiGame } from '@slippi/slippi-js/node';
import { nulled } from '../../../frontend/src/lib/models/types/slippiTypes';
import { slimFrame, slimSettings } from '../../../frontend/src/lib/utils/viewer/slimFrames';
import type { ViewerFrame } from '../../../frontend/src/lib/utils/viewer/renderData';

/** Formats a browser (OBS browser source) can play. */
const PLAYABLE = ['.mp4', '.webm', '.mov', '.m4v'];
/** What a web request says a file is. */
const TYPES: Record<string, string> = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.mp4': 'video/mp4', '.webm': 'video/webm', '.mov': 'video/quicktime', '.mkv': 'video/x-matroska' };
/** Images a media key can show. */
const IMAGE = ['.png', '.jpg', '.jpeg', '.gif', '.webp'];
/** Fountain of Dreams (moving side platforms). */
const FOD_STAGE_ID = 2;
/** More than any overlay can show: another app may send a whole page. */
const MAX_TEXT = 1000;
/** What a web request may send at most: a Discord webhook takes no more either way. */
const MAX_SENT_MB = 25;
/** How long "OBS: save replay" waits for OBS's file. */
const SAVE_WAIT_MS = 15000;

/** A replay-buffer file OBS wrote after Froggi asked: when Froggi asked (= when the file ends). */
interface Save {
	file: string;
	requestedAt: number;
}

/** Links followed: what lies there now is what counts. */
const realPath = (file: string) => {
	try {
		return fs.realpathSync(file);
	} catch {
		return path.resolve(file); // gone, or on the computer OBS runs on
	}
};

/**
 * Files flows use, by id (/media/<id>, replay windows): OBS replay-buffer clips, the games' .slp files and
 * anything Set media shows. Also what each media key shows, the "OBS: save replay" hand-over and the library of
 * highlights. Files stay where they are, only registered ids are served, and only a clip that a flow asked OBS for can
 * go to the trash (cleanUp).
 */
@singleton()
export class ElectronHighlightStore {
	private paths = new Map<string, string>();
	private reels: HighlightReels = {};
	private texts: Record<string, string> = {};
	/** Save requests OBS hasn't answered yet, oldest first (OBS saves in order). */
	private pendingSaves: number[] = [];
	private saves: Save[] = [];
	private saveWaiters: (() => void)[] = [];
	/** Volume (0–100) set by "Set media volume" — overrides the element's own volume. */
	private volumes: Record<string, number> = {};
	/** The running game's .slp ({{state.replay.file}}). */
	private liveReplay: string | null = null;

	constructor(
		@inject('ElectronLog') private log: ElectronLog,
		@inject(delay(() => MessageHandler)) private messageHandler: MessageHandler,
		// Optional: without it (unit tests) ids live in memory only.
		@inject(delay(() => SqliteOrm)) private sqlite?: SqliteOrm,
		@inject('AppDir') private appDir?: string,
	) {
		if (!appDir) return;
		try {
			this.library = new HighlightLibrary(path.join(appDir, 'highlights.sqlite'));
		} catch (err) {
			this.log.error('Could not open the library of highlights:', err);
		}
	}

	/** Every highlight, for good. None when its file can't be opened: everything else goes on without it. */
	library?: HighlightLibrary;

	private async repo() {
		if (!this.sqlite) return null;
		await this.sqlite.initializing;
		return this.sqlite.getRepository(MediaFileEntity);
	}

	// ── Files by id ──────────────────────────────────────────────────────────────────────────────
	/** The file's id (the same path always gets the same id), kept in SQLite. */
	register(file: string): string {
		const id = this.idOf(file);
		if (this.paths.get(id) === file) return id;
		this.paths.set(id, file);
		// upsert = one INSERT … ON CONFLICT, no transaction: a save() transaction started while a game is being
		// stored (same better-sqlite3 connection) can stall every query after it.
		void this.repo()
			.then((r) => r?.upsert({ id, path: file }, ['id']))
			.catch((err) => this.log.warn(`Could not save media file ${id}`, err));
		return id;
	}

	private idOf = (file: string) => crypto.createHash('sha1').update(path.resolve(file)).digest('hex').slice(0, 12);

	/** Files Froggi made or OBS just wrote for it. The library knows OBS's clips after a restart too. */
	private own = new Set<string>();

	made(file: string): string {
		this.own.add(realPath(file));
		return this.register(file);
	}

	/** Froggi or OBS made it, or it is in Froggi's public folder. */
	private isOwn(file: string): boolean {
		const real = realPath(file), inPublic = this.appDir ? path.relative(realPath(path.join(this.appDir, 'public')), real) : '..';
		return this.own.has(real) || !!this.library?.hasClip(this.idOf(file)) || !(/^\.\.($|[\\/])/.test(inPublic) || path.isAbsolute(inPublic));
	}

	/**
	 * A file for a web request, by path or id. Only one Froggi or OBS made, or one in Froggi's public folder: a flow somebody
	 * shared, or one an AI wrote, must not send anything else from this computer. The reasons name no folder.
	 */
	async fileToSend(source: string): Promise<{ name: string; data: Blob }> {
		const src = source.trim();
		if (!src) throw new Error('There is no file to send: the value on the card is empty');
		const file = realPath((MEDIA_ID.test(src) && (await this.path(src))) || src);
		if (!this.isOwn(file)) throw new Error('Only pictures, clips and recordings that Froggi or OBS just made can be sent, not other files');
		const name = path.basename(file);
		const size = await fs.promises.stat(file).then((s) => (s.isFile() ? s.size : null), () => null);
		if (size === null) throw new Error(`The file "${name}" is gone`);
		if (size > MAX_SENT_MB * 1e6) throw new Error(`"${name}" is too big to send: ${Math.ceil(size / 1e6)} MB, at most ${MAX_SENT_MB} MB`);
		return { name, data: new Blob([await fs.promises.readFile(file)], { type: TYPES[path.extname(name).toLowerCase()] ?? 'application/octet-stream' }) };
	}

	/** The id of a clip or recording that OBS made, by path or id: anybody with the link can see a file that has one. */
	async ownVideo(source: string): Promise<string> {
		const file = (MEDIA_ID.test(source) && (await this.path(source))) || source;
		if (!this.isOwn(file)) throw new Error('Only a clip that OBS made can be saved with a highlight');
		return this.register(file);
	}

	/** The file behind an id, or undefined (unknown ids are refused). */
	async path(id: string): Promise<string | undefined> {
		if (!MEDIA_ID.test(id)) return undefined;
		const known = this.paths.get(id);
		if (known) return known;
		const row = await (await this.repo())?.findOne({ where: { id } }).catch(() => null);
		if (row) this.paths.set(id, row.path);
		return row?.path;
	}

	/** The running game's .slp (found at game start) — {{state.replay.file}}. */
	setLiveReplay(file: string | null) {
		this.liveReplay = file ? this.register(file) : null;
	}

	get liveReplayFile() {
		return this.liveReplay;
	}

	// ── OBS: save replay ─────────────────────────────────────────────────────────────────────────
	/** Froggi asked OBS to save its replay buffer at `at` — the saved file ends then. */
	requestedSave(at = Date.now()) {
		this.pendingSaves.push(at);
	}

	/** OBS wrote a replay-buffer file. */
	saved(file: string) {
		// A request OBS never answered (over a minute ago) must not time this file.
		this.pendingSaves = this.pendingSaves.filter((at) => Date.now() - at < 60000);
		// ponytail: a save Froggi didn't ask for (OBS hotkey) is timed by this event, ~0.6 s late per 20 MB.
		const requestedAt = this.pendingSaves.shift() ?? Date.now();
		const id = this.made(file);
		this.saves = [...this.saves, { file, requestedAt }].slice(-50);
		this.saveWaiters.splice(0).forEach((done) => done());
		this.library?.wrote(id);
	}

	/** The folder OBS records into: the ones between it and the file go with the last clip in them. */
	savedIn(file: string, folder: string) {
		const between = path.relative(folder, path.dirname(file));
		if (between && !between.startsWith('..') && !path.isAbsolute(between)) this.library?.inside(this.idOf(file), between.split(path.sep).length);
	}

	/**
	 * "Clean up clips": the clips OBS saved because a card of `flow` asked for them, before `before`, go to the computer's trash unless
	 * something needs them: a star, a list, a Media element or a card (`held`: all of that as text), a highlight that can't be drawn
	 * (no replay, or it is gone), or somebody changed the file since.
	 * Anything else is left alone, whatever folder it is in. Its highlight stays and is drawn from then on. Returns how many went.
	 */
	async cleanUp(flow: string, before: number, held: string, trash: (file: string) => Promise<void>): Promise<number> {
		// Windows: OBS writes C:/Videos, people paste C:\Videos, and the trash takes only the second.
		const asOne = (json: string) => json.replace(/\\\\/g, '/').toLowerCase(), inUse = asOne(held + JSON.stringify(this.reels));
		let gone = 0, stayed = 0, problem: unknown;
		for (const { id, savedAt, depth } of this.library?.olderClips(flow, before) ?? []) {
			const file = await this.path(id);
			if (!file || /\.slp$/i.test(file) || inUse.includes(id) || inUse.includes(asOne(JSON.stringify(file).slice(1, -1)))) continue;
			const replays = await Promise.all(this.library!.replaysOf(id).map((replay) => this.path(replay ?? '')));
			if (!replays.every((replay) => replay && fs.existsSync(replay))) continue;
			const now = await fs.promises.stat(file).catch(() => null); // not there: moved by hand, or on a drive that isn't connected
			if (!now?.isFile() || now.mtimeMs > savedAt + 60_000) continue;
			try {
				await trash(path.resolve(file));
			} catch (err) {
				stayed++;
				problem ??= err;
				continue;
			}
			this.library!.clipIsGone(id);
			gone++;
			await this.removeEmpty(path.dirname(file), depth);
		}
		if (stayed) this.log.warn(`${stayed} clips could not go to the trash and stay where they are:`, problem);
		return gone;
	}

	/** A folder with nothing in it any more, and the ones above it, `depth` in all: never the one OBS records into. */
	private async removeEmpty(folder: string, depth: number) {
		try {
			for (let dir = folder, left = depth; left > 0; left--, dir = path.dirname(dir)) {
				const inside = await fs.promises.readdir(dir);
				if (inside.some((name) => name !== '.DS_Store')) return;
				if (inside.length) await fs.promises.unlink(path.join(dir, '.DS_Store')); // Finder's
				await fs.promises.rmdir(dir);
			}
		} catch (err) {
			this.log.warn('Could not remove an empty folder', folder, err);
		}
	}

	/** The file of the save Froggi requested at or after `since` (waits for OBS). Null when none comes. */
	async savedFile(since: number): Promise<{ file: string; path: string; fileSeconds: number | null; savedAt: number } | null> {
		const deadline = Date.now() + SAVE_WAIT_MS;
		for (;;) {
			const save = this.saves.find((s) => s.requestedAt >= since);
			if (save) {
				let fileSeconds: number | null = null;
				try {
					fileSeconds = videoDuration(save.file);
				} catch (err) {
					this.log.warn('Could not read the length of', save.file, err);
				}
				return { file: this.register(save.file), path: save.file, fileSeconds, savedAt: save.requestedAt };
			}
			const left = deadline - Date.now();
			if (left <= 0) return null;
			await new Promise<void>((done) => {
				this.saveWaiters.push(done);
				setTimeout(done, left);
			});
		}
	}

	// ── Media keys ───────────────────────────────────────────────────────────────────────────────
	/**
	 * Put one thing on media key `key` (the flow card "Set media"): a file id ({{file}}), a file path or a web
	 * link, with `start` / `end` = seconds into the video (empty = all of it). Images show as images.
	 * Nothing → the key is cleared. Throws with a readable reason. `onlyOwn`: no file somebody else made.
	 */
	async setMedia(key: string, source: string, range: { start?: number | null; end?: number | null } = {}, onlyOwn = false): Promise<HighlightReel | null> {
		const src = source.trim();
		if (!src) return this.put(key, []);
		const { kind, ...clip } = await this.clipOf(src, range, onlyOwn), turn = (this.turns[key] = Symbol());
		const isImage = kind === 'image' || (await this.isPicture(clip.url));
		if (this.turns[key] !== turn) return this.reels[key] ?? null; // changed again meanwhile
		return this.put(key, [clip], isImage ? 'image' : 'video');
	}

	/** A web link that doesn't end like a file says nothing about what it is (Google Drive): its site does. */
	private async isPicture(url: string): Promise<boolean> {
		if (!/^https?:/i.test(url) || PLAYABLE.includes(path.extname(url.split(/[?#]/)[0]).toLowerCase())) return false;
		const known = this.pictures.get(url);
		if (known !== undefined) return known;
		try {
			const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
			void res.body?.cancel().catch(() => undefined);
			if (!res.ok) return false;
			if (this.pictures.size > 500) this.pictures.clear();
			const isPicture = /^image\//i.test(res.headers.get('content-type') ?? '');
			this.pictures.set(url, isPicture);
			return isPicture;
		} catch {
			return false; // as a video, which says itself that it can't be loaded
		}
	}
	private pictures = new Map<string, boolean>();

	/**
	 * A flow list on a media key, one after the other, over and over: each item's `file` (as for setMedia) from its `start` to
	 * its `end`. One that can't play is left out; throws when that leaves nothing. The same list again changes nothing, and one
	 * that only got longer keeps its id and plays on where it is: the videos on screen stay.
	 */
	async setMediaList(key: string, items: Record<string, unknown>[], onlyOwn = false): Promise<HighlightReel | null> {
		const seconds = (v: unknown) => (v === '' || v == null || !Number.isFinite(Number(v)) ? null : Number(v));
		const clips: HighlightClip[] = [], turn = (this.turns[key] = Symbol());
		let problem: unknown;
		for (const item of items) {
			if (item.file === null) continue; // a highlight without a clip, from a lookup
			try {
				const src = String(item.file ?? '').trim();
				if (!src) throw new Error('The items of this list have no "file"');
				const { kind, ...clip } = await this.clipOf(src, { start: seconds(item.start), end: seconds(item.end) }, onlyOwn);
				if (kind !== 'video') throw new Error('A list plays videos, no pictures');
				// How long each one plays has to be known before the first one starts.
				const start = clip.start ?? 0, end = clip.end ?? (/^https?:/i.test(clip.url) ? null : videoDuration((await this.path(clip.url.slice(7)))!));
				if (end === null) throw new Error('Froggi can\'t tell how long this video is. Give the items an "end"');
				if (end <= start) throw new Error('"end" has to be more than "start"');
				clips.push({ ...clip, start, end });
			} catch (err) {
				problem ??= err;
			}
		}
		if (this.turns[key] !== turn) return this.reels[key] ?? null; // changed again meanwhile
		const now = this.reels[key];
		if (now && isEqual(now.clips, clips)) return now;
		if (now && now.clips.length < clips.length && isEqual(now.clips, clips.slice(0, now.clips.length))) {
			const round = now.clips.reduce((sum, c) => sum + c.end! - c.start!, 0) * 1000;
			this.reels = { ...this.reels, [key]: { ...now, clips, startedAt: now.startedAt && Date.now() - ((Date.now() - now.startedAt) % round) } };
			this.emit();
			return this.reels[key];
		}
		const reel = this.put(key, clips);
		if (!clips.length && problem) throw problem;
		return reel;
	}
	/** Per key: the change that came last. */
	private turns: Record<string, symbol> = {};

	private put(key: string, clips: HighlightClip[], kind: 'video' | 'image' = 'video'): HighlightReel | null {
		delete this.turns[key];
		const { [key]: _, ...others } = this.reels;
		const reel: HighlightReel | null = clips.length ? { id: crypto.randomUUID(), key, kind, clips, startedAt: null } : null;
		this.reels = reel ? { ...others, [key]: reel } : others;
		this.emit();
		return reel;
	}

	/** One thing to show. Throws with a readable reason. */
	private async clipOf(src: string, range: { start?: number | null; end?: number | null }, onlyOwn: boolean): Promise<HighlightClip & { kind: 'video' | 'image' }> {
		const set = (url: string, kind: 'video' | 'image') => ({ url, start: range.start ?? null, end: range.end ?? null, kind });
		const kindOf = (name: string) => (IMAGE.includes(path.extname(name.split('?')[0]).toLowerCase()) ? 'image' : 'video');
		if (/^https?:\/\//i.test(src)) return set(src, kindOf(src));
		const file = MEDIA_ID.test(src) ? await this.path(src) : src;
		if (!file) throw new Error(`No file with id ${src}`);
		if (onlyOwn && !this.isOwn(file)) throw new Error('This card shows only what Froggi or OBS made: it was not written at this computer. For another file, make the card again there');
		if (!fs.existsSync(file)) {
			this.log.warn('No media file at', file);
			throw new Error(`No file "${path.basename(file)}" at that place`); // everyone with the link can see it
		}
		const ext = path.extname(file).toLowerCase();
		if (!IMAGE.includes(ext) && !PLAYABLE.includes(ext)) throw new Error(`${ext || 'This format'} can't play in a browser source — set OBS → Settings → Output → Recording format to MP4 or Hybrid MP4`);
		return set(`/media/${this.register(file)}`, kindOf(file));
	}

	/** "Set text": what the "Text from a flow" elements named `key` show. Nothing → cleared. Sent only when it changed. */
	setText(key: string, text: string) {
		const shown = text.trim().slice(0, MAX_TEXT);
		if ((this.texts[key] ?? '') === shown) return;
		this.texts = { ...omit(this.texts, key), ...(shown && { [key]: shown }) };
		this.messageHandler.sendMessage('FlowTexts', this.texts);
	}

	currentTexts(): Record<string, string> {
		return this.texts;
	}

	setVolume(key: string, volume: number) {
		this.volumes = { ...this.volumes, [key]: Math.min(100, Math.max(0, Math.round(volume))) };
		this.emit();
	}

	/** A client shows key `key` — the shared clock starts once (first client wins). */
	started(key: string, id: string) {
		const reel = this.reels[key];
		if (!reel || reel.id !== id || reel.startedAt !== null) return;
		this.reels = { ...this.reels, [key]: { ...reel, startedAt: Date.now() } };
		this.emit();
	}

	current(): HighlightReels {
		return this.reels;
	}

	currentVolumes(): Record<string, number> {
		return this.volumes;
	}

	emit() {
		this.messageHandler.sendMessage('HighlightReels', this.reels, Date.now(), this.volumes);
	}

	// ── Replay windows ───────────────────────────────────────────────────────────────────────────
	private framesCache = new Map<string, HighlightFrames>();
	/** Parsed replays (a list holds several windows of one game): the 3 newest, re-read when the file grew. */
	private games = new Map<string, { size: number; game: SlippiGame }>();

	private game(file: string): SlippiGame {
		const size = fs.statSync(file).size;
		const known = this.games.get(file);
		if (known?.size === size) return known.game;
		const game = new SlippiGame(file);
		this.games.delete(file);
		this.games.set(file, { size, game });
		if (this.games.size > 3) this.games.delete(this.games.keys().next().value!);
		return game;
	}

	private lastFrames = new Map<string, { size: number; last: number | null }>();

	/** The last frame of a finished game's .slp (its metadata — cheap); null while the game is still written. */
	async lastFrame(id: string): Promise<number | null> {
		const file = await this.path(id);
		if (!file || !fs.existsSync(file)) return null;
		const size = fs.statSync(file).size;
		const known = this.lastFrames.get(id);
		if (known?.size === size) return known.last;
		let last: number | null = null;
		try {
			last = nulled(new SlippiGame(file).getMetadata())?.lastFrame ?? null;
		} catch {
			last = null;
		}
		this.lastFrames.set(id, { size, last });
		return last;
	}

	/**
	 * Frames `from`…`to` of a .slp by id, slimmed to what the game view draws (the Highlight Replay element
	 * plays them — read once, every client plays them on the shared clock). Null: unknown id / no replay.
	 */
	async replayFrames(id: string, from: number, to: number): Promise<HighlightFrames | null> {
		const key = `${id}:${from}:${to}`;
		const cached = this.framesCache.get(key);
		if (cached) return cached;
		const file = await this.path(id);
		if (!file || path.extname(file).toLowerCase() !== '.slp' || !fs.existsSync(file) || !(to > from)) return null;
		const slp = this.game(file);
		const settings = nulled(slp.getSettings());
		const all = nulled(slp.getFrames());
		if (!settings || !all) return null;
		const frames: ViewerFrame[] = [];
		const last = Math.min(to, from + MAX_REPLAY_FRAMES);
		for (let f = from; f <= last; f++) if (all[f]) frames.push(slimFrame(all[f] as never));
		// Fountain of Dreams: the replay only notes a side platform when it moves, so a window starting mid-game
		// (or a skipped frame) would show them at their start height — every frame gets both heights instead.
		if (settings.stageId === FOD_STAGE_ID) {
			const heights: Record<number, number> = {};
			let i = 0;
			for (let f = -123; f <= last; f++) {
				for (const e of ((all[f] as { stageEvents?: { platform?: number | null; height?: number | null }[] } | undefined)?.stageEvents ?? []))
					if (e.platform != null && e.height != null) heights[e.platform] = e.height;
				if (f < from) continue;
				const frame = frames[i];
				if (frame?.frame === f) {
					frame.stageEvents = Object.entries(heights).map(([platform, height]) => ({ frame: f, platform: Number(platform), height }));
					i++;
				}
			}
		}
		const out = { settings: slimSettings(settings), frames };
		// A game still being played may not have the whole window yet — only complete windows are kept.
		if (all[last]) {
			this.framesCache.set(key, out);
			if (this.framesCache.size > 60) this.framesCache.delete(this.framesCache.keys().next().value!);
		}
		return out;
	}
}
