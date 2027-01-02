import 'reflect-metadata';
import { at, closeAll, FALCO, FOX, froggi, game, mango, MARTH, SHEIK, stranger, zain } from './helpers/setHarness';
import { gameKind } from '../../frontend/src/lib/utils/gamePredicates';
import { gameData } from '../../frontend/src/lib/utils/startgg';
import { winnersKnown } from '../../frontend/src/lib/utils/strikeSides';

/** A set's games from start to score, with Froggi's own services. Every case here was once counted wrong. */
const DIRECT = 'mode.direct-2026-a', NEXT = 'mode.direct-2026-b', UNRANKED = 'mode.unranked-2026-u';
const foreign = (winner: number, n = 1, id = UNRANKED) => game(winner, { id, n, players: [mango(1), stranger(2)] });
const online = (winner: number, n: number, more = {}) => game(winner, { id: DIRECT, n, ...more });
type Froggi = Awaited<ReturnType<typeof froggi>>;
/** What start.gg would get. */
const reported = ({ set }: Froggi) => {
	const state = set.getState();
	const entrants = [state.sidesSwapped ? state.p2Name : state.p1Name, state.sidesSwapped ? state.p1Name : state.p2Name].map((name) => ({ id: name, name, tags: [name] }));
	return winnersKnown(state) ? gameData(state.games, { id: '1', entrants } as never, !!state.sidesSwapped).map((g) => g.winnerId) : 'who won?';
};

beforeAll(() => void jest.spyOn(console, 'log').mockImplementation(() => undefined));
afterAll(closeAll);
jest.setTimeout(30000);

describe("Other games don't touch the set", () => {
	it.each([1, 2])('an unranked game while the set waits (won by port %i)', async (winner) => {
		const f = await froggi();
		await f.startSet(3);
		await f.play(foreign(winner));
		expect(f.score()).toEqual([0, 0]);
		await f.play(online(1, 1), online(2, 2, { stage: 8 }), online(1, 3, { stage: 3 }));
		expect([f.score(), f.stream(), f.set.getState().phase]).toEqual([[2, 1], [2, 1], 'setComplete']);
	});

	it('an unranked game in the middle of the set: the stream shows it, then goes back to the set', async () => {
		const f = await froggi();
		await f.startSet(5);
		await f.play(online(1, 1), online(2, 2, { stage: 8 }));
		const between = foreign(1);
		await f.start(between);
		expect([f.stream(), f.shown()]).toEqual([[0, 0], ['Mango', 'Random']]);
		await f.end(between);
		expect([f.stream(), f.score()]).toEqual([[1, 0], [1, 1]]);
		const third = online(1, 3, { stage: 3 });
		await f.start(third);
		expect([f.stream(), f.shown()]).toEqual([[1, 1], ['Mango', 'Zain']]);
		await f.end(third);
		expect([f.stream(), f.score()]).toEqual([[2, 1], [2, 1]]);
	});

	it('friendlies after the set, and a rematch in the same online match', async () => {
		const f = await froggi();
		await f.startSet(3);
		await f.play(online(1, 1), online(1, 2, { stage: 8 }));
		await f.play(online(2, 3), online(2, 4));
		expect([f.set.getState().phase, f.score(), f.stream()]).toEqual(['setComplete', [2, 0], [0, 2]]);
		await f.startSet(3);
		await f.play(online(2, 5));
		expect([f.score(), f.stream()]).toEqual([[0, 1], [0, 1]]);
	});

	it('ranked is best of 3, also while a best of 5 waits', async () => {
		const f = await froggi();
		await f.startSet(5);
		const ranked = (winner: number, n: number, id: string) => foreign(winner, n, id);
		await f.play(ranked(1, 1, 'mode.ranked-2026-a'), ranked(1, 2, 'mode.ranked-2026-a'));
		expect(f.stream()).toEqual([2, 0]);
		await f.play(ranked(1, 1, 'mode.ranked-2026-b')); // the same two again
		expect([f.stream(), f.score()]).toEqual([[1, 0], [0, 0]]);
	});

	it("a swap made for the set's game 1 isn't for somebody else's match", async () => {
		const f = await froggi();
		await f.startSet(3);
		await f.emit('SwapSides', 'sides');
		await f.play(foreign(1));
		expect([f.shown(), f.stream()]).toEqual([['Mango', 'Random'], [1, 0]]);
		await f.play(online(1, 1));
		expect([f.shown(), f.stream(), f.winners()]).toEqual([['Zain', 'Mango'], [0, 1], ['Mango']]);
	});
});

