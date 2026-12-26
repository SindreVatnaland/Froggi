/**
 * Per-frame character render computation, ported from SlippiLab (MIT)
 * `src/state/replayStore.tsx` → `computeRenderData`.
 * https://github.com/frankborden/slippilab
 *
 * Decoupled from any store: give it a single player's state + that character's
 * loaded animations and it returns the SVG path + transforms to draw. A frame
 * history accessor is optional: a live view, which only has the current frame,
 * passes what it remembers instead (`since`): when the action began, and the frame before.
 */
import type { CharacterAnimations, Hands } from './animationCache';
import { actionNameById, characterNameByExternalId, characterNameByInternalId } from './ids';
import { actionMapByInternalId } from './characters';
import type { Character } from './characters/character';
import type { ActionName } from './ids';
import { bodyArt, type BodyArt } from './bodyArt';
import type { ItemOwner } from './itemArt';
import { NOBODY } from './shapes';

export interface ViewerPlayerState {
	playerIndex: number;
	internalCharacterId: number;
	actionStateId: number;
	actionStateFrameCounter: number;
	xPosition: number;
	yPosition: number;
	/** 1 = facing right, -1 = facing left. */
	facingDirection: number;
	/** [0,60] */
	shieldSize: number;
	/** slippi-js: 2 = missed L-cancel. */
	lCancelStatus: number;
	/** slippi-js: 0 = vulnerable, 1 = invulnerable, 2 = intangible. */
	hurtboxCollisionState: number;
	frameNumber: number;
	/** Processed stick, only needed for spacie up-B angle. */
	joystickX?: number;
	joystickY?: number;
	/** Processed analog trigger [0,1] — drives shield size. */
	trigger?: number;
}

/** Minimal post-frame fields the renderer reads (a slippi-js PostFrameUpdateType satisfies this). */
export interface MinimalPost {
	playerIndex?: number | null;
	internalCharacterId?: number | null;
	actionStateId?: number | null;
	actionStateCounter?: number | null;
	positionX?: number | null;
	positionY?: number | null;
	facingDirection?: number | null;
	shieldSize?: number | null;
	lCancelStatus?: number | null;
	hurtboxCollisionState?: number | null;
	percent?: number | null;
	stocksRemaining?: number | null;
}
/** Minimal pre-frame fields (processed stick + trigger). */
export interface MinimalPre {
	joystickX?: number | null;
	joystickY?: number | null;
	trigger?: number | null;
}

/** Minimal item fields the projectile renderer reads (a slippi-js ItemUpdateType satisfies this). */
export interface MinimalItem {
	typeId?: number | null;
	state?: number | null;
	facingDirection?: number | null;
	velocityX?: number | null;
	velocityY?: number | null;
	positionX?: number | null;
	positionY?: number | null;
	/** Frames the item has left; an explosion counts down from 80. */
	expirationTimer?: number | null;
	missileType?: number | null;
	turnipFace?: number | null;
	chargePower?: number | null;
	owner?: number | null;
	spawnId?: number | null;
	instanceId?: number | null;
}

/** A frame the viewer can render — both slippi-js FrameEntryType and the demo JSON satisfy this. */
export interface ViewerFrame {
	frame?: number | null;
	players: { [index: number]: { post?: MinimalPost | null; pre?: MinimalPre | null } | null | undefined };
	/** The second Ice Climber, by their player's index. */
	followers?: ViewerFrame['players'] | null;
	items?: MinimalItem[] | null;
	/** Stage events (FoD platform heights, Whispy, Stadium) — drives moving platforms. */
	stageEvents?: { frame?: number | null; platform?: number | null; height?: number | null }[] | null;
}

/** Game settings the viewer needs — a slippi-js GameStartType satisfies this. */
export interface ViewerSettings {
	stageId?: number | null;
	isTeams?: boolean | null;
	startingTimerSeconds?: number | null;
	players: ({ playerIndex?: number | null; characterId?: number | null; characterColor?: number | null; teamId?: number | null } | null | undefined)[];
}

/** The second Ice Climber's key = their player's index + this. */
export const FOLLOWER = 10;

/** Everyone to draw: the followers first (behind), then the players. `key` tells them apart. */
export function bodies(frame: ViewerFrame): { key: number; playerIndex: number; post: MinimalPost; pre?: MinimalPre }[] {
	return [[frame.followers, FOLLOWER] as const, [frame.players, 0] as const].flatMap(([list, add]) =>
		Object.entries(list ?? {}).flatMap(([i, p]) => (p?.post ? [{ key: Number(i) + add, playerIndex: Number(i), post: p.post, pre: p.pre ?? undefined }] : [])),
	);
}

