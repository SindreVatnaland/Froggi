import fs from 'fs';
import { SlippiGame } from '@slippi/slippi-js/node';
import { strFromU8, unzipSync } from 'fflate';
import type { Hands } from '../../frontend/src/lib/utils/viewer/animationCache';
import { itemArt, type ItemOwner } from '../../frontend/src/lib/utils/viewer/itemArt';
import { bodyArt } from '../../frontend/src/lib/utils/viewer/bodyArt';
import { actionMapByInternalId } from '../../frontend/src/lib/utils/viewer/characters';
import { actionNameById, characterNameByInternalId } from '../../frontend/src/lib/utils/viewer/ids';
import { computeRenderData, countNeedles, follow, getPlayerColor, itemOwner, ownerColor, thrownBy, toViewerState, type MinimalItem, type Needles, type Seen } from '../../frontend/src/lib/utils/viewer/renderData';
import { stageLine } from '../../frontend/src/lib/utils/viewer/stageLine';
import { inColor, NOBODY, tones, type Shape } from '../../frontend/src/lib/utils/viewer/shapes';
import { scoreByPort } from '../../frontend/src/lib/utils/sides';
import { TEAM_COLORS } from '../../frontend/src/lib/utils/teams';

/** Every kind and state seen in 106 real games (and Kirby's copies, and what Peach pulls). */
const SEEN: Record<number, number[]> = {
	0x06: [2, 4, 5, 7, 9, 11], 0x07: [1, 2, 3, 4, 5], 0x0c: [0, 2, 3],
	0x30: [0], 0x31: [0], 0x32: [0], 0x33: [0], 0x34: [0], 0x36: [0, 1], 0x37: [0, 1], 0x38: [1, 2], 0x39: [0, 1, 2], 0x3a: [0, 2, 3, 4, 5], 0x3b: [0, 2, 3, 4, 5], 0x3c: [0, 1, 2, 3], 0x3d: [0, 1, 2, 3],
	0x3e: [0, 1, 3, 4, 5, 6, 7, 8], 0x3f: [0, 1, 3, 4, 5, 6, 7, 8], 0x40: [0, 1, 4], 0x41: [0, 1, 4], 0x42: [0], 0x43: [0], 0x44: [0, 1, 2], 0x45: [0], 0x46: [0], 0x47: [0], 0x48: [0], 0x49: [0],
	0x4a: [0, 1, 2, 3, 4, 5, 6, 7], 0x4b: [0, 1, 2, 3, 4, 5, 6, 7, 8], 0x4c: [0, 1, 2, 3, 5], 0x4d: [0, 1, 2, 3, 5], 0x4e: [0], 0x4f: [0, 1, 2, 4], 0x50: [0], 0x51: [0, 1, 2], 0x52: [0, 1, 2], 0x53: [0], 0x54: [0], 0x55: [0], 0x56: [0, 1, 2],
	0x58: [0], 0x59: [0, 1], 0x5a: [0], 0x5b: [0, 1], 0x5c: [0], 0x5d: [0, 1, 3], 0x5e: [0, 1, 8], 0x5f: [0, 1, 2, 3], 0x60: [0, 1, 3, 4, 6, 7, 8], 0x61: [0, 1, 3, 4], 0x62: [0], 0x63: [0, 1, 2, 3, 4], 0x64: [0], 0x65: [0], 0x66: [0, 1], 0x67: [1, 2], 0x68: [0, 1],
	0x69: [0], 0x6a: [0, 1, 2, 3], 0x6b: [0], 0x6c: [0, 1], 0x6d: [0], 0x6e: [0], 0x6f: [0], 0x70: [0, 1, 2, 3, 4, 5, 8, 9], 0x71: [0, 1, 2, 3], 0x72: [0, 1, 2, 3], 0x73: [0], 0x74: [0], 0x75: [0, 1], 0x76: [0], 0x77: [0], 0x78: [0], 0x7a: [0, 1], 0x7c: [0, 1],
	0x82: [0], 0x83: [0], 0x84: [0], 0x85: [0], 0x86: [0], 0x87: [0], 0x88: [0], 0x89: [0], 0x8a: [0], 0x8b: [0], 0x8c: [1], 0x8d: [1], 0x8e: [0], 0x8f: [0], 0x90: [0, 8], 0x91: [0], 0x92: [0], 0x93: [0], 0x94: [0], 0x95: [0], 0x96: [0], 0x97: [0], 0x98: [0], 0x99: [0], 0x9a: [0], 0x9b: [0], 0xd2: [0, 1, 2, 3, 4],
};
/** The chain is still in the hand. */
const NOTHING = ['3e 0', '3f 0', '60 0'];

