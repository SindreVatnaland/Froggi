import { BrowserWindow, type NativeImage } from 'electron';
import { BACKEND_PORT, COL, ROW } from '../../frontend/src/lib/models/const';
import type { AspectRatio } from '../../frontend/src/lib/models/types/overlay';
import { inkOf, solidIn, trimmed, type Drawn, type Way } from './overlayMeasure';

const MAX_WAIT_MS = 15000; // a cold dev server can take a while; normally ~2 s
/** Something still comes in or loads. What moves for 5 s or more belongs to the look (not counted: how long it waits first). */
const MOVING = `document.getAnimations().some((a) => a.playState === 'running' && a.effect.getComputedTiming().activeDuration < 5000) || [...document.images].some((i) => !i.complete)`;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let open = 0;
type Open = { win: BrowserWindow; width: number; height: number; failed: string[]; webPage: boolean };

/**
 * An overlay's page as a PNG: `page` = its address after /obs/overlay/, "<id>" as in OBS or "<id>/preview?…", or a whole page (data:…). Drawn in a hidden
 * window: never seen or heard, and the user's OBS and overlays are not affected (`?picture` tells the page). `transparent`: without a background, and `empty` = nothing was drawn. `webPage`: one is in the overlay, and `failed` =
 * those that did not load.
 */
export const overlayPicture = (page: string, ratio: AspectRatio | undefined, { longSide = 1280, transparent = false } = {}) =>
	inHiddenWindow(page, ratio, { longSide, transparent }, async ({ win, width, height, failed, webPage }) => {
		const image = await win.webContents.capturePage();
		return { png: image.toPNG(), width, height, failed, webPage, empty: transparent && !image.toBitmap().some(Boolean) };
	});