/** Build a ViewerPlayerState from a (post, pre, frameNumber). Shared by the live and demo paths. */
export function toViewerState(
	post: MinimalPost,
	pre: MinimalPre | undefined,
	frameNumber: number,
): ViewerPlayerState {
	return {
		playerIndex: post.playerIndex ?? 0,
		internalCharacterId: post.internalCharacterId ?? 0,
		actionStateId: post.actionStateId ?? 0,
		actionStateFrameCounter: post.actionStateCounter ?? 0,
		xPosition: post.positionX ?? 0,
		yPosition: post.positionY ?? 0,
		facingDirection: post.facingDirection ?? 1,
		shieldSize: post.shieldSize ?? 0,
		lCancelStatus: post.lCancelStatus ?? 0,
		hurtboxCollisionState: post.hurtboxCollisionState ?? 0,
		joystickX: pre?.joystickX ?? undefined,
		joystickY: pre?.joystickY ?? undefined,
		trigger: pre?.trigger ?? undefined,
		frameNumber,
	};
}

export interface RenderData {
	playerState: ViewerPlayerState;
	path?: string;
	innerColor: string;
	outerColor: string;
	transforms: string[];
	animationName: string;
	characterData: Character;
	/** Translucent shield bubble while guarding; null otherwise. */
	shield?: { cx: number; cy: number; r: number; color: string } | null;
	/** What the move does around the body: fire, lightning, Fox's shine (bodyArt.ts). */
	effect: BodyArt | null;
	/** Which way the figure looks, and where things hang on it (animationCache.ts `Hands`, in world space). */
	facing: number;
	hands: (Place | null)[] | null;
	/** True when invulnerable/intangible (hurtbox not vulnerable) — drives a blink. */
	invulnerable?: boolean;
}

interface Place {
	x: number;
	y: number;
}

export interface RenderOptions {
	isTeams?: boolean;
	teamId?: number;
	teamShade?: number;
	/** Look up an earlier/other frame's state for the same player (enables full fidelity). */
	getStateOnFrame?: (playerIndex: number, frameNumber: number) => ViewerPlayerState | undefined;
	/** Without a history (live): what `follow` remembers. */
	since?: Seen;
	/** Internal id of the character that is throwing this one. */
	thrownBy?: number;
	/** The character's hands by animation (animationCache.ts). */
	hands?: Hands;
}

const ZELDA_INTERNAL = characterNameByInternalId.indexOf('Zelda');
const SHEIK_INTERNAL = characterNameByInternalId.indexOf('Sheik');
const ZELDA_EXTERNAL = characterNameByExternalId.indexOf('Zelda');
const SHEIK_EXTERNAL = characterNameByExternalId.indexOf('Sheik');

/**
 * Which character's animation zip to load. Zelda/Sheik transform mid-game, so
 * the *internal* character id wins over the menu-selected external id.
 */
export function resolveFetchExternalId(internalCharacterId: number, fallbackExternalId: number): number {
	if (internalCharacterId === ZELDA_INTERNAL) return ZELDA_EXTERNAL;
	if (internalCharacterId === SHEIK_INTERNAL) return SHEIK_EXTERNAL;
	return fallbackExternalId;
}

