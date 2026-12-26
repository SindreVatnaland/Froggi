import 'reflect-metadata';
import EventEmitter from 'events';
import fs from 'fs';
import path from 'path';
import { gunzipSync } from 'zlib';
import { SlippiGame } from '@slippi/slippi-js/node';
import { ElectronLiveStatsStore } from '../../electron/services/store/storeLiveStats';
import { DeviceAccess } from '../../electron/utils/deviceAccess';
import { nulled, type FrameEntryType } from '../../frontend/src/lib/models/types/slippiTypes';
import { FIRST_FRAME, pack, Recording, unpack } from '../../frontend/src/lib/utils/viewer/recording';
import type { ViewerFrame } from '../../frontend/src/lib/utils/viewer/renderData';
import { slimFrame } from '../../frontend/src/lib/utils/viewer/slimFrames';

jest.mock('electron', () => ({ app: {} }));

const framesOf = (game: string) => Object.values(nulled(new SlippiGame(path.join('test/sample-games', game)).getFrames())).sort((a, b) => a.frame - b.frame);
const post = { playerIndex: 1, internalCharacterId: 10, actionStateId: 14, actionStateCounter: 3, positionX: 1.23456, positionY: -8, facingDirection: -1, shieldSize: 60, lCancelStatus: 0, hurtboxCollisionState: 0, percent: 12.5, stocksRemaining: 4 };
const at = (frame: number, positionX = frame, more: object = {}) => ({ frame, players: { 1: { post: { ...post, positionX }, pre: null } }, followers: {}, items: [], stageEvents: [], ...more }) as unknown as FrameEntryType;
const placeOn = (recording: Recording, frame: number) => recording.frame(frame)?.players[1]?.post?.positionX;

describe('a game as it is recorded', () => {
	it.each(['online-teams-1/Replay 1 [W].slp', 'direct-set-1/Replay 2 [W].slp', 'direct-set-1/Replay 3 [L].slp'])('has everything that is drawn of it: %s', (game) => {
		// slimFrame lists what the drawing and the HUD read. Two of them nobody does.
		const drawn = (frame: ViewerFrame | FrameEntryType) => {
			const { items, stageEvents = [], followers = {}, players } = slimFrame(frame as Parameters<typeof slimFrame>[0]);
			return JSON.stringify([frame.frame, players, followers, items!.map((item) => ({ ...item, missileType: null })), stageEvents!.map((event) => ({ ...event, frame: null }))]);
		};
		const frames = framesOf(game);
		expect(frames.length).toBeGreaterThan(5000);
		expect(frames.find((frame) => drawn(unpack(pack(frame))) !== drawn(frame))?.frame).toBeUndefined();
	});

	it('has the second Ice Climber, and where the platforms of Fountain of Dreams are', () => {
		const frame = at(5, 1.23456, { followers: { 1: { post, pre: { joystickX: 0.98765, joystickY: 0, trigger: null } } }, stageEvents: [{ frame: 5, platform: 1, height: 20.00004 }] });
		expect(unpack(pack(frame))).toEqual({
			frame: 5, players: { 1: { post: { ...post, positionX: 1.235 }, pre: null } }, items: [], stageEvents: [{ platform: 1, height: 20 }],
			followers: { 1: { post: { ...post, positionX: 1.235 }, pre: { joystickX: 0.988, joystickY: 0, trigger: null } } },
		});
	});

	it('online the last frames come again, corrected: the later one counts', () => {
		const game = new Recording();
		for (const [frame, x] of [[7, 7], [8, 8], [9, 9], [8, 80], [9, 90], [10, 100]]) {
			if (frame > 7) expect(game.isNext(at(frame))).toBe(true);
			game.frame(frame); // somebody looked at it before it was corrected
			game.add(at(frame, x));
		}
		expect([7, 8, 9, 10].map((frame) => placeOn(game, frame))).toEqual([7, 80, 90, 100]);
		expect(game.text({}).split('\n').slice(1).map((line) => unpack(line).frame)).toEqual([7, 8, 9, 10]);
	});

	it('one that never came looks like the one before it', () => {
		const game = new Recording();
		[7, 9].forEach((frame) => game.add(at(frame)));
		expect([6, 7, 8, 9].map((frame) => placeOn(game, frame))).toEqual([undefined, 7, 7, 9]);
	});

	it('the game so far fills what a page has missed, and what it got since stays', () => {
		const host = new Recording(), page = new Recording();
		for (let frame = FIRST_FRAME; frame <= 1000; frame++) host.add(at(frame));
		for (let frame = 900; frame <= 1100; frame++) page.add(at(frame));
		expect(page.fill(host.text({ id: 'this game', stageId: 8 }))).toEqual({ id: 'this game', stageId: 8 });
		expect([page.first, page.last]).toEqual([FIRST_FRAME, 1100]);
		for (let frame = FIRST_FRAME; frame <= 1100; frame++) expect(placeOn(page, frame)).toBe(frame);
		// On a slow line Froggi is further than what has arrived here. The next frame is still the next one, or the page would ask again and again.
		for (let frame = 1001; frame <= 1400; frame++) host.add(at(frame));
		page.fill(host.text({}));
		expect([page.last, page.isNext(at(1101))]).toEqual([1100, true]);
		// The connection was away and somebody sees the page for that instead: nothing of it is taken in.
		expect(() => page.fill('<!doctype html>\n[1,[]]')).toThrow();
		expect([page.first, page.last]).toEqual([FIRST_FRAME, 1100]);
	});

	it('another game, or a hole, is no next frame', () => {
		const game = new Recording();
		expect(game.isNext(at(FIRST_FRAME))).toBe(false); // nothing there yet
		game.add(at(5000));
		expect([FIRST_FRAME, 4900, 4995, 5001, 5010, 5300].map((frame) => game.isNext(at(frame)))).toEqual([false, false, true, true, true, false]);
	});
});

