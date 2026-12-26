import fs from 'fs';
import { strFromU8, unzipSync } from 'fflate';

/**
 * Peach's dress was once drawn without half of its cloth: threads and loose triangles under her, a fan with holes as she
 * floats, a cone over her head in the taunts (user, 2026-12-26: "Some floating frames of peach is bad").
 */
type Loop = [number, number][];
const files = unzipSync(fs.readFileSync('frontend/static/animations/peach.zip'));
const drawings = (name: string): string[] => JSON.parse(strFromU8(files[`${name}.json`]));

/** The closed lines of a drawing. Large letters: a place, small ones: the way there. */
function loops(path: string): Loop[] {
	const out: Loop[] = [];
	let [x, y] = [0, 0];
	for (const [, letter, rest] of path.matchAll(/([MLHV])([^MLHVZ]*)/gi)) {
		const kind = letter.toLowerCase(), n = (rest.match(/-?(\d+\.?\d*|\.\d+)/g) ?? []).map(Number);
		if (kind === 'm') out.push([]);
		for (let i = 0; i < n.length; i++) {
			if (letter !== kind) [x, y] = [kind === 'v' ? x : 0, kind === 'h' ? y : 0];
			if (kind !== 'v') x += n[i];
			if (kind !== 'h') y += n[kind === 'v' ? i : ++i];
			out[out.length - 1].push([x, y]);
		}
	}
	return out;
}
const area = (loop: Loop) => loop.reduce((sum, [x, y], i) => sum + (loop.at(i - 1)![0] * y - x * loop.at(i - 1)![1]) / 2, 0);

/** Where the lines cross one height, from left to right, and which way they go there. The way so far is not 0 = filled. */
const cuts = (all: Loop[], at: number) => all.flatMap((loop) => loop.flatMap(([x, y], i) => {
	const [px, py] = loop.at(i - 1)!;
	return py <= at === y <= at ? [] : [{ x: px + ((at - py) * (x - px)) / (y - py), way: y > py ? 1 : -1 }];
})).sort((a, b) => a.x - b.x);
const filled = (all: Loop[], [x, y]: Loop[number]) => cuts(all, y).reduce((way, cut) => (cut.x < x ? way + cut.way : way), 0) !== 0;

/** Pieces beside the body. Smaller than 3 can't be seen. */
function crumbs(all: Loop[]): number {
	const areas = all.map(area), body = areas.reduce((a, b) => (Math.abs(b) > Math.abs(a) ? b : a), 0);
	return all.filter((loop, i) => areas[i] !== body && areas[i] * body > 0 && Math.abs(areas[i]) > 3 && loop.every((point) => !filled(all.filter((other) => other !== loop), point))).length;
}
/** How much is filled between the left and the right edge of the lower body. */
function dress(all: Loop[]): number {
	const ys = all.flat().map(([, y]) => y), top = Math.min(...ys), high = Math.max(...ys) - top;
	let [full, wide] = [0, 0];
	for (let row = 0; row < 12; row++) {
		let way = 0;
		cuts(all, top + high * (0.55 + row * 0.035) + 0.013).forEach((cut, i, line) => {
			if (i) wide += cut.x - line[i - 1].x;
			if (way) full += cut.x - line[i - 1].x;
			way += cut.way;
		});
	}
	return full / wide;
}
/** The frames of an animation that are drawn anew ("frame3" = the same as frame 3). */
const frames = (name: string) => drawings(name).flatMap((path, i) => (path.startsWith('frame') ? [] : [{ i, all: loops(path) }]));

describe('Peach in the game view', () => {
	it('is one piece in every drawing', () => {
		const torn = Object.keys(files).map((file) => file.replace('.json', '')).flatMap((name) => frames(name).flatMap(({ i, all }) => (crumbs(all) ? [`${name} ${i}`] : [])));
		expect(torn).toEqual([]);
	});

	it.each([['Fuwafuwa', 0.95], ['FallF', 0.95], ['FallB', 0.95], ['AppealL', 0.95], ['AppealR', 0.95], ['Wait1', 0.95], ['AttackAirB', 0.9], ['AttackAirLw', 0.9], ['AttackAirN', 0.75], ['AttackAirF', 0.75]])('wears a closed dress in %s', (name, least) => {
		expect(frames(name).flatMap(({ i, all }) => (dress(all) < least ? [`${i}: ${dress(all).toFixed(2)}`] : []))).toEqual([]);
	});
});