describe('Without a set of the host', () => {
	it('game after game in one online match: every best of 3 begins at 0-0', async () => {
		const f = await froggi();
		const scores = [];
		for (const [i, winner] of [1, 1, 2, 1, 2, 1].entries()) {
			const g = online(winner, i + 1);
			await f.start(g);
			scores.push([...f.stream()].join('-'));
			await f.end(g);
		}
		expect([scores, f.stream()]).toEqual([['0-0', '1-0', '0-0', '0-1', '1-1', '0-0'], [1, 0]]);
	});

	it('offline games are no part of the online match before them', async () => {
		const f = await froggi();
		await f.play(foreign(1), game(2));
		expect(f.stream()).toEqual([0, 1]);
		await f.play(game(1));
		expect(f.stream()).toEqual([1, 1]);
		expect((await f.games.getRecentGames()).map((g) => g.settings?.matchInfo.mode)).toEqual(['local', 'local']);
	});

	it.each([['offline', () => game(1)], ['online, connected again', () => game(1, { id: NEXT })]])('%s: the next day begins at 0-0, a break of an hour does not', async (_, next) => {
		const f = await froggi();
		await f.play(_ === 'offline' ? game(1) : online(1, 1));
		f.store.set('game.recent.at', Date.now() - 3600_000);
		await f.play(next());
		expect(f.stream()).toEqual([2, 0]);
		await f.play(_ === 'offline' ? game(1) : online(1, 1));
		f.store.set('game.recent.at', Date.now() - 20 * 3600_000);
		await f.play(next());
		expect(f.stream()).toEqual([1, 0]);
	});

	it('"Swap sides" before the first game counts for it, not for the next day', async () => {
		for (const [hours, score] of [[1, [0, 1]], [20, [1, 0]]] as const) {
			const f = await froggi();
			await f.emit('PlayersUpdate', [at(1, FOX), at(2, MARTH)]); // somebody is on stream
			await f.emit('SwapSides', 'sides');
			f.store.set('game.recent.at', Date.now() - hours * 3600_000);
			await f.play(game(1));
			expect(f.stream()).toEqual(score);
		}
	});

	it('"Swap sides" while nobody is there shows nothing, and turns nobody later', async () => {
		const f = await froggi();
		await f.emit('SwapSides', 'sides');
		await f.play(game(1));
		expect(f.stream()).toEqual([1, 0]);

		const set = await froggi();
		await set.startSet(3, ['Player 1', 'Player 2']);
		await set.emit('SwapSides', 'sides');
		expect(set.set.getState().sidesSwapped).toBeFalsy(); // or the phones would change places
		await set.emit('StrikeSetName', 1, 'Nova');
		await set.emit('StrikeSetName', 2, 'Kite');
		await set.play(game(1));
		expect([set.stream(), set.score(), set.set.getState().p1Name]).toEqual([[1, 0], [1, 0], 'Nova']);
		await set.emit('SwapSides', 'sides');
		expect([set.stream(), set.score(), set.set.getState().p1Name]).toEqual([[0, 1], [0, 1], 'Kite']);
	});

	it('"Swap sides" without a set: names that were typed change places', async () => {
		const f = await froggi();
		await f.emit('PlayersUpdate', f.live1().map((p, i) => ({ ...p, displayName: ['Nova', 'Kite'][i] }))); // the dialog "Names"
		await f.emit('SwapSides', 'sides');
		expect(f.shown()).toEqual(['Kite', 'Nova']);
	});

	it('Froggi restarts in the middle of an online match', async () => {
		const before = await froggi();
		await before.play(online(1, 1));
		const f = await froggi(before.dir), numbers = before.live.getMatchStats();
		expect(numbers?.overall?.length).toBe(2);
		expect(JSON.stringify(f.live.getMatchStats())).toBe(JSON.stringify(numbers)); // the set's statistics are there again too
		const second = online(2, 2, { stage: 8 });
		await f.start(second);
		expect([f.shown(), f.stream()]).toEqual([['Mango', 'Zain'], [1, 0]]);
		await f.end(second);
		expect(f.stream()).toEqual([1, 1]);
	});
});

