import { notLabel, optionLabel } from '../../frontend/src/lib/utils/optionLabel';
import { VALUE_CHECKS, valueCondition, valueOption, valueVisibilityOption, usesValues } from '../../frontend/src/lib/utils/valueConditions';
import { NOBODY } from '../../frontend/src/lib/utils/flowState';
import { sharedTokens } from '../../frontend/src/lib/utils/sharedValues';
import type { SelectedVisibilityCondition } from '../../frontend/src/lib/models/types/animationOption';

const tokens = sharedTokens({ me: { ...NOBODY, winStreak: 3 }, own: { Season_wins: 12, Goal: 10, Event: 'Finals night', Nothing: null } });
const shows = (option: string, state = 1) => valueVisibilityOption({ [option]: state } as unknown as SelectedVisibilityCondition, tokens);

it('a condition on a value holds as the Compare card of flows compares', () => {
	for (const yes of ['{{shared.Season_wins}} == 12', '{{shared.Season_wins}} != 9', '{{shared.Season_wins}} > 9', '{{shared.Season_wins}} >= 12', '{{shared.Season_wins}} < 100', '{{shared.Season_wins}} > {{shared.Goal}}', '{{shared.season_wins}} == 12',
		'{{shared.Event}} == finals NIGHT', '{{shared.Event}} contains night', '{{shared.Event}} starts with fin', '{{shared.Nothing}} is empty', '{{shared.Not_there}} is empty', '{{state.me.winStreak}} >= 3', '{{shared.Event}} != is empty']) expect([yes, shows(yes), shows(yes, 2)]).toEqual([yes, true, false]);
	for (const no of ['{{shared.Event}} starts with night', '{{shared.Season_wins}} is empty', '{{shared.Nothing}} < 5', '{{shared.Nothing}} > 5', '{{shared.Event}} contains', '{{shared.Event}} starts with ']) expect([no, shows(no)]).toEqual([no, false]);
	// Switched off, or one of the others: says nothing.
	expect([shows('{{shared.Season_wins}} == 12', 0), shows('Game Running'), shows('Game Running', 2), shows('{{secret.key}} is empty')]).toEqual([false, false, false, false]);
	expect([usesValues([{ 'Game Running': 1 } as never]), usesValues([{ 'Game Running': 1 } as never, { '{{shared.Goal}} is empty': 2 } as never]), usesValues(undefined)]).toEqual([false, true, false]);
});

it('is written and read the same, also with words of the checks in it', () => {
	for (const check of Object.keys(VALUE_CHECKS) as (keyof typeof VALUE_CHECKS)[]) for (const other of ['10', 'is empty', '= 5', 'a\nb', '']) {
		const condition = { key: 'shared.Ärger_2', check, other: check === 'is empty' ? '' : other };
		expect(valueCondition(valueOption(condition))).toEqual(condition);
	}
});

it('is said in words, with and without a not', () => {
	expect(['{{shared.Season_wins}} > 10', '{{shared.Event}} starts with Fin', '{{state.me.rating}} >= {{shared.Goal}}', '{{shared.Event}} is empty', '{{shared.Event}} contains '].map(optionLabel))
		.toEqual(['Season wins is higher than 10', 'Event starts with Fin', 'Your rating is at least Goal', 'Event is empty', 'Event contains …']);
	expect(['{{shared.Season_wins}} > 10', '{{shared.Event}} starts with Fin', '{{shared.Event}} contains a', '{{shared.Event}} != a', '{{shared.Event}} == a', '{{shared.Event}} is empty'].map(notLabel))
		.toEqual(['Season wins is not higher than 10', 'Event does not start with Fin', 'Event does not contain a', 'Event is a', 'Event is not a', 'Event is not empty']);
	// A whole story as the value: the list of conditions stays a list.
	expect(optionLabel(`{{shared.Story}} == ${'Nova met Kite. '.repeat(60)}`)).toMatch(/^Story is Nova met Kite\. .{60,70}…$/);
});
