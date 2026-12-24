/**
 * What the game view draws for an item: projectiles, what a character holds, explosions. A replay tells an item's
 * kind, state, place, speed and how long it has left, so every drawing follows from those and the frame number.
 * What was measured in real games (which state means what, how long it lasts) is in `.claude/rules/viewer.md`.
 */
import type { MinimalItem } from './renderData';
import { as, between, blast, box, chance, clamp, dot, fire, fireball, flame, flat, lightning, line, oval, path, polar, r, solid, sparks, star, wave, type Art, type Drawing, type Shape } from './shapes';

export interface ItemOwner {
	x: number;
	y: number;
	facing: number;
	/** Where things hang in the pose that is drawn (animationCache.ts `Hands`): the hand, another thing's place, ten units along something long. */
	hands?: ({ x: number; y: number } | null)[] | null;
	/** The color its character is drawn in (Mr. Game & Watch's things are as flat as he is). */
	color: string;
	action: number;
	/** Frames into the action. */
	counter: number;
	/** The other Ice Climber. */
	partner?: { x: number; y: number } | null;
	/** How many needles Sheik has charged (renderData.ts `countNeedles`). */
	needles?: number;
}
export interface ItemContext {
	frame: number;
	owner: ItemOwner | null;
}

interface Seen {
	state: number;
	x: number;
	y: number;
	/** Degrees it flies at; standing still: the way it faces. */
	dir: number;
	facing: number;
	still: boolean;
	/** Frames left; null in frames saved by an older version. */
	left: number | null;
	frame: number;
	charge: number;
	face: number;
	/** Differs from item to item: another color, another turn. */
	id: number;
	owner: ItemOwner | null;
}
type Draw = (i: Seen) => Drawing | null;

const ORANGE: [string, string] = ['#f97316', '#fde047'], GREEN: [string, string] = ['#16a34a', '#bbf7d0'], PURPLE: [string, string] = ['#6d28d9', '#c4b5fd'];
const YELLOW = '#facc15', ICE = '#bae6fd', WHITE = '#ffffff', STEEL = '#cbd5e1', WOOD = '#a16207';

/** Frames since it began, for a state that starts with `from` frames left. */
const age = (i: Seen, from: number, unknown = from / 4) => (i.left == null || i.left > from ? unknown : from - i.left);
/** Turned the way it flies, never upside down. */
const along = (i: Seen) => { const flip = Math.cos((i.dir * Math.PI) / 180) < -0.001; return { flip, turn: flip ? 180 - i.dir : i.dir }; };
/** Spinning forward. */
const spin = (i: Seen, degrees: number) => ({ flip: false, turn: -(i.frame * degrees + i.id * 40) * (Math.cos((i.dir * Math.PI) / 180) < 0 ? -1 : 1) });
/** On the owner's body: a held item reports the place where it was CREATED, so it is drawn from its owner. */
const worn = (i: Seen, dx: number, dy: number, turn = 0) => (i.owner ? { x: i.owner.x + i.owner.facing * dx, y: i.owner.y + dy, flip: i.owner.facing < 0, turn } : { x: i.x, y: i.y, flip: i.facing < 0, turn });
/** In the hand of the pose that is drawn (`n` as in `Hands`; Kirby's copies are all in his one hand); (dx, dy) = about there, for a figure whose hands aren't known (yet). */
const held = (i: Seen, dx: number, dy: number, turn = 0, n = 0) => ({ ...worn(i, dx, dy, turn), ...(i.owner?.hands?.[n] ?? i.owner?.hands?.[0]) });
/** From one of those places to another, as its figure sees it: how far, and in which direction (0 = the way it faces). */
const way = (i: Seen, a: number, b: number) => {
	const p = i.owner?.hands?.[a], q = i.owner?.hands?.[b];
	return p && q ? { far: Math.hypot(q.x - p.x, q.y - p.y), turn: (Math.atan2(q.y - p.y, (q.x - p.x) * i.owner!.facing) * 180) / Math.PI } : null;
};
/** Something long in the hand: it points the way the hand does, else `turn`. */
const long = (i: Seen, dx: number, dy: number, turn: number) => held(i, dx, dy, way(i, 0, 2)?.turn ?? turn);
/** The same place, moved along its own axes. */
const moved = <T extends { x: number; y: number; flip: boolean; turn: number }>(at: T, dx: number, dy = 0): T => {
	const cos = Math.cos((at.turn * Math.PI) / 180), sin = Math.sin((at.turn * Math.PI) / 180);
	return { ...at, x: at.x + (at.flip ? -1 : 1) * (dx * cos - dy * sin), y: at.y + dx * sin + dy * cos };
};
/** A swing: `from` degrees until frame a, `to` degrees from frame b on. */
const swing = (i: Seen, a: number, b: number, from: number, to: number) => from + (to - from) * between(i.owner?.counter ?? b, a, b);
const action = (i: Seen, ...states: number[]) => !!i.owner && states.includes(i.owner.action);

/** A ball of light: soft rim, color, white core. */
const orb = (radius: number, color: string, light: string, frame: number): Shape[] => [
	flat(dot(radius * (1.3 + 0.1 * wave(frame, 8))), color, 0.35),
	solid(dot(radius), color),
	as('light', flat(dot(radius * 0.62, -radius * 0.1, radius * 0.1), light)),
	flat(dot(radius * 0.3, -radius * 0.2, radius * 0.2), WHITE),
];

const laser = (length: number, color: string): Draw => (i) => ({
	turn: i.dir,
	shapes: [flat(`M${-length} 0L-2 -1.1H0.4L1.6 0L0.4 1.1H-2Z`, color), flat(`M${-length * 0.75} 0L-2 -0.45H0.2L0.8 0L0.2 0.45H-2Z`, WHITE)],
});

