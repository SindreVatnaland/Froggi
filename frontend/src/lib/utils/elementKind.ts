import { keyWords } from '../components/flows/keyText';
import { CustomElement } from '../models/constants/customElement';
import { listOf } from './overlayRows';

export type ElementKind = 'text' | 'image' | 'box';

/**
 * Authoritative element-kind classification by id range. Mirrors StylingSelect's `getSettingsType`,
 * which decides what styling controls the overlay editor shows for an element. Kept here (in the
 * runtime-agnostic lib) so the editor UI and the MCP schema tools share one source of truth instead
 * of duplicating the ranges.
 */
/** The numbers of Bingo and Iron Man are text; the progress bars (background / border around the bar) and the friend's game are boxes. */
export const MINIGAME_TEXT_ELEMENTS = new Set<number>([
	CustomElement.MinigamePlayer1Progress,
	CustomElement.MinigamePlayer2Progress,
	CustomElement.MinigameGoal,
	CustomElement.IronManPlayer1CharacterTotal,
	CustomElement.IronManPlayer2CharacterTotal,
	CustomElement.IronManPlayer1CharactersRemaining,
	CustomElement.IronManPlayer2CharactersRemaining,
]);
export const MINIGAME_BOX_ELEMENTS = new Set<number>([
	CustomElement.MinigameFriendLiveGame,
	CustomElement.MinigamePlayer1ProgressBar,
	CustomElement.MinigamePlayer2ProgressBar,
	CustomElement.IronManPlayer1ProgressBar,
	CustomElement.IronManPlayer2ProgressBar,
]);

/** The words, names and numbers of stage striking, among its boxes (7000 to 7999). */
export const STRIKE_TEXT_ELEMENTS = new Set<number>([
	CustomElement.StrikeRpsPlayer1Choice,
	CustomElement.StrikeRpsPlayer2Choice,
	CustomElement.StrikeRpsWinner,
	CustomElement.StrikeCurrentStriker,
	CustomElement.StrikeFinalStageName,
	CustomElement.StrikeRound,
	CustomElement.StrikePlayer1Name,
	CustomElement.StrikePlayer2Name,
	CustomElement.StrikePlayer1Score,
	CustomElement.StrikePlayer2Score,
	CustomElement.StrikeOrderDisplay,
	CustomElement.StrikeBansRemaining,
	CustomElement.StrikeTimerSeconds,
]);

export const getElementKind = (elementId: number): ElementKind | undefined => {
	if (MINIGAME_TEXT_ELEMENTS.has(elementId) || STRIKE_TEXT_ELEMENTS.has(elementId)) return 'text';
	if (MINIGAME_BOX_ELEMENTS.has(elementId)) return 'box';
	if ((elementId >= 1000 && elementId < 2000) || (elementId >= 4000 && elementId < 6000) || elementId === CustomElement.CustomString)
		return 'text';
	if (elementId >= 7600 && elementId < 7700) return 'image'; // plain stage images (stage striking)
	if ((elementId >= 3000 && elementId < 4000) || (elementId >= 7000 && elementId < 8000) || elementId === CustomElement.CustomBox)
		return 'box';
	if ((elementId >= 2000 && elementId < 3000) || (elementId >= 6000 && elementId < 7000) || elementId === CustomElement.CustomImage || elementId === CustomElement.SlippiRankCurrentPlayerRatingGraph)
		return 'image';
	return undefined;
};

/** True for the plain percent-value text elements whose color interpolates start→end as % rises. */
export const isPercentColorElement = (elementId: number) => elementId >= 1001 && elementId <= 1006;