export function computeRenderData(
	state: ViewerPlayerState,
	animations: CharacterAnimations,
	opts: RenderOptions = {},
): RenderData | null {
	const characterData = actionMapByInternalId[state.internalCharacterId];
	if (!characterData) return null;

	const { start: startState, before } = begun(state, opts);
	const actionName = actionNameById[state.actionStateId] as ActionName | undefined;
	const named =
		(actionName !== undefined ? characterData.animationMap.get(actionName) : undefined) ??
		characterData.specialsMap.get(state.actionStateId) ??
		(actionName ?? '');
	const animationName = isHidden(state, actionName) ? '' : animations[named] ? named : standIn(actionName, animations, opts.thrownBy);

	const animationFrames = animations[animationName];
	// Floor fractional counters; wrap looping animations (Wait, Guard, Entry…). A stand-in is one still pose.
	const frameIndex =
		(animationName === TUMBLE && named !== TUMBLE ? TUMBLE_FRAME : Math.floor(Math.max(0, state.actionStateFrameCounter))) % (animationFrames?.length ?? 1);
	// Duplicate frames are stored as "frameN" references back to an earlier frame.
	const ref = animationFrames?.[frameIndex];
	const path =
		ref !== undefined && ref.startsWith('frame')
			? animationFrames?.[Number(ref.slice('frame'.length))]
			: ref;

	const rotation =
		animationName === 'DamageFlyRoll'
			? getDamageFlyRollRotation(state, opts.since?.previous ?? opts.getStateOnFrame?.(state.playerIndex, state.frameNumber - 1))
			: isSpacieUpB(state)
			? getSpacieUpBRotation(startState)
			: 0;

	// Some animations turn the player; facingDirection updates partway through and
	// would wrongly flip the art. Pin to the start-of-action facing except for jumps
	// / up-B turnarounds which must follow the live facing.
	const facingDirection = actionFollowsFacingDirection(animationName)
		? state.facingDirection
		: startState.facingDirection;

	const innerColor = getPlayerColor(state.playerIndex, opts);
	const hands = handsAt(opts.hands?.[animationName], frameIndex, state, facingDirection, rotation);

	return {
		playerState: state,
		path,
		innerColor,
		shield: computeShield(state, startState, characterData, animationName, innerColor),
		effect: bodyArt(state, {
			facing: facingDirection,
			middle: characterData.shieldOffset[1] * characterData.scale,
			rotation: isSpacieUpB(state) ? rotation * facingDirection : 0,
			before,
			hands,
			color: innerColor,
		}),
		outerColor:
			startState.lCancelStatus === 2
				? 'red'
				: state.hurtboxCollisionState !== 0
				? 'blue'
				: 'black',
		transforms: [
			`translate(${state.xPosition} ${state.yPosition})`,
			`rotate(${rotation} 0 8)`,
			`scale(${characterData.scale} ${characterData.scale})`,
			`scale(${facingDirection} 1)`,
			'scale(.1 -.1) translate(-500 -500)',
		],
		animationName,
		characterData,
		facing: facingDirection,
		hands,
		invulnerable: state.hurtboxCollisionState !== 0,
	};
}

/** Where things hang in the pose that is drawn, turned around the same point as the figure (`transforms`). */
function handsAt(ways: Hands[string] | undefined, frame: number, state: ViewerPlayerState, facing: number, rotation: number): (Place | null)[] | null {
	if (!ways) return null;
	const sin = Math.sin((rotation * Math.PI) / 180), cos = Math.cos((rotation * Math.PI) / 180);
	return ways.map((way) => {
		if (!way) return null;
		let k = 0;
		while (k + 3 < way.length && way[k + 3] <= frame) k += 3;
		const part = k + 3 < way.length ? Math.max(0, frame - way[k]) / (way[k + 3] - way[k]) : 0;
		const [x, y] = [1, 2].map((n) => (way[k + n] + (part ? (way[k + 3 + n] - way[k + n]) * part : 0)) / 10);
		return { x: state.xPosition + facing * x * cos - (y - 8) * sin, y: state.yPosition + 8 + facing * x * sin + (y - 8) * cos };
	});
}

/** Nobody to see: KO'd (koEffects.ts), inside Kirby or an egg (bodyArt.ts), gone for a moment (Sheik's and Zelda's up B). */
const isHidden = (state: ViewerPlayerState, name = '') =>
	state.actionStateId <= 10 ||
	['YoshiEgg', 'KirbyYoshiEgg', 'CaptureWaitKirby', 'ThrownKirby', 'ThrownKirbyStar', 'ThrownCopyStar'].includes(name) ||
	(state.internalCharacterId === SHEIK_INTERNAL && [356, 359].includes(state.actionStateId)) ||
	(state.internalCharacterId === ZELDA_INTERNAL && [350, 353].includes(state.actionStateId)) ||
	(characterNameByInternalId[state.internalCharacterId] === 'Yoshi' && [341, 342, 344, 357, 358, 361, 362].includes(state.actionStateId));

const TUMBLE = 'DamageFlyHi';
const TUMBLE_FRAME = 15;
/** Whose own throw a file has the thrown pose for. */
const THROWER: Record<string, string> = { 'Captain Falcon': 'Captain', Fox: 'Fox', Falco: 'Falco', Sheik: 'Seak', Marth: 'Mars', Peach: 'Peach' };

/**
 * A pose for what the character's file has no drawing of: being thrown, carried, held. Without one the player is
 * gone for as long as that takes; the replay's own place moves the pose.
 */
function standIn(name: ActionName | undefined, animations: CharacterAnimations, thrownBy: number | undefined): string {
	const own = [
		name?.startsWith('Thrown') && thrownBy !== undefined ? `T${THROWER[characterNameByInternalId[thrownBy]]}${name.replace('Thrown', 'Throw')}` : '',
		name === 'CaptureCaptain' ? 'TCaptainSpecialHi' : '',
		name === 'DamageBind' ? 'FuraFura' : '',
		name === 'DownReflect' ? 'DownBoundU' : '',
		name === 'FlyReflectCeil' ? 'WallDamage' : '',
	].find((x) => animations[x]);
	return own ?? (name && /^(Thrown|Capture|Shouldered|DamageIce|Bury|DownReflect|FlyReflect)/.test(name) ? TUMBLE : 'Fall');
}

