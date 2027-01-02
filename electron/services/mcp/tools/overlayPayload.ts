import { isPlainObject, orderBy } from 'lodash';
import { z } from 'zod';
import { MAX_BLUR } from '../../../../frontend/src/lib/models/const';
import { CustomElement } from '../../../../frontend/src/lib/models/constants/customElement';
import { AnimationTrigger, VisibilityOption } from '../../../../frontend/src/lib/models/types/animationOption';
import type { ElementPayload } from '../../../../frontend/src/lib/models/types/overlay';
import { notLabel, optionLabel } from '../../../../frontend/src/lib/utils/optionLabel';
import { getDefaultElementPayload } from '../../../../frontend/src/lib/utils/overlayElementDefaults';
import { VALUE_CHECKS, valueCondition } from '../../../../frontend/src/lib/utils/valueConditions';

/**
 * What an AI writes into an element, looked at before anything is saved. Froggi took conditions that don't exist, fields without a meaning and values that draw
 * nothing, and said ok: the score was gone in every game (the comparison of 2027-01-01). What can mean only one thing is put right, the rest is refused with the
 * nearest right one. Only what an AI sends: what is saved stays as it is.
 */

/** Every field of an element, by its type: a new one that is missing here doesn't compile. */
export const PAYLOAD_KEYS: Record<keyof ElementPayload, true> = {
	advancedStyling: true, animationTrigger: true, assetPack: true, blur: true, camera: true, capitals: true, class: true, colorOverlay: true, controller: true, css: true, description: true, dotSize: true,
	effectColors: true, extraAnimationTriggers: true, font: true, highlight: true, image: true, letterSpacing: true, percent: true, players: true, playerSlot: true, replay: true, row: true, rpsIcons: true,
	rpsIconStyle: true, shadow: true, sound: true, stageBehind: true, string: true, text: true, textStroke: true, transform: true, url: true, video: true, visibility: true, zoom: true,
};
const DEFAULTS = getDefaultElementPayload() as unknown as Record<string, unknown>;

/** These stand among the conditions too, but are events: as a condition they never hold, and the editor doesn't offer them. */
const ONLY_EVENTS = /\(Trigger\)$|^Strike: Any Stage Struck$|^Strike Either Player RPS Selected$/;
export const CONDITIONS = Object.values(VisibilityOption).filter((name) => !ONLY_EVENTS.test(name));
const TRIGGERS = Object.values(AnimationTrigger).filter((name) => name !== AnimationTrigger.None);
const ELEMENTS = Object.entries(CustomElement).filter(([, id]) => typeof id === 'number') as [name: string, id: number][];

const plain = (words: string) => words.toLowerCase().replace(/[^a-z0-9<=]+/g, '');
const pairs = (words: string) => Array.from({ length: Math.max(0, plain(words).length - 1) }, (_, i) => plain(words).slice(i, i + 2));
/** How alike two names are, 0 to 1: the pairs of letters they share. So words in another order count, and so does one with a wrong letter. */
function alike(a: string, b: string) {
	const [one, other] = [pairs(a), pairs(b)], all = one.length + other.length;
	const shared = one.filter((pair) => { const at = other.indexOf(pair); if (at >= 0) other.splice(at, 1); return at >= 0; });
	return all ? (2 * shared.length) / all : 0;
}
const nearest = <T>(wrong: string, all: T[], words: (one: T) => string[], many = 3) => orderBy(all, (one) => Math.max(...words(one).map((name) => alike(wrong, name))), 'desc').slice(0, many);

type Wrong = (message: string) => void;
/** The condition or trigger that is meant: by its name, or by what the editor calls it. `not`: by the words for its opposite. */
function meant(said: string, names: string[]) {
	const is = (words: string) => plain(words) === plain(said);
	const fits = names.flatMap((name) => (is(name) || is(optionLabel(name)) ? [{ name, not: false }] : is(notLabel(name)) ? [{ name, not: true }] : []));
	return fits.length === 1 ? fits[0] : undefined;
}
const unknown = (what: string, said: string, names: string[]) => `No ${what} "${said}". Nearest: ${nearest(said, names, (name) => [name, optionLabel(name)]).map((name) => `"${name}" (${optionLabel(name)})`).join(', ')}. list_overlay_conditions with a search word has the others.`;

