import { AnimationTrigger, VisibilityOption } from '../../frontend/src/lib/models/types/animationOption';
import { optionLabel } from '../../frontend/src/lib/utils/optionLabel';
import { CustomElement } from '../../frontend/src/lib/models/constants/customElement';
import { elementName } from '../../frontend/src/lib/utils/elementKind';

const NAMES = /Player \d|Team \d|Iron Man|Fountain of Dreams|Battlefield|Final Destination|Dream Land|Yoshi's Story|Pokémon Stadium|Standard|Full roster|Challenge|KO|RPS|DSR|"Ready"|"Go"|Start/g;

it.each([
	['conditions', Object.values(VisibilityOption).filter((o) => !o.endsWith('(Trigger)'))],
	['triggers', Object.values(AnimationTrigger).filter((o) => o !== AnimationTrigger.None)],
])('every one of the %s has its own label in plain words', (_, options) => {
	const labels = options.map(optionLabel);
	expect(options.filter((o, i) => labels[i] === o)).toEqual([]);
	expect(labels.filter((label, i) => labels.indexOf(label) !== i)).toEqual([]);
	// sentence case: after the first word only names (and controller buttons) have a capital
	expect(labels.filter((label) => / [A-Z][a-z]/.test(label.replace(NAMES, 'x')))).toEqual([]);
});

it('reads like a sentence', () => {
	expect(optionLabel('Post Game 2 Summary Player 1 Stock 1')).toBe('Player 1 ended game 2 with 1 stock or more');
	expect(optionLabel('Team 2 Player 2 Off Stage Left')).toBe("Team 2's second player is off stage on the left");
	expect(optionLabel('Player2 Percent Increase')).toBe('Player 2 takes damage');
	expect(optionLabel('Current Player Controller L Fully Pressed')).toBe('Your controller: L pressed all the way');
	expect(optionLabel('Slippi Stats Rating Difference Change')).toBe('Your rating difference changes');
});

it('names an element in a few words, the telling part inside the width of the layer list', () => {
	const name = (elementId: CustomElement, string?: string) => elementName({ elementId, data: { string } });
	expect(name(CustomElement.PostGamePlayer1OverallDamageTotal)).toBe('Player 1 damage dealt');
	expect(name(CustomElement.PostGameMatchPlayer1OverallDamageTotal)).toBe('Set player 1 damage dealt');
	expect(name(CustomElement.InGameCurrentPlayerPercent)).toBe('Your percent');
	expect(name(CustomElement.CurrentSetGame1Player2CharacterIcon)).toBe('Game 1 player 2 icon');
	expect([CustomElement.CurrentSetGameRecentPlayer1Score, CustomElement.CurrentSetGameRecentPlayer1StocksRemaining].map((id) => name(id))).toEqual(['Player 1 score', 'Last game player 1 stocks remaining']);
	expect(name(CustomElement.PostGamePlayer2ActionCountLCancelFail)).toBe('Player 2 L-cancel fail');
	expect([CustomElement.MinigameFriendLiveGame, CustomElement.MinigamePlayer1Progress, CustomElement.MinigameGoal, CustomElement.MinigamePlayer2ProgressBar].map((id) => name(id)))
		.toEqual(["Friend's live game", 'Player 1 progress', 'Round goal', 'Player 2 progress bar']);
	expect(name(CustomElement.CustomString)).toBe('Text');
	expect(name(CustomElement.CustomString, ' GG ')).toBe('GG');
	const slotted = (playerSlot: 't1p1' | 't2p1' | 't1p2' | 't2p2') => elementName({ elementId: CustomElement.InGamePlayer1Percent, data: { playerSlot } });
	expect([slotted('t1p1'), slotted('t2p1'), slotted('t1p2'), slotted('t2p2')]).toEqual(['Player 1 percent', 'Player 2 percent', 'Player 3 percent', 'Player 4 percent']);
	const all = Object.values(CustomElement).filter((id): id is CustomElement => typeof id === 'number').map((id) => name(id));
	expect(all.filter((words) => /[a-z][A-Z]|undefined|^Element/.test(words))).toEqual([]);
});