const owner: ItemOwner = { x: 30, y: 10, facing: 1, color: '#123456', action: 14, counter: 20, partner: { x: 50, y: 40 } };
const item = (typeId: number, state = 0, more: Partial<MinimalItem> = {}): MinimalItem => ({ typeId, state, facingDirection: 1, velocityX: 0, velocityY: 0, positionX: 5, positionY: 6, expirationTimer: 20, missileType: 0, turnipFace: 0, chargePower: 0, owner: 0, spawnId: 3, instanceId: 0, ...more });
const finite = (art: unknown) => !/NaN|Infinity|undefined|null/.test(JSON.stringify(art));

describe('items in the game view', () => {
	it('draws every kind and state, or knows that there is nothing to see', () => {
		for (const [kind, states] of Object.entries(SEEN))
			for (const state of states) {
				const name = `${Number(kind).toString(16)} ${state}`;
				// An explosion is over long before its time is.
				const arts = [70, 50, 20, 8].flatMap((expirationTimer) => itemArt(item(Number(kind), state, { expirationTimer }), { frame: 100, owner }) ?? []);
				expect([name, arts.length > 0, arts.every((art) => art.shapes.length > 0 && finite(art))]).toEqual([name, !NOTHING.includes(name), true]);
			}
		expect(itemArt(item(0x02), { frame: 1, owner })).toBeNull(); // a casual item
	});

	it('copes with whatever a frame has: no owner, no time left, a charge that is too high, an old frame without the extra fields', () => {
		for (const [kind, states] of Object.entries(SEEN))
			for (const state of [...states, 77])
				for (const more of [{ expirationTimer: null, owner: null }, { expirationTimer: 0 }, { expirationTimer: 1400, velocityX: -3, velocityY: 1 }, { chargePower: 99, turnipFace: 99 }, { state: null, spawnId: null, turnipFace: null, chargePower: null, facingDirection: null, velocityX: null, velocityY: null }])
					for (const who of [null, owner, { ...owner, facing: -1, counter: 0, partner: null }]) {
						const art = itemArt(item(Number(kind), state, more), { frame: -100, owner: who });
						if (art && !finite(art)) throw new Error(`${kind} ${state} ${JSON.stringify(more)}: ${JSON.stringify(art)}`);
					}
	});

	it('the same frame gives the same drawing, the next one moves', () => {
		for (const [kind, states] of Object.entries(SEEN)) expect(itemArt(item(Number(kind), states[0]), { frame: 50, owner })).toEqual(itemArt(item(Number(kind), states[0]), { frame: 50, owner }));
		for (const kind of [0x30, 0x3c, 0x42, 0x45, 0x51, 0x59, 0x63, 0x64, 0x70]) {
			const state = kind === 0x51 ? 1 : kind === 0x3c || kind === 0x63 ? 2 : 0, flying = item(kind, state, { velocityX: 2 });
			expect(itemArt(flying, { frame: 50, owner })).not.toEqual(itemArt(flying, { frame: 53, owner }));
		}
	});

	it('what is held goes along with its owner: the game keeps telling where it was made', () => {
		for (const [kind, state] of [[0x06, 7], [0x07, 4], [0x0c, 2], [0x33, 0], [0x3a, 0], [0x3e, 3], [0x4b, 1], [0x4c, 1], [0x50, 0], [0x53, 0], [0x56, 0], [0x5e, 0], [0x60, 3], [0x61, 3], [0x63, 0], [0x65, 0], [0x67, 2], [0x68, 0], [0x70, 0], [0x78, 0]]) {
			const at = (who: ItemOwner) => itemArt(item(kind, state, { positionX: -500, positionY: -500 }), { frame: 9, owner: who })!;
			const right = at(owner), further = at({ ...owner, x: 70, y: 25 }), left = at({ ...owner, facing: -1 });
			expect([kind, Math.abs(right.x - owner.x) < 15, Math.round((further.x - right.x) * 100), Math.round((further.y - right.y) * 100)]).toEqual([kind, true, 4000, 1500]);
			expect([kind, left.flip, Math.round((left.x + right.x) * 100)]).toEqual([kind, true, 6000]);
		}
	});

	it("Fox's laser lies behind its place whichever way it flies", () => {
		const right = itemArt(item(0x36, 0, { velocityX: 7 }), { frame: 1, owner })!, left = itemArt(item(0x36, 0, { velocityX: -7, facingDirection: -1 }), { frame: 1, owner })!;
		expect([right.x, right.turn, right.flip]).toEqual([5, 0, false]);
		expect([left.x, Math.abs(left.turn), left.flip]).toEqual([5, 180, false]); // turned once, not turned and mirrored
		expect(itemArt(item(0x36, 1, { velocityY: 7 }), { frame: 1, owner })!.turn).toBe(90);
	});

	it('an explosion is over before its time is', () => {
		expect(itemArt(item(0x3b, 5, { expirationTimer: 75 }), { frame: 1, owner })).not.toBeNull();
		expect(itemArt(item(0x3b, 5, { expirationTimer: 10 }), { frame: 1, owner })).toBeNull();
	});
});