function conditions(given: unknown, wrong: Wrong) {
	const groups = Array.isArray(given) ? given : [given];
	if (!groups.every(isPlainObject) || (!Array.isArray(given) && Object.keys(groups[0]).length > 1)) return wrong('visibility.selectedOptions is a list: [{"A": 1}, {"B": 1}] = both must hold, [{"A": 1, "B": 1}] = one of them is enough, [] = always shown.');
	return groups.map((group) => Object.fromEntries(Object.entries(group).map(([said, sent]) => {
		const state = sent === true ? 1 : sent === false ? 2 : sent;
		if (state !== 0 && state !== 1 && state !== 2) wrong(`"${said}": 1 = it must hold, 2 = it must not hold.`);
		if (!state || valueCondition(said)) return [said, state];
		const found = meant(said, CONDITIONS);
		if (said.startsWith('{{')) wrong(`"${said}": a value is {{shared.Name}} or {{state.me.name}}, then ${Object.keys(VALUE_CHECKS).join(', ')}, and what it is compared with.`);
		else if (!found) wrong(`${ONLY_EVENTS.test(said) ? `"${said}" is an event: it goes into animationTrigger.selectedOptions. ` : ''}${unknown('condition', said, CONDITIONS)}`);
		return [found?.name ?? said, found?.not ? 3 - Number(state) : state];
	})));
}

function triggers(given: unknown, wrong: Wrong) {
	const all = Array.isArray(given) ? Object.assign({}, ...given) : given;
	if (!isPlainObject(all)) return wrong('animationTrigger.selectedOptions is one object: {"<name>": true}, false = off.');
	return Object.fromEntries(Object.entries(all).map(([said, on]) => {
		const found = meant(said, TRIGGERS);
		if (on && (!found || found.not)) wrong(unknown('trigger', said, TRIGGERS));
		return [found?.name ?? said, !!on];
	}));
}

const PLACES: Record<string, string> = { left: 'justify-start', start: 'justify-start', center: 'justify-center', centre: 'justify-center', middle: 'justify-center', right: 'justify-end', end: 'justify-end' };
/** Left and right, and after it "items-end" and so on for up and down. */
function alignment(given: unknown, field: string, wrong: Wrong) {
	const words = String(given).toLowerCase().split(' ').map((word) => (/^items-(start|center|end)$/.test(word) ? word : PLACES[word.replace(/^(justify|flex|text)-/, '')]));
	return words.every(Boolean) ? words.join(' ') : wrong(`${field} is "justify-start" (left), "justify-center" or "justify-end" (right).`);
}

/** As the editor writes it: the page takes the number out of "0.15rem solid", and "0.15rem" alone draws nothing. */
function border(given: unknown, side: string, wrong: Wrong) {
	const [, size, unit] = /^(\d*\.?\d+) *(rem|px)?( +solid)?$/i.exec(String(given).trim().replace(/^none$/i, '0')) ?? [];
	return size ? `${Number(size) / (unit?.toLowerCase() === 'px' ? 16 : 1)}rem solid` : wrong(`css.${side} is how thick it is, like "0.15rem solid". Its color is css.borderColor.`);
}
const CORNERS = ['', 'rounded', 'rounded-sm', 'rounded-md', 'rounded-lg', 'rounded-full'];

/** What AIs call it, and what it is: "color" is css.color. */
const MEANT: Record<string, string> = {
	...Object.fromEntries(['transform', 'class', 'css'].flatMap((part) => Object.keys(DEFAULTS[part] as object).map((key) => [key, `${part}.${key}`]))),
	text: 'string', content: 'string', label: 'string', style: 'css', styles: 'css', styling: 'css', objectFit: 'image.objectFit', fontFamily: 'font.family',
	condition: 'visibility.selectedOptions', conditions: 'visibility.selectedOptions', animation: 'animationTrigger',
};
const BESIDE = ['position', 'x', 'y', 'w', 'h', 'elementId', 'itemId', 'layerIndex'];
const close = (key: string, keys: string[]) => nearest(key, keys, (name) => [name], 1).filter((name) => alike(key, name) > 0.5).map((name) => `did you mean "${name}"?`)[0];
const noField = (key: string) => `"${key}" ${key === 'data' ? 'is no field of payload: its fields go right into payload.'
	: BESIDE.includes(key) ? 'stands beside payload, not in it.'
	: /^(font)?size$/i.test(key) ? 'is no field of payload: a text fills its box, so make its position larger.'
	: `is no field of payload: ${MEANT[key] ? `it is "${MEANT[key]}".` : close(key, Object.keys(PAYLOAD_KEYS)) ?? 'describe_element_options has them all.'}`}`;

