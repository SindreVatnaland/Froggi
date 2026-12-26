import fs from 'fs';
import ts from 'typescript';
import { svelteRuntime } from './helpers/svelteRuntime';
import { InGameState } from '../../frontend/src/lib/models/enum';
import { KO_FRAMES, koArt, koKind, koPlacement, STAR_END_SCALE, STAR_FRAMES, STAR_SPIN, STAR_START_SCALE, starEnd, starFlight, type KoKind } from '../../frontend/src/lib/utils/viewer/koEffects';
import { begun, follow, toViewerState, type Seen } from '../../frontend/src/lib/utils/viewer/renderData';
import { inColor } from '../../frontend/src/lib/utils/viewer/shapes';

const view = { xMin: -200, xMax: 200, yMin: -150, yMax: 150 };

describe('KO effects (live viewer)', () => {
	it('side / bottom / top-explosion KOs blast, star KOs are a star, flying into the screen has no effect', () => {
		expect([0, 1, 2, 3].map(koKind)).toEqual(['blast', 'blast', 'blast', 'blast']);
		expect([4, 5].map(koKind)).toEqual(['star', 'star']);
		expect([6, 7, 8, 9, 10, 11, 14, -1, null].map(koKind)).toEqual([null, null, null, null, null, null, null, null, null]);
	});

	it('a KO begins when a player ENTERS a dead state: once, on the same frame live and in a replay, not when first seen dead', () => {
		// A star KO's counter starts over again and again: that isn't a new KO.
		const game = [[14, 3], [14, 4], [4, 0], [4, 5], [4, 1], [4, 6], [4, 0], [12, 0]].map(([actionStateId, actionStateCounter], frame) => toViewerState({ playerIndex: 0, actionStateId, actionStateCounter }, undefined, frame));
		const live = (states: typeof game) => {
			let seen: Seen | undefined;
			return states.map((state) => begun(state, { since: (seen = follow(seen, state)) }));
		};
		const replay = game.map((state) => begun(state, { getStateOnFrame: (_, frame) => game[frame] }));
		for (const kos of [live(game), replay]) expect(kos.slice(2, 7).map(({ start, before }) => [start.frameNumber, before])).toEqual(Array(5).fill([2, 14]));
		expect(live(game.slice(3))[2]).toMatchObject({ before: undefined }); // opened in the middle of it
		expect(live([...game.slice(0, 6), game[3]])[6]).toMatchObject({ start: { frameNumber: 2 }, before: 14 }); // a frame came again, corrected (online)
	});

	it('is the same picture on the same frame, flat, in one color, and over before the player is back', () => {
		for (const kind of ['blast', 'star'] as KoKind[]) {
			for (let age = 0; age < KO_FRAMES[kind]; age++) {
				const art = koArt(kind, age);
				expect(art).toEqual(koArt(kind, age));
				expect(art.length).toBeGreaterThanOrEqual(2);
				expect(art.length).toBeLessThanOrEqual(3);
				expect(JSON.stringify(art)).not.toMatch(/NaN|Infinity|opacity/);
				expect(new Set(inColor(art, '#1d4ed8').flatMap(({ fill, stroke }) => [fill, stroke]).filter((c) => c && c !== 'none')).size).toBe(art.length);
			}
			expect([...koArt(kind, -1), ...koArt(kind, KO_FRAMES[kind]), ...koArt(kind, 999)]).toEqual([]);
		}
		// Melee keeps a player away for 60 frames after a blast and 176 after a star KO.
		expect(KO_FRAMES.blast).toBeLessThan(60);
		expect(STAR_FRAMES + KO_FRAMES.star).toBeLessThan(176);
	});

	it('the KO that ends a game is seen: live pages keep its last picture until the longest one is done, also one that waited half a second for a frame', () => {
		const { derived, writable } = svelteRuntime.store, gameState = writable(InGameState.Inactive), shown: boolean[] = [];
		const lines = fs.readFileSync('frontend/src/lib/utils/store.svelte', 'utf8').match(/gameShown = (derived[\s\S]*?^\t}, false\));/m)![1]; // as they stand in the file
		jest.useFakeTimers();
		const stop = new Function('derived', 'gameState', 'InGameState', `return ${ts.transpile(lines, { target: ts.ScriptTarget.ES2020 })}`)(derived, gameState, InGameState).subscribe((now: boolean) => shown.push(now));
		const after = (state: InGameState, ms = 0) => { gameState.set(state); jest.advanceTimersByTime(ms); return shown.at(-1); };
		const longest = 500 + (Math.max(...Object.values(KO_FRAMES)) * 1000) / 60;
		expect([after(InGameState.Inactive), after(InGameState.Running), after(InGameState.Paused, 60_000)]).toEqual([false, true, true]);
		for (const end of [InGameState.End, InGameState.Time, InGameState.Tie]) expect([after(InGameState.Running), after(end, longest), after(end, 1000)]).toEqual([true, true, false]);
		expect([after(InGameState.Running), after(InGameState.End, 100), after(InGameState.Running, 60_000)]).toEqual([true, true, true]); // the next game began at once
		expect(after(InGameState.Inactive)).toBe(false);
		stop();
		jest.useRealTimers();
	});

	it('blasts appear where the player left (inside the blast zone), aimed by the death state', () => {
		const blast = { xMin: -246, xMax: 246, yMin: -140, yMax: 188 }; // Final Destination
		const at = (state: number, x: number, y: number) => koPlacement({ actionStateId: state, x, y, kind: 'blast' }, view, blast, 0);
		expect(at(1, -244, 40)).toEqual({ x: -244, y: 40, angle: 0 }); // DeadLeft → points right
		expect(at(2, 260, 100)).toEqual({ x: 246, y: 100, angle: 180 }); // DeadRight, kept inside the zone
		expect(at(0, -40, -139)).toEqual({ x: -40, y: -139, angle: 90 }); // DeadDown → points up
		expect(at(3, 10, 187)).toEqual({ x: 10, y: 187, angle: -90 }); // DeadUp (explodes off the top) → points down
		// From a corner it would pass above, below or beside the picture, and nobody would see it: along the picture's edge.
		expect(at(2, 260, 500)).toEqual({ x: 246, y: 150, angle: 180 });
		expect(at(1, -244, -138)).toEqual({ x: -244, y: -138, angle: 0 }); // that one is in the picture
		expect(at(0, 230, -139)).toEqual({ x: 200, y: -139, angle: 90 });
		// The radar shows the whole stage: a corner stays a corner.
		expect(koPlacement({ actionStateId: 2, x: 260, y: 500, kind: 'blast' }, { xMin: -300, xMax: 300, yMin: -230, yMax: 230 }, blast)).toEqual({ x: 246, y: 188, angle: 180 });
		// no blast zone data: kept inside the view
		expect(koPlacement({ actionStateId: 1, x: -999, y: 0, kind: 'blast' }, view, null, 0)).toEqual({ x: -200, y: 0, angle: 0 });
	});

	it('star KOs: the player shrinks into the background, then twinkles where they ended up (kept in view)', () => {
		// Fast at first, slowing to a stop at the end point; shrinking and spinning.
		const start = { x: 10, y: 160 };
		const end = { x: 0, y: 100 };
		const at = (t: number) => starFlight(start, end, t);
		expect(at(0)).toEqual({ x: 10, y: 160, scale: STAR_START_SCALE, angle: 0 }); // already far into the background
		expect(at(STAR_FRAMES / 2).y).toBeCloseTo(160 - 60 * 0.75); // 75 % of the way at half time
		expect(at(STAR_FRAMES / 2).scale).toBeCloseTo(STAR_START_SCALE + (STAR_END_SCALE - STAR_START_SCALE) * 0.75);
		expect(at(STAR_FRAMES / 2).angle).toBeCloseTo(STAR_SPIN / 2); // the spin keeps one speed
		expect(at(STAR_FRAMES)).toMatchObject({ x: 0, y: 100, angle: STAR_SPIN });
		expect(at(STAR_FRAMES).scale).toBeCloseTo(STAR_END_SCALE);
		expect(starFlight(start, end, 10, -1).angle).toBeLessThan(0); // facing left spins the other way

		// Where it ends: toward the middle (at most 30° from straight down), in the top 30 % of the off-stage zone
		// above its middle — whatever the start.
		const zone = { xMin: -150, xMax: 150, yMin: -80, yMax: 120 }; // middle (0, 20); top 30 % = 80…120
		const right = starEnd({ x: 90, y: 200 }, zone);
		expect(right.y).toBeCloseTo(20 + 100 * 0.85);
		expect(right.x).toBeCloseTo(90 - (200 - right.y) * Math.tan(Math.PI / 6)); // 30° toward the middle
		expect(starEnd({ x: -5, y: 200 }, zone).x).toBe(0); // never past the middle
		expect(starEnd({ x: 400, y: 200 }, zone).x).toBe(150); // kept inside the zone
		expect(koPlacement({ actionStateId: 4, x: 30, y: 71, kind: 'star' }, view, null, 0)).toEqual({ x: 30, y: 71, angle: 0 });
		expect(koPlacement({ actionStateId: 4, x: 500, y: 300, kind: 'star' }, view, null, 0)).toEqual({ x: 200, y: 150, angle: 0 });
	});
});