describe('What the host adds, loads and changes', () => {
	it.each([['online', online(2, 2, { stage: 8 })], ['offline', game(2, { stage: 8 })]])('%s: game 1 was missed and is added while game 2 is played', async (_, second) => {
		const f = await froggi();
		await f.startSet(5);
		await f.start(second);
		await f.addByHand(1, 0);
		expect(f.score()).toEqual([1, 0]);
		await f.end(second);
		expect([f.score(), f.stream(), f.winners()]).toEqual([[1, 1], [1, 1], ['Mango', 'Zain']]);
	});

	it.each([false, true])('Froggi was closed for game 2: the host loads games 1 and 2 (while game 3 is played: %s)', async (playing) => {
		const [one, two, three] = [game(1, { ago: 600 }), game(1, { stage: 8, ago: 300 }), game(2, { stage: 3 })];
		const before = await froggi();
		await before.startSet(5);
		await before.play(one);
		const f = await froggi(before.dir);
		f.found(one, two);
		if (playing) await f.start(three);
		await f.emit('LoadSetGames', [one.file, two.file], true, false);
		expect(f.score()).toEqual([2, 0]);
		if (!playing) await f.start(three);
		await f.end(three);
		expect([f.score(), f.stream(), (await f.games.getRecentGames()).length]).toEqual([[2, 1], [2, 1], 3]);
	});

	it('the players had other ports in the game that is deleted, moved or added', async () => {
		const two = [game(1, { id: DIRECT }), game(2, { id: NEXT, stage: 8, players: [mango(2), zain(1)] })]; // Mango wins both
		let f = await froggi();
		await f.startSet(5);
		await f.play(...two, game(1, { id: NEXT, n: 2, stage: 3, players: [mango(2), zain(1)] }));
		expect(f.winners()).toEqual(['Mango', 'Mango', 'Zain']);
		await f.emit('RecentGamesReorder', 1, 0);
		expect(f.winners()).toEqual(['Mango', 'Mango', 'Zain']);
		await f.emit('RecentGamesDelete', 1);
		expect([f.winners(), reported(f)]).toEqual([['Mango', 'Zain'], ['Mango', 'Zain']]);

		f = await froggi();
		await f.startSet(5);
		await f.play(two[1]);
		const missed = game(2, { id: DIRECT, ago: 900 }); // Zain
		f.found(missed);
		await f.emit('AddSetGameFromReplay', missed.file);
		expect([f.winners(), f.stream()[0] + f.stream()[1]]).toEqual([['Zain', 'Mango'], 2]);
	});

	it('games loaded with "Swap sides" keep their winners', async () => {
		const f = await froggi();
		await f.startSet(5);
		const list = [online(1, 1, { ago: 900 }), online(1, 2, { stage: 8, ago: 500 })];
		await f.play(list[0]);
		f.found(...list);
		await f.emit('LoadSetGames', list.map((g) => g.file), true, true);
		expect([f.winners(), f.stream()]).toEqual([['Mango', 'Mango'], [0, 2]]);
	});

	it('a result is corrected: before the next game it counts, then the set is over', async () => {
		const f = await froggi();
		await f.startSet(3);
		await f.play(online(1, 1), online(2, 2, { stage: 8 }), online(1, 3, { stage: 3 }));
		await f.emit('RecentGamesSetResult', 2, { winnerSlot: 1, note: '' });
		expect(f.score()).toEqual([1, 2]);
		await f.start(online(1, 4));
		await f.emit('RecentGamesSetResult', 2, { winnerSlot: 0, note: '' });
		expect([f.score(), f.stream()]).toEqual([[1, 2], [0, 0]]);
	});
});

