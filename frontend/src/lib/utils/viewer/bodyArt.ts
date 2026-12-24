/**
 * What a move does around the body, besides the pose: fire, lightning, a counter's flash, Fox's shine. One table by
 * character and action state; everything moves with the frames into that action. Items draw themselves (itemArt.ts).
 */
import { egg } from './itemArt';
import type { ViewerPlayerState } from './renderData';
import { characterNameByInternalId } from './ids';
import { as, between, box, chance, clamp, dot, fire, fireball, flat, line, oval, path, polar, r, solid, sparks, star, wave, type Art, type Drawing, type Shape } from './shapes';

export type BodyArt = Art & { behind: boolean };

interface Move {
	action: number;
	/** The action before this one, when it is known. */
	before: number | undefined;
	/** Frames into the action, from 0. */
	c: number;
	frame: number;
	/** Degrees the body points up from the way it faces (Fox's and Falco's flight). */
	rotation: number;
	/** How high its middle is. */
	middle: number;
}
/** Placed from the feet, +x is the way the character faces. `behind`: the body is drawn over it. */
type Draw = (m: Move) => (Drawing & { behind?: boolean }) | null;

const FIRE: [string, string] = ['#f97316', '#fde047'], DARK: [string, string] = ['#7e22ce', '#e879f9'], WHITE = '#ffffff';

/** Seen from one frame to another, coming and going over `soft` frames. */
const shown = (c: number, from: number, to: number, soft = 4) => between(c, from - 1, from + soft - 1) * (1 - between(c, to - soft, to));
const during = (from: number, to: number, draw: (m: Move, shown: number) => ReturnType<Draw>): Draw => (m) => { const o = shown(m.c, from, to); return o > 0 ? draw(m, o) : null; };
/** Little lights around a place, each with its own rhythm. */
const glitter = (n: number, width: number, height: number, frame: number, color: string, y = 0): Shape[] =>
	Array.from({ length: n }, (_, i) => { const p = (frame / 22 + chance(i)) % 1, round = Math.floor(frame / 22 + chance(i)); return flat(star(4, 1.7 * Math.sin(Math.PI * p), 0.28, 90, (chance(i * 7 + round) - 0.5) * width, y + (chance(i * 3 + round * 5) - 0.5) * height + p * 2), i % 2 ? WHITE : color); });

/** Falcon Punch and Warlock Punch: gathers at the fist behind him, then goes through with it. */
const punch = (hit: number, colors: [string, string]): Draw => ({ c, frame }) =>
	c < hit - 3
		? c < 14 ? null : { x: -5, y: 9, turn: 90, opacity: 0.9, shapes: fireball(0.8 + 1.8 * between(c, 14, hit - 3), 5, frame, colors) }
		: c < hit + 22 ? { x: 9 + 6 * between(c, hit - 3, hit + 2), y: 9.5, behind: true, opacity: 1 - between(c, hit + 12, hit + 22), shapes: fireball(4.6, 17, frame, colors) } : null;
/** Falcon Kick and Wizard's Foot: around the leg he flies with. */
const kick = (x: number, y: number, turn: number, from: number, colors: [string, string]): Draw => during(from, 60, ({ frame }, o) => ({ x, y, turn, opacity: o, behind: true, shapes: fireball(4.2, 17, frame, colors) }));
const uppercut = (colors: [string, string]): Draw => during(1, 20, ({ c, frame }, o) => ({ x: 6, y: 8 + 9 * between(c, 0, 9), turn: 75, opacity: o, shapes: fireball(2.8, 9, frame, colors) }));

/** Firefox and Fire Bird: burning in one place, then a comet. */
const charging: Draw = ({ c, frame }) => ({ behind: true, opacity: between(c, 0, 8), shapes: [solid(fire(15, 13 + 7 * between(c, 0, 40), 4, frame, 0, -2), FIRE[0]), flat(fire(10, 10 + 4 * between(c, 0, 40), 3, frame + 4, 0, -1), FIRE[1], 0.9)] });
const comet: Draw = ({ frame, rotation }) => { const [x, y] = polar(3, rotation - 90); return { x, y: 8 + y, turn: rotation, behind: true, shapes: fireball(6.8, 23, frame, FIRE) }; };

