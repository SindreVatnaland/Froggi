import { as, between, flat, line, path, star, type Point, type Shape } from './shapes';

/**
 * KO effects for the live game viewer (GameStateRender), like Melee's. Dead action states:
 *  0–3   DeadDown / DeadLeft / DeadRight / DeadUp   → "blast": a column of light from the blast zone into the stage
 *  4–5   DeadUpStar / DeadUpStarIce                → "star": the player flies into the background (shrinking) for
 *        STAR_FRAMES, then a star twinkles where they ended up
 *  6–10  DeadUpFall… (flying into the screen)       → no effect
 */
export type KoKind = 'blast' | 'star';

export const koKind = (actionStateId: number | null | undefined): KoKind | null =>
	actionStateId == null || actionStateId < 0 ? null : actionStateId <= 3 ? 'blast' : actionStateId <= 5 ? 'star' : null;

/** Frames a star KO flies into the background before it twinkles: Melee takes the stock (and ends the game on
 *  the last one) exactly 131 frames after the star KO starts (measured on the sample replays). */
export const STAR_FRAMES = 131;
/** Frames each drawing takes. The player is gone for longer (60 after a blast, 176 after a star KO): nothing is cut, nothing stays. */
export const KO_FRAMES: Record<KoKind, number> = { blast: 42, star: 42 };

/** A star-KO'd player's size over the flight: 60 % of full size at the start, 10 % when the star twinkles. */
export const STAR_START_SCALE = 0.6;
export const STAR_END_SCALE = 0.1;

/** Turns (degrees) a star-KO'd player spins like a wheel over the whole flight. */
export const STAR_SPIN = 1080;

/**
 * Where a star-KO'd player is drawn `t` frames into the flight, from where they were KO'd to `end`
 * (starEnd): fast at first, slowing to a stop over STAR_FRAMES, while shrinking and spinning slower and slower.
 */
export function starFlight(start: { x: number; y: number }, end: { x: number; y: number }, t: number, facing = 1) {
	const p = Math.min(1, Math.max(0, t / STAR_FRAMES));
	const ease = 1 - (1 - p) * (1 - p);
	return {
		x: start.x + (end.x - start.x) * ease,
		y: start.y + (end.y - start.y) * ease,
		scale: STAR_START_SCALE + (STAR_END_SCALE - STAR_START_SCALE) * ease,
		// The spin keeps one speed (only the fall slows down).
		angle: STAR_SPIN * p * (facing < 0 ? -1 : 1),
	};
}

/** The steepest a star KO drifts toward the middle (degrees from straight down). */
export const STAR_MAX_ANGLE = 30;
/** Where a star KO ends: in the top 30 % between the stage's middle and the top of the off-stage zone. */
export const STAR_END_HEIGHT = 0.85;

/**
 * Where a star KO's flight ends (the star twinkles there): like Melee, it drifts toward the middle of the
 * stage — at most STAR_MAX_ANGLE from straight down — and always ends inside the off-stage zone (the inner
 * border), in its top 30 % above the stage's middle. `zone` = the off-stage zone (world space, y up).
 */
export function starEnd(start: { x: number; y: number }, zone: Rect): { x: number; y: number } {
	const midX = (zone.xMin + zone.xMax) / 2;
	const midY = (zone.yMin + zone.yMax) / 2;
	const y = midY + (zone.yMax - midY) * STAR_END_HEIGHT;
	const drop = Math.max(0, start.y - y);
	const reach = drop * Math.tan((STAR_MAX_ANGLE * Math.PI) / 180);
	const x = start.x > midX ? Math.max(midX, start.x - reach) : Math.min(midX, start.x + reach);
	return { x: Math.min(zone.xMax, Math.max(zone.xMin, x)), y };
}

export interface Ko {
	kind: KoKind;
	actionStateId: number;
	x: number;
	y: number;
}

