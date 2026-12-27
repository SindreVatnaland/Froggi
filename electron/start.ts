/**
 * What Froggi starts with. An installed one shows the updater's window first and opens Froggi (main.ts) after it. When Froggi doesn't open,
 * that is written down (start.json) and a new process waits in that window, with a way to a version that works. So nothing here may need
 * the rest of Froggi: only Electron, Node and electron/update/.
 *
 * On Linux Froggi also starts this program for the overlays in the game: then it is only their window (linuxOverlay.ts).
 */
/* eslint-disable @typescript-eslint/no-require-imports -- main.ts is loaded when it is its turn */
import { app, dialog, shell } from 'electron';
import { spawn } from 'child_process';
import { beforeReady } from './update/early';
import { readNotes, wantsBetas, writeNotes, type StartNotes } from './update/startFiles';
import { releasePage } from './update/updateFeed';
import { updateWindow } from './update/updateWindow';

/** Said to the next process, so that it waits in the window even when start.json can't be written. */
const FAILED = '--froggi-did-not-open';
/** Not open after so many seconds = it won't. Counted: the time a computer sleeps is none of them. */
const OPEN_SECONDS = 60;

const inGame = process.argv.includes('--froggi-overlay');
const early = inGame ? ({} as ReturnType<typeof beforeReady>) : beforeReady();
const { log } = early;

if (inGame) require('./linuxOverlay');
else if (early.first && early.dev) require('./main');
else if (early.first) void start();

async function start() {
	const version = app.getVersion(), userData = app.getPath('userData');
	const notes = readNotes(userData);
	const failed = notes.opening === version || process.argv.includes(FAILED);
	const others = [...new Set([...notes.broken, ...(notes.opening ? [notes.opening] : [])])].filter((v) => v !== version).slice(-20);
	const note = (change: Partial<StartNotes>) => {
		try {
			writeNotes(userData, change);
		} catch (err) {
			log.error('start.json could not be written:', err);
		}
	};
	const uncaught = (err: unknown) => (early.failed ? early.failed(err) : log.error('Uncaught Exception:', err));
	process.on('uncaughtException', uncaught);

	await early.ready;
	const stay = () => {}; // without a listener the end of the updater's window is the end of Froggi
	app.on('window-all-closed', stay);
	let updater: ReturnType<typeof updateWindow> | undefined;
	// Linux: only the AppImage can update itself.
	const updates = process.platform !== 'linux' || Boolean(process.env.APPIMAGE);
	if (updates || failed) {
		try {
			// Whoever needs a version that works and has a beta gets one, whatever the switch says.
			const betas = wantsBetas(userData, version) || (failed && version.includes('-'));
			updater = updateWindow({ failed, updates, notes: { ...notes, broken: others }, betas, folders: [userData, early.folder], log });
			if (!(await updater.goOn())) return app.quit();
			updater.show({ is: 'open' });
		} catch (err) {
			log.error('The updater can not be shown:', err);
			if (failed && !(await askWithoutPage().catch(() => false))) return app.quit();
		}
	}

	let seconds = 0;
	const clock = setInterval(() => ++seconds === OPEN_SECONDS && early.failed?.(new Error(`Froggi is not open after ${OPEN_SECONDS} seconds`)), 1000);
	const over = (change: Partial<StartNotes>) => {
		early.failed = undefined;
		clearInterval(clock);
		app.off('before-quit', quits);
		note(change);
	};
	const quits = () => over({ opening: undefined }); // by hand: no failure
	app.on('before-quit', quits);
	early.shown = () => {
		early.shown = undefined;
		app.off('window-all-closed', stay);
		updater?.close();
	};
	early.opened = () => {
		process.off('uncaughtException', uncaught); // main.ts has its own
		over({ opening: undefined, opened: version, broken: others });
		log.info('Froggi is open');
	};
	early.failed = (err) => {
		log.error('Froggi did not open:', err);
		const port = /EADDRINUSE.*:(\d+)/.exec(String(err))?.[1];
		if (port) {
			// Another program is in Froggi's place: this version is fine, and an older one wouldn't open either.
			over({ opening: undefined });
			early.failed = () => {};
			dialog.showErrorBox("Froggi can't open yet", `Another program uses port ${port}. Close it or restart the computer, then open Froggi again.`);
			return app.exit(0);
		}
		over({ broken: [...others, version] });
		early.failed = () => {}; // once is enough
		early.opened = undefined; // too late
		setTimeout(startAgain, 1500); // time for the crash report
	};
	note({ opening: version, broken: others });
	try {
		require('./main');
	} catch (err) {
		early.failed(err);
	}
}

/** A clean process: nothing half running, no database open. */
function startAgain() {
	const args = [...process.argv.slice(1).filter((arg) => arg !== FAILED), FAILED];
	if (process.env.APPIMAGE) {
		// relaunch() would start its helper from the AppImage's folder, which goes away with this process.
		app.releaseSingleInstanceLock();
		spawn(process.env.APPIMAGE, args, { detached: true, stdio: 'ignore' }).on('error', () => {}).unref();
	} else app.relaunch({ args });
	app.exit(0);
}

/** Froggi didn't open, and the updater's page doesn't either: the system's own window. True = open Froggi. */
async function askWithoutPage(): Promise<boolean> {
	const { response } = await dialog.showMessageBox({
		type: 'error',
		title: 'Froggi',
		message: "Froggi didn't open",
		detail: 'Get a version that works from the download page.',
		buttons: ['Download page', 'Open Froggi', 'Quit'],
		defaultId: 0,
		cancelId: 2,
	});
	if (response === 0) await shell.openExternal(releasePage());
	return response === 1;
}