/** Opens the page in a hidden window, waits until it stands still and hands it to `work`. */
async function inHiddenWindow<T>(page: string, ratio: AspectRatio | undefined, { longSide = 1280, transparent = false }, work: (page: Open) => Promise<T>): Promise<T> {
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
		return work({ win, width, height, failed, webPage });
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

/** The page's own numbers in grid units. A text's `clip` is the box (or boxes) that cut off what is wider. */
const FIND = `(() => {
	const X = ${COL} / innerWidth, Y = ${ROW} / innerHeight;
	const units = (r) => r && [r.left * X, r.top * Y, (r.right - r.left) * X, (r.bottom - r.top) * Y];
	return [...document.querySelectorAll('[data-item-id]')].map((item) => {
		const place = item.closest('.place'), walk = document.createTreeWalker(item, NodeFilter.SHOW_TEXT);
		let clip, text, size = 0;
		for (let node; (node = walk.nextNode()); ) {
			const range = document.createRange();
			range.selectNodeContents(node);
			const r = range.getBoundingClientRect();
			if (!node.data.trim() || !r.width) continue;
			text = text ? { left: Math.min(text.left, r.left), top: Math.min(text.top, r.top), right: Math.max(text.right, r.right), bottom: Math.max(text.bottom, r.bottom) } : r;
			size = Math.max(size, parseFloat(getComputedStyle(node.parentElement).fontSize) * Y);
			for (let e = node.parentElement; e && e !== place.parentElement; e = e.parentElement) {
				if (getComputedStyle(e).overflowX === 'visible') continue;
				const c = e.getBoundingClientRect();
				clip = clip ? { left: Math.max(clip.left, c.left), top: Math.max(clip.top, c.top), right: Math.min(clip.right, c.right), bottom: Math.min(clip.bottom, c.bottom) } : c;
			}
		}
		return { id: item.dataset.itemId, box: units(place.getBoundingClientRect()), ink: null, says: item.textContent.trim().replace(/\\s+/g, ' ').replace(/(\\d) (?=[\\d%.])/g, '$1').slice(0, 60) || undefined, size: size || undefined, clip: units(clip), text: units(text) };
	});
})()`;

/** Leaves only this element to be seen, without its shadows. The gray dot in the corner says which picture is which: one can come late. */
const only = (id: string, gray: number) => `new Promise((done) => {
	let style = document.getElementById('froggi-measure'), dot = document.getElementById('froggi-dot');
	if (!style) {
		style = document.head.appendChild(Object.assign(document.createElement('style'), { id: 'froggi-measure', textContent: 'body { visibility: hidden !important; background: none !important } .measured { visibility: visible } .measured * { text-shadow: none !important; box-shadow: none !important; filter: none !important } #froggi-dot { visibility: visible; position: fixed; left: 0; top: 0; width: 4px; height: 4px; z-index: 9999 }' }));
		dot = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'froggi-dot' }));
	}
	document.querySelectorAll('.measured').forEach((e) => e.classList.remove('measured'));
	[...document.querySelectorAll('[data-item-id]')].filter((e) => e.dataset.itemId === ${JSON.stringify(id)}).forEach((e) => e.closest('.place').classList.add('measured'));
	dot.style.background = 'rgb(${gray}, ${gray}, ${gray})';
	requestAnimationFrame(() => requestAnimationFrame(done));
}).then(() => 1)`;

/** Plays every animation of the page once and writes down, picture by picture, where the innermost box that moves is. */
const PLAY = `new Promise((done) => {
	const X = ${COL} / innerWidth, Y = ${ROW} / innerHeight, copies = new Map(), began = performance.now();
	const look = () => [...document.querySelectorAll('[data-item-id]')].map((item) => {
		if (!copies.has(item)) copies.set(item, { id: item.dataset.itemId, way: 'in', moments: [] });
		let opacity = 1, { left, top, right, bottom } = item.parentElement.getBoundingClientRect();
		for (let e = item.parentElement; e && !e.classList.contains('place'); e = e.parentElement) {
			const style = getComputedStyle(e), r = e.getBoundingClientRect();
			opacity *= Number(style.opacity);
			// "slide" makes a box around it smaller, which cuts it off.
			if (style.overflow !== 'visible') [left, top, right, bottom] = [Math.max(left, r.left), Math.max(top, r.top), Math.min(right, r.right), Math.min(bottom, r.bottom)];
		}
		copies.get(item).moments.push([performance.now() - began, left * X, top * Y, Math.max(0, right - left) * X, Math.max(0, bottom - top) * Y, opacity]);
		return item.dataset.itemId;
	});
	const all = new Set(look()).size;
	for (const copy of copies.values()) copy.way = 'out';
	document.querySelector('.test-btn').click();
	let quiet = 0;
	const next = () => {
		const now = new Set(look()).size;
		quiet = now < all || document.getAnimations().some((a) => a.playState === 'running' && a.effect.getComputedTiming().endTime < 5000) ? 0 : quiet + 1;
		if (quiet < 30 && performance.now() - began < 9000) requestAnimationFrame(next);
		else done([...copies.values()]);
	};
	requestAnimationFrame(next);
})`;

/** Every element of an overlay's preview as it is really drawn, each looked at alone, and with `play` how it comes and goes. For measure_overlay. */
export const measureOverlay = (page: string, ratio: AspectRatio | undefined, play = false): Promise<{ drawn: Drawn[]; ways?: Way[] }> =>
	inHiddenWindow(page + (play ? `${page.includes('?') ? '&' : '?'}controls` : ''), ratio, { longSide: COL * 3, transparent: true }, async ({ win }) => {
		const run = (code: string) => win.webContents.executeJavaScript(code);
		const drawn: Drawn[] = await run(FIND);
		for (const [n, item] of drawn.entries()) {
			const gray = 40 + 60 * (n % 4);
			await run(only(item.id, gray));
			let image: NativeImage;
			for (let tries = 0; ; tries++) {
				image = await win.webContents.capturePage();
				if (Math.abs(image.toBitmap()[4] - gray) < 20 || tries > 20) break; // the second pixel of the dot
				await wait(15);
			}
			const { width, height } = image.getSize();
			const pixels = image.toBitmap();
			item.ink = inkOf(pixels, width, height);
			item.solid = !!item.ink && solidIn(pixels, width, height, item.ink);
		}
		const ways = play ? ((await run(PLAY)) as Way[]).flatMap((w) => trimmed(w) ?? []) : undefined;
		return { drawn, ways };
	});
