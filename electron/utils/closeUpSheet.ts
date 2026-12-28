import { BACKEND_PORT } from '../../frontend/src/lib/models/const';
import { MELEE_CHARACTER_SKINS } from '../../frontend/src/lib/models/constants/meleeCharacterSkins';
import { allPacks, closeUpView, framedSkin, HIGH_RATIO, resolvePack, type AssetPack } from '../../frontend/src/lib/models/types/assetPack';

/** How many characters are on one sheet: with more, the faces in the other costumes are too small to check. */
export const ON_A_SHEET = 4;
const [WIDE, TALL, GAP] = [744, 760, 8];

/** Runs in the page, which alone knows how large the pictures are (Electron can't measure a GIF or WebP). */
const HELPERS = `
const el = (name, attrs, parent, words) => { const e = document.createElementNS(name[0] === '*' ? 'http://www.w3.org/1999/xhtml' : 'http://www.w3.org/2000/svg', name.replace('*', '')); for (const k in attrs) e.setAttribute(k, attrs[k]); if (words) e.textContent = words; if (parent) parent.append(e); return e; };
const sizeOf = async (src) => { const i = new Image(); i.src = src; await i.decode().catch(() => {}); return [i.naturalWidth || 1, i.naturalHeight || 1]; };
const picture = (svg, src, w, h) => el('image', { href: src, y: -h, width: w, height: h }, svg);
const drawn = async (parent, b) => { const [w, h] = await sizeOf(b.src); picture(el('svg', { viewBox: b.view || [0, -h, w, h].join(' '), preserveAspectRatio: b.view ? 'xMidYMin meet' : 'xMidYMid meet' }, parent), b.src, w, h); el('*figcaption', {}, parent, b.says); };`;

/** A cell per character. */
const DRAW = `${HELPERS}
Promise.all(CELLS.map(async (c) => {
	const cell = el('*section', {}, document.body), [w, h] = await sizeOf(c.src), step = [20, 50, 100, 200, 500].find((s) => Math.max(w, h) / s <= 11) || 1000, pad = Math.max(w, h) * 0.11, letters = Math.max(w + 2 * pad, h + 2 * pad) / 32;
	el('*h2', {}, cell, c.name + ' (character ' + c.id + '), picture ' + w + ' x ' + h);
	const whole = el('svg', { class: 'whole', viewBox: [-pad, -h - pad, w + 2 * pad, h + 2 * pad].join(' ') }, cell);
	picture(whole, c.src, w, h);
	for (let x = 0; x <= w; x += step / 2) { const main = x % step === 0; el('line', { x1: x, x2: x, y1: -h, y2: 0, class: main ? 'main' : '' }, whole); if (main) el('text', { x, y: letters * 1.2, 'font-size': letters, 'text-anchor': 'middle' }, whole, x); }
	for (let y = 0; y <= h; y += step / 2) { const main = y % step === 0; el('line', { x1: 0, x2: w, y1: -y, y2: -y, class: main ? 'main' : '' }, whole); if (main) el('text', { x: -letters * 0.3, y: letters * 0.35 - y, 'font-size': letters, 'text-anchor': 'end' }, whole, y); }
	if (c.frame) el('rect', { x: c.frame[0], y: c.frame[1], width: c.frame[2], height: c.frame[3], class: 'frame' }, whole);
	const boxes = el('*div', { class: 'boxes' }, cell), costumes = el('*div', { class: 'costumes' });
	for (const b of c.boxes) {
		await drawn(el('*figure', { class: b.kind }, b.kind === 'costume' ? costumes : boxes), b);
	}
	boxes.append(costumes);
})).then(() => (window.__froggiReady = true));`;

const LOOK = `
* { box-sizing: border-box; margin: 0; }
body { display: grid; grid-template-columns: repeat(2, ${WIDE}px); gap: ${GAP}px; overflow: hidden; background: #fff; font: 14px system-ui, sans-serif; color: #111; }
section { display: grid; grid-template: 24px minmax(0, 1fr) / 400px minmax(0, 1fr); gap: 0 8px; width: ${WIDE}px; height: ${TALL}px; padding: 4px 8px; background: #eceff3; overflow: hidden; }
h2 { grid-column: 1 / -1; font-size: 16px; }
svg { display: block; width: 100%; height: 100%; overflow: hidden; }
.whole { background: #fff; }
.whole line { stroke: #7a8494; stroke-width: 0.5px; vector-effect: non-scaling-stroke; }
.whole .main { stroke: #1d4ed8; stroke-width: 1px; }
.whole text { fill: #1d4ed8; font-weight: 700; }
.frame { fill: none; stroke: #e11d48; stroke-width: 3px; vector-effect: non-scaling-stroke; }
.boxes { display: flex; flex-wrap: wrap; align-content: flex-start; gap: 6px; }
figure { width: 157px; }
figure svg { height: 196px; background: #8d96a5; }
figcaption { font-size: 13px; }
.high svg { width: 107px; }
.costumes { display: grid; grid-template-columns: repeat(3, 96px); gap: 6px; align-content: start; }
.costume { width: 96px; }
.costume svg { height: 120px; }`;

/**
 * What the AI looks at to frame characters (tools/assetPacks.ts): each with the whole picture on a grid of its pixels, the frame, and how overlays
 * show it, also in a high element and in every costume the pack has. Beside them Froggi's own, the example. One alone is drawn twice as large.
 */