const bomb = (body: string): Draw => (i) => {
	if (i.state === 5) return blast(age(i, 80, 5), 34, 10, ORANGE);
	const soon = i.left != null && i.left < 60 && i.frame % 8 < 4, up = i.state === 0 && action(i, 358, 359);
	return {
		...(i.state === 0 ? held(i, up ? 1 : 4, up ? 13 : 8) : i.state === 4 ? spin(i, 9) : spin(i, i.still ? 0 : 6)),
		shapes: [
			line('M0 2Q0.4 3.8 1.8 3.9', WOOD, 0.6),
			solid(box(-0.8, 1.6, 1.6, 1), '#64748b'),
			soon ? as('light', solid(dot(2.2), '#dc2626')) : solid(dot(2.2), body),
			flat(oval(0.6, 0.9, -0.8, 0.8), WHITE, 0.6),
			flat(star(5, 1.1, 0.45, i.frame * 25, 1.9, 4), i.frame % 6 < 3 ? YELLOW : '#f97316'),
		],
	};
};

const boomerang = (size: number, color: string): Draw => (i) => ({
	// Held at the end of one arm.
	...(i.state === 0 ? moved(held(i, -4, 9, 0, 1), 2.5 * size, 2.4 * size) : spin(i, 38)),
	size,
	shapes: [solid('M-3.2 -2.6L-0.9 1.7Q0 3 0.9 1.7L3.2 -2.6L1.9 -3.1L0 0.2L-1.9 -3.1Z', color), as('light', line('M-2.5 -2.7L-1.9 -1.5M2.5 -2.7L1.9 -1.5', '#b91c1c', 0.7))],
});

const ARROW = [line('M-6.6 0H-0.6', WOOD, 0.6), solid('M1.4 0L-1 1L-0.4 0L-1 -1Z', STEEL), as('light', flat('M-6.8 0L-7.8 1.1H-6L-5 0L-6 -1.1H-7.8Z', '#e2e8f0'))]; // its feathers light: the string goes on behind them
const arrow = (burning: boolean): Draw => (i) => {
	const lit = burning && (i.state !== 4 || (i.left ?? 0) > 0);
	return {
		// Its tail in the one hand, pointing to the bow in the other.
		...(i.state === 0 ? moved(held(i, 1.5, 9.5, way(i, 1, 0)?.turn ?? 0, 1), 6.8) : i.state === 4 ? { flip: i.facing < 0, turn: -28 } : along(i)),
		opacity: i.state === 4 ? 0.8 : 1,
		shapes: [...ARROW, ...(lit ? fireball(1.4, 5, i.frame, ORANGE) : [])],
	};
};
/** Held at its middle and turned to the arrow hand, which has the string while he aims (states 0 to 2 on the ground, 3 to 5 in the air: he takes it out, aims, has shot). */
const bow = (size: number): Draw => (i) => {
	const phase = i.state % 3, c = i.owner?.counter ?? 0, aim = phase === 1 || (phase === 0 && c >= 10) ? way(i, 1, 0) : null;
	// It bends as the string is pulled, and the string trembles once it is let go.
	const pull = aim ? aim.far / size : 0, bent = between(pull, 3, 10), x = -2.4 - 2.2 * bent, y = 5.6 - 1.1 * bent;
	const string = aim ? -pull : x + (phase === 2 ? 1.6 * Math.cos((c * Math.PI) / 2) * (1 - between(c, 0, 10)) : 0);
	return { ...held(i, 3.5, 9.5, aim?.turn ?? 0), size, shapes: [line(`M${r(x)} ${r(y)}Q${r(0.9 + 0.5 * bent)} ${r(y * 0.62)} 0 0Q${r(0.9 + 0.5 * bent)} ${r(-y * 0.62)} ${r(x)} ${r(-y)}`, WOOD, 0.9), as('light', line(`M${r(x)} ${r(y)}${aim ? 'L' : 'Q'}${r(aim ? string : 2 * string - x)} 0${aim ? 'L' : ' '}${r(x)} ${r(-y)}`, '#e2e8f0', 0.25))] };
};

/** A chain shot out of the hand (Samus: out of her cannon): how far it reaches at this moment, and what is at its end. */
const chain = (reach: number, color: string, tip: (x: number) => Shape, hand = 0): Draw => (i) => {
	const c = i.owner?.counter ?? 14, hanging = i.state >= 6, air = action(i, 357, 358, 360, 361);
	if (i.state === 0) return null; // still in the hand
	const length = hanging ? reach * 0.6 : i.state === 1 ? reach * between(c, air ? 7 : 9, air ? 13 : 15) : i.state === 3 ? reach * (1 - 0.75 * between(c, 17, 50)) : reach * 0.25;
	if (length < 1.5) return null;
	const links = Array.from({ length: Math.floor(length / 2.2) }, (_, n) => oval(0.95, n % 2 ? 0.25 : 0.65, n * 2.2 + 1, 0.5 * wave(i.frame, 10, n / 9))).join('');
	return { ...held(i, 4, 9, hanging ? 15 : 0, hand), shapes: [as('color', line(links, color, 0.45)), tip(length)] };
};

const hook = (x: number) => solid(`M${r(x + 2.4)} 0L${r(x - 0.4)} 1.2L${r(x + 0.3)} 0L${r(x - 0.4)} -1.2Z`, '#e2e8f0');

const blaster = (color: string): Draw => (i) => ({
	// In the throws he points it at the one he threw.
	...long(i, 5, 10, action(i, 221) ? 80 : action(i, 222) ? -80 : action(i, 220) ? 160 : 0),
	shapes: [solid('M-0.9 -0.8H0.5L0.9 0.4H4.6V2H-1.1Z', '#94a3b8'), flat(box(2.4, 1, 2, 0.5), color)],
});

const NEEDLE = solid('M2.4 0L-1.6 0.5L-2.4 0L-1.6 -0.5Z', '#e2e8f0');
const needle: Draw = (i) =>
	i.state === 2 ? { flip: i.facing < 0, turn: -50, y: i.y + 1.2, opacity: 0.4 + 0.6 * clamp((i.left ?? 120) / 40), shapes: [NEEDLE] }
	: i.state === 4 ? { ...spin(i, 33), shapes: [NEEDLE] }
	: { ...along(i), shapes: [flat('M-8 0L-2 0.3V-0.3Z', WHITE, 0.5), NEEDLE] };

