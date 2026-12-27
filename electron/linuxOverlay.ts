/**
 * Linux: the see-through window over the game. Froggi starts its own program a second time for it (services/injectOverlay.ts, start.ts):
 * in a Wayland desktop Froggi is a Wayland program, and those can neither place a window nor keep it on top. This process always is an X11
 * one, like the game. It gets one line of JSON for every change (Wanted), says how it goes in the same way, and ends with Froggi.
 */
import { app, BaseWindow, WebContentsView } from 'electron';
import path from 'path';
import readline from 'readline';
import type { AspectRatio } from '../frontend/src/lib/models/types/overlay';
import { fitOverlay } from './utils/fitOverlay';
import { GameWindow, type FollowedGame, type Unseen } from './utils/gameWindow';

export type Wanted = { game: FollowedGame; url: string; aspect: AspectRatio };
export type Said = { overlay: Unseen | 'shown' | 'noScreen'; why?: string };

const LOOK_MS = 100;
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const say = (said: Said) => process.stdout.write(`${JSON.stringify(said)}\n`);

let wanted: Wanted | undefined;
readline
	.createInterface({ input: process.stdin })
	.on('line', (line) => (wanted = JSON.parse(line) as Wanted))
	.on('close', () => app.exit());

app.setPath('userData', path.join(app.getPath('userData'), 'game-overlay')); // two programs can't share one
app.commandLine.appendSwitch('enable-transparent-visuals');
void follow().catch((err: Error) => {
	say({ overlay: 'noScreen', why: err.message });
	app.exit(1);
});

/** Not before the game is there to lie on: a window that is opened while the desktop has no effects is black, and stays so when they are turned on. */
function openWindow() {
	const window = new BaseWindow({ show: false, frame: false, transparent: true, backgroundColor: '#00000000', focusable: false, skipTaskbar: true, hasShadow: false });
	window.setIgnoreMouseEvents(true);
	window.setAlwaysOnTop(true, 'screen-saver');
	const page = new WebContentsView({ webPreferences: { backgroundThrottling: false } });
	page.setBackgroundColor('#00000000');
	window.contentView.addChildView(page);
	page.webContents.on('dom-ready', () => {
		void page.webContents.insertCSS('html, body, #svelte, main { background: transparent !important; overflow: hidden !important; }');
	});
	return { window, page, id: window.getNativeWindowHandle().readUInt32LE(0) };
}

async function follow() {
	const screen = await GameWindow.open(() => app.exit());
	await app.whenReady();
	await wait(500); // the graphics process says first whether windows can be see-through: one that is opened sooner is black
	let own: ReturnType<typeof openWindow> | undefined;
	let url = '', place = '', said = '';
	for (let looks = 0; ; looks++, await wait(LOOK_MS)) {
		if (!wanted) continue;
		const seen = await screen.look(wanted.game);
		const before = said;
		const state = typeof seen === 'string' ? seen : 'shown';
		if (state !== said) say({ overlay: (said = state) });
		if (before === 'notSeeThrough') continue; // the effects were just turned on: Electron hears that on its own line, so one look later
		if (typeof seen !== 'string') own ??= openWindow();
		if (!own) continue;
		const { window, page, id } = own;
		if (wanted.url !== url) {
			url = wanted.url;
			page.webContents.loadURL(url).catch((err: Error) => say({ overlay: 'noWindow', why: err.message }));
		}
		if (typeof seen === 'string') {
			if (window.isVisible()) window.hide();
			continue;
		}
		const now = JSON.stringify([seen, wanted.aspect]);
		if (now !== place) {
			place = now;
			window.setBounds(seen);
			page.setBounds(fitOverlay(seen.width, seen.height, wanted.aspect));
		}
		if (!window.isVisible()) window.showInactive();
		else if (looks % 10) continue;
		screen.raise(id);
	}
}
