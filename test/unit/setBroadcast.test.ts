import 'reflect-metadata';
import fs from 'fs/promises';
import { closeAll, froggi, game, stranger, type Game } from './helpers/setHarness';
import type { ReplayTail } from '../../electron/utils/cutShort';

/** How a replay's last frames looked, by file. */
const mockTails = new Map<string, ReplayTail>();
jest.mock('../../electron/utils/cutShort', () => ({ ...jest.requireActual('../../electron/utils/cutShort'), readTail: async (file: string) => mockTails.get(file) }));

const DIRECT = 'mode.direct-2026-a';
const online = (winner: number, n: number, more = {}) => game(winner, { id: DIRECT, n, ...more });
type Froggi = Awaited<ReturnType<typeof froggi>>;
/** Dolphin plays somebody else's game: it tells no match, the file does. */
const watched = (g: Game): Game => ({ ...g, live: () => ({ ...g.live(), matchInfo: { matchId: null, sessionId: null, gameNumber: null, tiebreakerNumber: null } }) });
const broadcast = (f: Froggi, g: Game, whose = 'MANG#0') => {
	f.broadcasts[g.file] = whose;
	f.stats['findGameFromSettings'] = (async (s: any) => [...all].reverse().find((one) => one.replay.getSettings().randomSeed === s.randomSeed)?.replay) as never;
	all.push(g);
	return watched(g);
};
const all: Game[] = [];
/** Cut short after some minutes: `who` = the port that Slippi wrote, `tail` = the last frames. */
const cut = (n: number, who: number, tail: Partial<ReplayTail> = {}, stage = 31) => {
	const g = online(1, n, { stage });
	g.replay.getGameEnd = () => ({ gameEndMethod: 7, lrasInitiatorIndex: who, placements: [] });
	const last = g.replay.getLatestFrame();
	Object.values(last.players).forEach((p: any, i) => Object.assign(p.post, { stocksRemaining: 2, percent: 40 + i }));
	g.replay.getLatestFrame = () => last;
	mockTails.set(g.file, { stalled: false, leaving: [], ...tail });
	return g;
};
const asked = async (f: Froggi) => (await f.games.getRecentGames()).map((g) => g.resultOverride?.ask ?? null);

beforeAll(() => void jest.spyOn(console, 'log').mockImplementation(() => undefined));
afterAll(closeAll);
jest.setTimeout(30000);

describe('A game watched through a broadcast', () => {
	it("is live, and counts for the host's set", async () => {
		const f = await froggi();
		await f.startSet(3);
		const [one, two] = [broadcast(f, online(1, 1)), broadcast(f, online(2, 2, { stage: 8 }))];
		await f.start(one);
		expect([f.live.getGameSettings(), f.shown()]).toEqual([expect.objectContaining({ isReplay: false, isBroadcast: true }), ['Mango', 'Zain']]);
		await f.end(one);
		await f.play(two);
		expect([f.score(), f.winners(), (await f.games.getRecentGames()).map((g) => !!g.isReplay)]).toEqual([[1, 1], ['Mango', 'Zain'], [false, false]]);
	});
	it('a replay of the same match is still only a replay', async () => {
		const f = await froggi();
		await f.startSet(3);
		const g = broadcast(f, online(1, 1));
		delete f.broadcasts[g.file];
		await f.play(g);
		expect(f.score()).toEqual([0, 0]);
	});
	it('of two others: not for the set, when start.gg knows who plays it', async () => {
		const f = await froggi();
		Object.assign(f.codes, { 'MANG#0': 'Mango', 'ZAIN#0': 'Zain' });
		await f.startSet(3);
		await f.play(broadcast(f, game(1, { id: 'mode.direct-2026-x', players: [stranger(1), { ...stranger(2), connectCode: 'ELSE#2', displayName: 'Else' }] })));
		expect(f.score()).toEqual([0, 0]);
		await f.play(broadcast(f, online(1, 1)));
		expect(f.score()).toEqual([1, 0]);
	});
	it('the connection of the one who is watched was lost: the host is asked', async () => {
		const f = await froggi();
		await f.startSet(3);
		await f.play(broadcast(f, cut(1, 0, { stalled: true })));
		expect([f.score(), await asked(f)]).toEqual([[0, 0], ['lost']]);
	});
});

