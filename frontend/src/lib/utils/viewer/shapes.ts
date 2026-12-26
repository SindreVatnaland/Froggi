/**
 * The simple shapes the game view draws besides the characters: items (itemArt.ts) and what a move does to the
 * body (bodyArt.ts). Distances are the game's own (a character is about 15 tall) and y goes up.
 * Everything that moves takes a number (the frame, an age): the same frame always looks the same.
 */
export interface Shape {
	d: string;
	fill?: string;
	stroke?: string;
	width?: number;
	opacity?: number;
	/** In a player's color (`inColor`), where its own color doesn't say it (`as`). */
	tone?: Tone;
}
/** Where it is drawn, mirrored (`flip`), turned (degrees, counterclockwise) and sized, with its shapes from back to front. */
export interface Art {
	x: number;
	y: number;
	flip: boolean;
	turn: number;
	size: number;
	opacity: number;
	shapes: Shape[];
}
export type Drawing = Partial<Omit<Art, 'shapes'>> & { shapes: Shape[] };
export const artTransform = (a: Art) => `translate(${r(a.x)} ${r(a.y)}) scale(${r(a.flip ? -a.size : a.size)} ${r(a.size)}) rotate(${r(a.turn)})`;

export const r = (n: number) => Math.round(n * 100) / 100;
export const clamp = (n: number, low = 0, high = 1) => Math.min(high, Math.max(low, n));
/** −1 to 1, once around in `period` frames. */
export const wave = (frame: number, period: number, start = 0) => Math.sin((frame / period + start) * 2 * Math.PI);
/** 0 before `from`, 1 after `to`, and evenly in between. */
export const between = (n: number, from: number, to: number) => clamp((n - from) / (to - from));
/** A number from 0 to 1 that looks like chance, and is always the same for the same n. */
export const chance = (n: number) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

/** One player's color in three tones: light for what glows, the color itself, dark for lines. */
export type Tone = 'light' | 'color' | 'dark';
/** What nobody owns. */
export const NOBODY = '#9ca3af';
const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toward = (hex: string, end: number, part: number) => `#${channels(hex).map((c) => Math.round(c + (end - c) * part).toString(16).padStart(2, '0')).join('')}`;
export const tones = (color: string): Record<Tone, string> => ({ light: toward(color, 255, 0.72), color, dark: toward(color, 0, 0.72) });
/** 0 (black) to 1 (white), as the eye sees it. */
const lightness = (hex: string) => { const [red, green, blue] = channels(hex); return (0.299 * red + 0.587 * green + 0.114 * blue) / 255; };
const painted = new Map<string, string>();
const paint = (own: string, color: string, tone?: Tone) => {
	const key = own + color + (tone ?? '');
	if (!painted.has(key)) painted.set(key, tones(color)[tone ?? (own === color ? 'color' : lightness(own) > 0.8 ? 'light' : lightness(own) < 0.25 ? 'dark' : 'color')]);
	return painted.get(key)!;
};
/** A drawing in one player's color: what is light in it gets the light tone, what is dark the dark one, all the rest the color. */
export const inColor = (shapes: Shape[], color: string): Shape[] =>
	shapes.map(({ fill = 'none', stroke, tone, ...shape }) => ({ ...shape, fill: fill === 'none' ? fill : paint(fill, color, tone), stroke: stroke && paint(stroke, color, fill === 'none' ? tone : undefined) }));

const EDGE = '#141414';
export const solid = (d: string, fill: string, opacity?: number): Shape => ({ d, fill, stroke: EDGE, width: 0.3, opacity });
export const flat = (d: string, fill: string, opacity?: number): Shape => ({ d, fill, opacity });
export const line = (d: string, stroke: string, width: number, opacity?: number): Shape => ({ d, fill: 'none', stroke, width, opacity });
/** In a player's color this one is light, dark or the color itself, whatever its own color is. */
export const as = (tone: Tone, shape: Shape): Shape => ({ ...shape, tone });

export type Point = [number, number];
export const polar = (radius: number, degrees: number): Point => [radius * Math.cos((degrees * Math.PI) / 180), radius * Math.sin((degrees * Math.PI) / 180)];
export const path = (points: Point[], close = true) => `M${points.map(([x, y]) => `${r(x)} ${r(y)}`).join('L')}${close ? 'Z' : ''}`;
export const oval = (rx: number, ry: number, x = 0, y = 0) => `M${r(x - rx)} ${r(y)}a${r(rx)} ${r(ry)} 0 1 0 ${r(2 * rx)} 0a${r(rx)} ${r(ry)} 0 1 0 ${r(-2 * rx)} 0Z`;
export const dot = (radius: number, x = 0, y = 0) => oval(radius, radius, x, y);
export const box = (x: number, y: number, width: number, height: number) => `M${r(x)} ${r(y)}h${r(width)}v${r(height)}h${r(-width)}Z`;
/** A star with `n` tips; `inner` = how far in it goes between them (0 to 1). */
export const star = (n: number, radius: number, inner: number, turn = 90, x = 0, y = 0) =>
	path(Array.from({ length: n * 2 }, (_, i) => polar(i % 2 ? radius * inner : radius, turn + (i * 180) / n)).map(([a, b]) => [a + x, b + y]));

