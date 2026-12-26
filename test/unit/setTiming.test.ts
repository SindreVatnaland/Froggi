import 'reflect-metadata';
import { closeAll, FALCO, FOX, froggi, game, mango, MARTH, player, SHEIK, stranger, type Game } from './helpers/setHarness';
import { StatsDisplay } from '../../electron/services/statsDisplay';
import { gameData } from '../../frontend/src/lib/utils/startgg';
import { winnersKnown } from '../../frontend/src/lib/utils/strikeSides';

// The order of things: Undo, clicks while a game ends, restarts, replays, and an update from 2.0.0-beta.100.
const MATCH = 'mode.direct-2026-a', RANKED = 'mode.ranked-2026-r', UNRANKED = 'mode.unranked-2026-u';
type Froggi = Awaited<ReturnType<typeof froggi>>;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Mango is on port 1, Zain on port 2. */
const online = (winner: number, n: number, more = {}) => game(winner, { id: MATCH, n, ...more });
const elsewhere = (winner: number, id: string) => game(winner, { id, players: [mango(1), stranger(2)] });

/** That replay runs in Dolphin: Slippi sends the game again, without a match id. */
const watched = (g: Game): Game => {
	g.replay.key = `seed${g.live().randomSeed}`; // found by its seed
	return { ...g, live: () => ({ ...g.live(), matchInfo: { matchId: null, sessionId: null, gameNumber: null, tiebreakerNumber: null } }) };
};

/** What start.gg would get: its entrant 1 is the first name of the set, as at the start. */
const reported = ({ set }: Froggi) => {
	const state = set.getState();
	const names = state.sidesSwapped ? [state.p2Name, state.p1Name] : [state.p1Name, state.p2Name];
	const entrants = names.map((name) => ({ id: name, name, tags: [name] }));
	return winnersKnown(state) ? gameData(state.games, { id: '1', entrants } as never, !!state.sidesSwapped).map((g) => g.winnerId) : 'Who won?';
};
const stages = async (f: Froggi) => (await f.games.getRecentGames()).map((g) => g.settings?.stageId);
/** The name beside the higher score on stream. */
const leads = (f: Froggi) => { const [one, two] = f.stream(); return one === two ? 'nobody' : f.shown()[one > two ? 0 : 1]; };

let stats: any;
const init = StatsDisplay.prototype['initListeners' as never] as () => void;
(StatsDisplay.prototype as any).initListeners = function () { stats = this; return init.call(this); };

/** In the app the database is another process: an answer takes a moment. */
const databaseElsewhere = (f: Froggi) => {
	const sqlite = f.games['sqliteGame'] as any, repo = sqlite.gameStatsRepo;
	const far = Object.fromEntries(['find', 'save', 'update', 'remove'].map((name) => [name, async (...args: unknown[]) => { await wait(2); return repo[name](...args); }]));
	sqlite.gameStatsRepo = new Proxy(repo, { get: (target, key) => far[key as string] ?? (typeof target[key] === 'function' ? target[key].bind(target) : target[key]) });
};
/** Reading a replay keeps Froggi busy (0.1-0.5 s): what is clicked meanwhile is handled right after it. */
const clickedMeanwhile = (g: Game, click: () => unknown) => {
	const real = g.replay.getStats;
	g.replay.getStats = () => { setTimeout(click); return real(); };
};

beforeAll(() => void jest.spyOn(console, 'log').mockImplementation(() => undefined));
afterAll(closeAll);