/** The character that is throwing this player: ThrowF to ThrowLw are 20 before ThrownF to ThrownLw. */
export function thrownBy(frame: ViewerFrame, { actionStateId: thrown }: MinimalPost): number | undefined {
	return thrown != null && thrown >= 239 && thrown <= 242 ? bodies(frame).find((b) => b.post.actionStateId === thrown - 20)?.post.internalCharacterId ?? undefined : undefined;
}

/** Who holds or made an item, for itemArt.ts. */
export function itemOwner(item: MinimalItem, frame: ViewerFrame, color = '#18181b', drawn?: Pick<RenderData, 'facing' | 'hands'>, needles?: number): ItemOwner | null {
	const post = item.owner == null ? null : frame.players?.[item.owner]?.post;
	if (!post) return null;
	const partner = frame.followers?.[item.owner!]?.post;
	return { x: post.positionX ?? 0, y: post.positionY ?? 0, facing: (drawn?.facing ?? post.facingDirection ?? 1) < 0 ? -1 : 1, hands: drawn?.hands ?? null, color, action: post.actionStateId ?? 0, counter: Math.max(0, post.actionStateCounter ?? 0), partner: partner ? { x: partner.positionX ?? 0, y: partner.positionY ?? 0 } : null, needles };
}

const GUARD_ANIMATIONS = ['GuardOn', 'Guard', 'GuardReflect', 'GuardDamage'];

/**
 * Shield bubble while guarding (SlippiLab Player.tsx Shield, MIT). Size scales
 * with shield health [0,60] and trigger pressure [0,1] per ssbwiki formulas.
 */
function computeShield(
	state: ViewerPlayerState,
	startState: ViewerPlayerState,
	characterData: Character,
	animationName: string,
	color: string,
): { cx: number; cy: number; r: number; color: string } | null {
	if (!GUARD_ANIMATIONS.includes(animationName)) return null;
	// GuardDamage fixes shield strength at the start of stun; otherwise the live trigger.
	// A released trigger (0) mid-Guard animation is treated as full strength.
	const rawTrigger =
		animationName === 'GuardDamage' ? startState.trigger ?? state.trigger ?? 0 : state.trigger ?? 0;
	const triggerStrength = rawTrigger === 0 ? 1 : rawTrigger;
	const triggerStrengthMultiplier = 1 - (0.5 * (triggerStrength - 0.3)) / 0.7;
	const shieldSizeMultiplier = ((state.shieldSize * triggerStrengthMultiplier) / 60) * 0.85 + 0.15;
	return {
		cx: state.xPosition + characterData.shieldOffset[0] * state.facingDirection,
		cy: state.yPosition + characterData.shieldOffset[1],
		r: characterData.shieldSize * shieldSizeMultiplier,
		color,
	};
}

/** This player now, when the action began, the action before it, and the frame before this one. */
export interface Seen {
	state: ViewerPlayerState;
	start: ViewerPlayerState;
	before?: number;
	previous?: ViewerPlayerState;
}
/** One action going on: its counter only goes up. Only a star KO's starts over, again and again. */
const goesOn = (before: ViewerPlayerState, now: ViewerPlayerState) =>
	before.actionStateId === now.actionStateId && (now.actionStateId <= 10 || before.actionStateFrameCounter <= now.actionStateFrameCounter);
/** What a live view remembers of a player, one frame on. */
export function follow(last: Seen | undefined, state: ViewerPlayerState): Seen {
	if (last?.state.frameNumber === state.frameNumber) return last;
	// The first frame, another game, a jump back to before this action, or seconds that nobody saw: a KO in them is over.
	if (!last || state.frameNumber < last.start.frameNumber || state.frameNumber > last.state.frameNumber + 120) return { state, start: state };
	// Online the last frames come again, corrected: that isn't a new action.
	const same = state.frameNumber < last.state.frameNumber ? last.state.actionStateId === state.actionStateId : goesOn(last.state, state);
	const previous = [last.state, last.previous].find((s) => s && s.frameNumber < state.frameNumber);
	return { state, previous, ...(same ? { start: last.start, before: last.before } : { start: state, before: last.state.actionStateId }) };
}