function checked(given: Record<string, unknown>, wrong: Wrong) {
	for (const [key, value] of Object.entries(given)) {
		// Only the element with a flow's text has a "text", and there it is an object with the key.
		if (!(key in PAYLOAD_KEYS) || (key === 'text' && !isPlainObject(value))) wrong(noField(key));
		else if (isPlainObject(DEFAULTS[key]) && !isPlainObject(value)) wrong(`"${key}" is an object: {${Object.keys(DEFAULTS[key] as object).join(', ')}}.`);
	}
	const payload = { ...given } as any;
	const put = (part: string, key: string, right: (value: unknown) => unknown) => { if (payload[part]?.[key] !== undefined) payload[part] = { ...payload[part], [key]: right(payload[part][key]) }; };
	put('visibility', 'selectedOptions', (value) => conditions(value, wrong));
	put('animationTrigger', 'selectedOptions', (value) => triggers(value, wrong));
	if (Array.isArray(payload.extraAnimationTriggers)) payload.extraAnimationTriggers = payload.extraAnimationTriggers.map((one: any) => (one?.selectedOptions === undefined ? one : { ...one, selectedOptions: triggers(one.selectedOptions, wrong) }));
	put('class', 'alignment', (value) => alignment(value, 'class.alignment', wrong));
	put('percent', 'align', (value) => alignment(value, 'percent.align', wrong));
	for (const side of ['borderTop', 'borderRight', 'borderBottom', 'borderLeft']) put('css', side, (value) => border(value, side, wrong));
	put('class', 'rounded', (value) => (CORNERS.includes(value as string) ? value : wrong('class.rounded is "" (square), "rounded-sm", "rounded-md", "rounded-lg" or "rounded-full".')));
	return payload as Partial<ElementPayload>;
}

export const blurSchema = z.number().min(0).max(MAX_BLUR).optional().describe(`0 = sharp, ${MAX_BLUR} = the most`);
/** A part of a payload: it is merged over the defaults, or over the element as it is. */
export const payloadSchema = z
	.object({ blur: blurSchema, stageBehind: z.boolean().optional(), camera: z.enum(['players', 'stage']).optional(), sound: z.boolean().optional(), dotSize: z.number().min(2).max(40).optional(), letterSpacing: z.number().min(-50).max(200).optional(), capitals: z.boolean().optional() })
	.passthrough()
	.transform((given, ctx) => {
		const messages = new Set<string>(), payload = checked(given, (message) => void messages.add(message));
		for (const message of messages) ctx.addIssue({ code: 'custom', message });
		return messages.size ? z.NEVER : payload;
	})
	.optional();

/**
 * An element as a tool takes it. What an AI puts beside `payload` though it belongs into it would be dropped without a word. `old`: what an app still sends that
 * began its chat with an older Froggi.
 */
export const elementFields = <T extends z.ZodRawShape>(shape: T, old: string[] = []) =>
	z.looseObject(shape).superRefine((given, ctx) => {
		for (const key of Object.keys(given)) {
			if (key in shape || old.includes(key)) continue;
			const inside = MEANT[key] ?? (key in PAYLOAD_KEYS ? key : undefined);
			ctx.addIssue({ code: 'custom', message: `"${key}" ${/^(x|y|w|h|width|height)$/.test(key) ? 'belongs into position.' : inside ? `belongs into payload: payload.${inside}.` : `is no field here: ${close(key, Object.keys(shape)) ?? `there are ${Object.keys(shape).join(', ')}.`}`}` });
		}
	}).meta({ additionalProperties: undefined }); // an AI app reads the same as of a plain object

const noElement = (given: unknown) => {
	const said = String(given), number = /^\d+$/.test(said);
	return `No element "${said}"${number ? '' : ', elementId is a number'}. Nearest: ${nearest(said, ELEMENTS, ([name, id]) => [number ? String(id) : name]).map(([name, id]) => `${name} (${id})`).join(', ')}. list_element_types finds them by a word.`;
};
export const elementIdSchema = z.number({ error: ({ input }) => (input === undefined ? undefined : noElement(input)) }).refine((id) => CustomElement[id] !== undefined, { error: ({ input }) => noElement(input) });
