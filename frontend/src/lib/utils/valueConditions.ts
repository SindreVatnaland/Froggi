import { VisibilityToggle, type SelectedVisibilityCondition } from '../models/types/animationOption';
import type { FlowCompareOp, FlowTokens } from '../models/types/flow';
import { truncate } from 'lodash';
import { compareValues, fillTemplate } from './flowEngine';
import { keyLabel } from './flowLabels';

/**
 * A condition of an element on one of the values all overlays share (sharedValues.ts). It stands among the others of its group, called after
 * what it checks: {"{{shared.Season_wins}} > 10": 1}. What it is compared with can hold {{keys}} too. Compared as the Compare card of flows does.
 */
export const VALUE_CHECKS = { '==': 'is', '!=': 'is not', contains: 'contains', 'starts with': 'starts with', '>': 'is higher than', '>=': 'is at least', '<': 'is lower than', '<=': 'is at most', 'is empty': 'is empty' } as const;
export type ValueCheck = keyof typeof VALUE_CHECKS;
export interface ValueCondition {
	/** "shared.Season_wins", "state.me.rating" */
	key: string;
	check: ValueCheck;
	/** What it is compared with. */
	other: string;
}

const PATTERN = /^\{\{((?:shared|state\.me)\.[^{}]+)\}\} (==|!=|>=|<=|>|<|contains|starts with|is empty)(?: ([^]*))?$/;

export function valueCondition(option: string): ValueCondition | undefined {
	const [, key, check, other = ''] = PATTERN.exec(option) ?? [];
	return key ? { key, check: check as ValueCheck, other } : undefined;
}
export const valueOption = ({ key, check, other }: ValueCondition): string => `{{${key}}} ${check}${check === 'is empty' ? '' : ` ${other}`}`;
export const usesValues = (groups: SelectedVisibilityCondition[] | undefined): boolean => !!groups?.some((group) => Object.keys(group ?? {}).some(valueCondition));

const inWords = (text: string): string => text.replace(/\{\{\s*([^{}]+?)\s*\}\}/g, (_, key: string) => keyLabel(key));
/** "Season wins is higher than 10", and for one that must not hold "Season wins is not higher than 10". */
export function valueWords(option: string, not = false): string | undefined {
	const condition = valueCondition(option);
	if (!condition) return;
	const { key, check, other } = condition, words = VALUE_CHECKS[check];
	const said = !not ? words : check === '!=' ? 'is' : words.startsWith('is') ? words.replace('is', 'is not') : `does not ${words.replace(/s\b/, '')}`;
	return `${keyLabel(key)} ${said}${check === 'is empty' ? '' : ` ${truncate(inWords(other).trim(), { length: 80, omission: '…' }) || '…'}`}`;
}

/** One that compares with nothing holds for "is" and "is not" only: nothing is not more or less than something. */
function holds({ key, check, other }: ValueCondition, tokens: FlowTokens): boolean {
	const [value, compared] = [`{{${key}}}`, other].map((text) => fillTemplate(text, tokens, '').trim());
	if (check === 'is empty') return !value;
	if (check === '==' || check === '!=') return compareValues(value, check, compared);
	if (!value || !compared) return false;
	return check === 'starts with' ? value.toLowerCase().startsWith(compared.toLowerCase()) : compareValues(value, check as FlowCompareOp, compared);
}

export const valueVisibilityOption = (group: SelectedVisibilityCondition, tokens: FlowTokens): boolean =>
	Object.entries(group).some(([option, state]) => {
		const condition = state ? valueCondition(option) : undefined;
		return !!condition && holds(condition, tokens) === (state === VisibilityToggle.True);
	});