/** How many needles Sheik holds, and what she did on that frame. */
export interface Needles {
	count: number;
	frame: number;
	part: string;
	counter: number;
}
/**
 * One frame on. The replay doesn't say how many she has charged, so they are counted the way the game does: one as she starts, one
 * more each time her charging motion begins again, six at most. They stay when she stops, and are gone once they are thrown, or
 * when she is hit while she charges. (In 293 throws of recorded games 277 had just that many.)
 */
export function countNeedles(last: Needles | undefined, { internalCharacterId, actionStateId, actionStateFrameCounter: counter, frameNumber: frame }: ViewerPlayerState): Needles {
	if (last && last.frame >= frame && last.frame - frame < 15) return last; // drawn again, or the last frames come again (online)
	const part = /^(?:Sk)?Special(?:Air)?N(Start|Loop|Can|End)/.exec(actionMapByInternalId[internalCharacterId]?.specialsMap.get(actionStateId) ?? '')?.[1] ?? '';
	const before = last && last.frame < frame ? last : { count: 0, part: '', counter: 0 };
	const lost = actionStateId <= 10 || (!part && before.part !== '' && before.part !== 'Can');
	const count = lost ? 0 : part === 'Start' || part === 'Loop' ? Math.max(1, before.count) + (part === before.part && part === 'Loop' && counter < before.counter ? 1 : 0) : before.count;
	return { count: Math.min(6, count), frame, part, counter };
}

/** Walk back to the first frame of the current action (needs a history accessor). */
function getStartOfActionState(
	state: ViewerPlayerState,
	opts: RenderOptions,
): ViewerPlayerState | undefined {
	if (!opts.getStateOnFrame) return undefined;
	let earliest = state;
	// eslint-disable-next-line no-constant-condition
	while (true) {
		const test = opts.getStateOnFrame(state.playerIndex, earliest.frameNumber - 1);
		if (!test || !goesOn(test, earliest)) return earliest;
		earliest = test;
	}
}

/** When this action began, and the action before it (undefined: nobody saw it begin). */
export function begun(state: ViewerPlayerState, opts: RenderOptions) {
	const start = opts.since?.start ?? getStartOfActionState(state, opts) ?? state;
	return { start, before: opts.since?.before ?? opts.getStateOnFrame?.(state.playerIndex, start.frameNumber - 1)?.actionStateId };
}

function getDamageFlyRollRotation(state: ViewerPlayerState, prev: ViewerPlayerState | undefined): number {
	if (!prev) return 0;
	const dx = state.xPosition - prev.xPosition;
	const dy = state.yPosition - prev.yPosition;
	return (Math.atan2(dy, dx) * 180) / Math.PI - 90;
}

const isSpacie = (state: ViewerPlayerState) => ['Fox', 'Falco'].includes(characterNameByInternalId[state.internalCharacterId]);

function isSpacieUpB(state: ViewerPlayerState): boolean {
	return isSpacie(state) && [355, 356].includes(state.actionStateId);
}

function getSpacieUpBRotation(startState: ViewerPlayerState): number {
	const jx = startState.joystickX ?? 0;
	const jy = startState.joystickY ?? 0;
	const joystickDegrees =
		((jx === 0 && jy === 0 ? Math.PI / 2 : Math.atan2(jy, jx)) * 180) / Math.PI;
	return joystickDegrees - (startState.facingDirection === -1 ? 180 : 0);
}

function actionFollowsFacingDirection(name: string): boolean {
	return name.includes('Jump') || ['SpecialHi', 'SpecialAirHi'].includes(name);
}

export function getPlayerColor(playerIndex: number, opts: RenderOptions): string {
	if (opts.isTeams && opts.teamId !== undefined) {
		const teams = [
			['#991b1b', '#dc2626'], // red 800 / 600
			['#1e40af', '#2563eb'], // blue 800 / 600
			['#166534', '#16a34a'], // green 800 / 600
		];
		return teams[opts.teamId]?.[opts.teamShade ?? 0] ?? '#000000';
	}
	const palette = ['#b91c1c', '#1d4ed8', '#eab308', '#15803d']; // P1 red, P2 blue, P3 yellow, P4 green
	return palette[playerIndex] ?? '#000000';
}

/** What a player holds and does is in the color their body is drawn in, also when that isn't drawn right now. */
export const ownerColor = (playerIndex: number | null | undefined, settings: ViewerSettings | null | undefined): string =>
	playerIndex == null || playerIndex < 0 ? NOBODY : getPlayerColor(playerIndex, { isTeams: settings?.isTeams ?? false, teamId: settings?.players?.find((p) => p?.playerIndex === playerIndex)?.teamId ?? undefined });