/** In her hand: as many as she has charged, a fan that gets fuller. */
const needles: Draw = (i) => {
	const count = clamp(i.owner?.needles ?? 1, 1, 6), apart = Math.min(28, 95 / Math.max(1, count - 1));
	return { ...held(i, -8, 11, way(i, 1, 2)?.turn ?? 110, 1), size: 0.85, shapes: Array.from({ length: count }, (_, n) => { const turn = (n - (count - 1) / 2) * apart; return { ...NEEDLE, d: path([polar(5, turn), polar(1.6, turn + 14), polar(0.6, turn), polar(1.6, turn - 14)]) }; }) };
};

/** Down from the cloud to the head of the bolt, which is where the item is. */
const thunder = (from: number, color: string): Draw => (i) => {
	if (i.state === 0) return { shapes: [flat(oval(9, 3.4, -4, 0) + oval(7, 4.6, 4, 1.6) + oval(9, 3, 7, -0.6), '#475569', 0.9), as('light', line(sparks(4, 3, 8, i.frame), color, 0.6))] };
	// Four of them fall one after the other, 40 apart.
	const bolt = lightning(i.state === 1 ? Math.min(age(i, from, 8) * 5, 40) : 40, 3.2, i.frame + i.id, 7);
	return { turn: 90, opacity: i.state === 2 ? 0.35 + 0.65 * clamp((i.left ?? 8) / 8) : 1, shapes: [line(bolt, color, 3.4, 0.45), line(bolt, color, 1.8), line(bolt, WHITE, 0.8), flat(star(6, 4.4, 0.45, i.frame * 17), color, 0.8), flat(dot(1.8), WHITE)] };
};
/** Pikachu's and Pichu's jolt: a ball in the air, waves along the ground (the parts have their own places). */
const jolt = (size: number): Draw => (i) => ({ size, shapes: [flat(dot(2.4 + 0.4 * wave(i.frame, 6)), YELLOW, 0.4), line(sparks(6, 0.8, 3.6, i.frame), '#eab308', 0.9), line(sparks(6, 0.8, 3.4, i.frame), WHITE, 0.35), flat(dot(1.1), WHITE)] });
const joltPart = (size: number): Draw => (i) => ({ size, shapes: [line(path([[-2.4, 0], [-1.1, 2.4 + wave(i.frame, 5)], [0, 0.6], [1, 3.4 + wave(i.frame, 7)], [2.4, 0]], false), '#eab308', 1), line(path([[-2.4, 0], [-1.1, 2.2 + wave(i.frame, 5)], [0, 0.6], [1, 3 + wave(i.frame, 7)], [2.4, 0]], false), WHITE, 0.4)] });

/** Mario's cape and Doc's sheet: whirled around in front of him. */
const cloth = (color: string): Draw => (i) => {
	const c = i.owner?.counter ?? 14, out = between(c, 5, 11) * (1 - 0.7 * between(c, 24, 34));
	if (out < 0.1) return null;
	const w = 9 * out, wind = wave(i.frame, 12);
	return { ...held(i, 2.5, 10.5), shapes: [solid(`M0 0.6Q${r(w * 0.5)} ${r(2 + wind)} ${r(w)} ${r(1 + wind * 0.8)}Q${r(w * 1.12)} -4 ${r(w * 0.92)} ${r(-8 - wind)}Q${r(w * 0.55)} -6.4 ${r(w * 0.3)} -7.6Q${r(w * 0.1)} -4 0 0.6Z`, color), line(`M${r(w * 0.45)} ${r(1 + wind * 0.6)}Q${r(w * 0.6)} -3.4 ${r(w * 0.52)} -6.6`, '#000000', 0.35, 0.25)] };
};

const smoke: Draw = (i) => {
	const p = age(i, 80) / 45;
	return p >= 1 ? null : { opacity: 0.85 * (1 - p ** 2), shapes: [7, 0, 1, 2, 3, 4, 5, 6].map((n) => { const [x, y] = polar(n === 7 ? 0 : 2.5 + 6 * Math.sqrt(p) * (0.6 + 0.6 * chance(n)), n * 52 + 15); return flat(dot(2.2 + 2.6 * Math.sqrt(p) * (0.6 + 0.6 * chance(n + 7)), x, y + 5), n % 2 ? '#e7e5e4' : '#d6d3d1'); }) };
};

const eggShell = (rx: number, ry: number) => `M0 ${ry}C${r(rx * 0.85)} ${ry} ${rx} ${r(ry * 0.1)} ${rx} ${r(-ry * 0.25)}A${rx} ${r(ry * 0.75)} 0 0 0 ${-rx} ${r(-ry * 0.25)}C${-rx} ${r(ry * 0.1)} ${r(-rx * 0.85)} ${ry} 0 ${ry}Z`;
/** Yoshi's egg, `size` = half its height. Also what an eaten opponent sits in (bodyArt.ts). */
export const egg = (size: number): Shape[] => { const k = size / 4; return [solid(eggShell(r(3.1 * k), size), '#fefce8'), ...[[-1, 1.2, 0.8], [1.3, 0.2, 1], [-1.1, -1.6, 1], [0.7, -2.3, 0.6]].map(([x, y, q]) => flat(dot(q * k, x * k, y * k), '#22c55e'))]; };
const thrownEgg: Draw = (i) => {
	if (i.state !== 2) return i.state === 0 ? { ...moved(held(i, 0, 12, 0, 1), 0.8, 2), shapes: egg(3.4) } : { ...spin(i, 14), shapes: egg(3.4) };
	const p = age(i, 20, 4) / 20;
	return { opacity: 1 - p ** 3, shapes: [flat(star(9, 8.5 * (0.5 + 0.5 * Math.sqrt(p)), 0.65, i.id * 9), '#fef08a', 0.8 * (1 - between(p, 0.1, 0.5))), ...[0, 1, 2, 3, 4, 5, 6].map((n) => { const [x, y] = polar(2 + 7 * Math.sqrt(p), n * 51 + 12); return solid(path([polar(1.5, n * 70 + p * 200), polar(1.5, n * 70 + 110 + p * 200), polar(1.3, n * 70 + 230 + p * 200)].map(([a, b]) => [a + x, b + y - 4 * p * p])), n % 3 ? '#fefce8' : '#22c55e'); })] };
};