// ── Bodies ──
const who = (name: string) => (characterNameByInternalId as readonly string[]).indexOf(name);
const zips: Record<string, Record<string, string[]>> = {};
const file = (name: string) => (zips[name] ??= Object.fromEntries(Object.entries(unzipSync(fs.readFileSync(`frontend/static/animations/${name}.zip`))).map(([k, bytes]) => [k.replace('.json', ''), JSON.parse(strFromU8(bytes))])));
const OWN: Record<string, string> = { 'Captain Falcon': 'captainFalcon', 'Donkey Kong': 'donkeyKong', 'Mr. Game & Watch': 'mrGameAndWatch', 'Dr. Mario': 'doctorMario', 'Young Link': 'youngLink', Popo: 'iceClimbers', Nana: 'iceClimbers' };
const drawings = (name: string) => file(OWN[name] ?? name.toLowerCase());
const playing = characterNameByInternalId.slice(0, 27) as readonly string[];
const post = (name: string, actionStateId: number, more = {}) => ({ playerIndex: 0, internalCharacterId: who(name), actionStateId, actionStateCounter: 5, positionX: 0, positionY: 0, facingDirection: 1, shieldSize: 60, ...more });
const drawn = (name: string, action: number, more = {}, opts = {}) => computeRenderData(toViewerState(post(name, action, more), undefined, 10), drawings(name), opts)!;
/** With the table of hands, as the page draws it. */
const withHands = (name: string, action: number, more = {}) => drawn(name, action, more, { hands: (file('hands') as unknown as Record<string, Hands>)[OWN[name] ?? name.toLowerCase()] });

