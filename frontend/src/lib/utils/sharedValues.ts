import { mapKeys } from 'lodash';
import type { FlowTokens } from '../models/types/flow';
import type { FlowMe } from './flowState';
import { looksRandom } from './secrets';

/**
 * Values every flow and every overlay can use, and that are still there after a restart (Stream → Automation → Values,
 * electron/services/sharedValues.ts). Yours: {{shared.<name>}}, typed on that page, saved by a flow (Calculate, Set text) or by
 * the AI. The name is the key: "Season wins" is {{shared.Season_wins}}. Ready-made: {{state.me.<name>}}, kept by Froggi.
 */
export type SharedValue = string | number | null;
export interface SharedValues {
	me: FlowMe;
	/** By key, without "shared.". */
	own: Record<string, SharedValue>;
}

/** The one ready-made value a person can correct: the real peak may be older than Froggi. */
export const PEAK_KEY = 'state.me.peakRating';

export const isShared = (key: string | undefined): boolean => !!key?.startsWith('shared.');
/** "Season wins" → "shared.Season_wins". Letters of every language, as in KEY_RE (flowEngine.ts). Nothing left: "shared.". */
export const sharedKey = (name: string): string =>
	`shared.${name.trim().replace(/^shared\./, '').replace(/[^\w\u00C0-\u1FFF\u3040-\uFFEF]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 60)}`;
/** Can a card save under it? */
export const isSharedKey = (key: string): boolean => key !== 'shared.' && sharedKey(key) === key;
/** The name people read. Any other key stays as it is. */
export const sharedName = (key: string | undefined): string => (isShared(key) ? key!.slice(7).replace(/_/g, ' ') : (key ?? ''));

/** What somebody typed: "1700" is a number, "007" and "1.50" stay as they are, nothing is empty. */
export const typedValue = (text: string): SharedValue => {
	const typed = text.trim();
	return Number.isFinite(Number(typed)) && String(Number(typed)) === typed ? Number(typed) : typed || null;
};

/** Everybody with the link of an overlay gets these values: a password or a token belongs under Secrets. */
export const looksSecret = (name: string, value: string): boolean => /passwor|token\b|secret|api.?key/i.test(name) || looksRandom(value);

/** What is left in braces is no value ("{{No such name}}", a secret): nothing on stream. */
export const withoutBraces = (text: string): string => text.replace(/\{\{[^{}]*\}\}/g, '');

/** As {{keys}}: what a text on an overlay can hold. */
export const sharedTokens = ({ me, own }: SharedValues): FlowTokens => ({ ...mapKeys(me, (_, k) => `state.me.${k}`), ...mapKeys(own, (_, k) => `shared.${k}`) });