/** Samus's shots by how long she charged. */
const CHARGE = [1.2, 1.6, 2, 2.4, 2.8, 3.2, 3.6, 4.7];
const chargeShot: Draw = (i) => {
	const size = CHARGE[Math.min(7, i.charge)] ?? 1.2, pulse = i.state === 0 ? 1 + 0.12 * wave(i.frame, 6) : 1;
	return { ...(i.state === 0 ? held(i, 7.5, 9, 0, 1) : { turn: i.dir }), shapes: [...(i.state ? [flat(flame(size * 1.15, size * 4, i.frame), '#0ea5e9', 0.45)] : []), ...orb(size * pulse, '#0ea5e9', '#a5f3fc', i.frame), ...(i.charge > 5 ? [as('color', line(sparks(5, size, size * 1.7, i.frame), WHITE, 0.4))] : [])] };
};
const shadowBall: Draw = (i) => {
	const size = (900 + Math.min(7, i.charge) * 220) / 256;
	// State 9: the small ones he throws after somebody (up throw).
	const radius = i.state === 9 ? 2 : size, wobble = i.state === 0 ? 0 : 1.2 * wave(i.frame, 14);
	return {
		// Charged behind his back.
		...(i.state === 0 ? held(i, -7, 8, 0, 1) : { turn: i.dir, y: i.y + wobble }),
		shapes: [
			flat(star(11, radius * 1.22, 0.8, i.frame * 13), '#7c3aed', 0.5),
			as('color', solid(dot(radius), '#4c1d95')),
			...[0, 120, 240].map((a) => as('light', line(path([0, 25, 50, 75, 100].map((d) => polar(radius * (0.8 - d / 160), a + d - i.frame * 15)), false), PURPLE[1], radius * 0.13, 0.85))),
			flat(dot(radius * 0.16), WHITE, 0.9),
		],
	};
};

const missile: Draw = (i) => {
	const big = i.state === 1 || i.state === 3;
	if (i.state >= 2) return blast(age(i, 80, 5), 32, big ? 9 : 6.5, ORANGE);
	return { ...along(i), size: big ? 1.25 : 1, shapes: [flat(flame(0.9, 5, i.frame, -2.6), '#f97316'), solid('M-2.8 -1.1H1Q2.9 -0.9 3.2 0Q2.9 0.9 1 1.1H-2.8Z', big ? '#16a34a' : '#cbd5e1'), solid('M-2.8 1.1L-3.9 2.2H-2.2L-1.2 1.1ZM-2.8 -1.1L-3.9 -2.2H-2.2L-1.2 -1.1Z', '#dc2626'), solid('M1 -1.1Q2.9 -0.9 3.2 0Q2.9 0.9 1 1.1Z', '#dc2626')] };
};

/** The turnip's eight faces, as the game numbers them: smile, T eyes, line eyes, circle eyes, happy eyes, wink, dot eyes, stitches. */
const SMILE = 'M-1.2 -2.3Q0 -3.2 1.2 -2.3', SMALL = 'M0 -2.4V-2.9', ROUND = oval(0.45, 0.4, 0, -2.7);
const FACES = [
	`M-0.8 0.3V-1.4M0.8 0.3V-1.4${SMILE}`,
	`M-1.9 0H-0.7M-1.2 0V-1.5M0.7 0H1.9M1.2 0V-1.5${SMALL}`,
	`M-2.1 -0.7H-0.6M0.6 -0.7H2.1${SMALL}`,
	`${oval(0.85, 1.05, -1.2, -0.7)}${oval(0.85, 1.05, 1.2, -0.7)}${ROUND}`,
	`M-1.9 -1.4Q-1.2 1.6 -0.5 -1.4M0.5 -1.4Q1.2 1.6 1.9 -1.4${ROUND}`,
	`M-1 0.3V-1.4M2.1 -0.1L0.7 -0.8L2.1 -1.4${SMALL}`,
	`M-1.1 -0.6V-0.8M1.1 -0.6V-0.8${SMILE}`,
	'M-2.1 -0.4L-0.8 0M-2.2 -1.4L-0.7 -0.9M2.1 -0.4L0.8 0M2.2 -1.4L0.7 -0.9M-1.3 -3Q0 -2 1.3 -3M-0.7 -2.1V-2.9M0 -1.9V-2.8M0.7 -2.1V-2.9',
];
const turnip: Draw = (i) => ({
	...(i.state === 0 ? held(i, 4.5, 8.5) : spin(i, i.still ? 0 : i.state === 4 ? 4 : 11)),
	shapes: [
		solid('M-0.3 1Q-3.1 2.1 -3 4.3Q-1 4 0 1.9Q0.5 4.7 2.5 4.7Q3 2.5 0.4 1Z', '#22c55e'),
		solid('M0 -4.6Q-3.5 -3.2 -3.3 -0.7Q-2.9 1.5 0 1.4Q2.9 1.5 3.3 -0.7Q3.5 -3.2 0 -4.6Z', '#fdf2f8'),
		line(FACES[i.face] ?? FACES[0], '#1c1917', 0.5),
	],
});