describe('bodies in the game view', () => {
	it('nobody disappears: every state up to 340 has a pose, except where the player really is gone', () => {
		const gone = ['YoshiEgg', 'KirbyYoshiEgg', 'CaptureWaitKirby', 'ThrownKirby', 'ThrownKirbyStar', 'ThrownCopyStar'];
		for (const name of playing) for (let action = 0; action <= 340; action++) expect([name, action, !!drawn(name, action, { actionStateCounter: 2 }).path]).toEqual([name, action, action > 10 && !gone.includes(actionNameById[action])]);
		expect(drawn('Mewtwo', 236).path).toBe(''); // his air dodge: gone for frames 5 to 28, as in the game
	});

	it("nobody disappears in a move of their own, Kirby's copied ones included", () => {
		const gone: Record<string, number[]> = { Yoshi: [341, 342, 344, 357, 358, 361, 362], Sheik: [356, 359], Zelda: [350, 353] };
		for (const name of playing) for (const action of actionMapByInternalId[who(name)]!.specialsMap.keys()) expect([name, action, !!drawn(name, action).path]).toEqual([name, action, !gone[name]?.includes(action)]);
	});

	it('Kirby copies in the order of the game', () => {
		const pose = (action: number) => drawn('Kirby', action).animationName;
		expect([399, 401, 423, 443, 500, 512, 514, 530, 537].map(pose)).toEqual(['MrSpecialN', 'LkSpecialNStart', 'FxSpecialNStart', 'KpSpecialNStart', 'SsSpecialNStart', 'MrSpecialN', 'LkSpecialNStart', 'MsSpecialNStart', 'MsSpecialAirNEnd']);
	});

	it('a thrown player is drawn, in the pose of the throw where there is one', () => {
		const frame = { players: { 0: { post: post('Falco', 242) }, 1: { post: post('Fox', 222) } } };
		expect(thrownBy(frame, frame.players[0].post)).toBe(who('Fox'));
		expect(thrownBy(frame, frame.players[1].post)).toBeUndefined();
		expect(drawn('Falco', 242, {}, { thrownBy: who('Fox') }).animationName).toBe('TFoxThrowLw');
		expect(drawn('Mario', 242, {}, { thrownBy: who('Fox') }).animationName).toBe('DamageFlyHi');
		expect(drawn('Mario', 242, { actionStateCounter: 1 }).path).toBe(drawn('Mario', 242, { actionStateCounter: 30 }).path); // one still pose
	});

	it('the effects of a move: numbers only, there at the right time, on the right side', () => {
		for (const name of playing) for (let action = 0; action < 400; action++) for (const actionStateCounter of [-1, 0, 4, 20, 55, 200]) { const { effect } = drawn(name, action, { actionStateCounter }); if (effect && !finite(effect)) throw new Error(`${name} ${action} ${actionStateCounter}`); }
		expect(drawn('Fox', 360).effect).not.toBeNull(); // the shine
		expect(drawn('Fox', 368).effect).toBeNull(); // its end
		expect(drawn('Marth', 360).effect).toBeNull();
		const punch = (more: object) => drawn('Captain Falcon', 347, { actionStateCounter: 55, ...more }).effect!;
		expect(punch({}).x).toBeGreaterThan(8);
		expect(punch({ facingDirection: -1 }).x).toBe(-punch({}).x);
		expect(drawn('Captain Falcon', 347, { actionStateCounter: 5 }).effect).toBeNull();
	});

	it('a normal attack shows what the game shows, on the frames it hits', () => {
		const seen = (name: string, action: number) => Array.from({ length: 100 }, (_, c) => c).filter((c) => bodyArt({ internalCharacterId: characterNameByInternalId.indexOf(name as never), actionStateId: action, actionStateFrameCounter: c, frameNumber: c, xPosition: 0, yPosition: 0 } as never, { facing: 1, middle: 8, rotation: 0 }));
		// Hits read from the game's own data: up smash 9 to 33, forward smash 18, down smash 20, neutral air 5 to 37, forward air 5.
		for (const [action, first, last] of [[63, 9, 33], [60, 18, 20], [64, 20, 22], [65, 5, 37], [66, 5, 8], [44, 8, 9]]) {
			const on = seen('Mewtwo', action);
			for (let c = first; c <= last; c++) expect(on).toContain(c);
			expect(on[0]).toBeGreaterThanOrEqual(first - 4);
			expect(on[on.length - 1]).toBeLessThanOrEqual(last + 12);
		}
		expect(seen('Samus', 63)).toEqual(expect.arrayContaining([12, 16, 20, 24, 28]));
		// Their elbow only burns on whoever it hits.
		expect([...seen('Captain Falcon', 60), ...seen('Ganondorf', 60), ...seen('Captain Falcon', 66)]).toEqual([]);
	});

	it("Peach swings a club, a pan or a racket, and Judge holds up its number, which is never mirrored", () => {
		const at = (name: string, action: number, more = {}) => withHands(name, action, { actionStateCounter: 20, ...more });
		// The state says which: in real games 349 does 13 or 17 %, 350 17 % and 351 12 %, as the game has it for the club, the pan and the racket.
		const things = [349, 350, 351].map((action) => at('Peach', action));
		expect(new Set(things.map(({ effect }) => JSON.stringify(effect!.shapes))).size).toBe(3);
		for (const { effect, hands } of things) expect(Math.hypot(effect!.x - hands![0]!.x, effect!.y - hands![0]!.y)).toBeLessThan(0.001);
		const left = at('Peach', 349, { facingDirection: -1 }).effect!;
		expect([left.flip, left.x + things[0].effect!.x, left.turn - things[0].effect!.turn].map((n) => +(+n).toFixed(3))).toEqual([1, 0, 0]);
		expect(drawn('Peach', 349, { actionStateCounter: 20 }).effect).toBeNull(); // the table isn't there (yet)

		const numbers = Array.from({ length: 18 }, (_, i) => at('Mr. Game & Watch', 355 + i).effect!.shapes[1].d);
		expect(new Set(numbers.slice(0, 9)).size).toBe(9);
		expect(numbers.slice(9)).toEqual(numbers.slice(0, 9)); // in the air
		expect(numbers[0].match(/[ML]/g)).toEqual(['M', 'L']); // 1 is one stroke
		expect(at('Mr. Game & Watch', 363, { facingDirection: -1 }).effect).toMatchObject({ flip: false, shapes: [{}, { d: numbers[8] }] });
	});

	it('without a history, a live view still knows where Firefox was aimed', () => {
		let seen: Seen | undefined;
		const frame = (n: number, action: number, joystickX: number, joystickY: number) => (seen = follow(seen, toViewerState(post('Fox', action, { actionStateCounter: n }), { joystickX, joystickY }, n)));
		frame(1, 353, 0, 0);
		frame(2, 355, 0, 1); // straight up
		const since = frame(6, 355, 1, 0); // the stick has moved on
		expect([since.start.frameNumber, since.before]).toEqual([2, 353]);
		const { transforms, effect } = computeRenderData(since.state, drawings('Fox'), { since })!;
		expect(transforms[1]).toBe('rotate(90 0 8)');
		expect(effect!.turn).toBe(90);
		expect(follow(seen, { ...since.state, frameNumber: 0 }).before).toBeUndefined(); // jumped back
	});
});

