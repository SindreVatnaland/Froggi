import path from 'path';
import { SlippiGame } from '@slippi/slippi-js/node';
import { replayStats } from '../../electron/utils/replayStats';
import type { GameStats } from '../../frontend/src/lib/models/types/slippiData';
import { nulled, type StatsType } from '../../frontend/src/lib/models/types/slippiTypes';
import { getWinnerSide, isHandwarmers } from '../../frontend/src/lib/utils/gamePredicates';
import { cutReplay } from './helpers/cutReplay';

const sample = (file: string) => path.join(__dirname, '../sample-games', file);
const DOUBLES = ['online-teams-1/Replay 1 [W].slp', 'online-teams-1/Replay 2 [W].slp', 'online-teams-1/Replay 3 [W].slp', 'direct-doubles-set-1/Replay 1 [W].slp'];
const read = (replay: string | Buffer) => {
	const slp = new SlippiGame(replay as string), found = replayStats(slp);
	const game = (postGameStats: StatsType | null) => ({ settings: nulled(slp.getSettings()), gameEnd: nulled(slp.getGameEnd()), lastFrame: nulled(slp.getLatestFrame()), postGameStats }) as unknown as GameStats;
	return { slp, ...found, stats: found.stats!, game: game(found.stats), before: game(nulled(slp.getStats())) };
};

describe('doubles: damage, KOs and stocks of all four (slippi-js has none)', () => {
	it.each(DOUBLES)('%s was played, and counts', (file) => {
		const { stats, game, before, slp } = read(sample(file));
		for (const { totalDamage, playerIndex } of stats.overall) {
			expect(totalDamage).toBeGreaterThan(200);
			// Every stock but the one somebody still has: ended, and one after the other.
			const mine = stats.stocks.filter((stock) => stock.playerIndex === playerIndex), left = slp.getLatestFrame()!.players[playerIndex]?.post.stocksRemaining ?? 0;
			expect(mine.map((stock) => stock.count)).toEqual([4, 3, 2, 1].slice(0, mine.length));
			expect(mine.filter((stock) => stock.endFrame === null)).toHaveLength(Math.min(left, 1));
			expect(4 - mine.filter((stock) => stock.endFrame !== null).length).toBe(left);
		}
		expect(stats.overall.reduce((sum, o) => sum + o.killCount, 0)).toBeLessThanOrEqual(stats.stocks.filter((stock) => stock.endFrame !== null).length);
		expect([isHandwarmers(game), getWinnerSide(game)]).toEqual([false, getWinnerSide(before)]);
		expect(getWinnerSide(before)).toBeDefined(); // stored by a Froggi from before: all 0, and still a game
	});

	it('a stock that somebody gives to a teammate is not a KO, and the one they are on goes on', () => {
		// The same game, begun with one stock more, which a teammate takes on frame `given`.
		const numbers = (given: number) => {
			const slp = new SlippiGame(sample(DOUBLES[3])), frames = slp.getFrames();
			for (const key of Object.keys(frames).map(Number)) { const post = frames[key].players[1]?.post; if (post && key < given) post.stocksRemaining! += 1; }
			const stats = replayStats(slp).stats!;
			return { kos: stats.overall.map((o) => o.killCount), stocks: stats.stocks.filter((stock) => stock.playerIndex === 1).map((stock) => [stock.count, stock.endFrame]) };
		};
		const { kos, stocks } = numbers(-Infinity);
		expect(stocks).toEqual([[4, 381], [3, 4678], [2, 6714], [1, 12484]]);
		expect(numbers(4300)).toEqual({ kos, stocks: [[5, 381], [4, 4678], [2, 6714], [1, 12484]] }); // hit last by an opponent, at 94 %
	});

	it('the same games, quit after a few seconds, are warm-ups', () => {
		for (const file of DOUBLES) expect(getWinnerSide(read(cutReplay(sample(file), 400, 2)).game)).toBeUndefined();
		expect(isHandwarmers(read(cutReplay(sample(DOUBLES[3]), 777, 2)).game)).toBe(true); // 15 seconds
	});
});

describe('a tie is settled with an ordinary game: both throw away their stocks, and only the last one counts', () => {
	/** A real game as if nobody had been hit before both were on their last stock. `then` = how hard they hit after that. */
	const lastStock = (then = 1) => {
		const slp = new SlippiGame(sample('unranked-set-1/Replay 5 [W].slp')), whole = slp.getStats()!, frames = slp.getFrames();
		const posts = (key: number) => slp.getSettings()!.players.flatMap((p) => frames[key].players[p.playerIndex]?.post ?? []);
		const keys = Object.keys(frames).map(Number).sort((a, b) => a - b), from = keys.find((key) => posts(key).every((post) => post.stocksRemaining === 1))!;
		for (const key of keys) for (const post of posts(key)) post.percent = key < from ? 0 : post.percent! * then;
		return { slp, whole, from };
	};

	it('the stats are those of that stock, by slippi-js; all stocks are still there', () => {
		const { slp, whole, from } = lastStock();
		const { stats, playedFrom } = replayStats(slp);
		expect(playedFrom).toBe(from);
		expect(stats!.stocks).toHaveLength(whole.stocks.length);
		for (const { playerIndex, totalDamage, killCount } of stats!.overall) {
			const punishes = whole.conversions.filter((c) => c.playerIndex !== playerIndex && c.startFrame > from); // of a conversion the one who is hit
			expect(killCount).toBe(punishes.filter((c) => c.didKill).length);
			expect(totalDamage).toBeCloseTo(punishes.flatMap((c) => c.moves).reduce((sum, move) => sum + move.damage, 0), 0);
		}
		expect(stats!.overall.some((o) => o.killCount === 1)).toBe(true);
		expect(stats!.overall[0].inputCounts.total).toBeLessThan(whole.overall[0].inputCounts.total);
	});

	it('it never changes whether the game counts', () => {
		const { slp, whole } = lastStock(0.1);
		slp.getSettings()!.gameInfoBlock!.gameBitfield3 = 142; // no pause: hardly any damage and one KO would be a warm-up
		jest.spyOn(slp, 'getStats').mockReturnValue({ ...whole, overall: whole.overall.map((o) => ({ ...o, totalDamage: 60 })) });
		expect(replayStats(slp).stats!.overall.map((o) => o.totalDamage)).toEqual([60, 60]);
	});
});