describe('Who is Player 1', () => {
	it.each([['before', false], ['while', true]])('"Swap sides" %s game 1 is played', async (_, playing) => {
		for (const g of [() => game(1), () => online(1, 1)]) {
			const f = await froggi();
			await f.startSet(3);
			const first = g();
			if (playing) await f.start(first);
			await f.emit('SwapSides', 'sides');
			if (!playing) await f.start(first);
			await f.end(first);
			expect([f.set.getState().p1Name, f.stream(), f.score()]).toEqual(['Zain', [0, 1], [0, 1]]);
		}
	});

	it('"Swap sides" between two sets of the same online match', async () => {
		const f = await froggi();
		await f.play(online(1, 1));
		await f.startSet(3);
		await f.emit('SwapSides', 'sides');
		await f.play(online(1, 2, { stage: 8 }));
		expect([f.shown(), f.stream(), f.winners()]).toEqual([['Zain', 'Mango'], [0, 1], ['Mango']]);
	});

	it.each([false, true])('game 1 is added by hand: Player 1 won it (after "Swap sides": %s)', async (swapped) => {
		const f = await froggi();
		await f.startSet(3);
		if (swapped) await f.emit('SwapSides', 'sides');
		await f.addByHand(1);
		await f.play(game(swapped ? 2 : 1, { stage: 8 }));
		expect([f.stream(), f.score()]).toEqual([[2, 0], [2, 0]]);
	});

	// Mango has Fox, Zain Marth: [ports in game 1, ports after it].
	it.each([
		[[1, 2], [3, 2]], [[1, 2], [4, 2]], [[1, 2], [1, 3]], [[1, 2], [3, 4]], [[1, 3], [2, 3]], [[1, 2], [2, 3]], [[2, 3], [1, 2]],
	])('offline they move from ports %j to %j', async (from, to) => {
		const f = await froggi();
		await f.startSet(5);
		const on = ([m, z]: number[], winner: 0 | 1, stage: number) => game([m, z][winner], { stage, players: [at(m, FOX), at(z, MARTH)] });
		await f.play(on(from, 0, 31), on(to, 0, 8), on(to, 1, 3));
		expect([f.stream(), f.score(), f.live1().map((p) => p.characterId)]).toEqual([[2, 1], [2, 1], [FOX, MARTH]]);
	});

	it('game 1 by hand, then they turn out to sit the other way round', async () => {
		const f = await froggi();
		await f.startSet(5);
		await f.addByHand(1);
		await f.play(online(2, 2, { stage: 8, players: [mango(2), zain(1)] }), online(1, 3, { stage: 3, players: [mango(2), zain(1)] }));
		expect([f.winners(), reported(f)]).toEqual([['Mango', 'Mango', 'Zain'], ['Mango', 'Mango', 'Zain']]);
	});

	it('offline the characters they picked tell: game 1 by hand, game 2 on the other ports', async () => {
		const f = await froggi();
		await f.startSet(5);
		await f.strike(FOX, MARTH);
		await f.addByHand(1, 0, [FOX, MARTH]);
		await f.strike(FOX, MARTH);
		await f.play(game(2, { stage: 8, players: [at(1, MARTH), at(2, FOX)] }));
		expect(f.winners()).toEqual(['Mango', 'Mango']);
	});

	it('the same character twice says nothing: the winner the host names stays, also when game 2 shows who sits where', async () => {
		const f = await froggi();
		await f.startSet(5);
		await f.strike(FOX, FOX);
		await f.play(game(1, { players: [at(1, FOX), at(2, FOX)] }));
		expect(reported(f)).toBe('who won?');
		await f.emit('RecentGamesSetResult', 0, { winnerSlot: 1, note: '' });
		expect([f.winners(), reported(f)]).toEqual([['Zain'], ['Zain']]);
		await f.strike(FOX, MARTH);
		await f.play(game(1, { stage: 8, players: [at(1, MARTH), at(2, FOX)] }));
		expect([f.winners(), reported(f)]).toEqual([['Zain', 'Zain'], ['Zain', 'Zain']]);
	});

	it('a game by hand between real ones, and before the first', async () => {
		let f = await froggi();
		await f.startSet(5);
		await f.play(online(1, 1, { stage: 8 }));
		await f.addByHand(1);
		await f.play(online(2, 3, { stage: 3 }), online(2, 4, { stage: 2 }));
		expect(f.winners()).toEqual(['Mango', 'Mango', 'Zain', 'Zain']);

		f = await froggi();
		await f.startSet(5);
		await f.play(online(2, 2, { stage: 8, players: [mango(2), zain(1)] }));
		await f.addByHand(f.set.getState().p1Name === 'Mango' ? 1 : 2, 0);
		await f.play(online(1, 3, { stage: 3, players: [mango(2), zain(1)] }));
		expect(f.winners()).toEqual(['Mango', 'Mango', 'Zain']);
	});

	it('other people were on stream, game 1 is added by hand: the right names in game 2', async () => {
		const f = await froggi();
		await f.play(foreign(1));
		await f.startSet(3);
		await f.addByHand(1);
		await f.start(online(2, 2, { stage: 8 }));
		expect(f.shown()).toEqual(['Mango', 'Zain']);
	});
});