export function closeUpSheet(packs: AssetPack[], packId: string, characterIds: number[], now = 'In overlays now') {
	const base = `http://127.0.0.1:${BACKEND_PORT}`, at = (src: string) => (src.startsWith('/') ? base + src : src);
	const mine = packs.find((p) => p.id === packId), example = packId === 'builtin-render-right' || mine?.fallback === 'builtin-render-right' ? 'builtin-render-right' : 'builtin-render-left';
	const cells = MELEE_CHARACTER_SKINS.filter((c) => characterIds.includes(c.id)).slice(0, ON_A_SHEET).map((c) => {
		const framed = framedSkin(mine, c.id), own = mine?.slots[c.id];
		const box = (kind: string, says: string, from: AssetPack[], pack: string, skin = 0, shape?: number) => {
			const { src, crop, high } = resolvePack(from, pack, c.id, skin, base);
			return { kind, says, src: at(src), view: crop && closeUpView(crop, high, shape) };
		};
		const { src, crop } = resolvePack(packs, packId, c.id, framed, base), [x, y, width, height] = crop ? closeUpView(crop).split(' ').map(Number) : [];
		return {
			id: c.id,
			name: framed ? `${c.name}, ${c.skins[framed]}` : c.name,
			src: at(src),
			frame: crop && [x, y, width, height],
			boxes: [
				box('now', crop ? now : 'No frame: shown whole', packs, packId, framed),
				box('example', "Froggi's, the example", [], example),
				box('high', 'In a high element', packs, packId, framed, HIGH_RATIO),
				box('high', "Froggi's, high", [], example, 0, HIGH_RATIO),
				// The other costumes the frame counts for. One without a picture in a pack of one's own shows costume 0's.
				...c.skins.flatMap((name, skin) => (skin !== framed && (!own || own[skin] || (mine?.copy && !mine.apart?.[c.id])) ? [box('costume', name, packs, packId, skin)] : [])),
			],
		};
	});
	const across = Math.min(2, cells.length), down = Math.ceil(cells.length / 2), zoom = cells.length === 1 ? 2 : 1;
	const html = `<!doctype html><meta charset="utf-8"><style>${LOOK} html { zoom: ${zoom}; }</style><body><script>const CELLS = ${JSON.stringify(cells).replace(/</g, '\\u003c')};${DRAW}</script>`;
	return { page: `data:text/html;charset=utf-8,${encodeURIComponent(html)}`, width: (across * WIDE + (across - 1) * GAP) * zoom, height: (down * TALL + (down - 1) * GAP) * zoom };
}

/** The characters on the sheet of all packs: a tall one and a small one. */
const SHOWN = [2, 13];
/** How many of the person's own packs are on it. */
export const OWN_PACKS_SHOWN = 4;
const PACKS_LOOK = `
* { box-sizing: border-box; margin: 0; }
body { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; padding: 6px; background: #fff; font: 14px system-ui, sans-serif; color: #111; }
section { grid-column: 1 / -1; height: 226px; padding: 4px 8px; background: #eceff3; overflow: hidden; }
section.half { grid-column: auto; }
h2 { font-size: 15px; line-height: 24px; white-space: nowrap; }
div { display: flex; gap: 6px; }
svg { display: block; width: 100%; height: 170px; background: #8d96a5; }
figcaption { font-size: 13px; line-height: 20px; white-space: nowrap; }
.whole { width: 150px; } .wide { width: 204px; } .high { width: 93px; }`;

/** Every asset pack as a picture (list_asset_packs): how its characters look whole and close up, and what an element says for it. An AI that builds from words alone took the whole body for a versus screen. */
export function packsSheet(packs: AssetPack[]) {
	const base = `http://127.0.0.1:${BACKEND_PORT}`, own = packs.filter((p) => !p.builtIn).slice(0, OWN_PACKS_SHOWN);
	const cells = allPacks(own).map((pack) => {
		const box = (kind: string, says: string, id: number, shape?: number) => {
			const { src, crop, high } = resolvePack(own, pack.id, id, 0, base);
			return { kind, says, src: src.startsWith('/') ? base + src : src, view: shape && crop && closeUpView(crop, high, shape) };
		};
		const close = SHOWN.filter((id) => resolvePack(own, pack.id, id, 0).crop);
		return { title: `${pack.title}: "${pack.id}"`, half: !close.length, boxes: [...SHOWN.map((id) => box('whole', '"contain": whole', id)), ...close.map((id) => box('wide', '"crop": close-up', id, 1.2)), ...close.map((id) => box('high', 'same, tall box', id, HIGH_RATIO))] };
	});
	const half = cells.filter((c) => c.half).length, rows = cells.length - half + Math.ceil(half / 2);
	const draw = `${HELPERS}Promise.all(CELLS.map(async (c) => { const cell = el('*section', { class: c.half ? 'half' : '' }, document.body); el('*h2', {}, cell, c.title); const boxes = el('*div', {}, cell); for (const b of c.boxes) await drawn(el('*figure', { class: b.kind }, boxes), b); })).then(() => (window.__froggiReady = true));`;
	const html = `<!doctype html><meta charset="utf-8"><style>${PACKS_LOOK}</style><body><script>const CELLS = ${JSON.stringify(cells).replace(/</g, '\\u003c')};${draw}</script>`;
	return { page: `data:text/html;charset=utf-8,${encodeURIComponent(html)}`, width: 960, height: rows * 232 + 6 };
}