const SHINE = path([90, 30, -30, -90, -150, 150].map((a) => polar(7, a)));
const shine: Draw = ({ middle }) => ({ y: middle, shapes: [{ d: SHINE, fill: '#8abce9', opacity: 0.35 }, as('light', line(SHINE, '#8abce9', 1.8))] });

const counter = (color: string): Draw => during(3, 30, ({ c, frame, middle }, o) => ({ y: middle, opacity: o, shapes: [flat(dot(9 + 1.5 * wave(c, 12)), color, 0.25), line(dot(9 + 1.5 * wave(c, 12)), color, 0.7, 0.8), flat(star(4, 5, 0.18, c * 3, 4, 7), WHITE), line(sparks(4, 9, 11.5, frame), WHITE, 0.4)] }));
const countered = (color: string): Draw => during(1, 16, ({ c }, o) => ({ x: 9, y: 9, opacity: o, turn: -20, shapes: [solid(star(8, 4 + 6 * between(c, 0, 6), 0.35, 0), color), flat(star(8, 2 + 4 * between(c, 0, 6), 0.35, 22), WHITE)] }));
const gather = (color: string): Draw => ({ c, frame, middle }) => ({ y: middle, opacity: 0.8, shapes: glitter(4, 14, 12, c + frame * 0.5, color) });
/** Shield Breaker lets go: a flash at the tip of the sword. Roy's is an explosion. */
const stab: Draw = during(5, 20, ({ c }, o) => ({ x: 16, y: 5, opacity: o, shapes: [as('color', flat(`M-13 0L4 -1.6L9 0L4 1.6Z`, '#bae6fd', 0.8)), flat(star(4, 3 + 5 * between(c, 2, 7), 0.2, 45), WHITE)] }));
const eruption: Draw = during(3, 24, ({ c, frame }, o) => ({ x: 14, y: 8, opacity: o, shapes: [solid(star(10, 4 + 5 * between(c, 2, 8), 0.65, frame * 5), FIRE[0]), flat(star(8, 2.5 + 3.5 * between(c, 2, 8), 0.65, -frame * 7), FIRE[1])] }));

/** The bolt has hit Pikachu: it runs around the body. */
const struck: Draw = during(1, 20, ({ c, frame, middle }, o) => ({ y: middle, opacity: o, shapes: [flat(dot(8 + 6 * between(c, 0, 5)), '#facc15', 0.3), line(sparks(8, 4, 15, frame), '#facc15', 1.1), line(sparks(8, 4, 14, frame), WHITE, 0.4)] }));
const quick: Draw = ({ frame, middle }) => ({ y: middle, behind: true, shapes: [as('color', flat(dot(7), '#fde047', 0.35)), line(sparks(6, 5, 10, frame), '#facc15', 0.6)] });

/** Zelda and Sheik change into each other: a ring of light closes, and opens again as the other one. */
const vanishing: Draw = ({ c, frame, middle }) => { const p = between(c, 4, 40); return p ? { y: middle, opacity: 0.9, shapes: [flat(oval(9 * p, 12 * p), '#c4b5fd', 0.35 * p), line(oval(13 - 6 * p, 15 - 5 * p), '#a78bfa', 0.7, p), ...glitter(6, 18, 20, frame, '#c4b5fd')] } : null; };
const appearing: Draw = ({ c, frame, middle }) => { const p = between(c, 0, 24); return p < 1 ? { y: middle, opacity: 1 - p, shapes: [flat(oval(9, 12), '#c4b5fd', 0.4), line(oval(8 + 8 * p, 11 + 8 * p), '#a78bfa', 0.7), ...glitter(6, 18, 20, frame, '#c4b5fd')] } : null; };
const farore = (from: number, to: number): Draw => during(from, to, ({ frame, middle }, o) => ({ y: middle, opacity: o, shapes: [flat(oval(8, 11), '#4ade80', 0.25), ...glitter(7, 16, 20, frame, '#86efac')] }));
const crystal: Draw = during(4, 42, ({ c, middle }, o) => {
	const edge = (x: number) => `M0 13L${r(x)} 5V-5L0 -13`, turned = (n: number) => 10 * Math.cos((c / 24 + n / 6) * Math.PI);
	return { y: middle, opacity: o, shapes: [flat('M0 13L10 5V-5L0 -13L-10 -5V5Z', '#38bdf8', 0.35), line('M0 13L10 5V-5L0 -13L-10 -5V5Z', '#e0f2fe', 0.7), line([0, 1, 2, 3, 4, 5].map((n) => edge(turned(n))).join(''), '#7dd3fc', 0.4, 0.8)] };
});