/** State 1 opens it (as she starts to float), 2 closes it. */
const parasol: Draw = (i) => {
	const open = i.state === 1 ? (action(i, 369) ? between(i.owner!.counter, 5, 13) : 1) : 0, w = 0.8 + 5.4 * open, rim = 5 + 2.6 * open, dip = rim - 0.9 * open;
	return {
		...long(i, 3.4, 10, 75),
		shapes: [
			line('M-1.6 0H11.8', WOOD, 0.6),
			solid(`M${r(rim)} ${r(-w)}Q${r(rim + 3.4 * open)} ${r(-w * 0.9)} 11.4 0Q${r(rim + 3.4 * open)} ${r(w * 0.9)} ${r(rim)} ${r(w)}Q${r(dip)} ${r(w * 0.66)} ${r(rim)} ${r(w * 0.33)}Q${r(dip)} 0 ${r(rim)} ${r(-w * 0.33)}Q${r(dip)} ${r(-w * 0.66)} ${r(rim)} ${r(-w)}Z`, '#f472b6'),
			flat(`M${r(rim)} ${r(-w * 0.33)}Q${r(rim + 3 * open)} ${r(-w * 0.3)} 11.2 0Q${r(rim + 3 * open)} ${r(w * 0.3)} ${r(rim)} ${r(w * 0.33)}Q${r(dip)} 0 ${r(rim)} ${r(-w * 0.33)}Z`, '#fce7f3', 0.9),
		],
	};
};

const toad: Draw = (i) => ({
	...held(i, 6.5, 4.5 + (action(i, 366, 368) ? 0.5 * wave(i.frame, 4) : 0)),
	shapes: [solid('M-1.7 0.4L-1.9 -3.6H1.9L1.7 0.4Z', '#3b82f6'), solid(oval(2.2, 1.9, 0, 1), '#fde2c8'), solid('M-3.4 2.1Q-3.4 5.8 0 5.8Q3.4 5.8 3.4 2.1Q0 1 -3.4 2.1Z', '#fafafa'), flat(dot(1.1, 0, 4) + dot(0.7, -2.4, 3.2) + dot(0.7, 2.4, 3.2), '#dc2626'), flat(oval(0.25, 0.45, -0.7, 1) + oval(0.25, 0.45, 0.7, 1), '#1c1917')],
});

/** Everything Mr. Game & Watch takes out is as flat and as black (or whatever color he has) as he is. */
const flatThing = (at: (i: Seen) => Partial<Drawing>, ...shapes: ((i: Seen) => string)[]): Draw => (i) => ({ ...at(i), shapes: shapes.map((d) => ({ d: d(i), fill: i.owner?.color ?? '#18181b', stroke: '#000000', width: 0.2 })) });
const spray = flatThing((i) => held(i, 6.5, 7), () => 'M-1.6 -2.4H1.6V1.4H-1.6ZM-0.6 1.4H0.6V2.6H1.8V3.6H-0.6Z', (i) => [0, 1, 2, 3].map((n) => { const p = ((i.frame + n * 3) % 12) / 12; return dot(0.35 + p * 0.7, 2.6 + p * 5, 3.1 + (n - 1.5) * p * 1.5); }).join(''));
const manhole = flatThing((i) => held(i, 11, 1 + 3.5 * between(i.owner?.counter ?? 8, 3, 6) * (1 - between(i.owner?.counter ?? 8, 9, 18)), 20 * between(i.owner?.counter ?? 8, 3, 6) * (1 - between(i.owner?.counter ?? 8, 9, 18))), () => oval(5, 1.1));
const torch = flatThing((i) => long(i, 5, 9, swing(i, 14, 18, 110, 0)), () => 'M-0.4 -0.6H6.5V0.6H-0.4Z', (i) => fire(3.6, 5.5, 3, i.frame, 6.8, -0.8));
const parachute = flatThing((i) => worn(i, 0, 15), () => 'M-7 0Q-7 7 0 7.2Q7 7 7 0Q5 1.4 3.4 0Q1.7 1.4 0 0Q-1.7 1.4 -3.4 0Q-5 1.4 -7 0Z', () => 'M-6.6 0L0 -6L0.3 -6L-3.2 0ZM6.6 0L0 -6L-0.3 -6L3.2 0Z');
const turtle = flatThing((i) => held(i, -7, 7, 0, 1), () => 'M-3.6 -1.6Q-3.4 2.4 0.4 2.4Q3.6 2.2 3.6 -1.6Z', () => 'M-3.4 -0.8L-6.6 0.9Q-7.2 -0.4 -6 -1.1L-3.4 -1.8Z', (i) => { const k = wave(i.frame, 10) * 0.6; return box(-2.4 + k, -3, 1.4, 1.6) + box(1.4 - k, -3, 1.4, 1.6); });
const sparky = flatThing((i) => worn(i, 0, 17), (i) => star(8, 3.6, 0.6, i.frame * 9), (i) => star(8, 6, 0.18, i.frame * -13));
const judge = flatThing((i) => held(i, 3, 9, swing(i, 12, 16, 120, -20), 1), () => 'M0 -0.45H8V0.45H0Z', () => 'M7 -2.6H10.4V2.6H7Z');
const sausage = flatThing((i) => (i.state === 1 ? { turn: 0, y: i.y + 0.8 } : spin(i, 16)), () => 'M-1.8 -1.2H1.8A1.2 1.2 0 0 1 1.8 1.2H-1.8A1.2 1.2 0 0 1 -1.8 -1.2Z');
const rescue = flatThing(() => ({ turn: 0 }), (i) => { const dip = -1.6 * wave(clamp(i.owner?.counter ?? 0, 0, 12), 24); return `M-5.5 1.8Q0 ${r(1.8 + 2 * dip)} 5.5 1.8V2.5Q0 ${r(2.5 + 2 * dip)} -5.5 2.5Z`; }, () => [-6.6, 6.6].map((x) => dot(1.1, x, 4.4) + box(x - 0.8, -0.4, 1.6, 3.8) + box(x - 1, -2.6, 0.8, 2.4) + box(x + 0.2, -2.6, 0.8, 2.4)).join(''));

