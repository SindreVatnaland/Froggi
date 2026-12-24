import { BrowserWindow } from 'electron';
import { BACKEND_PORT } from '../../frontend/src/lib/models/const';
import type { AspectRatio } from '../../frontend/src/lib/models/types/overlay';

const MAX_WAIT_MS = 15000; // a cold dev server can take a while; normally ~2 s
/** Something still comes in or loads. What moves for 5 s or more belongs to the look (not counted: how long it waits first). */
const MOVING = `document.getAnimations().some((a) => a.playState === 'running' && a.effect.getComputedTiming().activeDuration < 5000) || [...document.images].some((i) => !i.complete)`;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let open = 0;

/**
 * An overlay's page as a PNG: `page` = its address after /obs/overlay/, "<id>" as in OBS or "<id>/preview?…", or a whole page (data:…). Drawn in a hidden
 * window: never seen or heard, and the user's OBS and overlays are not affected (`?picture` tells the page). `transparent`: without a background, and `empty` = nothing was drawn. `webPage`: one is in the overlay, and `failed` =
 * those that did not load.
 */
export async function overlayPicture(page: string, ratio: AspectRatio | undefined, { longSide = 1280, transparent = false } = {}) {
	// ponytail: three at a time, each is a whole browser page. The others wait for a place.
	const giveUp = Date.now() + MAX_WAIT_MS;
	while (open >= 3) {
		if (Date.now() > giveUp) throw new Error('Too many pictures at once. This one was left out.');
		await wait(200);
	}
	const w = ratio?.width || 16;
	const h = ratio?.height || 9;
	const scale = longSide / Math.max(w, h);
	const [width, height] = [Math.round(w * scale), Math.round(h * scale)];
	open++;
	const win = new BrowserWindow({
		show: false,
		width,
		height,
		useContentSize: true,
		frame: false,
		transparent,
		webPreferences: { offscreen: true, backgroundThrottling: false },
	});
	win.webContents.setAudioMuted(true);
	const failed: string[] = [];
	win.webContents.on('did-fail-load', (_event, _code, why, address, isMainFrame) => {
		if (!isMainFrame) failed.push(`${address} (${why})`);
	});
	const is = (what: string) => win.webContents.executeJavaScript(what).catch(() => false);
	const draw = async () => {
		await win.loadURL(page.startsWith('data:') ? page : `http://127.0.0.1:${BACKEND_PORT}/obs/overlay/${page}${page.includes('?') ? '&' : '?'}picture`);
		// The page says __froggiReady when the overlay and what it shows are in.
		const deadline = Date.now() + MAX_WAIT_MS;
		while (!(await is('window.__froggiReady === true'))) {
			if (Date.now() > deadline) throw new Error('The overlay was not drawn in time. Try again.'); // not an empty picture
			await wait(200);
		}
		// Not Svelte's own hidden iframes (bind:clientWidth), which the HUD's percent has.
		const webPage: boolean = await is(`!!document.querySelector('iframe:not([aria-hidden])')`);
		if (webPage) {
			await wait(4000); // a chat or a video draws a while after it has loaded
			while (win.webContents.isLoading() && Date.now() < deadline) await wait(200);
		}
		for (let i = 0; i < 50 && (await is(MOVING)); i++) await wait(200);
		const image = await win.webContents.capturePage();
		return { png: image.toPNG(), width, height, failed, webPage, empty: transparent && !image.toBitmap().some(Boolean) };
	};
	// A page that crashes answers nothing any more.
	const crashed = new Promise<never>((_resolve, reject) => win.webContents.once('render-process-gone', () => reject(new Error('The overlay could not be drawn.'))));
	try {
		return await Promise.race([draw(), crashed]);
	} finally {
		open--;
		win.destroy();
	}
}
