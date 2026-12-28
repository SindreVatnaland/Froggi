import { app, BrowserWindow, ipcMain, nativeTheme, shell } from 'electron';
import path from 'path';
import type { ElectronLog } from 'electron-log';
import type { ProgressInfo } from 'electron-updater';
import { copyData, stamp, type StartNotes } from './startFiles';
import { channelFile, keepAppImage, newestFeed, offerOf, readReleases, releaseFeed, releasePage, type Offer, type Release } from './updateFeed';
import { viewOf, type Situation } from './updateViews';

/** How long a start waits for GitHub: Froggi looks again by itself when it is open. Whoever needs a version that works waits longer. */
const LOOK_MS = 8_000;
const LOOK_LONGER_MS = 30_000;
/** A download that brings nothing for so long has stopped. */
const SILENCE_MS = 30_000;
/** Installing ends Froggi. Still here after this = it didn't work. */
const INSTALL_MS = 60_000;
/** The page says when it has drawn something. One that is silent for so long is broken. */
const DRAW_MS = 10_000;

export interface Start {
	/** Froggi didn't open the last time: nothing goes on by itself. */
	failed: boolean;
	/** Whether Froggi can update itself here. */
	updates: boolean;
	notes: StartNotes;
	betas: boolean;
	/** Where Froggi's settings and databases are. */
	folders: string[];
	log: ElectronLog;
}

/**
 * The window before Froggi: a new version, and after a start that failed the way to a version that works. It stays until `close`, so that
 * Froggi's own window can come first. `goOn`: true = open Froggi now, false = the person wants to quit. It throws when its page can't be shown.
 */