describe('what somebody holds is in their hand', () => {
	const table = file('hands') as unknown as Record<string, Hands>;

	it('the table has every fighter and nearly every animation, with places close to the body only', () => {
		const names = fs.readdirSync('frontend/static/animations').map((name) => name.replace('.zip', '')).filter((name) => name !== 'hands');
		expect(Object.keys(table).sort()).toEqual(names.sort());
		for (const name of names) {
			expect([name, Object.keys(file(name)).filter((animation) => !table[name][animation]).length < 25]).toEqual([name, true]);
			for (const [animation, ways] of Object.entries(table[name]))
				for (const way of ways)
					if (way && !(way.length % 3 === 0 && way[0] === 0 && way.every((n, k) => (k % 3 ? Math.abs(n) < 650 : k === 0 || n > way[k - 3])))) throw new Error(`${name} ${animation}: ${way}`);
		}
	});

	it('goes in a straight line from place to place, turned the way the figure is', () => {
		const hands: Hands = { [drawn('Fox', 14).animationName]: [[0, 100, 50, 10, 200, 50], null, [0, 100, 150]] };
		expect(drawn('Fox', 14, {}, { hands }).hands).toEqual([{ x: 15, y: 5 }, null, { x: 10, y: 15 }]);
		expect(drawn('Fox', 14, { facingDirection: -1, positionX: 100 }, { hands }).hands![0]).toEqual({ x: 85, y: 5 });
		expect(drawn('Fox', 14).hands).toBeNull(); // the table isn't there (yet)
	});

	it('the bow is in the one hand and bends, its string and the arrow go back to the other', () => {
		const archer = (far: number, facing: number): ItemOwner => ({ ...owner, facing, action: 345, counter: 5, hands: [{ x: 30 + 4 * facing, y: 19 }, { x: 30 + (4 - far) * facing, y: 19 }] });
		for (const facing of [1, -1]) {
			const bow = (far: number) => itemArt(item(0x4c, 1), { frame: 9, owner: archer(far, facing) })!, arrow = itemArt(item(0x40), { frame: 9, owner: archer(10, facing) })!;
			expect([bow(10).x, bow(10).y, Math.abs(bow(10).turn), bow(10).flip]).toEqual([30 + 4 * facing, 19, 0, facing < 0]);
			expect(bow(10).shapes[1].d).toContain('L-10 0L');
			const top = (far: number) => Number(bow(far).shapes[0].d.match(/^M\S+ (\S+)Q/)![1]);
			expect(top(10)).toBeLessThan(top(4));
			expect([Math.abs(arrow.x - (30 - 6 * facing)) < 8, arrow.y, arrow.flip]).toEqual([true, 19, facing < 0]);
		}
	});

	it('Sheik holds as many needles as she has charged', () => {
		let needles: Needles | undefined, frame = 0;
		/** One action, a number per frame: how far into it she is. */
		const does = (actionStateId: number, frames: number[], internalCharacterId = 7) => {
			for (const actionStateFrameCounter of frames) needles = countNeedles(needles, { internalCharacterId, actionStateId, actionStateFrameCounter, frameNumber: ++frame } as any);
			return needles!.count;
		};
		const loop = [0, 1, 2, 3], [START, LOOP, CANCEL, END] = [341, 342, 343, 344];
		expect(does(14, [0, 1])).toBe(0);
		expect([does(START, [1, 2]), does(LOOP, loop), does(LOOP, loop), does(LOOP, loop)]).toEqual([1, 1, 2, 3]);
		// She keeps them when she stops, and goes on from there.
		expect([does(CANCEL, [0, 1]), does(14, [0, 1]), does(START, [1]), does(LOOP, loop), does(LOOP, loop)]).toEqual([3, 3, 3, 3, 4]);
		expect(does(LOOP, [...loop, ...loop, ...loop, ...loop])).toBe(6);
		// The last frames come again (online), or the same frame is drawn twice: nothing is counted twice.
		const now = needles; frame -= 3;
		expect(does(LOOP, [1, 2, 3])).toBe(6); expect(needles).toEqual(now);
		expect([does(END, [0, 5, 20]), does(14, [0])]).toEqual([6, 0]);
		// Hit while she charges, or out: they are gone.
		expect([does(START, [1]), does(LOOP, loop), does(LOOP, loop), does(75, [0])]).toEqual([1, 1, 2, 0]);
		expect([does(START, [1]), does(LOOP, loop), does(CANCEL, [0]), does(14, [0]), does(0, [0]), does(14, [0])]).toEqual([1, 1, 1, 1, 0, 0]);
		// Kirby with her power: the same with his own moves.
		expect([does(467, [1], 4), does(468, loop, 4), does(468, loop, 4), does(468, loop, 4)]).toEqual([1, 1, 2, 3]);
		// Another game: from the start.
		does(START, [1]); does(LOOP, [...loop, ...loop]); frame = -123;
		expect(does(14, [0])).toBe(0);
		const lines = (count?: number) => itemArt(item(0x50, 0), { frame: 9, owner: { ...owner, needles: count } })!.shapes.length;
		expect([undefined, 0, 1, 2, 3, 6, 9].map(lines)).toEqual([1, 1, 1, 2, 3, 6, 6]);
	});

	it('the needles stand out from her fingertips, away from her body', () => {
		const hands = table.sheik, from = (action: number, frame: number, facingDirection: 1 | -1) => {
			const at = { ...post('Sheik', action), actionStateCounter: frame, positionX: 0, positionY: 0, facingDirection } as any, figure = computeRenderData(toViewerState(at, undefined, frame), drawings('Sheik'), { hands })!;
			const art = itemArt(item(0x50, 0), { frame, owner: itemOwner({ ...item(0x50, 0), owner: 1 } as any, { players: { 1: { post: at } } } as any, '#18181b', figure, 6)! })!;
			return { turn: ((art.turn ?? 0) + 360) % 360, behind: -(art.x ?? 0) * facingDirection, y: art.y ?? 0 };
		};
		for (const action of [342, 346]) for (const facing of [1, -1] as const) for (let frame = 0; frame <= 18; frame++) {
			const { turn, behind, y } = from(action, frame, facing);
			expect(turn).toBeGreaterThan(45); expect(turn).toBeLessThan(190); // 0 is the way she faces, 90 up: never forward, never down
			expect(behind).toBeGreaterThan(2); expect(y).toBeGreaterThan(9);
		}
	});
	it('in a real game as many needles fly as she held', () => {
		const frames = new SlippiGame('test/sample-games/direct-set-1/Replay 2 [W].slp').getFrames(), throws: [number, number][] = [];
		const needles: Record<number, Needles> = {}, open: Record<number, { held: number; before: Set<unknown>; flew: Set<unknown> } | undefined> = {};
		for (const n of Object.keys(frames).map(Number).sort((a, b) => a - b)) {
			const frame = frames[n] as any;
			for (const { post, pre } of (Object.values(frame.players) as any[]).filter((p) => p?.post?.internalCharacterId === 7)) {
				const who = post.playerIndex, flying = (frame.items ?? []).filter((i: any) => i.typeId === 0x4f && i.owner === who).map((i: any) => i.spawnId);
				needles[who] = countNeedles(needles[who], toViewerState(post, pre, n));
				if (needles[who].part === 'End') (open[who] ??= { held: needles[who].count, before: new Set(flying), flew: new Set() });
				const one = open[who]; if (!one) continue;
				for (const id of flying) if (!one.before.has(id)) one.flew.add(id);
				if (needles[who].part !== 'End') { throws.push([one.held, one.flew.size]); open[who] = undefined; }
			}
		}
		expect(throws.length).toBeGreaterThan(3);
		expect(throws.filter(([held, flew]) => held === flew).length / throws.length).toBeGreaterThan(0.8);
	});

	it('the Bob-omb walks on its feet: they stay under its body, one on the ground', () => {
		const feet = (state: number, frame: number) => itemArt(item(0x06, state), { frame, owner: null })!.shapes.filter((shape) => shape.d.includes('a1.15 0.65')).map((shape) => /M(-?[\d.]+) (-?[\d.]+)/.exec(shape.d)!.slice(1).map(Number));
		for (let frame = 0; frame < 48; frame++) {
			const two = feet(2, frame);
			expect(two).toHaveLength(2);
			expect(two.every(([, y]) => y >= -3.3 && y <= -2.4)).toBe(true);
			expect(Math.min(...two.map(([, y]) => y))).toBeCloseTo(-3.25, 1);
		}
		expect(new Set(Array.from({ length: 24 }, (_, frame) => feet(2, frame)[0][0].toFixed(1))).size).toBeGreaterThan(6);
	});

	it('in real games a thrown thing leaves from the very place it was held at', () => {
		const zip = (id: number) => OWN[characterNameByInternalId[id]] ?? characterNameByInternalId[id].toLowerCase();
		// Peach's turnips; Young Link's bombs, boomerangs and arrows; Mewtwo's Shadow Ball.
		for (const [game, kinds, atLeast] of [['direct-set-2/Replay 2 [W].slp', [0x63], 10], ['online-teams-1/Replay 2 [W].slp', [0x3b, 0x3d, 0x41], 10], ['direct-set-3/Replay 1 [W].slp', [0x70], 6]] as const) {
			const frames = new SlippiGame(`test/sample-games/${game}`).getFrames();
			const seen: Record<number, Seen> = {};
			let held = new Set<unknown>(), thrown = 0;
			for (const n of Object.keys(frames).map(Number).sort((a, b) => a - b)) {
				const frame = frames[n] as any;
				for (const p of Object.values(frame.players) as any[]) if (p?.post) seen[p.post.playerIndex] = follow(seen[p.post.playerIndex], toViewerState(p.post, p.pre, n));
				const mine = (frame.items ?? []).filter((i: any) => (kinds as readonly number[]).includes(i.typeId) && frame.players[i.owner]?.post);
				for (const i of mine.filter((i: any) => i.state !== 0 && held.has(i.spawnId))) {
					const { post } = frame.players[i.owner], name = zip(post.internalCharacterId);
					const figure = computeRenderData(toViewerState(post, undefined, n), file(name), { since: seen[i.owner], hands: table[name] })!;
					const art = itemArt({ ...i, state: 0 }, { frame: n, owner: itemOwner(i, frame, '#dc2626', figure) })!;
					const off = Math.min(Math.hypot(art.x - i.positionX, art.y - i.positionY), Math.hypot(art.x - i.positionX + i.velocityX, art.y - i.positionY + i.velocityY));
					expect([game, n, i.typeId, off < 2.5]).toEqual([game, n, i.typeId, true]);
					thrown++;
				}
				held = new Set(mine.filter((i: any) => i.state === 0).map((i: any) => i.spawnId));
			}
			expect([game, thrown >= atLeast]).toEqual([game, true]);
		}
	});
});