/** Which ElementPayload fields actually affect each kind — so a client sets only relevant options. */
export const ELEMENT_KIND_OPTIONS: Record<ElementKind, string[]> = {
	text: ['string', 'font.family / font.src', 'css.color', 'css.background', 'css.border{Top,Right,Bottom,Left} ("0.15rem solid") + borderColor', 'textStroke', 'shadow', 'blur', 'percent.startColor/endColor (percent elements only)', 'transform', 'class.alignment (justify-start | justify-center | justify-end)'],
	image: ['image.src', 'image.name', 'image.objectFit (contain|cover; a Character: leave it out, that is crop = close-up; contain = the whole body, only when asked; list_asset_packs shows both)', 'colorOverlay {enabled, color, strength 0-100}: recolor the image (100 = solid silhouette in that color, lower = tint)', 'css.opacity', 'shadow', 'blur', 'transform', 'class.alignment (justify-start | justify-center | justify-end)'],
	box: ['css.background', 'css.border{Top,Right,Bottom,Left} ("0.15rem solid") + borderColor', 'controller {outline, outlinePressed, fill, fillPressed (#rrggbbaa), width, shape (ControllerButtonL/R: "circle" like A and B, or "shoulder")} (controller elements 3100 to 3169; Analog L/R bar: fillPressed + background/border)', 'css.fill / stroke / strokeWidth (radar svg)', 'css.customBox (needs advancedStyling)', 'shadow', 'blur', 'transform'],
};

// The scene, the layer and the panel say the rest: "PostGamePlayer1OverallDamageTotal" is "Player 1 damage dealt".
const SHORTER: [RegExp, string][] = [
	[/^CustomString$/, 'Text'],
	[/^FlowText$/, 'Text from a flow'],
	[/^CustomImage$/, 'Image'],
	[/^CustomBox$/, 'Box'],
	[/^CustomBoxIframe$/, 'WebPage'],
	[/^PostGameHighlightVideo$/, 'Media'],
	[/^MinigameFriend/, "Friend's"],
	[/^MinigameGoal$/, 'RoundGoal'],
	[/^Minigame(?=Player)/, ''],
	[/^InGamePlayerRadar$/, 'PlayerRadar'],
	[/^(PostGameMatch|LiveMatch)(?=\w)/, 'Set'],
	[/^CurrentSetGameRecent(?=Player\dScore)/, ''],
	[/^CurrentSetGameRecent/, 'LastGame'],
	[/^CurrentSet(?=Game)/, ''],
	[/^(PostGame|InGame|Live)(?=[A-Z]\w)/, ''],
	[/^SlippiRank/, 'Rank'],
	[/^StrikeRps/, 'RockPaperScissors'],
	[/^TournamentStandings/, 'Top'],
	[/^Tournament(?=Player|Earlier)/, ''],
	[/Overall|ActionCount|AttackCount/, ''],
	[/DamageTotal/, 'DamageDealt'],
	[/Character(?=Icon|Render)|Count$/, ''],
	[/CurrentPlayer/, 'Your'],
	[/CurrentTeam/, 'YourTeam'],
	[/FoD/, 'Fountain'],
	[/LCancel/, 'Lcancel'],
	[/ControllerButton([LR])$/, 'Controller$1 Click'],
	[/ControllerAnalog([LR])$/, 'Controller$1 Trigger'],
];

/** Doubles: the player it was pointed at (Content, Player), by the number flows have. The element itself is Player 1's or 2's. */
const SLOT_PLAYER = { t1p1: 'Player 1', t2p1: 'Player 2', t1p2: 'Player 3', t2p2: 'Player 4' };

/** What the editor calls an element: its own text, else its kind in a few words ("Player 1 damage dealt"). */
export const elementName = (item: { elementId: number; data?: Parameters<typeof listOf>[0]['data'] & { string?: string; row?: number; playerSlot?: keyof typeof SLOT_PLAYER } }) => {
	const said: unknown = item.data?.string; // an AI may write a number, or anything
	const text = item.elementId === CustomElement.CustomString && typeof said !== 'object' ? keyWords(String(said ?? '').trim()) : '';
	const short = SHORTER.reduce((name, [part, words]) => name.replace(part, words), CustomElement[item.elementId] ?? `Element${item.elementId}`);
	const slot = item.data?.playerSlot;
	const words = short.replace(/([a-z])(\d)/g, '$1 $2').replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/Player [12]/, (player) => (slot && SLOT_PLAYER[slot]) || player);
	const row = listOf(item) ? ` ${item.data?.row ?? 1}` : '';
	return text || words.replace(/ ([A-Z])(?=[a-z])/g, (_, c) => ` ${c.toLowerCase()}`).replace('lcancel', 'L-cancel').replace(/\bko(s?)\b/g, 'KO$1') + row;
};
