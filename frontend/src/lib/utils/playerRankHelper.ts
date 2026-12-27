import type { RankedNetplayProfile, RankedNetplaySeason } from '../models/types/slippiData';

/** Slippi gives a rank after this many ranked sets in a season ("None" without one, then "Pending"). In the game it says "Unranked" until then. */
export const SETS_FOR_A_RANK = 5;

/** The lowest rating of each rank, as in Slippi's launcher and in the game. */
const RANKS: [number, string][] = [
	[2350, 'MASTER 3'], [2275, 'MASTER 2'], [2191.75, 'MASTER 1'],
	[2136.28, 'DIAMOND 3'], [2073.67, 'DIAMOND 2'], [2003.92, 'DIAMOND 1'],
	[1927.03, 'PLATINUM 3'], [1843, 'PLATINUM 2'], [1751.83, 'PLATINUM 1'],
	[1653.52, 'GOLD 3'], [1548.07, 'GOLD 2'], [1435.48, 'GOLD 1'],
	[1315.75, 'SILVER 3'], [1188.88, 'SILVER 2'], [1054.87, 'SILVER 1'],
	[913.72, 'BRONZE 3'], [765.43, 'BRONZE 2'], [-Infinity, 'BRONZE 1'],
];

/** `sets`: won and lost in this season. */
export function getPlayerRank(rating: number, regionalPlacement: number | null | undefined, globalPlacement: number | null | undefined, sets: number | null | undefined): string {
	if (!((sets ?? 0) >= SETS_FOR_A_RANK)) return 'UNRANKED';
	if (rating >= 2191.75 && (regionalPlacement || globalPlacement)) return 'GRANDMASTER';
	return RANKS.find(([from]) => rating >= from)?.[1] ?? 'UNRANKED';
}

/** Their rating. Without a ranked set this season it is only the number everybody starts with: then there is none. */
export const ratingOf = (profile: Pick<RankedNetplayProfile, 'rating' | 'totalSets'> | null | undefined): number | undefined => (profile?.totalSets ? profile.rating : undefined);

/** The seasons that are over and that they played in, oldest first. */
export const pastSeasons = (profile: Pick<RankedNetplayProfile, 'seasons'> | null | undefined): RankedNetplaySeason[] => {
	const start = ({ season }: RankedNetplaySeason) => Date.parse(season?.startedAt ?? '') || 0;
	return (profile?.seasons ?? []).filter((s) => s.wins + s.losses > 0 && (s.season?.status ?? 'COMPLETED') === 'COMPLETED').sort((a, b) => start(a) - start(b));
};

/**
 * A new season began between the two: in one season the number of sets only goes up, and the one that ended is a past season now. The same
 * numbers with one more past season are still the old one: Slippi listed it before it started anew. Made-up ranks ("Run replay") say nothing.
 */
export const isNewSeason = (before: RankedNetplayProfile | null | undefined, now: RankedNetplayProfile | null | undefined): boolean => {
	if (!before || !now || before.isMock || now.isMock) return false;
	const isSame = now.totalSets === before.totalSets && now.rating === before.rating;
	return now.totalSets < before.totalSets || (!isSame && before.seasons !== undefined && pastSeasons(now).length > pastSeasons(before).length);
};

/** The rating season by season, up to now. */
export const ratingHistory = (profile: RankedNetplayProfile | null | undefined): number[] => [...pastSeasons(profile).map((s) => s.ratingOrdinal), ratingOf(profile)].filter((rating) => rating !== undefined);