describe("in a player's color", () => {
	const RED = getPlayerColor(0, {}), used = (shapes: Shape[]) => [...new Set(shapes.flatMap((s) => [s.fill, s.stroke]).filter((c) => c && c !== 'none'))];
	const effects = playing.flatMap((name) => Array.from({ length: 540 }, (_, action) => [9, 20].flatMap((actionStateCounter) => withHands(name, action, { actionStateCounter }).effect?.shapes ?? [])));
	const items = Object.entries(SEEN).flatMap(([kind, states]) => states.flatMap((state) => [70, 20, 4].map((expirationTimer) => itemArt(item(Number(kind), state, { expirationTimer }), { frame: 100, owner: { ...owner, color: RED } })?.shapes ?? [])));

	it('everything a player holds, throws and does has at most three tones of one color, and the same shapes', () => {
		const form = (shapes: Shape[]) => JSON.stringify(shapes.map(({ d, width, opacity }) => ({ d, width, opacity })));
		expect([items, effects].map((all) => all.filter((shapes) => shapes.length).length > 100)).toEqual([true, true]);
		for (const color of [RED, '#eab308', NOBODY]) {
			const three = Object.values(tones(color));
			expect(new Set(three).size).toBe(3);
			const wrong = [...items, ...effects].filter((shapes) => {
				const own = JSON.stringify(shapes), painted = inColor(shapes, color);
				return used(painted).some((c) => !three.includes(c!)) || form(painted) !== form(shapes) || JSON.stringify(shapes) !== own; // "Own colors" draws these
			});
			expect([color, wrong]).toEqual([color, []]);
		}
	});

	it('what only a color said is still there: a bomb blinks before it blows', () => {
		const bomb = (frame: number, expirationTimer: number) => JSON.stringify(inColor(itemArt(item(0x3a, 2, { expirationTimer }), { frame, owner })!.shapes, RED).map((s) => s.fill));
		const looks = (left: number) => new Set(Array.from({ length: 12 }, (_, frame) => bomb(frame, left))).size;
		expect([looks(20), looks(200)]).toEqual([2, 1]);
	});

	it("is the body's color: the port's, in teams the team's; what nobody owns is grey", () => {
		const players = [{ playerIndex: 0, teamId: 2 }, { playerIndex: 3, teamId: 0 }] as never;
		expect([0, 1, 2, 3].map((port) => ownerColor(port, { stageId: 31, players }))).toEqual([0, 1, 2, 3].map((port) => getPlayerColor(port, {})));
		expect([0, 3].map((port) => ownerColor(port, { stageId: 31, isTeams: true, players }))).toEqual([2, 0].map((teamId) => getPlayerColor(0, { isTeams: true, teamId })));
		expect([null, undefined, -1].map((nobody) => ownerColor(nobody, { stageId: 31, players }))).toEqual([NOBODY, NOBODY, NOBODY]);
	});
});