/** Something small and thin, with a light core: one color alone is hard to see on a dark page. In its own colors nothing changes. */
const lit = (shape: Shape, core: Partial<Shape>): Shape[] => [shape, as('light', { ...shape, ...core })];

const thunderbolt: Draw = ({ c, frame, middle }) => c < 44 ? { y: middle, opacity: 1 - between(c, 34, 44), shapes: [flat(dot(8.5), '#60a5fa', 0.35), line(sparks(8, 4, 12, frame), '#93c5fd', 0.9), line(sparks(8, 4, 11, frame), WHITE, 0.35)] } : null;
const magnet: Draw = ({ frame, middle }) => ({ y: middle, shapes: [flat(dot(9), '#3b82f6', 0.25), ...[0, 1, 2].map((n) => { const p = 1 - ((frame + n * 8) % 24) / 24; return lit(line(dot(2 + 8 * p), n % 2 ? '#22c55e' : '#60a5fa', 0.6, 0.9 - 0.6 * p), { width: 0.25 }); }).flat()] });

const screw: Draw = during(3, 40, ({ frame, middle }, o) => ({ y: middle, opacity: o, shapes: [line(sparks(7, 6, 12, frame), '#facc15', 0.8), line(oval(11, 3 + wave(frame, 6)), '#fde68a', 0.5, 0.7)] }));
const confusion: Draw = during(11, 38, ({ c, frame, middle }, o) => ({ x: 11, y: middle, opacity: o, shapes: [flat(dot(6 + 0.6 * wave(frame, 8)), '#a855f7', 0.35), ...[0, 1, 2].map((n) => line(path(Array.from({ length: 9 }, (_, i) => polar(1 + i * 0.7, c * 16 + n * 120 + i * 26)), false), n ? '#d8b4fe' : WHITE, 0.6))] }));
const teleport = (from: number, to: number): Draw => during(from, to, ({ frame, middle }, o) => ({ y: middle, opacity: o, shapes: [flat(oval(7, 11), '#7e22ce', 0.3), ...glitter(6, 16, 20, frame, '#c084fc')] }));

const LETTER_Z = (x: number, y: number, size: number) => `M${r(x)} ${r(y + size)}h${r(size)}L${r(x)} ${r(y)}h${r(size)}`;
/** Three z's that rise one after the other. */
const asleep = (up: number, frame: number): Shape[] => [0, 1, 2].map((n) => { const p = (frame / 66 + n / 3) % 1; return lit(as('color', line(LETTER_Z(3 + p * 5 + 0.6 * wave(frame, 40, n / 3), up + p * 9, 1 + 1.6 * p), WHITE, 0.55, Math.sin(Math.PI * p))), { width: 0.25 }); }).flat();
const rest: Draw = ({ c, frame, middle }) => c < 10
	? { y: middle, behind: true, opacity: 1 - between(c, 5, 10), shapes: [solid(star(10, 6 + 5 * between(c, 0, 4), 0.55, 0), '#f472b6'), flat(star(8, 4 + 3 * between(c, 0, 4), 0.55, 20), WHITE)] }
	: { shapes: asleep(9, frame) };
