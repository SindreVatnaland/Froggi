import { searchPart } from '../../frontend/src/lib/utils/searchPart';

/** A few of the lines of "Add element", in its order: group, heading, name, description. */
const LINES = [
	['Game HUD', '', 'Stage', 'A picture of the stage being played'],
	['Game HUD', '', 'Timer, 1 decimal', '.0'],
	['Player HUD', '', 'Character', 'Stock icons to start with.'],
	['Player HUD', '', 'Stocks left', ''],
	['This set', '', 'Player 1 score', 'Games won in the set, also those you added by hand'],
	['Slippi rank', '', 'Connect code', ''],
	['Slippi rank', '', 'Your tag', ''],
	['Rank prediction', '', 'Rating after a win', ''],
	['Game 1', '', 'Player 2 score', ''],
	['start.gg', 'Their earlier sets', 'Score', 'Row 1 is the latest, for example: 3-1'],
] as const;
/** What a search lists, from the top. */
const found = (query: string) => {
	const parts = LINES.map(([group, heading, name, note]) => searchPart(query, [group, heading, name], `${name}${note}`));
	return [0, 1, 2].map((part) => LINES.filter((_, i) => parts[i] === part).map(([group, , name]) => `${group}: ${name}`));
};

it('lists what is or begins with the words first, then names that have them, then descriptions', () => {
	expect(found('score')).toEqual([['This set: Player 1 score', 'Game 1: Player 2 score', 'start.gg: Score'], [], []]);
	expect(found('Set  score')).toEqual([[], ['This set: Player 1 score', 'start.gg: Score'], []]);
	expect(found('stock')).toEqual([['Player HUD: Stocks left'], [], ['Player HUD: Character']]);
	expect(found('tag')).toEqual([['Slippi rank: Your tag'], ['Game HUD: Stage'], []]);
});

it('a group that begins with the words is a direct hit, before others that only have them', () => {
	expect(found('game 1')).toEqual([['Game 1: Player 2 score'], ['Game HUD: Timer, 1 decimal'], ['This set: Player 1 score']]);
	expect(found('rank')).toEqual([['Rank prediction: Rating after a win'], ['Slippi rank: Connect code', 'Slippi rank: Your tag'], []]);
});

it('the group "Last game" comes before what only stands under "The last game"', () => {
	expect(['Last game', 'The last game'].map((name) => searchPart('last game', [name]))).toEqual([0, 1]);
});

it('has everything without words, and nothing for what is not there', () => {
	expect(found('').map((part) => part.length)).toEqual([LINES.length, 0, 0]);
	expect(found('falco')).toEqual([[], [], []]);
});
