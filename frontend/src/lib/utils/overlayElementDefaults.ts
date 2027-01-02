import { CustomElement } from '../models/constants/customElement';
import { Animation } from '../models/enum';
import type { AnimationSettings, ElementPayload, GridContentItem } from '../models/types/overlay';
import type { SelectedAnimationTriggerCondition } from '../models/types/animationOption';
import { COL, ROW, SCENE_TRANSITION_DELAY } from '../models/const';
import { defaultElementTriggers } from './elementTriggers';
import { CONTROLLER_STYLE_DEFAULTS } from './controllerStyle';
import { getElementKind } from './elementKind';

export function getDefaultAnimations(delay: number = 0): AnimationSettings {
	return {
		options: {
			delay: delay,
			duration: 0,
			easing: '',
			start: 0,
			x: 0,
			y: 0,
		},
		type: Animation.None,
	};
}

/** What an animation starts with that somebody switches on: it waits for nothing (the older default's second is for a change of scene, which waits by itself). */
export const SWITCHED_ON = { delay: 0, duration: 250 };

export function getDefaultElementPayload(): ElementPayload {
	return {
		advancedStyling: false,
		animationTrigger: {
			in: getDefaultAnimations(SCENE_TRANSITION_DELAY),
			out: getDefaultAnimations(),
			selectedOptions: {} as SelectedAnimationTriggerCondition,
		},
		class: {
			rounded: '',
			alignment: 'justify-center',
		},
		css: {
			background: '#ffffff00',
			borderLeft: '0rem',
			borderRight: '0rem',
			borderTop: '0rem',
			borderBottom: '0rem',
			borderColor: '#ffffffff',
			color: '#ffffffff',
			customParent: undefined,
			customBox: undefined,
			customText: undefined,
			customImage: undefined,
			opacity: 1,
			fill: '#ff000000',
			stroke: '#ffffff',
			strokeWidth: 3,
			fillOpacity: 1,
		},
		description: '',
		percent: {
			startColor: '#ffffff',
			endColor: '#6f1622',
		},
		font: {
			family: 'default',
			src: undefined,
		},
		image: {
			name: undefined,
			src: undefined,
			objectFit: 'contain',
		},
		controller: { ...CONTROLLER_STYLE_DEFAULTS },
		colorOverlay: {
			enabled: false,
			color: '#ffffff',
			strength: 100,
		},
		visibility: {
			in: getDefaultAnimations(SCENE_TRANSITION_DELAY),
			out: getDefaultAnimations(),
			selectedOptions: [],
		},
		blur: 0,
		shadow: {
			x: 0,
			y: 0,
			spread: 0,
			color: '#000000ff',
		},
		string: '',
		url: undefined,
		textStroke: {
			size: 1,
			color: '#000000ff',
		},
		transform: {
			rotate: 0,
			scale: '1, 1',
			translate: {
				x: 0,
				y: 0,
			},
		},
	};
}

/** Media (2100): a fade when what it shows changes (the next clip may take a moment to load). Highlight Replay
 *  switches instantly (user decision) — its next highlight is already loaded. */
const FADES_ON_CHANGE = new Set([2100]);
const WEB_PAGE = 3001;
/** They draw a game on its stage: Highlight Replay, the two player radars, the live camera and the friend's game. */
export const STAGE_VIEWS = new Set([2101, 3200, 3202, 9019]);
/** Those that can have the stage's picture behind them: they may show another stage than the running game's. On a radar it is a stage element on the layer below (user, 2026-12-28). */
export const STAGE_BEHIND = new Set([2101, 3202, 9019]);
/** Every element that shows a character, all with the same choices, "Pictures" and "Show" (user, 2026-12-28): in the game, picked while striking, in the set's games, and the ones somebody plays the most. */
export const CHARACTERS = new Set(Object.entries(CustomElement).flatMap(([name, id]) => (/^(InGame(CurrentPlayer|Player[12])|Strike(Player[12]|Player[12]Partner)|CurrentSetGame\w+Player[12])Character$|^SlippiRank\w+Character[123]Picture$/.test(name) ? [Number(id)] : [])));
/** The friend's game in Bingo or Iron Man: a small window, dark like the game itself. */
const FRIENDS_GAME = 9019;
/** Videos, a web page, live games, boards, rosters and the rating graph. */
const LARGE = new Set([2100, 2101, WEB_PAGE, 3202, 9000, 9010, 9011, 9012, FRIENDS_GAME, 9100]);

