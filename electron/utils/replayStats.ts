import { ActionsComputer, ComboComputer, ConversionComputer, InputComputer, generateOverallStats, isDead } from '@slippi/slippi-js';
import type { SlippiGame } from '@slippi/slippi-js/node';
import { isDamaged } from '../../frontend/src/lib/models/constants/actionStates';
import { STAGE_DATA } from '../../frontend/src/lib/models/constants/stageData';
import type { EdgeGuard, GameStats, OverallTypeExtended, StatsTypeExtended } from '../../frontend/src/lib/models/types/slippiData';
import { nulled, type FrameEntryType, type PostFrameUpdateType, type StatsType, type StockType } from '../../frontend/src/lib/models/types/slippiTypes';
import { gaveStock, trackGame } from '../../frontend/src/lib/utils/fightStats';
import { isHandwarmers } from '../../frontend/src/lib/utils/gamePredicates';
import { playerKey } from '../../frontend/src/lib/utils/teams';

type Frames = Record<number, FrameEntryType>;

/**
 * A finished game's stats, for its set and for the game history: slippi-js's, and what it leaves out.
 *  - More than two players: no damage, KOs or stocks. They come from the frames, by the rules of the live ones (who hit last).
 *  - Stocks that everybody threw away (`playedFrom`): what was done before the last one isn't in it. `stocks` has them all.
 */
export function replayStats(slp: SlippiGame): { stats: StatsType | null; playedFrom?: number } {
	const stats: StatsType | null = nulled(slp.getStats()), settings = nulled(slp.getSettings());
	const raw = slp.getFrames(), frames = raw as unknown as Frames; // only read: a copy with null for undefined takes 20 times as long
	const keys = Object.keys(raw ?? {}).map(Number).sort((a, b) => a - b);
	if (!stats || !settings || !keys.length) return { stats };
	const players = settings.players.filter((p) => p);
	const { game, playedFrom } = trackGame(players, !!settings.isTeams, frames);
	if (players.length > 2) {
		const overall = stats.overall.map((o) => {
			const { damage, kos } = game[playerKey(players.find((p) => p.playerIndex === o.playerIndex)!)];
			return { ...o, totalDamage: damage, killCount: kos };
		});
		return { stats: { ...stats, overall, stocks: players.flatMap((p) => stocksOf(p.playerIndex, keys.map((key) => frames[key]))) }, playedFrom };
	}
	if (playedFrom === undefined) return { stats };

	const start = slp.getSettings()!, from = keys.filter((key) => key >= playedFrom && players.every((p) => raw[key].players[p.playerIndex]?.post)); // the file's last frame can be half a one
	const [actions, combos, conversions, inputs] = [new ActionsComputer(), new ComboComputer(), new ConversionComputer(), new InputComputer()];
	for (const computer of [actions, combos, conversions, inputs]) {
		computer.setup(start);
		for (const key of from) computer.processFrame(raw[key], raw);
	}
	const played = nulled({
		actionCounts: actions.fetch(), combos: combos.fetch(), conversions: conversions.fetch(),
		overall: generateOverallStats({ settings: start, inputs: inputs.fetch(), conversions: conversions.fetch(), playableFrameCount: from.length }),
	});
	// Whether the game counts never depends on it.
	const asGame = (postGameStats: StatsType) => ({ settings, gameEnd: nulled(slp.getGameEnd()), lastFrame: nulled(slp.getLatestFrame()), postGameStats }) as unknown as GameStats;
	const last = { ...stats, ...played };
	return isHandwarmers(asGame(last)) === isHandwarmers(asGame(stats)) ? { stats: last, playedFrom } : { stats, playedFrom };
}

/** One entry for every stock that somebody began, as slippi-js writes them. */
function stocksOf(playerIndex: number, frames: FrameEntryType[]): StockType[] {
	const stocks: StockType[] = [];
	let before: PostFrameUpdateType | null = null;
	for (const { players } of frames) {
		const post = players[playerIndex]?.post;
		if (!post) continue; // out of the game
		const stock = stocks.at(-1), left = post.stocksRemaining ?? 0;
		if (stock && before && left < (before.stocksRemaining ?? 0) && !gaveStock(post)) Object.assign(stock, { endFrame: post.frame, endPercent: before.percent ?? 0, deathAnimation: post.actionStateId });
		else if (stock && stock.endFrame === null) stock.currentPercent = post.percent ?? 0;
		else if (left && !isDead(post.actionStateId ?? 0)) stocks.push({ playerIndex, startFrame: post.frame ?? 0, endFrame: null, startPercent: 0, endPercent: null, currentPercent: 0, count: left, deathAnimation: null });
		before = post;
	}
	return stocks;
}

function computeEdgeguardStats(
	frames: Record<number, FrameEntryType>,
	defenderIdx: number,
	stageData: { leftLedgeX: number; rightLedgeX: number },
): EdgeGuard {
	let attempts = 0;
	let successes = 0;
	let attemptActive = false;
	let prevStocks = -1;

	const sortedFrames = Object.values(frames).sort((a, b) => (a.frame ?? 0) - (b.frame ?? 0));
	for (const frameEntry of sortedFrames) {
		const defPost = frameEntry.players?.[defenderIdx]?.post;
		if (!defPost) continue;

		const defX = defPost.positionX ?? 0;
		const defStocks = defPost.stocksRemaining ?? 0;
		const offStage = defX < stageData.leftLedgeX || defX > stageData.rightLedgeX;
		const inHitstun = isDamaged(defPost.actionStateId ?? -1);
		const stockLost = prevStocks > 0 && defStocks < prevStocks;

		if (!attemptActive) {
			if (offStage && inHitstun) {
				attemptActive = true;
				attempts++;
			}
		} else {
			if (stockLost) {
				successes++;
				attemptActive = false;
			} else if (!offStage && !inHitstun) {
				attemptActive = false;
			}
		}
		prevStocks = defStocks;
	}

	const unsuccessful = attempts - successes;
	return {
		totalAttempts: attempts,
		successfulAttempts: successes,
		unsuccessfulAttempts: unsuccessful,
		successfulAttemptsPercent: attempts > 0 ? (successes / attempts) * 100 : 0,
		unsuccessfulAttemptsPercent: attempts > 0 ? (unsuccessful / attempts) * 100 : 0,
	};
}

/** What a scene after a game shows: the stats with the edgeguards, which slippi-js doesn't count. */
export function finishedStats(game: SlippiGame | null): StatsTypeExtended | null {
	if (!game) return null;
	const { stats } = replayStats(game);
	if (!stats) return null;

	const settings = nulled(game.getSettings());
	const stageId = settings?.stageId ?? null;
	const stageData = stageId != null ? (STAGE_DATA[stageId] ?? null) : null;
	const frames = stageData ? nulled(game.getFrames()) : null;
	const players = settings?.players ?? [];

	const overall: OverallTypeExtended[] = (stats.overall ?? []).map(playerOverall => {
		let edgeGuard: EdgeGuard | undefined;
		if (frames && stageData) {
			const myIdx = playerOverall.playerIndex;
			const oppPlayer = players.find(p => p && p.playerIndex !== myIdx);
			const oppIdx = oppPlayer?.playerIndex ?? (myIdx === 0 ? 1 : 0);
			edgeGuard = computeEdgeguardStats(frames, oppIdx, stageData);
		}
		return { ...playerOverall, edgeGuard, recovery: undefined };
	});

	return { ...stats, overall } as StatsTypeExtended;
}