/** What Peach pulls besides turnips. 7 in the hand, 9 thrown, 2 walks, 4 stops at an edge, 5 is about to blow, 11 blows up. */
const bobOmb: Draw = (i) => {
	if (i.state === 11) return blast(age(i, 80, 5), 40, 13, ORANGE);
	const soon = i.state === 5, walks = i.state === 2, red = soon && i.frame % 12 < 6;
	// Its feet stay low: one goes forward through the air while the other goes back along the ground.
	const foot = (x: number, turn: number) => solid(oval(1.15, 0.65, walks ? 0.35 + 1.8 * wave(i.frame, 24, turn) : x, -3.25 + (walks ? 0.7 * Math.max(0, wave(i.frame, 24, turn + 0.25)) : 0)), YELLOW);
	return {
		...(i.state === 7 ? held(i, 4.5, 8) : i.state === 9 ? spin(i, 9) : { flip: i.facing < 0, turn: walks ? 4 * wave(i.frame, 24) : 0 }),
		size: soon ? 1.08 + 0.1 * wave(i.frame, 12) : 1,
		shapes: [
			foot(-0.7, 0),
			line('M0 3.2Q-0.5 4 0.1 4.7', '#d6d3d1', 0.7),
			{ ...(red ? as('light', solid(dot(3), '#dc2626')) : solid(dot(3), '#1c1f24')), stroke: '#6b7280' },
			solid(box(-1.3, 2.6, 2.6, 0.8), STEEL),
			flat(oval(0.5, 1, 0.9, 0.6) + oval(0.42, 1, 2.1, 0.55), WHITE),
			foot(1.6, 0.5),
			as('light', flat(star(5, 1.1, 0.45, i.frame * 25, 0.2, 5), i.frame % 6 < 3 ? YELLOW : '#f97316')),
		],
	};
};
/** 4 in the hand, 5 thrown, 1 walks, 2 turns around at an edge, 3 falls. */
const saturn: Draw = (i) => {
	const step = i.state === 1 ? 0.7 * wave(i.frame, 20) : i.state === 3 ? 0.7 * wave(i.frame, 8) : 0;
	return {
		...(i.state === 4 ? held(i, 4.5, 8) : i.state === 5 ? spin(i, 9) : { flip: i.facing < 0, y: i.y + 0.25 * Math.abs(step) }),
		shapes: [
			line('M-0.4 2.8Q-0.7 4.2 -1.8 5', '#44403c', 0.35),
			solid('M-0.9 4.1L-2.6 4.3L-2.2 3ZM-0.9 4.1L0.6 5L0.7 3.6Z', '#dc2626'),
			solid(oval(1.3, 0.6, -1 + step, -2.8) + oval(1.3, 0.6, 1.5 - step, -2.8), '#fbdcc2'),
			solid('M-3.1 -0.8Q-3.2 3.1 -0.2 3.1Q2.7 3.1 2.8 -0.2Q2.8 -2.7 0.8 -2.7H-1.6Q-3.1 -2.6 -3.1 -0.8Z', '#fbdcc2'),
			solid(oval(1.6, 1.3, 3.1, -0.3), '#e8a87c'),
			line('M-0.4 1.9L0.8 1.7M1.7 1.8L2.6 1.6', '#1c1917', 0.6),
			line('M0.4 0.9V0.7M2 0.8V0.6', '#1c1917', 0.6),
			line('M-0.4 -0.5L-3.9 0.1M-0.4 -1.2L-3.8 -1.6', '#44403c', 0.3),
		],
	};
};

const shyGuy: Draw = (i) => {
	const hit = i.state === 3 || i.state === 4;
	return {
		flip: i.facing < 0, turn: hit ? i.frame * 14 : 6 * wave(i.frame, 60, i.id / 7), y: i.y + 1,
		shapes: [
			...(hit ? [] : [line(`M0 3.6V5.2M${r(-3.2 * wave(i.frame, 6))} 5.4H${r(3.2 * wave(i.frame, 6))}`, '#a1a1aa', 0.7)]),
			solid('M-3 -3.4Q-3.6 3.8 0 3.9Q3.6 3.8 3 -3.4Q0 -4.4 -3 -3.4Z', '#dc2626'),
			solid(oval(1.9, 2.1, 0.5, 1), '#fafafa'),
			flat(oval(0.42, 0.6, -0.2, 1.6) + oval(0.42, 0.6, 1.3, 1.6) + oval(0.4, 0.5, 0.55, 0.1), '#18181b'),
		],
	};
};

const illusion: Draw = (i) => ({ flip: i.facing < 0, y: i.y + 6, opacity: 0.25 + 0.45 * clamp((i.left ?? 2) / 4), shapes: [flat('M9 0Q4 6 -14 4.6Q-6 2.4 -20 0.6Q-6 -0.6 -16 -3.6Q4 -6 9 0Z', '#60a5fa', 0.7), flat('M7 0Q2 3.2 -9 2.2Q-2 0.6 -11 -1.4Q2 -3.2 7 0Z', '#dbeafe')] });