/** A flame's outline: round in front (+x), its tail behind, licking up and down. */
export const flame = (radius: number, length: number, frame: number, x = 0) => {
	const tip = radius * 0.7 * wave(frame, 7), long = length * (1 + 0.18 * wave(frame, 5, 0.3));
	return `M${r(x)} ${r(-radius)}A${r(radius)} ${r(radius)} 0 0 1 ${r(x)} ${r(radius)}Q${r(x - long * 0.45)} ${r(radius * 0.95 + tip * 0.3)} ${r(x - long)} ${r(tip)}Q${r(x - long * 0.45)} ${r(-radius * 0.95 + tip * 0.3)} ${r(x)} ${r(-radius)}Z`;
};
/** A flame that flies: outer color, inner color. */
export const fireball = (radius: number, length: number, frame: number, [outer, inner]: [string, string]): Shape[] => [
	solid(flame(radius, length, frame), outer),
	as('light', flat(flame(radius * 0.58, length * 0.55, frame + 2), inner)),
];
/** Fire standing on the ground or on a body: `n` tongues side by side, up to `height`. */
export const fire = (width: number, height: number, n: number, frame: number, x = 0, y = 0) => {
	const step = width / n, top = (i: number) => height * (0.55 + 0.45 * Math.sin((Math.PI * (i + 0.5)) / n)) * (0.82 + 0.18 * wave(frame, 9, chance(i)));
	const tongue = (i: number) => {
		const left = x - width / 2 + i * step, tip = left + step * (0.5 + 0.22 * wave(frame, 11, chance(i + 9)));
		return `Q${r(left - step * 0.1)} ${r(y + top(i) * 0.55)} ${r(tip)} ${r(y + top(i))}Q${r(left + step * 1.1)} ${r(y + top(i) * 0.5)} ${r(left + step)} ${r(y + (i === n - 1 ? 0 : height * 0.22))}`;
	};
	return `M${r(x - width / 2)} ${r(y)}${Array.from({ length: n }, (_, i) => tongue(i)).join('')}Z`;
};
/** A jagged line from (0, 0) to (length, 0); another one every two frames. */
export const lightning = (length: number, swing: number, frame: number, step = 5) => {
	const n = Math.max(2, Math.round(length / step)), seed = Math.floor(frame / 2) * 31;
	return path(Array.from({ length: n + 1 }, (_, i) => [(length * i) / n, i && i < n ? (chance(seed + i) - 0.5) * 2 * swing : 0] as Point), false);
};
/** Sparks around a middle: `n` short jagged lines from `from` to `to`, others every two frames. */
export const sparks = (n: number, from: number, to: number, frame: number) => {
	const seed = Math.floor(frame / 2) * 17;
	return Array.from({ length: n }, (_, i) => { const a = (360 * (i + chance(seed + i))) / n; const at = (p: number) => from + (to - from) * p; return path([polar(at(0), a), polar(at(0.4), a + 13), polar(at(0.6), a - 9), polar(at(1), a + 5)], false); }).join('');
};
/** An explosion: jumps to its size, then smoke, and it is gone after `life` frames (null). */
export const blast = (age: number, life: number, radius: number, [outer, inner]: [string, string]): Drawing | null => {
	const p = age / life;
	if (p >= 1) return null;
	const size = radius * (1 - 0.65 * (1 - clamp(p)) ** 8), burning = 1 - between(p, 0.3, 0.75);
	return {
		opacity: 1 - clamp(p) ** 3,
		shapes: [
			...[0, 1, 2, 3, 4, 5].map((i) => { const [x, y] = polar(size * (0.35 + 0.3 * p), i * 60 + 20); return flat(dot(size * (0.42 - 0.2 * p), x, y + p * 3), '#57534e', 0.55 * between(p, 0.1, 0.5)); }),
			...(burning > 0 ? [solid(star(11, size, 0.68, age * 2), outer, burning), as('light', flat(star(9, size * 0.66, 0.7, -age * 3), inner, burning)), flat(dot(size * 0.34 * burning), '#ffffff', burning)] : []),
		],
	};
};
