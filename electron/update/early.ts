import { app } from 'electron';
import path from 'path';
import type { ElectronLog } from 'electron-log';
import type serve from 'electron-serve';

/* eslint-disable @typescript-eslint/no-require-imports -- packages are loaded inside try: without one of them the updater still has to open */

export interface Early {
	dev: boolean;
	log: ElectronLog;
	/** Froggi's folder for its databases, files and log. The settings are in Electron's own folder: normally the same one. */
	folder: string;
	/** Whether no other Froggi is open. */
	first: boolean;
	/** Electron is ready, and electron-serve too: it waits for the same event. */
	ready: Promise<void>;
	serveURL?: ReturnType<typeof serve>;
	/** A froggi:// link that came before main.ts was there. */
	link?: string;
	/** main.ts says how the start goes. Only start.ts listens: main.ts started by itself (tests) goes on as well as it can. */
	shown?: () => void;
	opened?: () => void;
	failed?: (error: unknown) => void;
}

let early: Early | undefined;

/** What Electron wants before it is "ready", once: start.ts does it, or main.ts when it is started by itself. */
export function beforeReady(): Early {
	if (early) return early;
	const dev = !app.isPackaged;
	// Dev only: FROGGI_PROFILE=<name> runs on its own, fresh data folder (settings, database, logs) — the site
	// screenshots (scripts/site/screenshots.mjs) use FROGGI_PROFILE=site so no personal setup can show up.
	const profile = dev ? (process.env.FROGGI_PROFILE ?? '').replace(/[^a-z0-9-]/gi, '') : '';
	const folder = dataFolder(dev ? (profile ? `Electron-${profile}` : 'Electron') : 'froggi');
	if (profile) app.setPath('userData', folder);
	const log = openLog(folder, dev);
	log.info('Starting app');
	const first = app.requestSingleInstanceLock();
	if (!first) app.quit();
	app.commandLine.appendSwitch('disable-background-timer-throttling');
	app.commandLine.appendSwitch('disable-renderer-backgrounding');
	let serveURL: Early['serveURL'];
	try {
		serveURL = (require('electron-serve') as typeof serve)({ directory: 'build' }); // app://, for the window's pages
	} catch (err) {
		log.error('The pages can not be shown:', err);
	}
	const ready = new Promise<void>((done) => (app.isReady() ? done() : app.once('ready', () => done())));
	const now: Early = (early = { dev, log, folder, first, ready, serveURL });
	// macOS brings links as an event, Windows and Linux as a word of a second start.
	app.on('open-url', (event, url) => {
		event.preventDefault();
		now.link = url;
	});
	app.on('second-instance', (_event, argv) => {
		now.link = argv.find((a) => a.startsWith('froggi://')) ?? now.link;
	});
	return now;
}

function dataFolder(name: string): string {
	try {
		return (require('appdata-path') as (name: string) => string)(name);
	} catch {
		return path.join(app.getPath('appData'), name);
	}
}

function openLog(folder: string, dev: boolean): ElectronLog {
	try {
		const log = require('electron-log') as ElectronLog;
		log.transports.file.resolvePath = () => path.join(folder, 'main.log');

		// File: full detail in dev, trim verbose/debug noise in production.
		log.transports.file.level = dev ? 'verbose' : 'info';
		// Console: visible while developing, off in packaged builds.
		log.transports.console.level = dev ? 'debug' : false;

		// Scope label so every line shows which service emitted it.
		// Padded to a fixed width so columns line up in the log file.
		log.scope.labelPadding = 14;

		// [HH:MM:SS.mmm] [level] [scope] message
		log.transports.file.format = '[{y}-{m}-{d} {h}:{i}:{s}.{ms}] [{level}] {scope} {text}';
		log.transports.console.format = '{h}:{i}:{s}.{ms} {scope} {text}';

		// Keep the log file from growing without bound (5 MB → rotates to .old).
		log.transports.file.maxSize = 5 * 1024 * 1024;
		return log;
	} catch {
		const nothing = () => {};
		return { info: nothing, warn: nothing, error: nothing, verbose: nothing, debug: nothing } as unknown as ElectronLog;
	}
}
