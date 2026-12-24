import { CustomElement } from '../../frontend/src/lib/models/constants/customElement';
import { VisibilityOption, VisibilityToggle } from '../../frontend/src/lib/models/types/animationOption';
import { elementName, getElementKind } from '../../frontend/src/lib/utils/elementKind';
import { playerOptions } from '../../frontend/src/lib/utils/playerVariants';
import { SAMPLE_TOURNAMENT, isTournamentElement, rowMeaning, startggVisibilityOption, tournamentText, upsetFactor } from '../../frontend/src/lib/utils/tournament';

describe('start.gg on overlays', () => {
	it('the upset factor as the scene counts it', () => {
		expect([[14, 3], [2, 1], [3, 1], [3, 2], [6, 5], [8, 1], [13, 4], [32, 1]].map(([won, lost]) => upsetFactor(won, lost))).toEqual([5, 1, 2, 1, 0, 5, 4, 9]);
		expect([upsetFactor(1, 14), upsetFactor(null, 3), upsetFactor(3, null), upsetFactor(5, 5)]).toEqual([0, 0, 0, 0]);
	});

	it('every element is a text with an example, and empty without data', () => {
		const all = Object.values(CustomElement).filter((id): id is number => typeof id === 'number' && CustomElement[id].startsWith('Tournament'));
		expect([all.length, all.every(isTournamentElement)]).toEqual([14, true]);
		for (const id of all) {
			expect([CustomElement[id], getElementKind(id), !!tournamentText(id, SAMPLE_TOURNAMENT)]).toEqual([CustomElement[id], 'text', true]);
			expect([tournamentText(id, null), tournamentText(id, undefined, 3), tournamentText(id, { name: '', event: '', entrants: null, standings: [], set: null })]).toEqual(['', '', '']);
		}
	});

	it('a row further down than there are is empty; a set with a known winner only is W-L', () => {
		const at = (id: CustomElement, row: number) => tournamentText(id, SAMPLE_TOURNAMENT, row);
		expect([at(CustomElement.TournamentStandingsName, 5), at(CustomElement.TournamentStandingsPlace, 6), at(CustomElement.TournamentStandingsRecord, 1), at(CustomElement.TournamentStandingsName, 32)]).toEqual(['Pivot', '5', '8-0', '']);
		expect(at(CustomElement.TournamentEarlierSetScore, 2)).toBe('2-3');
		const unknown = { ...SAMPLE_TOURNAMENT, set: { ...SAMPLE_TOURNAMENT.set!, earlier: [{ tournament: 'x', round: 'y', score: [null, null] as [null, null], won: 2 as const }] } };
		expect(tournamentText(CustomElement.TournamentEarlierSetScore, unknown)).toBe('L-W');
	});

	it('their names tell the rows apart, and a team is one', () => {
		const name = (elementId: number, data = {}) => elementName({ elementId, data });
		expect([name(CustomElement.TournamentStandingsName), name(CustomElement.TournamentStandingsRecord, { row: 8 }), name(CustomElement.TournamentEarlierSetScore, { row: 2 }), name(CustomElement.TournamentPlayer2HeadToHead), name(CustomElement.TournamentName)])
			.toEqual(['Top name 1', 'Top record 8', 'Earlier set score 2', 'Player 2 head to head', 'Tournament name']);
		expect([name(CustomElement.InGamePlayerRadar), name(CustomElement.InGamePlayerRadarAnimated)]).toEqual(['Player radar dots', 'Player radar characters']);
		expect(rowMeaning(CustomElement.TournamentPlayer1Seed)).toBe('');
		expect(playerOptions(CustomElement.TournamentPlayer1Seed).map((o) => o.value)).toEqual(['p1', 'p2']);
	});

	it('conditions say yes, no, or nothing', () => {
		const is = (option: VisibilityOption, toggle: VisibilityToggle, info: typeof SAMPLE_TOURNAMENT | null = SAMPLE_TOURNAMENT) => startggVisibilityOption({ [option]: toggle } as never, info);
		const all = [VisibilityOption.StartggSet, VisibilityOption.StartggStandings, VisibilityOption.StartggUpset, VisibilityOption.StartggLowerSeedLeads, VisibilityOption.StartggPlayedBefore];
		expect(all.map((option) => [is(option, VisibilityToggle.True), is(option, VisibilityToggle.False), is(option, VisibilityToggle.True, null), is(option, VisibilityToggle.False, null), is(option, VisibilityToggle.Disabled)])).toEqual(all.map(() => [true, false, false, true, false]));
		expect(is(VisibilityOption.IronManActive, VisibilityToggle.False)).toBe(false);
	});

	it('somebody has won the event when there is a first place: in a top 8 that is being played the best two share a place', () => {
		const won = (...places: number[]) => startggVisibilityOption({ [VisibilityOption.StartggWinner]: VisibilityToggle.True } as never, { ...SAMPLE_TOURNAMENT, standings: places.map((place, i) => ({ ...SAMPLE_TOURNAMENT.standings[i], place })) });
		expect([won(1, 2, 3), won(2, 2, 3), won(3, 3, 5), won()]).toEqual([true, false, false, false]);
	});

	it('"its row is filled" is about the element\'s own row: a plate is only there with somebody on it', () => {
		const five = { ...SAMPLE_TOURNAMENT, standings: SAMPLE_TOURNAMENT.standings.slice(0, 5) };
		const filled = (elementId: number, row?: number, info: typeof SAMPLE_TOURNAMENT | null = five) => startggVisibilityOption({ [VisibilityOption.StartggRowFilled]: VisibilityToggle.True } as never, info, { elementId, data: { row } });
		expect([undefined, 1, 5, 6, 16].map((row) => filled(CustomElement.CustomBox, row))).toEqual([true, true, true, false, false]);
		expect([3, 4].map((row) => filled(CustomElement.TournamentEarlierSetRound, row))).toEqual([true, false]); // that list has three
		expect(filled(CustomElement.CustomBox, 1, null)).toBe(false);
		expect(startggVisibilityOption({ [VisibilityOption.StartggRowFilled]: VisibilityToggle.False } as never, five, { elementId: CustomElement.CustomBox, data: { row: 6 } })).toBe(true);
	});
});