const DRAW: Record<number, Draw> = {
	0x06: bobOmb,
	0x07: saturn,
	// 2 in the hand, 3 thrown, 0 lies on the ground (its place is 7 above it).
	0x0c: (i) => ({ ...(i.state === 2 ? long(i, 4.5, 8, 55) : i.state === 3 ? spin(i, 16) : { x: i.x - 7, y: i.y - 6 }), shapes: [flat('M1 -1H15.6L16.6 0L15.6 1H1Z', '#f472b6', 0.55), flat('M1 -0.45H15.2V0.45H1Z', WHITE), solid('M-2.2 -0.7H1V0.7H-2.2Z', '#71717a')] }),
	0x30: (i) => ({ turn: i.dir, shapes: fireball(2.3, 6, i.frame, ORANGE) }),
	0x31: (i) => {
		const [a, b] = [['#dc2626', '#fafafa'], ['#2563eb', '#facc15'], ['#16a34a', '#fafafa'], ['#facc15', '#dc2626']][i.id % 4];
		return { ...spin(i, 17), shapes: [solid('M0 -1.35H1.4A1.35 1.35 0 0 1 1.4 1.35H0Z', a), as('light', solid('M0 -1.35H-1.4A1.35 1.35 0 0 0 -1.4 1.35H0Z', b)), flat('M-1.6 0.5H1.6V0.9H-1.6Z', WHITE, 0.5)] };
	},
	0x32: (i) => ({ ...along(i), y: i.y + 5, opacity: 0.25 + 0.75 * clamp((i.left ?? 14) / 14), shapes: [solid('M-1.6 -6.6Q5.4 0 -1.6 6.6Q1.4 0 -1.6 -6.6Z', '#7dd3fc'), flat('M-0.2 -4.4Q3.6 0 -0.2 4.4Q1.8 0 -0.2 -4.4Z', WHITE)] }),
	0x33: (i) => ({ ...long(i, 2, 5.5, swing(i, 10, 17, 150, -10)), shapes: [solid(box(-1, -0.5, 9, 1), WOOD), solid('M7.4 -3.9H12.4V3.9H7.4Z', '#d97706'), flat(box(7.4, -3.2, 1, 6.4) + box(11.4, -3.2, 1, 6.4), '#fbbf24')] }),
	0x34: (i) => ({ ...spin(i, 12), opacity: clamp((i.left ?? 20) / 12), shapes: [solid(star(5, 3.6, 0.5), YELLOW), flat(oval(0.35, 0.7, -0.7, 0.5) + oval(0.35, 0.7, 0.7, 0.5), '#1c1917')] }),
	0x36: laser(9, '#ef4444'),
	0x37: laser(11, '#3b82f6'),
	0x38: illusion,
	0x39: illusion,
	0x3a: bomb('#2f55c9'),
	0x3b: bomb('#2f55c9'),
	0x3c: boomerang(1.1, '#eab308'),
	0x3d: boomerang(0.95, '#eab308'),
	0x3e: chain(29, '#cbd5e1', hook),
	0x3f: chain(25, '#cbd5e1', hook),
	0x40: arrow(false),
	0x41: arrow(true),
	0x42: (i) => ({ turn: i.dir, shapes: [line(lightning(5, 1.4, i.frame, 1.6), YELLOW, 1.2), line(lightning(5, 1.4, i.frame, 1.6), WHITE, 0.4), flat(star(4, 1.7, 0.4, i.frame * 21, 5), '#f97316')] }),
	0x43: (i) => {
		const long = Math.min(1, (i.left ?? 60) / 25), up = 5 + 10 * long;
		return { y: i.y - 1.5, shapes: [solid(fire(9, up, 3, i.frame), ORANGE[0]), flat(fire(6, up * 0.68, 3, i.frame + 4), ORANGE[1]), flat(fire(3, up * 0.35, 2, i.frame + 8), WHITE, 0.8)] };
	},
	0x44: (i) => ({ size: i.state === 0 ? 0.6 + 0.9 * clamp(age(i, 119, 60) / 119) : 1.5, shapes: [flat(star(8, 5, 0.55, i.frame * 7), GREEN[0], 0.45), ...orb(2.4, '#22c55e', '#dcfce7', i.frame), line(sparks(5, 2.6, 5, i.frame), GREEN[1], 0.35)] }),
	0x4e: (i) => ({ shapes: [flat(dot(13 + wave(i.frame, 6)), '#22c55e', 0.35), solid(star(12, 11, 0.7, i.frame * 6), '#4ade80'), flat(star(9, 7.5, 0.7, -i.frame * 9), '#dcfce7'), flat(dot(3.6), WHITE)] }),
	0x45: (i) => ({ shapes: [flat(dot(3 + 0.4 * wave(i.frame, 6)), '#60a5fa', 0.5), line(sparks(6, 1.4, 4.4, i.frame), '#93c5fd', 0.7), solid(dot(1.8), '#3b82f6'), flat(dot(1.1), WHITE)] }),
	...Object.fromEntries([0x46, 0x47, 0x48, 0x49].map((kind, n) => [kind, ((i) => ({ shapes: [flat(dot(2.2 - n * 0.35), '#60a5fa', 0.55 - n * 0.08), line(sparks(4, 0.4, 3 - n * 0.4, i.frame + n), '#bfdbfe', 0.5), flat(dot(1 - n * 0.15), WHITE, 0.9)] })) as Draw])),
	0x4a: blaster('#ef4444'),
	0x4b: blaster('#3b82f6'),
	0x4c: bow(1),
	0x4d: bow(0.8),
	0x4f: needle,
	0x50: needles,
	0x51: thunder(60, '#facc15'),
	0x52: thunder(40, '#facc15'),
	0x53: cloth('#facc15'),
	0x54: cloth('#f8fafc'),
	0x55: smoke,
	0x56: thrownEgg,
	0x58: (i) => ({ ...spin(i, 18), shapes: [solid(star(5, 2.4, 0.5), YELLOW)] }),
	0x59: jolt(1.15),
	0x5a: joltPart(1.15),
	0x5b: jolt(1),
	0x5c: joltPart(1),
	0x5d: (i) => (i.state === 3 ? blast(age(i, 80, 5), 26, 6, ['#38bdf8', '#e0f2fe']) : { shapes: [flat(dot(2.4 + 0.4 * wave(i.frame, i.left != null && i.left < 20 ? 6 : 18)), '#38bdf8', 0.4), ...orb(1.7, '#0284c7', '#a5f3fc', i.frame)] }),
	0x5e: chargeShot,
	0x5f: missile,
	0x60: chain(38, '#38bdf8', (x) => flat(dot(1.3, x), '#e0f2fe'), 1),
	0x61: (i) => {
		const long = i.state === 0 ? 4 : i.state === 1 ? 22 * between(i.owner?.counter ?? 25, 16, 26) || 8 : i.state === 4 ? 9 : 26;
		return { ...held(i, 4, 9.5, 0, 1), shapes: [as('color', line(`M0 0${Array.from({ length: 16 }, (_, n) => `L${r((long * (n + 1)) / 16)} ${r(((n + 1) / 16) * 2.6 * wave(i.frame, 16, -n / 10))}`).join('')}`, '#cbd5e1', 0.7))] };
	},
	0x62: (i) => ({ shapes: [solid(star(10, 6.5, 0.65, i.frame * 9), '#f472b6'), flat(star(8, 4, 0.65, -i.frame * 9), '#fce7f3')] }),
	0x63: turnip,
	0x64: (i) => { const p = age(i, 28, 12) / 28, size = 1.4 + 2.6 * Math.sqrt(p); return { turn: i.dir, opacity: 1 - p ** 4, shapes: fireball(size, size * 2, i.frame + i.id * 3, ORANGE) }; },
	0x65: (i) => ({ ...long(i, 3, 6, swing(i, 18, 23, 140, -10)), shapes: [solid('M-0.4 -0.4H3L9 -1.1A1.1 1.1 0 0 1 9 1.1L3 0.4H-0.4Z', '#d6a35c'), flat(box(0, -0.42, 1.6, 0.84), '#b91c1c')] }),
	0x66: (i) => {
		// Up: once around over his head. Down: from behind him to the front along the ground.
		const c = i.owner?.counter ?? 20, string = way(i, 0, 1), [x, y] = string ? polar(string.far, string.turn) : action(i, 345, 346, 347) ? [-9 + 18 * between(c, 18, 34), -4.6] : polar(10, -20 + 200 * between(c, 6, 34));
		return { ...held(i, 1.5, 7), shapes: [as('color', line(`M0 0L${r(x)} ${r(y)}`, '#e2e8f0', 0.3)), solid(dot(1.9, x, y), '#dc2626'), flat(star(4, 1.5, 0.4, i.frame * 30, x, y), '#fecaca')] };
	},
	0x67: parasol,
	0x68: toad,
	0x69: (i) => ({ turn: i.dir, shapes: fireball(2, 5, i.frame, GREEN) }),
	0x6a: (i) => ({ ...(i.state === 1 ? { flip: i.facing < 0 } : spin(i, i.state === 3 ? 7 : 0)), opacity: i.left != null && i.left < 8 && i.state > 1 ? 0.5 : 1, shapes: [solid('M-2.6 -1.9L-1.8 1.9L1.4 2.4L2.7 0.4L2.1 -2Z', ICE), flat('M-1.8 1.9L-0.4 0.3L2.7 0.4L1.4 2.4Z', '#f0f9ff')] }),
	0x6b: (i) => { const p = age(i, 10, 4) / 11; return { turn: i.dir, opacity: 0.9 * (1 - p ** 3), shapes: [0, 1, 2].map((n) => as(n % 2 ? 'light' : 'color', flat(dot(1.2 + p * 1.8, (n - 1) * 2.2, (chance(i.id + n) - 0.5) * 3), n % 2 ? WHITE : ICE, 0.75))).concat(flat(star(6, 1.4, 0.35, i.frame * 12), WHITE)) }; },
	0x6c: (i) => { const size = i.state === 1 ? 2.4 : 1.2 + 1.4 * clamp(age(i, 64, 30) / 64); return { shapes: [flat(star(7, size * 1.9, 0.6, i.frame * 11), '#f97316', 0.6), ...orb(size, '#dc2626', '#fdba74', i.frame)] }; },
	0x6d: (i) => blast(age(i, 58, 6), 34, 8, ['#dc2626', '#fdba74']),
	0x6e: (i) => ({ turn: i.dir, shapes: [flat(oval(3, 1.1), '#a3e635', 0.5), solid(star(4, 1.9, 0.35, i.frame * 24), '#ecfccb')] }),
	0x6f: (i) => ({ turn: i.dir, shapes: [0, 1, 2, 3, 4].map((n) => flat(dot(0.7 + 0.5 * chance(n), (n - 2) * 1.8, 3 * (chance(n + i.id) - 0.5)), n % 2 ? '#fef08a' : '#facc15', 0.85)) }),
	0x70: shadowBall,
	0x71: (i) => { const o = i.owner, p = o?.partner; if (!o || !p) return null; const w = p.x - o.x, h = p.y - o.y; return { x: o.x, y: o.y + 5, shapes: [as('color', line(`M0 0Q${r(w / 2)} ${r(h / 2 - 3)} ${r(w)} ${r(h)}`, '#fde68a', 0.6))] }; },
	0x72: spray,
	0x73: manhole,
	0x74: torch,
	0x75: parachute,
	0x76: turtle,
	0x77: sparky,
	0x78: judge,
	0x7a: sausage,
	0x7c: rescue,
	0xd2: shyGuy,
};

