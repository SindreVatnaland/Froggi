import { VisibilityOption, VisibilityToggle, type SelectedVisibilityCondition } from '../models/types/animationOption';
import type { GameStartMode, Player } from '../models/types/slippiData';
import { getPlayerRank } from './playerRankHelper';

/** What a rating goes up or down by, with its sign: "+18.5", "-9.9". Empty while one of the two isn't known, and when it stays as it is. */
export function ratingChange(from: number | null | undefined, to: number | null | undefined): string {
	if (typeof from !== 'number' || typeof to !== 'number') return '';
	const change = (to - from).toFixed(1);
	return Number(change) ? (to > from ? '+' : '') + change : '';
}

/** "You" among the people in the game: what a win or a loss brings is known of them, not of the player Froggi keeps. */
export const youInGame = <P extends { connectCode?: string }>(you: { connectCode?: string } | null | undefined, players: P[] | null | undefined): P | undefined =>
	you?.connectCode ? players?.find((player) => player?.connectCode === you.connectCode) : undefined;

/** The conditions about the kind of match and about your rank in it. What isn't known (yet) is a no. */
export function ratingVisibilityOption(option: SelectedVisibilityCondition, you: { connectCode?: string } | null | undefined, players: Player[], mode: GameStartMode | undefined): boolean {
	const { current, predictedRating } = youInGame(you, players)?.rank ?? {};
	const rankAt = (rating: number, sets: number) => getPlayerRank(rating, current?.dailyRegionalPlacement, current?.dailyGlobalPlacement, sets);
	const now = current ? rankAt(current.rating, current.totalSets) : '';
	const isNewRank = (rating: number | undefined) => !!current && rating !== undefined && rankAt(rating, current.totalSets + 1) !== now;
	const yes: [VisibilityOption, boolean][] = [
		[VisibilityOption.GameModeRanked, mode === 'ranked'],
		[VisibilityOption.GameModeUnranked, mode === 'unranked'],
		[VisibilityOption.GameModeDirect, mode === 'direct'],
		[VisibilityOption.RankPredictionKnown, players.some((player) => !!player?.rank?.predictedRating)],
		[VisibilityOption.RankPredictionIsPromotionGame, isNewRank(predictedRating?.win.ordinal)],
		[VisibilityOption.RankPredictionIsDemotionGame, now !== 'UNRANKED' && isNewRank(predictedRating?.loss.ordinal)], // the first rank of a season is none
	];
	return yes.some(([name, is]) => option[name] === (is ? VisibilityToggle.True : VisibilityToggle.False));
}