describe('what a live view remembers of a move', () => {
	const at = (frameNumber: number, actionStateId: number, actionStateFrameCounter: number) => ({ playerIndex: 0, internalCharacterId: 1, frameNumber, actionStateId, actionStateFrameCounter }) as Seen['state'];
	const seen = (...states: Seen['state'][]) => states.reduce<Seen | undefined>((last, state) => follow(last, state), undefined)!;
	const JUMP = 25, FIREFOX = 355, WAIT = 14;

	it('the start of a move, and the one before it', () => {
		expect(seen(at(98, JUMP, 6), at(100, FIREFOX, 0), at(102, FIREFOX, 2))).toMatchObject({ start: { frameNumber: 100 }, before: JUMP, previous: { frameNumber: 100 } });
		expect(seen(at(100, FIREFOX, 0), at(102, FIREFOX, 2), at(104, FIREFOX, 0)).start.frameNumber).toBe(104); // the same move again
	});
	it('the last frames come again (online): the same move goes on from its start', () => {
		const live = [at(98, JUMP, 6), at(100, FIREFOX, 0), at(102, FIREFOX, 2), at(104, FIREFOX, 4)];
		expect(seen(...live, at(103, FIREFOX, 3))).toMatchObject({ start: { frameNumber: 100 }, before: JUMP, previous: { frameNumber: 102 } });
		expect(seen(...live, at(103, FIREFOX, 3), at(105, FIREFOX, 5))).toMatchObject({ start: { frameNumber: 100 }, before: JUMP, previous: { frameNumber: 103 } });
		expect(seen(...live, at(103, WAIT, 0))).toMatchObject({ start: { frameNumber: 103 }, before: FIREFOX });
	});
	it('back to before the move, or another game: from there on', () => {
		expect(seen(at(98, JUMP, 6), at(100, FIREFOX, 0), at(99, JUMP, 7))).toEqual({ state: at(99, JUMP, 7), start: at(99, JUMP, 7) });
		expect(seen(at(5000, WAIT, 3), at(-123, WAIT, 0)).start.frameNumber).toBe(-123);
	});
});