describe('Doubles', () => {
	const TEAMS = { names: ['Red Bulls', 'Blue Whales'], tags: { p1: ['Mango', 'Zain'], p2: ['Hbox', 'Plup'] } };
	/** Red Bulls (Fox + Sheik) sit on ports 3 and 4. */
	const doubles = (winner: number, stage = 31, end?: 'warmup') => game(winner, { stage, end, players: [at(1, MARTH, 1), at(2, FALCO, 1), at(3, FOX, 0), at(4, SHEIK, 0)] });
	const start = async () => {
		const f = await froggi();
		await f.emit('StartSet', 'Red Bulls', 'Blue Whales', 3, true, 'doubles', TEAMS, 'Winners Final');
		await f.strike(FOX, MARTH, [SHEIK, FALCO]);
		return f;
	};
	const leads = (f: Froggi) => f.teams()[f.stream()[0] > f.stream()[1] ? 0 : 1];

	it('the second team sits on the lower ports: names and score are of the same team', async () => {
		const f = await start();
		await f.play(doubles(3));
		expect([leads(f), f.winners()]).toEqual(['Red Bulls', ['Red Bulls']]);
		const who = Object.fromEntries(f.live1().map((p) => [p.displayName, p.characterId]));
		expect(who).toEqual({ Mango: FOX, Zain: SHEIK, Hbox: MARTH, Plup: FALCO });
		await f.play(doubles(1, 8));
		expect([f.stream(), f.winners()]).toEqual([[1, 1], ['Red Bulls', 'Blue Whales']]);
	});

	it('a warm-up that somebody quits counts nowhere, as in singles: on stream, in the set, for start.gg', async () => {
		const [two, four] = [await froggi(), await start()];
		await two.startSet(3);
		await two.strike(FOX, MARTH);
		await two.play(game(1, { end: 'warmup' }));
		await four.play(doubles(3, 31, 'warmup'));
		for (const f of [two, four]) expect([f.stream(), f.score(), f.winners(), reported(f), f.set.getState().phase]).toEqual([[0, 0], [0, 0], [], [], 'playing']);
		await four.play(doubles(3));
		expect([leads(four), four.winners()]).toEqual(['Red Bulls', ['Red Bulls']]);
	});

	it('"Swap sides" turns all of it, the host\'s word changes who it was', async () => {
		const f = await start();
		await f.play(doubles(3));
		const [first] = f.teams();
		await f.emit('SwapSides', 'sides');
		expect([f.teams()[0] === first, leads(f), f.winners()]).toEqual([false, 'Red Bulls', ['Red Bulls']]);
		await f.emit('StrikePeople', !f.set.getState().sidesSwapped);
		expect([leads(f), f.winners()]).toEqual(['Blue Whales', ['Blue Whales']]);
	});
});

