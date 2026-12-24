import { CustomElement } from '../models/constants/customElement';
import { VisibilityOption, VisibilityToggle, type SelectedVisibilityCondition } from '../models/types/animationOption';
import type { TournamentInfo } from '../models/types/startgg';

// start.gg on overlays and in flows. The data comes from electron/services/startggService.ts (getInfo).

/** So many rounds before the final a seed is expected to go out: 1 = 0, 2 = 1, 3 = 2, 4 = 3, 5 and 6 = 4, 7 and 8 = 5, 9 to 12 = 6 … */
const rounds = (seed: number) => (seed < 2 ? 0 : Math.floor(Math.log2(seed - 1)) + Math.ceil(Math.log2((2 * seed) / 3)));

/** The usual "upset factor": 0 when the better seed won, both were expected to come as far, or a seed is unknown. */
export const upsetFactor = (winner: number | null | undefined, loser: number | null | undefined) => (winner && loser ? Math.max(0, rounds(winner) - rounds(loser)) : 0);

/** Words and numbers from start.gg. */
export const isTournamentElement = (elementId: number) => elementId >= 5400 && elementId < 5500;

/** What row 1 is, for elements that show one row of a list (payload.row). */
export const rowMeaning = (elementId: number): string =>
	[CustomElement.TournamentStandingsName, CustomElement.TournamentStandingsPlace, CustomElement.TournamentStandingsRecord, CustomElement.TournamentStandingsSeed].includes(elementId)
		? '1 is the best'
		: [CustomElement.TournamentEarlierSetTournament, CustomElement.TournamentEarlierSetRound, CustomElement.TournamentEarlierSetScore].includes(elementId)
			? '1 is the latest'
			: '';

/** The words of a start.gg element. Empty when start.gg has nothing for it. */
export function tournamentText(elementId: number, info: TournamentInfo | null | undefined, row = 1): string {
	const line = info?.standings[row - 1];
	const set = info?.set;
	const earlier = set?.earlier[row - 1];
	const say = (value: string | number | null | undefined) => String(value ?? '');
	switch (elementId) {
		case CustomElement.TournamentName: return say(info?.name);
		case CustomElement.TournamentEvent: return say(info?.event);
		case CustomElement.TournamentEntrants: return say(info?.entrants);
		case CustomElement.TournamentStandingsName: return say(line?.name);
		case CustomElement.TournamentStandingsPlace: return say(line?.place);
		case CustomElement.TournamentStandingsSeed: return say(line?.seed);
		case CustomElement.TournamentStandingsRecord: return line?.won == null || line.lost == null ? '' : `${line.won}-${line.lost}`;
		case CustomElement.TournamentPlayer1Seed: return say(set?.seeds[0]);
		case CustomElement.TournamentPlayer2Seed: return say(set?.seeds[1]);
		case CustomElement.TournamentPlayer1HeadToHead: return say(set?.wins?.[0]);
		case CustomElement.TournamentPlayer2HeadToHead: return say(set?.wins?.[1]);
		case CustomElement.TournamentEarlierSetTournament: return say(earlier?.tournament);
		case CustomElement.TournamentEarlierSetRound: return say(earlier?.round);
		// Only the winner is known: as start.gg writes it.
		case CustomElement.TournamentEarlierSetScore: return !earlier ? '' : earlier.score.includes(null) ? (earlier.won === 1 ? 'W-L' : 'L-W') : earlier.score.join('-');
	}
	return '';
}

/** "Shown when", start.gg. `item` = the element that asks: "Its row is filled" is about its own row. */
export function startggVisibilityOption(option: SelectedVisibilityCondition, info: TournamentInfo | null | undefined, item?: { elementId: number; data: { row?: number } }): boolean {
	const set = info?.set;
	const lines = item && rowMeaning(item.elementId) === '1 is the latest' ? set?.earlier : info?.standings;
	const now: [VisibilityOption, boolean][] = [
		[VisibilityOption.StartggSet, !!set],
		[VisibilityOption.StartggStandings, !!info?.standings.length],
		[VisibilityOption.StartggRowFilled, !!lines?.[(item?.data.row ?? 1) - 1]],
		[VisibilityOption.StartggWinner, info?.standings[0]?.place === 1],
		[VisibilityOption.StartggUpset, !!set?.upset],
		[VisibilityOption.StartggLowerSeedLeads, !!set?.lowerLeads],
		[VisibilityOption.StartggPlayedBefore, !!set?.earlier.length],
	];
	return now.some(([name, is]) => option[name] === (is ? VisibilityToggle.True : VisibilityToggle.False));
}

/** In the editor and in previews. */
export const SAMPLE_TOURNAMENT: TournamentInfo = {
	name: 'Lily Pad 12',
	event: 'Melee Singles',
	entrants: 128,
	standings: [
		['Wavedash', 8, 0, 2], ['Moonwalk', 7, 2, 1], ['Ledgehog', 7, 2, 5], ['Shine', 6, 2, 3], ['Pivot', 5, 2, 14], ['Upsmash', 5, 2, 4],
		['Teeter', 5, 2, 7], ['Crouch', 4, 2, 9], ['Jab', 4, 2, 6], ['Tomahawk', 4, 2, 11],
		['Dashback', 4, 2, 8], ['Fastfall', 3, 2, 10], ['Spotdodge', 3, 2, 12], ['Ledgedash', 3, 2, 19], ['Taunt', 3, 2, 16], ['Reverse', 2, 2, 13],
	].map(([name, won, lost, seed], i) => ({ place: [1, 2, 3, 4, 5, 5, 7, 7, 9, 9, 9, 9, 13, 13, 13, 13][i], name: String(name), won: Number(won), lost: Number(lost), seed: Number(seed) })),
	set: {
		seeds: [3, 14],
		wins: [4, 2],
		earlier: [
			{ tournament: 'Lily Pad 11', round: 'Winners Final', score: [3, 1], won: 1 },
			{ tournament: 'Pond Party', round: 'Losers Final', score: [2, 3], won: 2 },
			{ tournament: 'Tadpole Weekly 40', round: 'Grand Final', score: [3, 0], won: 1 },
		],
		upset: 5,
		lowerLeads: true,
	},
};