describe('the game that is played, for a page that was opened in the middle of it', () => {
	const open = () => new ElectronLiveStatsStore({ info: () => undefined } as never, new EventEmitter() as never, { sendMessage: () => undefined } as never);
	const read = async (store: ElectronLiveStatsStore) => {
		const game = new Recording(), head = game.fill(gunzipSync(await store.gameSoFar()).toString());
		return { game, head };
	};

	it('goes from its start to its end, and a new one begins afresh', async () => {
		const store = open();
		store.setGameSettings({ stageId: 8, gameStartId: 'first', players: [{ playerIndex: 1, characterId: 14, displayName: 'Nova', connectCode: 'NOVA#1' }] } as never);
		for (let frame = FIRST_FRAME; frame <= 300; frame++) store.record(at(frame));
		const { game, head } = await read(store);
		expect([game.first, game.last]).toEqual([FIRST_FRAME, 300]);
		// Which game it is and what is drawn: no names, no codes.
		expect(head).toEqual({ id: 'first', stageId: 8, isTeams: false, startingTimerSeconds: null, players: [{ playerIndex: 1, characterId: 14, teamId: null }] });
		for (const frame of [FIRST_FRAME, FIRST_FRAME + 1]) store.record(at(frame));
		const { game: next } = await read(store);
		expect([next.first, next.last]).toEqual([FIRST_FRAME, FIRST_FRAME + 1]);
	});

	it('every frame knows where both platforms are, from when they first moved', async () => {
		const store = open(), moved = (platform: number, height: number) => ({ stageEvents: [{ platform, height }] });
		[at(0), at(1, 1, moved(0, 20)), at(2), at(3, 3, moved(1, 30)), at(4), at(5, 5, moved(0, 21))].forEach((frame) => store.record(frame));
		const { game } = await read(store);
		const heights = (frame: number) => Object.fromEntries((game.frame(frame)?.stageEvents ?? []).map((event) => [event.platform, event.height]));
		expect([0, 1, 2, 3, 4, 5].map(heights)).toEqual([{}, { 0: 20 }, { 0: 20 }, { 0: 20, 1: 30 }, { 0: 20, 1: 30 }, { 0: 21, 1: 30 }]);
		store.record(at(FIRST_FRAME));
		expect((await read(store)).game.frame(FIRST_FRAME)?.stageEvents).toEqual([]);
	});

	it('is packed once a second at most, the same for everybody, and has all that was there when somebody asked', async () => {
		const store = open(), began = performance.now();
		store.record(at(0));
		const first = await Promise.all([store.gameSoFar(), store.gameSoFar()]);
		expect(first[0]).toBe(first[1]);
		store.record(at(1));
		const later = Array.from({ length: 50 }, () => store.gameSoFar());
		store.record(at(2));
		const answers = await Promise.all(later);
		expect(new Set(answers).size).toBe(1);
		expect(performance.now() - began).toBeGreaterThan(990);
		const game = new Recording();
		game.fill(gunzipSync(answers[0]).toString());
		expect(game.last).toBe(2);
	});

	it('somebody with only the link can ask five times at once, then now and then', () => {
		const access = new DeviceAccess(() => 'secret'), viewer = { who: '203.0.113.7', link: true, away: true };
		const asked = Array.from({ length: 8 }, () => access.mayAsk(viewer, 20));
		expect(asked).toEqual([true, true, true, true, true, false, false, false]);
		expect(access.mayAsk({ ...viewer, who: '203.0.113.8' }, 20)).toBe(true); // somebody else
		for (let i = 0; i < 100; i++) expect(access.mayAsk({ who: '127.0.0.1', link: true, away: false }, 20)).toBe(true); // this computer
	});

	it('the service worker keeps none of it', () => {
		expect(fs.readFileSync('frontend/src/service-worker.js', 'utf8')).toContain("'/live-game') return;");
	});
});