describe('who is who in the game view', () => {
	it('a team has its own color', () => {
		const strongest = (hex: string) => ['red', 'green', 'blue'][[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).reduce((best, n, i, all) => (n > all[best] ? i : best), 0)];
		for (const teamShade of [0, 1]) expect([0, 1, 2].map((teamId) => strongest(getPlayerColor(0, { isTeams: true, teamId, teamShade } as never)))).toEqual([...TEAM_COLORS]);
	});

	it('the score stands as the players do: by port, whoever is Player 1', () => {
		const on = (...ports: number[]) => scoreByPort(ports.map((playerIndex) => ({ playerIndex })), [2, 1]);
		expect([on(0, 1), on(1, 3), on()]).toEqual([[2, 1], [2, 1], [2, 1]]);
		expect([on(1, 0), on(3, 0)]).toEqual([[1, 2], [1, 2]]);
		// Doubles, as Team 1, 2, 1, 2: a team's higher port can come first.
		expect([on(0, 1, 2, 3), on(2, 1, 0, 3), on(1, 0, 3, 2)]).toEqual([[2, 1], [2, 1], [1, 2]]);
	});
});

it("the stage's lines: the color somebody chose, and white when it is the see-through one of a box", () => {
	expect(['#fbf0e5ff', '#450d21', undefined, '#ff000000'].map((stroke) => stageLine(stroke))).toEqual(['#fbf0e5ff', '#450d21', '#ffffff', '#ffffff']);
	expect(stageLine('#FF000000', '')).toBe('');
});
