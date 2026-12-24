import { RENDER_CROPS, RENDER_HIGH, RENDER_SHIFT } from '../constants/characterCrops';

/**
 * Character asset packs: one image per Melee character per skin (costume), used by the
 * "Player 1 / Player 2 / Current Player Character" overlay elements.
 *
 * - Built-in packs point at the bundled files /image/characters/<char>/<skin>/<builtinFile>.
 * - Custom packs live in appData/public/asset-packs/<id>/ (manifest.json + <char>/<file>) and are
 *   served from /public/asset-packs/<id>/<char>/<file>.
 *
 * Lookup for a character + skin: the pack's skin → the pack's skin 0 → the pack's `fallback`
 * built-in pack (same character + skin).
 */
/**
 * A character's close-up: the frame's middle, lower edge and height, in the picture's pixels from its lower left corner.
 * One for all costumes: a hat only makes a picture higher or wider, away from that corner. For the few where it doesn't there is `shift`.
 */
export type Crop = [middle: number, bottom: number, height: number];
export const isCrop = (value: unknown): value is Crop => Array.isArray(value) && value.length === 3 && value.every(Number.isFinite) && value[2] > 0;
/** How wide a frame is, for its height. */
export const CROP_RATIO = 0.8;
/** The shape (width / height) of the highest elements a close-up is made for. */
export const HIGH_RATIO = 122 / 224;
/** How a close-up changes for such an element: how far aside and down it goes, and its width, in parts of the frame's height. */
export type High = [aside: number, floor: number, width: number];
/**
 * What an element of this shape shows of a close-up, as an SVG viewBox: a wider one more beside the frame, a higher one more of the body.
 * Where there is no more body it gets larger instead, on the way to `high`, and never shows what is below the character.
 */
export function closeUpView([middle, bottom, height]: Crop, high?: High, shape = CROP_RATIO): string {
	const full = height * CROP_RATIO;
	let x = middle, wide = Math.max(full, height * shape), top = bottom + height;
	if (high && shape < CROP_RATIO) {
		const [aside, floor, width] = high, way = Math.min(1, (CROP_RATIO - shape) / (CROP_RATIO - HIGH_RATIO));
		x += aside * height * way;
		wide += (width * height - full) * way;
		top = Math.max(top, bottom + floor * height + wide / shape);
	}
	return `${x - wide / 2} ${-top} ${wide} ${wide / shape}`;
}

export interface AssetPack {
	id: string;
	title: string;
	builtIn: boolean;
	/** Built-in packs: file name inside /image/characters/<char>/<skin>/ */
	builtinFile?: string;
	/** Custom packs: slots[characterId][skinId] = file name inside <pack>/<characterId>/ */
	slots: Record<string, Record<string, string>>;
	/** Built-in pack id used for characters missing from this pack */
	fallback: string;
	/** Close-ups by character id. A built-in pack is stored with only the ones the person changed. */
	crops?: Record<string, Crop>;
	/** Froggi's renders: their close-ups in high elements, by character id. */
	high?: Record<string, High>;
	/** Froggi's renders: how far right and up a costume's body is from where costume 0 has it, by "character/costume". */
	shift?: Record<string, [right: number, up: number]>;
	createdAt?: string;
}

export const BUILTIN_ASSET_PACKS: AssetPack[] = [
	{ id: 'builtin-stock', title: 'Default stock icons', builtIn: true, builtinFile: 'stock.png', slots: {}, fallback: 'builtin-stock' },
	{ id: 'builtin-portrait', title: 'Default portraits', builtIn: true, builtinFile: 'portrait.png', slots: {}, fallback: 'builtin-portrait' },
	{ id: 'builtin-render-left', title: 'Default renders (left)', builtIn: true, builtinFile: 'vs-left.png', slots: {}, fallback: 'builtin-render-left', crops: RENDER_CROPS.left, high: RENDER_HIGH.left, shift: RENDER_SHIFT.left },
	{ id: 'builtin-render-right', title: 'Default renders (right)', builtIn: true, builtinFile: 'vs-right.png', slots: {}, fallback: 'builtin-render-right', crops: RENDER_CROPS.right, high: RENDER_HIGH.right, shift: RENDER_SHIFT.right },
];

export const DEFAULT_ASSET_PACK_ID = 'builtin-stock';

/** Froggi's packs, with the close-ups the person changed, and the person's own. `stored` = what the folder has. */
export const allPacks = (stored: AssetPack[]): AssetPack[] => [
	...BUILTIN_ASSET_PACKS.map((own) => ({ ...own, crops: { ...own.crops, ...stored.find((pack) => pack.id === own.id)?.crops } })),
	...stored.filter((pack) => !pack.builtIn),
];

/**
 * `high` for a frame that a person moved: the body ends where it does in the picture, and the view stays inside the frame's sides,
 * no narrower than the face or than it takes to reach the body. So a face is as whole as it was framed.
 */
function highOf(frame: Crop, own: Crop, high: High): High {
	if (String(frame) === String(own)) return high;
	const [middle, bottom, height] = frame, [aside, floor, width] = high, down = (own[1] + floor * own[2] - bottom) / height;
	const face = width * Math.max(1, own[2] / height), wide = Math.min(CROP_RATIO, Math.max(face, (1 - down) * HIGH_RATIO)), room = (CROP_RATIO - wide) / 2;
	return [Math.max(-room, Math.min(room, (own[0] + aside * own[2] - middle) / height)), down, wide];
}

const builtinUrl = (pack: AssetPack, characterId: number, skinId: number) =>
	`/image/characters/${characterId}/${skinId}/${pack.builtinFile ?? 'stock.png'}`;

/**
 * The picture of a character + skin from a pack (see the lookup order above), and its close-up. `resourceBase` is the
 * origin serving /public (urls.localResource / externalResource); built-in images are same-origin.
 */
export function resolvePack(packs: AssetPack[], packId: string | undefined, characterId: number, skinId: number, resourceBase = ''): { src: string; crop?: Crop; high?: High } {
	const all = allPacks(packs), builtIn = (id: string) => all.find((p) => p.builtIn && p.id === id) ?? all[0];
	const pack = all.find((p) => p.id === (packId || DEFAULT_ASSET_PACK_ID)) ?? all[0], from = pack.builtIn ? pack : builtIn(pack.fallback);
	const slots = pack.slots?.[characterId], skin = slots?.[0] && !slots[skinId] ? 0 : skinId, file = slots?.[skin];
	const src = file ? `${resourceBase}/public/asset-packs/${pack.id}/${characterId}/${encodeURIComponent(file)}` : builtinUrl(from, characterId, skinId);
	const froggis = from.crops?.[characterId], crop = pack.crops?.[characterId] ?? (file ? undefined : froggis);
	// A copy has the same pictures and frames as Froggi's pack, until the person moves a frame or puts in another picture.
	if (!crop || (file && String(crop) !== String(froggis))) return { src, crop };
	const [right, up] = from.shift?.[`${characterId}/${skin}`] ?? [0, 0], high = from.high?.[characterId];
	const own = BUILTIN_ASSET_PACKS.find((p) => p.id === from.id)?.crops?.[characterId];
	return { src, crop: [crop[0] + right, crop[1] + up, crop[2]], high: high && own && highOf(crop, own, high) };
}

export const resolvePackImage = (...at: Parameters<typeof resolvePack>): string => resolvePack(...at).src;