const NOTE = (x: number, y: number) => dot(0.9, x, y) + box(x + 0.5, y, 0.4, 3.4) + `M${r(x + 0.5)} ${r(y + 3.4)}l1.8 -0.8v-0.9l-1.8 0.8Z`;
const singing: Draw = ({ frame }) => ({ shapes: [0, 1, 2, 3].map((n) => { const p = (frame / 56 + n / 4) % 1, [x, y] = polar(6 + 9 * p, 25 + n * 45); return lit(as('color', flat(NOTE(x, y + 6), ['#f9a8d4', '#93c5fd', '#fde047', '#86efac'][n], Math.sin(Math.PI * p))), { d: dot(0.55, x, y + 6) }); }).flat() });

/** The sword all the way around. */
const spinning: Draw = during(6, 62, ({ c, middle }, o) => ({ y: middle - 1, opacity: 0.9 * o, shapes: [0, 1].map((n) => { const a = c * 24 + n * 180, at = (d: number, k = 1): [number, number] => { const [x, y] = polar(14 * k, a - d); return [x, y * 0.26]; }; return as(n ? 'color' : 'light', flat(path([...[0, 25, 50, 75, 100].map((d) => at(d)), ...[75, 50, 25].map((d) => at(d, 0.55 + d / 260))]), n ? '#bae6fd' : WHITE, 0.75)); }) }));
const slash = (rising: boolean): Draw => ({ c, middle }) => { const o = shown(c, 1, 18, 5); return o > 0 ? { x: 7, y: middle + (rising ? 6 : -4), turn: rising ? 25 : -25, opacity: o, shapes: [solid('M-4 -10Q9 -4 2 11Q4 0 -4 -10Z', '#7dd3fc'), flat('M-1 -6Q6 -2 2 7Q3 0 -1 -6Z', WHITE)] } : null; };

/** Luigi's missile goes off by itself one time in eight. */
const missile: Draw = ({ action, before, frame, c }) =>
	[348, 354].includes(action) || (before !== undefined && [348, 354].includes(before))
		? { x: -4, y: 5, behind: true, shapes: fireball(5, 20, frame, FIRE) }
		: { x: -9, y: 5, behind: true, shapes: [0, 1, 2].map((n) => { const p = ((c + n * 4) % 12) / 12; return flat(dot(1.4 + 1.6 * p, -8 * p, (chance(n) - 0.5) * 4), '#e7e5e4', 0.6 * (1 - p)); }) };
const coins: Draw = during(3, 26, ({ c }, o) => ({ x: 5, opacity: o, shapes: [0, 1, 2].map((n) => { const p = ((c + n * 5) % 15) / 15; return solid(oval(0.35 + 1.1 * Math.abs(wave(c, 12, n / 3)), 1.5, n * 1.6 - 1, 15 + 7 * p - 5 * p * p), '#facc15'); }) }));
const float: Draw = ({ frame }) => ({ behind: true, opacity: 0.6, shapes: glitter(4, 11, 3, frame, '#f9a8d4', -1) });

const inEgg = (size: number): Draw => ({ c }) => ({ y: size, turn: 5 * wave(c, 16), shapes: egg(size) });
/** Yoshi's Egg Roll. */
const rolling: Draw = ({ frame }) => ({ y: 7, turn: -frame * 13, shapes: egg(7) });
const stone: Draw = ({ middle }) => ({ y: middle, shapes: [solid('M-7 -6L-8 1L-5 6L1 7.5L6 5.5L8 0L7 -6Z', '#78716c'), as('light', flat('M-5 1L-4 5L0.5 6.3L3 4L-1 2Z', '#a8a29e'))] });
const frozen: Draw = ({ middle }) => ({ y: middle, shapes: [{ ...solid('M-7 -9L-8 6L-3 10.5L5 9.5L8.5 3L7 -9Z', '#bae6fd'), opacity: 0.6 }, flat('M-5 4L-2 8L0 7.4L-4 0Z', WHITE, 0.7)] });
/** Stars around the head of somebody whose shield broke. */
const dizzy: Draw = ({ frame, middle }) => ({ y: middle * 2, shapes: [0, 1, 2].map((n) => { const [x, y] = polar(5.5, frame * 6 + n * 120); return lit(solid(star(5, 1.3, 0.5, 90, x, y * 0.28), '#facc15'), { d: star(5, 0.8, 0.5, 90, x, y * 0.28), stroke: undefined }); }).flat() });

