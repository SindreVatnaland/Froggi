import { nativeImage, type BrowserWindow } from 'electron';

type Box = { x: number; y: number; width: number; height: number };
const WIDTH = 1280;

/** Paints boxes over in a BGRA bitmap. `scale` = pixels per unit of the boxes. */
export function paintOver(bitmap: Buffer, width: number, height: number, boxes: Box[], scale: number) {
	for (const box of boxes) {
		const left = Math.max(0, Math.floor(box.x * scale));
		const right = Math.min(width, Math.ceil((box.x + box.width) * scale));
		const bottom = Math.min(height, Math.ceil((box.y + box.height) * scale));
		for (let y = Math.max(0, Math.floor(box.y * scale)); y < bottom && left < right; y++) bitmap.fill(Buffer.from([128, 128, 128, 255]), (y * width + left) * 4, (y * width + right) * 4);
	}
}

/** Runs in the window: where the page is, and what is secret on it. Both from the window's top, like the picture, also when the page is scrolled. */
export const PLACES = `(() => {
	const page = (document.querySelector('.app') ?? document.body).getBoundingClientRect();
	const box = (r) => ({ x: r.x - page.x, y: r.y, width: r.width, height: r.height });
	return { page: { x: page.x, y: 0, width: page.width, height: innerHeight }, secrets: [...document.querySelectorAll('[data-secret]')].map((e) => box(e.getBoundingClientRect())) };
})()`;

/**
 * Froggi's window as the person sees it, without the chat, as a PNG (base64). Everything marked `data-secret` (the host
 * password, links to this computer, invite codes, webhook addresses) is painted over before it goes to an AI.
 */
export async function windowPicture(window: BrowserWindow): Promise<{ png: string } | { error: string }> {
	if (!window.isVisible() || window.isMinimized()) return { error: "Froggi's window is closed or minimized, so there is nothing to see." };
	const places = (): Promise<{ page: Box; secrets: Box[] }> => window.webContents.executeJavaScript(PLACES);
	for (let tries = 0; tries < 5; tries++) {
		const before = await places();
		const { x, y, width, height } = before.page;
		const taken = await window.webContents.capturePage({ x: Math.round(x), y, width: Math.round(width), height });
		// Scrolled, or a link was shown in between? Then the boxes are in the wrong place.
		if (JSON.stringify(await places()) !== JSON.stringify(before)) continue;
		const picture = nativeImage.createFromBuffer(taken.toPNG()); // one plain bitmap, whatever the screen's scale is
		const size = picture.getSize();
		const bitmap = picture.toBitmap();
		paintOver(bitmap, size.width, size.height, before.secrets, size.width / width);
		const painted = nativeImage.createFromBitmap(bitmap, size);
		return { png: (size.width > WIDTH ? painted.resize({ width: WIDTH }) : painted).toPNG().toString('base64') };
	}
	return { error: 'The page keeps moving. Try again in a moment.' };
}