describe('Undo', () => {
	it('after "Swap sides": the results stay with who won', async () => {
		const f = await froggi();
		await f.startSet(5);
		await f.play(online(1, 1));
		await f.emit('PickStage', 8);
		await f.emit('SwapSides', 'sides');
		await f.emit('StrikeUndoAction');
		await f.play(online(1, 2, { stage: 8 }));
		expect({ set: f.winners(), startgg: reported(f), stream: leads(f) }).toEqual({ set: ['Mango', 'Mango'], startgg: ['Mango', 'Mango'], stream: 'Mango' });
	});
	it('after the host turned the names: stream and set say the same', async () => {
		const f = await froggi();
		await f.startSet(3, ['Zain', 'Mango']);
		await f.addByHand(1);
		await f.emit('StrikeStage', f.set.getState().stages[0]);
		await f.emit('StrikePeople', true);
		await f.emit('StrikeUndoAction');
		expect({ stream: leads(f), set: f.winners() }).toEqual({ stream: 'Zain', set: ['Zain'] });
	});
	it('a name that was typed since stays', async () => {
		const f = await froggi();
		await f.startSet(3, ['Player 1', 'Player 2']);
		await f.emit('SelectCharacter', 1, FOX);
		await f.emit('StrikeSetName', 2, 'Zain');
		await f.emit('StrikeUndoAction');
		expect(f.set.getState().p2Name).toBe('Zain');
	});
	it('of "Cancel game": the game counts again', async () => {
		const f = await froggi();
		await f.startSet(3);
		await f.strike(FOX, MARTH);
		const g = online(1, 1);
		await f.start(g);
		await f.emit('MarkWarmup');
		await f.emit('StrikeUndoAction');
		const { phase } = f.set.getState();
		await f.end(g);
		expect({ phase, score: f.score() }).toEqual({ phase: 'playing', score: [1, 0] });
	});
	it('of "End match" when the next game runs already: that game counts', async () => {
		const f = await froggi();
		await f.startSet(5);
		await f.play(online(1, 1));
		await f.emit('StrikeEndMatch', 2);
		const g = online(1, 2, { stage: 8 });
		await f.start(g);
		await f.emit('StrikeUndoAction');
		await f.end(g);
		await f.play(online(1, 3, { stage: 3 }));
		expect({ set: f.winners(), stream: f.stream() }).toEqual({ set: ['Mango', 'Mango', 'Mango'], stream: [3, 0] });
	});
});