export function updateWindow({ failed, updates, notes, betas, folders, log }: Start) {
	const have = app.getVersion();
	let gone = false, quitting = false, lost: Error | undefined, copy: Promise<void> | undefined;
	let situation: Situation = { is: 'look' };
	const nobody = () => {};
	let pressed: (id: string) => void = nobody;

	const window = new BrowserWindow({
		width: 430,
		height: 216,
		title: 'Froggi',
		resizable: false,
		fullscreenable: false,
		frame: false,
		backgroundColor: nativeTheme.shouldUseDarkColors ? '#1a1a1a' : '#fbf0e5',
		webPreferences: { preload: path.join(__dirname, 'preload.js') },
		...(process.platform === 'linux' && { icon: path.join(__dirname, 'icon.png') }), // the other systems take it from the program
	});
	const show = (now: Situation) => {
		situation = now;
		if (!gone) window.webContents.send('updater:view', viewOf(situation, have, failed));
	};
	const end = (error?: Error) => {
		lost ??= error;
		gone = true;
		pressed('close');
	};
	const front = () => {
		if (gone) return;
		if (window.isMinimized()) window.restore();
		window.show();
		window.focus();
	};
	const blank = setTimeout(() => end(new Error("The updater's page shows nothing")), DRAW_MS);
	const hear = (_event: unknown, id: unknown) => (id === 'drawn' ? clearTimeout(blank) : pressed(String(id)));
	const quits = () => { quitting = true; };
	window.on('closed', () => end());
	window.webContents.on('did-finish-load', () => show(situation));
	window.webContents.on('render-process-gone', (_event, { reason }) => end(new Error(`The updater's page ended: ${reason}`)));
	window.loadFile(path.join(__dirname, 'update.html')).catch(end);
	ipcMain.on('updater:press', hear);
	app.on('second-instance', front);
	app.on('activate', front);
	app.on('before-quit', quits);

	const close = () => {
		ipcMain.off('updater:press', hear);
		app.off('second-instance', front);
		app.off('activate', front);
		app.off('before-quit', quits);
		clearTimeout(blank);
		pressed = nobody;
		if (!window.isDestroyed()) window.destroy();
	};

	/** Says this and waits for a button. Without the window it is as if it was closed now. */
	const ask = (now: Situation) => new Promise<string>((answer) => {
		pressed = answer;
		show(now);
		if (gone) answer('close');
	});

	/** What GitHub has for this person. When its list can't be read, electron-updater asks another way, but knows only the newest. */
	async function look(limit: number): Promise<Offer> {
		let releases = await readReleases(limit / 2).catch(() => null);
		const file = channelFile();
		if (!releases) {
			const { autoUpdater } = await import('electron-updater');
			autoUpdater.logger = log;
			autoUpdater.autoDownload = false;
			autoUpdater.allowPrerelease = betas;
			autoUpdater.setFeedURL(newestFeed);
			const newest = (await autoUpdater.checkForUpdates())?.updateInfo.version;
			releases = [newest, notes.opened].flatMap((version): Release[] => (version ? [{ tag_name: `v${version}`, draft: false, prerelease: false, assets: [{ name: file }] }] : []));
		}
		return offerOf(releases, file, have, notes, betas);
	}

	/** Gets this version and installs it, which ends Froggi. Otherwise it says what happened, or null for "Cancel". */
	async function get(next: string, back: boolean): Promise<Situation | null> {
		if (back) {
			// An older Froggi removes from the database what it doesn't know (TypeORM's `synchronize`).
			const to = path.join(path.dirname(folders[0]), `froggi-backup-${have}-${stamp()}`);
			copy ??= copyData(folders, to).then(() => log.info("Froggi's data was copied to", to));
			try {
				if (await Promise.race([copy, ask({ is: 'copy', next })])) return null; // Cancel. The copy goes on, for the next try
			} catch (err) {
				copy = undefined;
				log.error("Froggi's data could not be copied:", err);
				return { is: 'room', next, back };
			}
		}
		show({ is: 'get', next });
		const { autoUpdater, CancellationToken } = await import('electron-updater');
		const token = new CancellationToken();
		let over = false, installing = false, got = 0, total = 0, timer: NodeJS.Timeout | undefined;
		let stop: (err: unknown) => void = nobody, progress: (p: ProgressInfo) => void = nobody, install = nobody;
		try {
			return await new Promise((done) => {
				stop = (err) => {
					if (over) return;
					log.error(`${next} could not be ${installing ? 'installed' : 'downloaded'}:`, err);
					done(installing ? { is: /read-only volume/i.test(String(err)) ? 'place' : 'stuck', next, back } : { is: 'stop', next, back, got, total });
				};
				const wait = (ms: number, about: string) => {
					clearTimeout(timer);
					timer = setTimeout(() => stop(new Error(about)), ms);
				};
				progress = (p) => {
					({ transferred: got, total } = p);
					wait(SILENCE_MS, 'the download brings nothing any more');
					show({ is: 'get', next, got, total });
				};
				install = () => {
					installing = true;
					pressed = nobody;
					show({ is: 'install', next });
					wait(INSTALL_MS, 'Froggi is still here');
					autoUpdater.quitAndInstall();
				};
				pressed = (id) => { if (id === 'cancel' || id === 'close') done(null); };
				if (gone) return done(null);
				wait(SILENCE_MS, 'no answer');
				autoUpdater.on('error', stop);
				autoUpdater.on('download-progress', progress);
				autoUpdater.on('update-downloaded', install);
				autoUpdater.logger = log;
				autoUpdater.autoDownload = false;
				autoUpdater.disableDifferentialDownload = true;
				keepAppImage(autoUpdater);
				autoUpdater.allowDowngrade = back;
				autoUpdater.setFeedURL(releaseFeed(next));
				autoUpdater.checkForUpdates().then((found) => {
					if (over) return;
					if (!found?.isUpdateAvailable || found.updateInfo.version !== next) throw new Error('it is not there');
					return autoUpdater.downloadUpdate(token);
				}).catch(stop);
			});
		} finally {
			over = true;
			clearTimeout(timer);
			token.cancel();
			autoUpdater.off('error', stop);
			autoUpdater.off('download-progress', progress);
			autoUpdater.off('update-downloaded', install);
			autoUpdater.allowDowngrade = false; // the app's own updater goes on with the same one
		}
	}

	async function goOn(): Promise<boolean> {
		for (;;) {
			const limit = failed ? LOOK_LONGER_MS : LOOK_MS;
			const found = !updates ? {} : await Promise.race([
				ask({ is: 'look' }),
				look(limit).catch((err) => { log.warn('No answer about updates:', err); return null; }),
				new Promise<null>((none) => setTimeout(none, limit, null)),
			]);
			if (typeof found === 'string') return answer(found);
			if (!failed && !found?.newer) return true;
			const { newer, back } = found ?? {};
			const offer: Situation = newer ? { is: failed ? 'fix' : 'new', next: newer } : back ? { is: 'back', next: back, worked: back === notes.opened } : { is: found ? 'none' : 'net' };
			let now = offer, press = '';
			while (press !== 'look') {
				press = await ask(now);
				if (press === 'open' || press === 'close') return answer(press);
				if (press === 'page') void shell.openExternal(releasePage(now.next)).catch(nobody);
				if ((press === 'get' || press === 'back') && now.next) {
					const next = now.next;
					now = (await get(next, press === 'back').catch((err): Situation => {
						log.error('The updater does not work:', err);
						return { is: 'stuck', next };
					})) ?? offer;
				}
			}
		}
	}
	/** Closing the window opens Froggi, or quits when that is what didn't work. */
	const answer = (press: string) => {
		if (lost) throw lost;
		return press === 'open' || (!failed && !quitting);
	};

	return { goOn, show, close };
}
