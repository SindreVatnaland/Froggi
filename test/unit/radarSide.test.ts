import { isOffStage } from '../../frontend/src/lib/utils/gamePredicates';
import { nextRadarSide } from '../../frontend/src/lib/utils/radarSide';

const on = { offStage: false, side: 'left' as const };
const offLeft = { offStage: true, side: 'left' as const };
const offRight = { offStage: true, side: 'right' as const };

describe('nextRadarSide (Ultimate radar)', () => {
	it('appears on the side the fighter went off', () => {
		expect(nextRadarSide(null, [offRight, on])).toBe('right');
		expect(nextRadarSide(null, [on, offLeft])).toBe('left');
	});
	it('stays put while active — a second fighter off the other side never adds a second radar', () => {
		expect(nextRadarSide('right', [offRight, offLeft])).toBe('right');
		expect(nextRadarSide('right', [on, offLeft])).toBe('right'); // first one returned, other still off
	});
	it('stays on its side even if the fighter crosses under the stage', () => {
		expect(nextRadarSide('left', [offRight, on])).toBe('left');
	});
	it('hides when everyone is back, then re-picks the side next time', () => {
		expect(nextRadarSide('left', [on, on])).toBeNull();
		expect(nextRadarSide(null, [offRight, on])).toBe('right');
	});
});

describe('isOffStage', () => {
	const BATTLEFIELD = 31;
	const at = (positionX: number, positionY: number, actionStateId?: number) => ({ pre: { positionX, positionY }, post: { actionStateId } }) as any;

	it('is far out at a side, above or below, not just past the ledge', () => {
		expect([at(0, 0, 14), at(75, -5, 29), at(-160, 10, 38), at(160, 10, 38), at(0, -90, 29), at(0, 180, 38)].map((p) => isOffStage(p, BATTLEFIELD))).toEqual([false, false, true, true, true, true]);
	});
	it("is nobody who is KO'd, out of the game or back on the platform", () => {
		for (const state of [0, 2, 10, 11, 12, 13]) expect(isOffStage(at(250, 0, state), BATTLEFIELD)).toBe(false);
	});
	it('needs a player and a stage that Froggi knows', () => {
		expect(isOffStage(undefined, BATTLEFIELD)).toBe(false);
		expect(isOffStage(at(250, 0, 38), null)).toBe(false);
	});
});
