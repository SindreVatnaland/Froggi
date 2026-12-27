import 'reflect-metadata';
import { closeAll, froggi, game, type Game } from './helpers/setHarness';
import { ratingChange, ratingVisibilityOption } from '../../frontend/src/lib/utils/ratingAtStake';
import { VisibilityOption, VisibilityToggle } from '../../frontend/src/lib/models/types/animationOption';
import type { GameStartMode, Player } from '../../frontend/src/lib/models/types/slippiData';

it('a difference has its own sign, once, and is empty while something is missing', () => {
	expect(ratingChange(2104.4, 2122.92)).toBe('+18.5');
	expect(ratingChange(2104.4, 2094.52)).toBe('-9.9');
	expect([ratingChange(2104.4, undefined), ratingChange(undefined, 2094.5), ratingChange(null, null)]).toEqual(['', '', '']);
	expect([ratingChange(2104.4, 2104.4), ratingChange(2104.4, 2104.38), ratingChange(2104.4, 2104.42)]).toEqual(['', '', '']); // never "-0.0"
});

describe('conditions about the kind of match and your rank in it', () => {
	const rated = (connectCode: string, rating: number, win?: number, loss?: number, totalSets = 30) =>
		({ connectCode, rank: { current: { rating, totalSets }, predictedRating: win === undefined ? undefined : { win: { ordinal: win }, loss: { ordinal: loss } } } }) as Player;
	const you = { connectCode: 'NOVA#001' };
	const { True, False } = VisibilityToggle;
	const is = (name: VisibilityOption, players: Player[], mode?: GameStartMode, toggle = True, me: { connectCode?: string } | null = you) => ratingVisibilityOption({ [name]: toggle } as never, me, players, mode);

	it('ranked, unranked, direct', () => {
		const modes = [VisibilityOption.GameModeRanked, VisibilityOption.GameModeUnranked, VisibilityOption.GameModeDirect];
		const now = (mode?: GameStartMode) => modes.map((name) => is(name, [], mode));
		expect([now('ranked'), now('unranked'), now('direct'), now('local'), now()]).toEqual([[true, false, false], [false, true, false], [false, false, true], [false, false, false], [false, false, false]]);
		expect([is(modes[0], [], 'direct', False), is(modes[0], [], 'ranked', False)]).toEqual([true, false]);
	});

	it('the rating at stake goes by the players in the game, also without a connect code in Settings', () => {
		const { RankPredictionKnown: known, RankPredictionIsPromotionGame: up, RankPredictionIsDemotionGame: down } = VisibilityOption;
		const waiting = [rated('NOVA#001', 2130), rated('KITE#002', 2231.7)];
		const there = [rated('KITE#002', 2231.7, 2239.3, 2218.3), rated('NOVA#001', 2130, 2148.5, 2120.1)]; // DIAMOND 2, a win makes DIAMOND 3
		expect([known, up, down].map((name) => is(name, waiting, 'ranked'))).toEqual([false, false, false]);
		expect([known, up, down].map((name) => is(name, waiting, 'ranked', False))).toEqual([true, true, true]);
		expect([known, up, down].map((name) => is(name, there, 'ranked'))).toEqual([true, true, false]);
		expect([known, up, down].map((name) => is(name, there, 'ranked', True, null))).toEqual([true, false, false]);
		// Slippi gives a rank from five sets on: until then none can be won or lost, and the first one is no way down.
		const afterSets = (sets: number) => [up, down].map((name) => is(name, [rated('NOVA#001', 2130, 2148.5, 2120.1, sets)], 'ranked'));
		expect([afterSets(3), afterSets(4)]).toEqual([[false, false], [true, false]]);
	});
});

describe('what a win and a loss bring', () => {
	beforeAll(() => void jest.spyOn(console, 'log').mockImplementation(() => undefined));
	afterAll(closeAll);
	const RATINGS: Record<string, number> = { 'MANG#0': 2104.4, 'ZAIN#0': 2231.7 };
	/** `silent` = Slippi's server has nothing about that player. */
	const withRanks = async (silent?: string) => {
		const f = await froggi();
		const rankOf = async (p: Player) => (p.connectCode === silent ? undefined : { ...p, rank: { current: { connectCode: p.connectCode, rating: RATINGS[p.connectCode], ratingMu: 48, ratingSigma: 2.8 } } });
		Object.assign(f.stats['api'], { getPlayerWithRankStats: rankOf });
		return Object.assign(f, { known: () => f.live1().map((p) => !!p.rank?.predictedRating) });
	};
	const RANKED = 'mode.ranked-2026-a', NEXT = 'mode.ranked-2026-b', YES = [true, true], NO = [false, false];
	/** That replay runs in Dolphin: Slippi sends the game again, without a match id. */
	const watched = (g: Game): Game => { g.replay.key = `seed${g.live().randomSeed}`; return { ...g, live: () => ({ ...g.live(), matchInfo: { matchId: null, sessionId: null, gameNumber: null, tiebreakerNumber: null } }) }; };

	it('is known for the whole ranked set, and gone for both with the new rating', async () => {
		const f = await withRanks();
		const [one, two, again] = [game(1, { id: RANKED, n: 1 }), game(1, { id: RANKED, n: 2 }), game(1, { id: NEXT, n: 1 })];
		await f.start(one);
		expect(f.known()).toEqual(YES);
		await f.end(one);
		await f.start(two);
		expect(f.known()).toEqual(YES);
		await f.end(two);
		f.players.setCurrentPlayerRankStats({ connectCode: 'MANG#0', rating: 2122.9 } as never);
		expect(f.known()).toEqual(NO);
		await f.start(again); // the same two in the next match
		expect(f.known()).toEqual(YES);
	});

	it('after a restart: known in the middle of a ranked set, not when it was over', async () => {
		const f = await withRanks();
		const restarted = async (g: Game) => { f.players.setCurrentPlayers(f.live1().map((p) => ({ ...p, rank: undefined }))); await f.stats['loadRanks'](g.live(), false, f.live1()); return f.known(); };
		const [one, two] = [game(1, { id: RANKED, n: 1 }), game(1, { id: RANKED, n: 2 })];
		await f.play(one);
		expect(await restarted(one)).toEqual(YES);
		await f.play(two);
		expect(await restarted(two)).toEqual(NO);
	});

	it('is nothing in other games, without both ranks, and in a replay', async () => {
		const f = await withRanks();
		await f.start(game(1, { id: RANKED, n: 1 })); // they leave in the middle of it
		await f.start(game(1, { id: 'mode.direct-2026-a', n: 1 }));
		expect(f.known()).toEqual(NO);
		await f.start(game(1, { id: 'mode.unranked-2026-a', n: 1 }));
		expect(f.known()).toEqual(NO);
		await f.start(watched(game(1, { id: 'mode.ranked-2026-z', n: 1 })));
		expect(f.known()).toEqual(NO);
		const half = await withRanks('ZAIN#0');
		await half.start(game(1, { id: RANKED, n: 1 }));
		expect(half.known()).toEqual(NO);
	});
});