/** What Kirby does with a copied hat is drawn like the original. */
const COPIES: Record<number, number> = { 0x82: 0x30, 0x83: 0x31, 0x84: 0x69, 0x85: 0x6a, 0x86: 0x68, 0x87: 0x6f, 0x88: 0x36, 0x89: 0x37, 0x8a: 0x4a, 0x8b: 0x4b, 0x8c: 0x40, 0x8d: 0x41, 0x8e: 0x4c, 0x8f: 0x4d, 0x90: 0x70, 0x91: 0x44, 0x92: 0x4e, 0x93: 0x59, 0x94: 0x5a, 0x95: 0x5b, 0x96: 0x5c, 0x97: 0x5e, 0x98: 0x4f, 0x99: 0x50, 0x9a: 0x64, 0x9b: 0x7a };

/** Null: nothing to see (a kind we don't draw, a chain still in the hand, an explosion that is over). */
export function itemArt(item: MinimalItem, { frame, owner }: ItemContext): Art | null {
	const kind = item.typeId ?? -1, draw = DRAW[COPIES[kind] ?? kind];
	if (!draw) return null;
	const x = item.positionX ?? 0, y = item.positionY ?? 0, vx = item.velocityX ?? 0, vy = item.velocityY ?? 0, facing = (item.facingDirection ?? 1) < 0 ? -1 : 1, still = Math.hypot(vx, vy) < 0.01;
	const drawing = draw({ state: item.state ?? 0, x, y, facing, still, dir: still ? (facing < 0 ? 180 : 0) : (Math.atan2(vy, vx) * 180) / Math.PI, left: item.expirationTimer ?? null, frame, charge: item.chargePower ?? 0, face: item.turnipFace ?? 0, id: Math.abs(item.spawnId ?? 0), owner });
	return drawing && { x, y, flip: false, turn: 0, size: 1, opacity: 1, ...drawing };
}