describe('Only the set\'s games count', () => {
	it.each([3, 5] as const)('a best of %i is started while a ranked game with somebody else runs', async (bestOf) => {
		const f = await froggi();
		const ranked = elsewhere(1, RANKED);
		await f.start(ranked);
		await f.startSet(bestOf);
		await f.end(ranked);
		const after = f.winners();
		await f.play(online(1, 1, { stage: 8 }), online(1, 2, { stage: 3 }));
		expect({ after, set: f.winners() }).toEqual({ after: [], set: ['Mango', 'Mango'] });
	});
	it('a best of 5 waits, an unranked game runs, and the host adds a game by hand meanwhile', async () => {
		const f = await froggi();
		await f.startSet(5);
		const unranked = elsewhere(1, UNRANKED);
		await f.start(unranked);
		await f.addByHand(2);
		await f.end(unranked);
		expect(f.winners()).toEqual(['Zain']);
	});
	it('"Run replay" in the overlay editor', async () => {
		const f = await froggi();
		await f.startSet(3);
		const g = online(1, 1);
		g.replay.getFrames = () => ({ 0: { frame: 0, players: {} } });
		await f.play(g);
		await f.emit('SimulateGameStart');
		await wait(60);
		await f.emit('SimulateGameEnd'); // "Stop replay", or the editor is closed
		await wait(30);
		expect({ set: f.winners(), phase: f.set.getState().phase, startgg: reported(f), stream: f.stream() }).toEqual({ set: ['Mango'], phase: 'stageBan', startgg: ['Mango'], stream: [1, 0] });
	});
	it('"Run replay" while a real game is played, or one that starts: the editor is told, and closing it later ends nothing on stream', async () => {
		const f = await froggi(), told: number[] = [];
		f.stats['localEmitter'].on('SimulateGameEnd', () => told.push(1));
		const [one, two] = [online(1, 1), online(1, 2, { stage: 8 })];
		one.replay.getFrames = () => ({ 0: { frame: 0, players: {} }, 1: { frame: 1, players: {} }, 2: { frame: 2, players: {} } });
		const over = () => f.live.getGameStats();
		await f.start(one);
		await f.emit('SimulateGameStart'); // "A game is being played."
		const refused = told.length;
		await f.end(one);
		const first = over();
		await f.emit('SimulateGameEnd');
		expect([refused, over() === first]).toEqual([1, true]);
		await f.emit('SimulateGameStart');
		await f.start(two);
		const stopped = told.length;
		await f.end(two);
		const second = over();
		await f.emit('SimulateGameEnd');
		expect([stopped, over() === second]).toEqual([2, true]);
	});
	it('"Run replay" with an online replay from before, offline friendlies are on stream', async () => {
		const f = await froggi();
		const old = elsewhere(1, UNRANKED);
		old.replay.getFrames = () => ({ 0: { frame: 0, players: {} } });
		f.found(old);
		await f.play(game(1), game(2, { stage: 8 }));
		await f.emit('SimulateGameStart');
		await wait(60);
		await f.play(game(1, { stage: 3 }));
		expect(f.stream()).toEqual([2, 1]);
	});
	it('"Run replay" while an offline game of the set is played: that game counts', async () => {
		const f = await froggi();
		const old = elsewhere(1, UNRANKED);
		old.replay.getFrames = () => ({ 0: { frame: 0, players: {} } });
		f.found(old);
		await f.startSet(3);
		const g = game(2);
		await f.start(g);
		await f.emit('SimulateGameStart');
		await wait(60);
		await f.end(g);
		expect({ set: f.winners(), stream: f.stream() }).toEqual({ set: ['Zain'], stream: [0, 1] });
	});
	it.each([['online', () => online(1, 1)], ['offline', () => game(1)]])('%s: a replay is watched in Dolphin between two games of the set', async (_, first) => {
		const f = await froggi();
		await f.startSet(3);
		const one = first();
		await f.play(one);
		await f.play(watched(one));
		expect([f.winners(), f.set.getState().phase]).toEqual([['Mango'], 'stageBan']);
	});
	it('no set: they watch a replay of theirs in Dolphin, then they play', async () => {
		const f = await froggi();
		await f.play(watched(online(1, 1)));
		await f.play(online(2, 1, { id: 'mode.direct-2026-b' }));
		expect(f.stream()).toEqual([0, 1]);
	});
	it('replays loaded for friendlies leave the finished set alone', async () => {
		const f = await froggi();
		await f.startSet(3);
		await f.play(online(1, 1), online(1, 2, { stage: 8 }));
		const friendly = online(2, 3, { stage: 3 });
		await f.play(friendly);
		expect([f.set.getState().phase, f.winners()]).toEqual(['setComplete', ['Mango', 'Mango']]);
		await f.emit('LoadSetGames', [friendly.file], true, false);
		expect([f.set.getState().phase, f.winners()]).toEqual(['setComplete', ['Mango', 'Mango']]);
	});
	it('"From replay" with a game that is in the list', async () => {
		const f = await froggi();
		await f.startSet(5);
		const [one, two] = [online(1, 1), online(2, 2, { stage: 8 })];
		await f.play(one, two);
		await f.emit('AddSetGameFromReplay', one.file);
		await wait(30);
		expect(f.winners()).toEqual(['Mango', 'Zain']);
	});
});