describe('A broadcast, and what the launcher does not tell', () => {
	it('nobody knows whose computer wrote it: only held buttons are sure', async () => {
		const f = await froggi();
		await f.startSet(5);
		await f.play(broadcast(f, cut(1, 0), ''), broadcast(f, cut(2, 0, { leaving: [0] }, 8), ''));
		expect([f.score(), await asked(f)]).toEqual([[0, 1], ['left', 'left']]);
	});
	it('its file is opened again after the set: a replay, nothing for the next set', async () => {
		const f = await froggi();
		await f.startSet(3);
		const g = online(1, 1), live = broadcast(f, g);
		await f.play(live);
		expect(f.score()).toEqual([1, 0]);
		const written = jest.spyOn(fs, 'stat').mockResolvedValue({ mtimeMs: Date.now() - 5 * 60_000 } as never);
		await f.startSet(3);
		await f.play(live);
		written.mockRestore();
		expect([f.score(), f.live.getGameSettings()]).toEqual([[0, 0], expect.objectContaining({ isReplay: true })]);
	});
});

describe('A game that was cut short', () => {
	/** The host is Mango, player 1. */
	const host = async (code = 'MANG#0') => {
		const f = await froggi();
		f.settings.getCurrentPlayerConnectCode = () => code;
		await f.startSet(3);
		return f;
	};
	it('the connection was lost: the score waits, and one press gives the point to either side', async () => {
		const f = await host();
		await f.play(cut(1, 0, { stalled: true }));
		expect([f.score(), f.stream(), await asked(f)]).toEqual([[0, 0], [0, 0], ['lost']]);
		await f.emit('RecentGamesSetResult', 0, { winnerSlot: 0, note: 'the connection was lost' });
		expect([f.score(), f.stream(), await asked(f)]).toEqual([[1, 0], [1, 0], [null]]);
		await f.emit('RecentGamesSetResult', 0, { winnerSlot: 1, note: 'the connection was lost' });
		expect(f.score()).toEqual([0, 1]);
	});
	it('the answer is taken back: the question is there again, not the point that Slippi would give', async () => {
		const f = await host();
		await f.play(cut(1, 0, { stalled: true }));
		await f.emit('RecentGamesSetResult', 0, { winnerSlot: 0, note: 'the connection was lost' });
		await f.emit('RecentGamesSetResult', 0, { winnerSlot: 1, note: 'changed again' });
		await f.emit('RecentGamesSetResult', 0, null);
		expect([f.score(), await asked(f)]).toEqual([[0, 0], ['lost']]);
	});
	it('the next game is played meanwhile, and the answer still belongs to the first', async () => {
		const f = await host();
		await f.play(cut(1, 0, { stalled: true }), online(1, 2, { stage: 8 }));
		expect([f.score(), f.set.getState().phase]).toEqual([[1, 0], expect.not.stringMatching('setComplete')]);
		await f.emit('RecentGamesSetResult', 0, { winnerSlot: 0, note: '' });
		expect([f.score(), f.set.getState().phase]).toEqual([[2, 0], 'setComplete']);
	});
	it('who quits loses: the other one has the point at once, and the host verifies it', async () => {
		const f = await host();
		await f.play(cut(1, 0, { leaving: [0] }), cut(2, 1, {}, 8));
		expect([f.score(), await asked(f), f.set.getState().games.map((g) => !!g.open)]).toEqual([[1, 1], ['left', 'left'], [true, true]]);
		await f.emit('RecentGamesSetResult', 0, null); // that is right
		expect([f.score(), await why(f), f.set.getState().games.map((g) => !!g.open)]).toEqual([[1, 1], [{ winnerSlot: 1, quit: true }, { winnerSlot: 0, ask: 'left', quit: true }], [false, true]]);
		await f.emit('RecentGamesSetResult', 1, { winnerSlot: 1, note: 'left early' }); // the one who left had won
		expect([f.score(), await asked(f), f.set.getState().phase]).toEqual([[0, 2], [null, null], 'setComplete']);
	});
	it('on one computer too, where Slippi knows whose buttons they were. A warm-up is nobody\'s there, without a question', async () => {
		const f = await froggi();
		await f.startSet(3);
		await f.play(game(1, { end: 'warmup' }), game(1, { end: 'quits', stage: 8 }));
		expect([f.score(), await why(f)]).toEqual([[1, 0], [null, { winnerSlot: 0, ask: 'left', quit: true }]]);
	});
	/** Left after some seconds with all stocks: `angry` = after some hits, so it only looks like a warm-up. */
	const early = (n: number, angry: boolean, stage = 31) => {
		const g = online(1, n, { stage, end: 'warmup' }), stats = g.replay.getStats(), last = g.replay.getLatestFrame();
		if (angry) stats.overall[0].totalDamage = 60;
		if (angry) last.frame = 2000;
		g.replay.getStats = () => stats;
		g.replay.getLatestFrame = () => last;
		mockTails.set(g.file, { stalled: false, leaving: [1] });
		return g;
	};
	const why = async (f: Froggi) => (await f.games.getRecentGames()).map(({ resultOverride: r }) => r && { winnerSlot: r.winnerSlot, ...(r.ask && { ask: r.ask }), ...(r.quit && { quit: r.quit }) });
	it('who quits in the second game loses it, before the first stock and with the score level', async () => {
		const f = await host();
		await f.play(online(2, 1), early(2, true, 8));
		expect([f.score(), await why(f)]).toEqual([[1, 1], [null, { winnerSlot: 0, ask: 'left', quit: true }]]);
		const even = cut(3, 0, { leaving: [0] }, 3), last = even.replay.getLatestFrame();
		Object.values(last.players).forEach((p: any) => (p.post.percent = 40));
		await f.play(even);
		expect([f.score(), (await why(f))[2]]).toEqual([[1, 2], { winnerSlot: 1, ask: 'left', quit: true }]);
	});
	it('in the first game that looks like a warm-up too, so the host is asked. Without that look it counts', async () => {
		const f = await host();
		await f.play(early(1, true));
		expect([f.score(), await why(f)]).toEqual([[0, 0], [{ winnerSlot: null, ask: 'left' }]]);
		const g = await host();
		await g.play(cut(1, 1, { leaving: [1] }));
		expect([g.score(), await why(g)]).toEqual([[1, 0], [{ winnerSlot: 0, ask: 'left', quit: true }]]);
	});
	it('a short warm-up counts for nobody, also later in the set', async () => {
		const f = await host();
		await f.play(online(1, 1), early(2, false, 8));
		expect([f.score(), await why(f)]).toEqual([[1, 0], [null, null]]);
	});
	it('the host changes who won after somebody quit, and takes it back. Swapped sides take the point along', async () => {
		const f = await host();
		await f.play(online(2, 1), early(2, true, 8));
		await f.emit('RecentGamesSetResult', 1, { winnerSlot: 1, note: 'by mistake' });
		expect([f.score(), (await why(f))[1]]).toEqual([[0, 2], { winnerSlot: 1 }]);
		await f.emit('RecentGamesSetResult', 1, null);
		expect([f.score(), (await why(f))[1]]).toEqual([[1, 1], { winnerSlot: 0, quit: true }]);
		await f.emit('SwapSides', 'sides');
		expect([f.score(), (await why(f))[1]]).toEqual([[1, 1], { winnerSlot: 1, quit: true }]);
	});
	it('the other game was closed, or the host quit: nobody knows', async () => {
		const f = await host();
		await f.play(cut(1, 0));
		expect([f.score(), await asked(f)]).toEqual([[0, 0], ['left']]);
	});
	it('a short warm-up is nobody\'s, without a question', async () => {
		const f = await host();
		const warmup = online(1, 1, { end: 'warmup' });
		mockTails.set(warmup.file, { stalled: true, leaving: [] });
		await f.play(warmup);
		expect([f.score(), await asked(f)]).toEqual([[0, 0], [null]]);
	});
	it('outside a set nobody is asked', async () => {
		const f = await froggi();
		await f.play(cut(1, 0, { stalled: true }));
		expect(await asked(f)).toEqual([null]);
	});
	it('a broadcast that stops in the middle', async () => {
		const f = await froggi();
		await f.startSet(3);
		const g = cut(1, 0);
		const live = broadcast(f, g);
		await f.start(live);
		const end = g.replay.getGameEnd;
		g.replay.getGameEnd = () => undefined;
		jest.useFakeTimers({ doNotFake: ['setImmediate', 'nextTick', 'queueMicrotask'] });
		f.launcher.ended(g.file);
		await jest.advanceTimersByTimeAsync(5000);
		jest.useRealTimers();
		await new Promise((resolve) => setTimeout(resolve, 100));
		g.replay.getGameEnd = end;
		expect([f.score(), await asked(f)]).toEqual([[0, 0], ['lost']]);
	});
});