type Moves = [actions: number[], draw: Draw][];
const SPACE_ANIMALS: Moves = [[[353, 354], charging], [[355, 356], comet], [[360, 361, 362, 364, 365, 366, 367, 369], shine]];
const FENCER = (guard: string, breaker: Draw, tint: string): Moves => [[[369, 371], counter(guard)], [[370, 372], countered(guard)], [[342, 346], gather(tint)], [[343, 344, 347, 348], breaker]];
const MOUSE: Moves = [[[362, 366], struck], [[354, 357], quick]];
const PLUMBER: Moves = [[[347, 348], coins]];
const HERO: Moves = [[[356, 357], spinning]];
const BY_CHARACTER: Record<string, Moves> = {
	'Captain Falcon': [[[347, 348], punch(53, FIRE)], [[350, 352], uppercut(FIRE)], [[357], kick(9, 5, 0, 13, FIRE)], [[359], kick(6, 0, -42, 13, FIRE)]],
	Ganondorf: [[[347, 348], punch(71, DARK)], [[350, 352], uppercut(DARK)], [[357], kick(9, 5, 0, 13, DARK)], [[359], kick(6, 0, -42, 13, DARK)]],
	Fox: SPACE_ANIMALS,
	Falco: SPACE_ANIMALS,
	Marth: FENCER('#93c5fd', stab, '#93c5fd'),
	Roy: FENCER('#fb923c', eruption, '#fb923c'),
	Pikachu: MOUSE,
	Pichu: MOUSE,
	Zelda: [[[341, 342], crystal], [[349, 352], farore(10, 36)], [[351, 354], farore(1, 18)], [[355, 357], vanishing], [[356, 358], appearing]],
	Sheik: [[[361, 363], vanishing], [[362, 364], appearing]],
	Ness: [[[361, 365], thunderbolt], [[368, 369, 373, 374], magnet]],
	Samus: [[[353, 354], screw]],
	Mewtwo: [[[351, 352], confusion], [[353, 356], teleport(1, 12)], [[355, 358], teleport(1, 14)]],
	Jigglypuff: [[[369, 370, 371, 372], rest], [[365, 366, 367, 368], singing]],
	Mario: PLUMBER,
	'Dr. Mario': PLUMBER,
	Luigi: [[[347, 348, 351, 353, 354], missile]],
	Link: HERO,
	'Young Link': HERO,
	Kirby: [[[386, 390], slash(true)], [[387, 391], slash(false)], [[394, 397], stone]],
	// His shield is an egg.
	Yoshi: [[[341, 342, 344], inEgg(8.5)], [[357, 358, 361, 362], rolling]],
	Peach: [[[341, 344, 345, 346, 347, 348], float]],
};
/** What happens to anybody: eaten by Yoshi, frozen, put to sleep, dizzy. */
const ANYBODY: Moves = [[[277, 332], inEgg(7)], [[325], frozen], [[297, 298], ({ frame, middle }) => ({ shapes: asleep(middle * 1.5, frame) })], [[211], dizzy]];
const index = (moves: Moves) => new Map(moves.flatMap(([actions, draw]) => actions.map((a) => [a, draw] as const)));
const anybody = index(ANYBODY), byCharacter = Object.fromEntries(Object.entries(BY_CHARACTER).map(([name, moves]) => [name, index(moves)]));

export function bodyArt(state: ViewerPlayerState, { facing, middle, rotation, before }: { facing: number; middle: number; rotation: number; before?: number }): BodyArt | null {
	const draw = byCharacter[characterNameByInternalId[state.internalCharacterId]]?.get(state.actionStateId) ?? anybody.get(state.actionStateId);
	const drawn = draw?.({ action: state.actionStateId, before, c: Math.max(0, state.actionStateFrameCounter), frame: state.frameNumber, rotation, middle });
	if (!drawn) return null;
	const { x = 0, y = 0, turn = 0, size = 1, opacity = 1, behind = false, shapes } = drawn;
	return { x: state.xPosition + x * facing, y: state.yPosition + y, flip: facing < 0, turn, size, opacity: clamp(opacity), behind, shapes };
}