describe('Clicked in the moment a game ends, while Froggi reads its replay', () => {
	const setOf = async () => {
		const f = await froggi();
		await f.startSet(5);
		await f.play(online(1, 1), online(1, 2, { stage: 8 }));
		databaseElsewhere(f);
		return f;
	};
	it('"Swap sides": every result stays with who won', async () => {
		const f = await setOf();
		const g = online(2, 3, { stage: 3 });
		await f.start(g);
		clickedMeanwhile(g, () => f.emit('SwapSides', 'sides'));
		await f.end(g);
		await wait(150);
		await f.play(online(2, 4, { stage: 28 }));
		await wait(150);
		expect({ set: f.winners(), startgg: reported(f) }).toEqual({ set: ['Mango', 'Mango', 'Zain', 'Zain'], startgg: ['Mango', 'Mango', 'Zain', 'Zain'] });
	});
	it('a game is deleted: the one just played stays', async () => {
		const f = await setOf();
		const g = online(2, 3, { stage: 3 });
		await f.start(g);
		clickedMeanwhile(g, () => f.emit('RecentGamesDelete', 0));
		await f.end(g);
		await wait(150);
		expect({ list: await stages(f), set: f.winners() }).toEqual({ list: [8, 3], set: ['Mango', 'Zain'] });
	});
	it('"Start set" for the next match: it has its own games, not the last one of the match before', async () => {
		const f = await setOf();
		const g = online(1, 3, { stage: 3 });
		await f.start(g);
		clickedMeanwhile(g, () => f.startSet(3, ['Hbox', 'Armada']));
		await f.end(g);
		await wait(150);
		const begins = f.score();
		const next = (n: number) => game(2, { id: 'mode.direct-2026-next', n, players: [player('HBOX#0', 'Hbox', 1, SHEIK), player('ARMA#0', 'Armada', 2, FALCO)] });
		for (const n of [1, 2]) { await f.start(next(n)); await wait(60); }
		const two = next(3);
		await f.play(two);
		await wait(150);
		expect({ begins, set: f.winners() }).toEqual({ begins: [0, 0], set: ['Armada'] });
	});
	it.each([0, 20])('"Swap sides" while games are still being loaded (%i ms later)', async (ms) => {
		const f = await froggi();
		await f.startSet(5);
		const [one, two] = [online(1, 1), online(1, 2, { stage: 8 })];
		f.found(one, two);
		databaseElsewhere(f);
		const loading = f.emit('LoadSetGames', [one.file, two.file], true, false);
		await wait(ms);
		await f.emit('SwapSides', 'sides');
		await loading;
		await wait(150);
		await f.play(online(2, 3, { stage: 3 }));
		await wait(150);
		const right = ['Mango', 'Mango', 'Zain'];
		expect({ set: f.winners(), startgg: reported(f), stream: leads(f) }).toEqual({ set: right, startgg: right, stream: 'Mango' });
	});
	it('two clicks on "Swap sides": everything is as before', async () => {
		const f = await setOf();
		await Promise.all([f.emit('SwapSides', 'sides'), f.emit('SwapSides', 'sides')]);
		await wait(150);
		expect({ shown: f.shown(), stream: f.stream(), startgg: reported(f) }).toEqual({ shown: ['Mango', 'Zain'], stream: [2, 0], startgg: ['Mango', 'Mango'] });
	});
});

describe('"Swap sides" is not forgotten (Mango plays on port 1)', () => {
	it('"Start set" while a game runs, offline', async () => {
		const f = await froggi();
		const g = game(1);
		await f.start(g);
		await f.emit('SwapSides', 'sides');
		await f.startSet(3, ['Zain', 'Mango']);
		const seat = f.live1().find((p) => p.displayName === 'Mango')?.port;
		await f.end(g);
		expect({ seat, stream: leads(f), set: f.winners() }).toEqual({ seat: 1, stream: 'Mango', set: ['Mango'] });
	});
	it('a rematch, offline: "Start set" has the names as they are shown', async () => {
		const f = await froggi();
		await f.startSet(3);
		await f.emit('SwapSides', 'sides');
		await f.play(game(1), game(1, { stage: 8 }));
		const [one, two] = f.shown() as [string, string];
		await f.startSet(3, [one, two]);
		await f.play(game(1));
		expect({ stream: leads(f), set: f.winners() }).toEqual({ stream: 'Mango', set: ['Mango'] });
	});
	it('friendlies after the set, which nobody closed, offline', async () => {
		const f = await froggi();
		await f.startSet(3);
		await f.emit('SwapSides', 'sides');
		await f.play(game(1), game(1, { stage: 8 }));
		await f.play(game(1));
		expect(leads(f)).toBe('Mango');
	});
	it('a friendly after the set, which nobody closed, online: the dashboard has the names of the set and the score of the friendlies', async () => {
		const f = await froggi();
		await f.startSet(3);
		await f.emit('SwapSides', 'sides');
		await f.play(online(1, 1), online(1, 2, { stage: 8 }));
		await f.play(online(1, 3, { stage: 3 }));
		const { p1Name, p2Name } = f.set.getState(); // +page.svelte: as long as the set isn't closed
		const dashboard = [p1Name, p2Name][f.stream()[0] > f.stream()[1] ? 0 : 1];
		// "Games" → change the winner → "Mango won"
		await f.emit('RecentGamesSetResult', 0, { winnerSlot: [p1Name, p2Name].indexOf('Mango'), note: 'it was Mango' });
		expect({ dashboard, stream: leads(f) }).toEqual({ dashboard: 'Mango', stream: 'Mango' });
	});
	it('clicked while Froggi asks Slippi for the ratings (first game online)', async () => {
		const f = await froggi();
		await f.startSet(3);
		stats.api = { getPlayerWithRankStats: async (p: object) => { await wait(60); return { ...p, rank: {} }; } };
		const g = online(1, 1);
		const started = f.start(g);
		await wait(30);
		await f.emit('SwapSides', 'sides');
		await started;
		await f.end(g);
		expect(leads(f)).toBe('Mango');
	});
});

