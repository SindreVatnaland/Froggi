import { Animation } from '../models/enum';
import type { AnimationSettings, ElementPayload } from '../models/types/overlay';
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
export const STAGE_VIEWS = new Set([2101, 3200, 3201, 3202, 9019]);
/** Characters from an asset pack: in a game, and picked while striking. */
export const CHARACTERS = new Set([6215, 6225, 6235, 7200, 7201, 7210, 7211]);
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

/**
 * A NEW element's payload: animation 1 replays when the element changes ("self") — nothing happens until
 * an animation type is set (Media / Highlight Replay: a fade). Not part of getDefaultElementPayload: that
 * one is merged into old elements too.
 */
export function getNewElementPayload(elementId?: number): ElementPayload {
	const payload = getDefaultElementPayload();
	payload.animationTrigger.elementTriggers = defaultElementTriggers();
	if (elementId === WEB_PAGE) payload.zoom = 100;
	if (elementId === FRIENDS_GAME) payload.css.background = '#0b0e13';
	if (elementId !== undefined && STAGE_VIEWS.has(elementId)) payload.stageBehind = true;
	if (elementId !== undefined && CHARACTERS.has(elementId)) payload.image.objectFit = 'crop';
	if (elementId !== undefined && FADES_ON_CHANGE.has(elementId)) {
		payload.animationTrigger.in = { ...payload.animationTrigger.in, type: Animation.Fade, options: { ...payload.animationTrigger.in.options, duration: 300 } };
		payload.animationTrigger.out = { ...payload.animationTrigger.out, type: Animation.Fade, options: { ...payload.animationTrigger.out.options, duration: 200 } };
	}
	return payload;
}