describe('A tie, Melee\'s sudden death after it, and the game that settles it', () => {
	it('the tie and the tiebreaker are stored and shown, each once; the sudden death counts nowhere', async () => {
		const f = await froggi();
		await f.startSet(3);
		const shown = jest.spyOn(f.live, 'setGameStats');
		const tie = game(1, { end: 'tie' }), bombs = game(1, { stage: 8, end: 'sudden death' }), last = game(2, { stage: 3 });
		await f.play(tie);
		await f.start(bombs);
		const before = JSON.stringify(f.live.fightStats.match());
		for (const percent of [300, 340]) f.live.trackFightStats({ frame: percent, players: { 0: { post: { stocksRemaining: 1, percent: 300 } }, 1: { post: { stocksRemaining: 1, percent, lastHitBy: 0 } } } } as never);
		await f.end(bombs);
		expect([f.stream(), JSON.stringify(f.live.fightStats.match())]).toEqual([[0, 0], before]);
		await f.play(last);
		const games = await f.games.getRecentGames();
		expect(shown.mock.calls.map(([stats]) => stats?.settings?.stageId)).toEqual([31, 3]);
		expect(games.map((g, i) => [g.settings?.stageId, gameKind(games, i)])).toEqual([[31, 'tie'], [3, 'tiebreaker']]);
		expect([f.stream().slice().sort(), f.winners()]).toEqual([[0, 1], ['Zain']]);
	});
});

describe('The host ends or cancels', () => {
	it.each(['played to the end', 'left at the start'])('End match while game 2 is played, and that game is %s', async (how) => {
		const f = await froggi();
		await f.startSet(5);
		await f.play(game(1));
		const second = game(2, { stage: 8, ...(how === 'left at the start' ? { end: 'warmup' as const } : {}) });
		await f.start(second);
		await f.emit('StrikeEndMatch', 1);
		await f.end(second);
		expect([f.set.getState().phase, f.set.getState().setWinner, f.winners()]).toEqual(['setComplete', 1, ['Mango']]);
	});

	it('Cancel game: it is quit after a stock, or played to the end', async () => {
		for (const end of ['quits', undefined] as const) {
			const f = await froggi();
			await f.startSet(3);
			await f.strike(FOX, MARTH);
			const first = game(1, { end });
			await f.start(first);
			await f.emit('MarkWarmup');
			await f.end(first);
			expect([f.score(), f.stream()]).toEqual([[0, 0], [0, 0]]);
			await f.strike(FOX, MARTH);
			await f.play(game(1));
			expect([f.score(), f.stream()]).toEqual([[1, 0], [1, 0]]);
		}
	});

	it('Undo right after a game keeps the game', async () => {
		const f = await froggi();
		await f.startSet(3);
		await f.strike(FOX, MARTH);
		await f.play(game(1));
		await f.emit('StrikeUndoAction');
		expect([f.winners(), reported(f)]).toEqual([['Mango'], ['Mango']]);
	});
});