/** World-space rectangle (y up). */
export interface Rect {
	xMin: number;
	xMax: number;
	yMin: number;
	yMax: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * Where an effect is drawn (world space) and which way a blast points (degrees, 0 = right, 90 = up).
 * `ko.x / ko.y` = where the player crossed the line. Blast: there (kept inside the stage's blast zones `blast`,
 * else the view), aimed back at the stage: the death state says which side. It is long enough to reach the view from its
 * line, but not from a corner above, below or beside the view: then it goes along the view's edge, or nobody would see it.
 * Star: where the player ended up after flying into the background, kept in view.
 */
export function koPlacement(ko: Ko, view: Rect, blast?: Rect | null, margin = 0.06): { x: number; y: number; angle: number } {
	const mx = (view.xMax - view.xMin) * margin;
	const my = (view.yMax - view.yMin) * margin;
	const inside = { xMin: view.xMin + mx, xMax: view.xMax - mx, yMin: view.yMin + my, yMax: view.yMax - my };
	if (ko.kind === 'star') return { x: clamp(ko.x, inside.xMin, inside.xMax), y: clamp(ko.y, inside.yMin, inside.yMax), angle: 0 };
	const zone = blast ?? view;
	const at = { x: clamp(ko.x, zone.xMin, zone.xMax), y: clamp(ko.y, zone.yMin, zone.yMax) };
	if (ko.actionStateId === 1 || ko.actionStateId === 2) at.y = clamp(at.y, inside.yMin, inside.yMax);
	else at.x = clamp(at.x, inside.xMin, inside.xMax);
	return { ...at, angle: ko.actionStateId === 0 ? 90 : ko.actionStateId === 1 ? 0 : ko.actionStateId === 3 ? -90 : 180 };
}

/** A blast is Melee's column of light, from the line into the stage, pointing right, its end torn. Each strip of it: its lower and upper edge
 *  across the column (-1 to 1), and how far its tip and the notch above it reach. */
const STRIPS: [number, number, number, number][] = [[-1, -0.62, 0.62, 0.44], [-0.62, -0.18, 0.87, 0.62], [-0.18, 0.24, 1, 0.66], [0.24, 0.68, 0.8, 0.5], [0.68, 1, 0.56, 0.36]];
/** `open`: how much of its width is left (1 to 0, the outer strips go first). `from`: where it begins, when the last of it leaves the line (then pointed behind too). */
const column = (reach: number, half: number, open: number, from: number) => {
	const strips = STRIPS.map(([low, high, tip, notch]) => ({ low: Math.max(low, -open), high: Math.min(high, open), tip, notch })).filter(({ low, high, tip }) => high > low && tip * reach > from);
	if (!strips.length) return '';
	const x = (n: number) => Math.max(from, n * reach), edge = strips.flatMap(({ low, high, tip, notch }, i) => [[x(tip), ((low + high) / 2) * half], [x(i < strips.length - 1 ? notch : notch * 0.8), high * half]] as Point[]);
	return path([[from - Math.min(from, 34), 0], [from, strips[0].low * half], [x(0.36), strips[0].low * half], ...edge, [from, strips.at(-1)!.high * half]]);
};
/** Two small stars beside it: where, how large, and the frame they begin. */
const sparks = (age: number, size: number) =>
	[[66, 26, 8, 8], [134, -23, 6.5, 14]].map(([x, y, radius, from]) => { const s = Math.sin(Math.PI * between(age, from, from + 26)); return s > 0 ? star(4, radius * s * size, 0.3, 90 + age * 2, x, y) : ''; }).join('');
/** A big shape with its dark edge outside, so that its tips stay sharp. */
const inked = (d: string, width: number): Shape[] => [line(d, '#141414', width * 2), flat(d, '#f97316')];

/** A KO's drawing, `age` frames old (none when it is over), for `inColor`: the player's color, light where it is hot. */
export function koArt(kind: KoKind, age: number): Shape[] {
	if (age < 0 || age >= KO_FRAMES[kind]) return [];
	if (kind === 'star') {
		const size = age < 14 ? 1 - (1 - (age + 1) / 15) ** 3 : 1 - between(age, 14, KO_FRAMES.star) ** 1.6, turn = 90 + age;
		return [...inked(star(4, 18 * size, 0.3, turn), 1.2), as('light', flat(star(4, 10.5 * size, 0.32, turn), '#fde047'))];
	}
	const reach = 200 * (1 - (1 - between(age, -1, 6)) ** 3), half = 17 * (0.55 + 0.45 * between(age, -1, 5));
	const open = 1 - between(age, 13, 38) ** 0.9, from = reach * between(age, 20, 41) ** 1.7;
	const light = column(reach * 0.88, half * 0.55, open - 0.25 * between(age, 8, 24), from) + sparks(age, 0.5);
	return [...inked(column(reach, half, open, from) + sparks(age, 1), 0.9), ...(light ? [as('light', flat(light, '#fde047'))] : [])];
}
