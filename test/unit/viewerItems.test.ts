import fs from 'fs';
import { strFromU8, unzipSync } from 'fflate';
import { itemArt, type ItemOwner } from '../../frontend/src/lib/utils/viewer/itemArt';
import { actionMapByInternalId } from '../../frontend/src/lib/utils/viewer/characters';
import { actionNameById, characterNameByInternalId } from '../../frontend/src/lib/utils/viewer/ids';
import { computeRenderData, follow, getPlayerColor, thrownBy, toViewerState, type MinimalItem, type Seen } from '../../frontend/src/lib/utils/viewer/renderData';
import { scoreByPort } from '../../frontend/src/lib/utils/sides';
import { TEAM_COLORS } from '../../frontend/src/lib/utils/teams';

/** Every kind and state seen in 106 real games (and Kirby's copies, and what Peach pulls). */
const SEEN: Record<number, number[]> = {
	0x06: [0, 2], 0x07: [0, 2], 0x0c: [0, 2],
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
		for (const [kind, state] of [[0x06, 0], [0x33, 0], [0x3a, 0], [0x3e, 3], [0x4b, 1], [0x4c, 1], [0x50, 0], [0x53, 0], [0x56, 0], [0x5e, 0], [0x60, 3], [0x61, 3], [0x63, 0], [0x65, 0], [0x67, 2], [0x68, 0], [0x70, 0], [0x78, 0]]) {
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