describe('Replays and names', () => {
	it.each([true, false])('one of the replays has no end (Dolphin crashed): the others are loaded (in a set: %s)', async (inSet) => {
		const f = await froggi();
		if (inSet) await f.startSet(5);
		await f.play(online(1, 1), online(2, 2, { stage: 8 }));
		const [good, crashed] = [online(1, 3, { stage: 3 }), online(1, 4, { stage: 28 })];
		crashed.replay.getGameEnd = () => null;
		f.found(good, crashed);
		let error = '';
		await stats.loadSetGames([good.file, crashed.file], true).catch((err: Error) => (error = err.message));
		await wait(30);
		expect({ error, list: await stages(f) }).toEqual({ error: '', list: [3] });
	});
	it('game 1 by hand, then game 2 "From replay": it comes second', async () => {
		const f = await froggi();
		await f.startSet(5);
		await f.addByHand(1);
		const two = online(2, 2, { stage: 8, ago: 60 });
		f.found(two);
		await f.emit('AddSetGameFromReplay', two.file);
		await wait(30);
		expect({ set: f.winners(), lastWinner: f.set.getState().lastWinner }).toEqual({ set: ['Mango', 'Zain'], lastWinner: 2 });
	});
	it('Slippi\'s server gives no rating: the names are who plays', async () => {
		const f = await froggi();
		await f.play(elsewhere(1, UNRANKED));
		stats.api = { getPlayerWithRankStats: async () => undefined }; // api.ts on any error
		const g = online(2, 1);
		await stats.handleGameStart(g.live()).catch(() => undefined);
		expect(f.shown()).toEqual(['Mango', 'Zain']);
	});
});

/** The data of 2.0.0-beta.100: games under Slippi's match id, sides on the first one only, no list of the set, no `byName`. */
async function released(games: Game[], { swap = false, since = [] as Game[], bestOf = 5 as 3 | 5 } = {}) {
	const [had, set] = [await froggi(), await froggi()];
	await set.startSet(bestOf);
	await had.play(...games);
	await set.play(...games);
	if (swap) for (const f of [had, set]) await f.emit('SwapSides', 'sides');
	await had.play(...since);
	const state = set.set.getState();
	had.store.set('strike.state', { ...state, over: since.length > 0, games: state.games.map(({ byName: _, ...g }) => g) });
	for (const key of ['game.setList', 'game.sides', 'game.recent.at']) had.store.delete(key as never);
	const rows = (await had.games.getRecentGames()) as unknown as { id: number }[];
	for (const { id } of rows.slice(1)) await (had.games['sqliteGame'] as any).gameStatsRepo.update(id, { sides: null });
	return froggi(had.dir);
}

describe('Updated from beta.100', () => {
	it('friendlies were played after the set: one of them changes, the finished set doesn\'t', async () => {
		const f = await released([online(1, 1), online(1, 2, { stage: 8 })], { bestOf: 3, since: [online(2, 3, { stage: 3 })] });
		await f.addByHand(2);
		expect(f.winners()).toEqual(['Mango', 'Mango']);
	});
});