/** The size a new element starts with, in grid cells: a line of text, a square or a large square, alike in every shape of overlay. */
export function newElementSize(elementId: number, { width, height }: { width: number; height: number }) {
	const short = Math.min(width, height);
	const [w, h] = LARGE.has(elementId) ? [0.5, 0.5] : getElementKind(elementId) === 'text' ? [0.4, 0.09] : [0.2, 0.2];
	return { w: Math.round(((w * short) / width) * COL), h: Math.round(((h * short) / height) * ROW) };
}

/** The digital click of L and R, of every player. */
export const TRIGGER_CLICKS = new Set(Object.entries(CustomElement).flatMap(([name, id]) => (/ControllerButton[LR]$/.test(name) ? [Number(id)] : [])));

/** Every one of Froggi's own overlays: what comes and goes fades this long. */
const FADE_MS = 150;
/** What Froggi's own overlays do when a value changes between games: a score pops, a name fades. Not on the timer or the percent, they change all the time. */
const ON_CHANGE: Record<number, [Animation, number]> = {
	4200: [Animation.Scale, 420], 4201: [Animation.Scale, 420],
	4420: [Animation.Fade, 200], 4421: [Animation.Fade, 200], 1910: [Animation.Fade, 200], 1911: [Animation.Fade, 200],
};

/** A new score or name of beta.113 to 115 was gone for a second before it showed what is new: the older default's wait, nobody chose it. Mutates; true = it was one. */
export function popsAtOnce({ elementId, data }: GridContentItem): boolean {
	const { type, options } = data.animationTrigger?.in ?? {}, [kind, duration] = ON_CHANGE[elementId] ?? [];
	if (!options || options.delay !== SCENE_TRANSITION_DELAY || type !== kind || options.duration !== duration) return false;
	options.delay = 0;
	return true;
}

/**
 * A NEW element's payload: it fades in and out, and animation 1 replays when the element changes ("self"): nothing happens until
 * an animation type is set (scores, names, Media and Highlight Replay have one). Not part of getDefaultElementPayload: that
 * one is merged into old elements too.
 */
export function getNewElementPayload(elementId?: number): ElementPayload {
	const payload = getDefaultElementPayload();
	payload.animationTrigger.elementTriggers = defaultElementTriggers();
	const plays = (animation: AnimationSettings, type: Animation, duration: number) => ({ ...animation, type, options: { ...animation.options, duration } });
	payload.visibility.in = plays(payload.visibility.in, Animation.Fade, FADE_MS);
	payload.visibility.in.options.delay = 0;
	payload.visibility.out = plays(payload.visibility.out, Animation.Fade, FADE_MS);
	// After a point the score was gone for a second before it popped. Only the next clip may need that second, to load.
	if (elementId === undefined || !FADES_ON_CHANGE.has(elementId)) payload.animationTrigger.in.options.delay = 0;
	const onChange = elementId === undefined ? undefined : ON_CHANGE[elementId];
	if (onChange) payload.animationTrigger.in = plays(payload.animationTrigger.in, ...onChange);
	if (elementId === WEB_PAGE) payload.zoom = 100;
	if (elementId === FRIENDS_GAME) payload.css.background = '#0b0e13';
	if (elementId !== undefined && STAGE_BEHIND.has(elementId)) payload.stageBehind = true;
	if (elementId !== undefined && CHARACTERS.has(elementId)) payload.image.objectFit = 'crop';
	if (elementId !== undefined && TRIGGER_CLICKS.has(elementId)) payload.controller!.shape = 'circle';
	if (elementId !== undefined && FADES_ON_CHANGE.has(elementId)) {
		payload.animationTrigger.in = plays(payload.animationTrigger.in, Animation.Fade, 300);
		payload.animationTrigger.out = plays(payload.animationTrigger.out, Animation.Fade, 200);
	}
	return payload;
}