describe('In the middle of a set', () => {
	it.each([[false, 'online'], [true, 'online'], [false, 'offline'], [true, 'offline']])('updated from beta.100 in the middle of a set (swapped: %s, %s)', async (swap, kind) => {
		const make = (winner: number, n: number, stage: number) => (kind === 'online' ? online(winner, n, { stage }) : game(winner, { stage }));
		const f = await released([make(1, 1, 31), make(2, 2, 8)], { swap });
		const three = make(1, 3, 3);
		await f.start(three); // it can be running at the update
		await f.end(three);
		await f.emit('SwapSides', 'sides');
		await f.play(make(1, 4, 28));
		expect({ set: f.winners(), stream: leads(f), list: await stages(f) }).toEqual({ set: ['Mango', 'Zain', 'Mango', 'Mango'], stream: 'Mango', list: [31, 8, 3, 28] });
	});
	it.each([false, true])('Froggi restarts between a game\'s start and its end (swapped: %s)', async (swap) => {
		const before = await froggi();
		await before.startSet(3);
		await before.play(online(1, 1));
		const g = online(1, 2, { stage: 8 });
		await before.start(g);
		if (swap) await before.emit('SwapSides', 'sides');
		const f = await froggi(before.dir);
		await f.start(g); // Dolphin sends the running game from its beginning
		await f.end(g);
		expect({ set: f.winners(), stream: leads(f), startgg: reported(f) }).toEqual({ set: ['Mango', 'Mango'], stream: 'Mango', startgg: ['Mango', 'Mango'] });
	});
	it.each([true, false])('Dolphin connects again: the same game starts twice, it counts once (in a set: %s)', async (inSet) => {
		const f = await froggi();
		if (inSet) await f.startSet(3);
		const g = online(1, 1);
		await Promise.all([f.start(g), f.start(g)]);
		await f.end(g);
		await f.play(online(2, 2, { stage: 8 }));
		expect(f.stream()).toEqual([1, 1]);
	});
	it('left at once, a disconnect and a game without a replay don\'t count, the next one does', async () => {
		const f = await froggi();
		await f.startSet(3);
		const [cut, lost] = [online(1, 2, { stage: 8 }), online(2, 3, { stage: 3 })];
		cut.replay.getGameEnd = () => ({ gameEndMethod: 7, lrasInitiatorIndex: -1, placements: [] });
		await f.play(online(1, 1, { end: 'warmup' }), cut);
		await f.start(lost);
		const files = stats.getGameFiles;
		stats.getGameFiles = async () => [];
		await f.end(lost);
		stats.getGameFiles = files;
		const between = f.score();
		await f.play(online(2, 4, { stage: 28 }));
		expect({ between, set: f.winners() }).toEqual({ between: [0, 0], set: ['Zain'] });
	});
	it.each([true, false])('games 1 and 2 are loaded while game 3 is played (in a set: %s)', async (inSet) => {
		const f = await froggi();
		if (inSet) await f.startSet(5);
		const [one, two, three] = [online(1, 1), online(2, 2, { stage: 8 }), online(1, 3, { stage: 3 })];
		f.found(one, two);
		await f.start(three);
		await f.emit('LoadSetGames', [one.file, two.file], true, false);
		await wait(40);
		await f.end(three);
		expect({ stream: f.stream(), list: await stages(f) }).toEqual({ stream: [2, 1], list: [31, 8, 3] });
	});
	it.each(['RecentGamesDelete', 'SwapSides', 'ResetSet', 'StartSet', 'StrikeUndoAction'])('%s while the replay isn\'t found yet: the game is counted once, where it belongs', async (topic) => {
		const f = await froggi();
		await f.startSet(5);
		await f.play(online(1, 1));
		const g = online(1, 2, { stage: 8 });
		await f.start(g);
		const find = stats.findGameFromSettings;
		stats.findGameFromSettings = async (settings: unknown) => { await wait(80); return find(settings); };
		const ended = f.end(g);
		await wait(20);
		await f.emit(topic, ...({ RecentGamesDelete: [0], SwapSides: ['sides'], StartSet: ['Mango', 'Zain', 3, true, 'singles'] } as Record<string, unknown[]>)[topic] ?? []);
		await ended;
		await wait(30);
		const right = { RecentGamesDelete: [[8], ['Mango']], SwapSides: [[31, 8], ['Mango', 'Mango']], ResetSet: [[31, 8], []], StartSet: [[], []], StrikeUndoAction: [[31, 8], ['Mango', 'Mango']] }[topic];
		expect([await stages(f), f.winners()]).toEqual(right);
	});
});
