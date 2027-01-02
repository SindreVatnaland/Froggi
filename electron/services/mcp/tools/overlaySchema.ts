import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { Animation } from '../../../../frontend/src/lib/models/enum';
import { CustomElement } from '../../../../frontend/src/lib/models/constants/customElement';
import { LEGACY_TRIGGERS } from '../../../../frontend/src/lib/utils/elementTriggers';
import {
	AnimationTrigger,
	VisibilityOption,
	VisibilityToggle,
} from '../../../../frontend/src/lib/models/types/animationOption';
import { CHARACTERS, getDefaultElementPayload, STAGE_BEHIND } from '../../../../frontend/src/lib/utils/overlayElementDefaults';
import { getElementKind, ELEMENT_KIND_OPTIONS } from '../../../../frontend/src/lib/utils/elementKind';
import { canonicalPlayerElement, playerVariants } from '../../../../frontend/src/lib/utils/playerVariants';
import { optionLabel } from '../../../../frontend/src/lib/utils/optionLabel';
import { CONDITIONS, TRIGGERS } from './overlayPayload';

const text = (value: unknown) => ({ content: [{ type: 'text' as const, text: typeof value === 'string' ? value : JSON.stringify(value) }] });

// Numeric-range → human label for the element catalog. Ranges come from CustomElement.
const RANGE_LABELS: Array<{ min: number; max: number; label: string }> = [
	{ min: 1900, max: 1999, label: 'Doubles (team names/stocks), ports, live fight stats, win chance, edge cancels & edgeguards' },
	{ min: 1000, max: 1999, label: 'Text / dynamic strings (percent, tags, scores, rank data)' },
	{ min: 2000, max: 2999, label: 'Character render images' },
	{ min: 3000, max: 3999, label: 'Boxes, iframes & controller inputs' },
	{ min: 4000, max: 4599, label: 'Game HUD (timer, countdown, ready/go, stocks, combos)' },
	{ min: 4600, max: 5399, label: 'Per-character / per-stock icon sets' },
	{ min: 5400, max: 5499, label: 'start.gg (top players, seeds, head to head, tournament name)' },
	{ min: 6000, max: 6299, label: 'Character & rank images' },
	{ min: 7000, max: 7599, label: 'Stage striking' },
	{ min: 8000, max: 8299, label: 'Action state' },
	{ min: 9000, max: 9099, label: 'Minigames (friend\'s live game, progress, Bingo board, Iron Man rosters and character counts)' },
	{ min: 9100, max: 9199, label: 'Rank graph' },
	{ min: 9200, max: 9999, label: 'Misc' },
];

const labelFor = (id: number) => RANGE_LABELS.find((r) => id >= r.min && id <= r.max)?.label ?? 'Other';

/** Group of a condition, for list_overlay_conditions' first step (the names are self-describing). */
const CONDITION_GROUPS: [RegExp, string][] = [
	[/^(current player|player ?[12]) controller /i, 'Controller'],
	[/^strike/i, 'Stage Striking'],
	[/^(bingo|iron man|minigame)/i, 'Minigames'],
	[/^start\.gg/i, 'start.gg'],
	[/^(team \d|doubles)/i, 'Doubles'],
	[/^post ?game/i, 'Post Game / Recent Games'],
	[/^player ?1/i, 'Player 1'],
	[/^player ?2/i, 'Player 2'],
	[/^current ?player/i, 'Current Player'],
	[/^(rank|slippi stats)/i, 'Rank'],
	[/^match/i, 'Match'],
	[/^session/i, 'Session'],
	[/^dolphin/i, 'Dolphin'],
	[/^game \d/i, 'Game Number'],
	[/^game mode/i, 'Game Mode'],
	[/^(game|radar)/i, 'Game State'],
];
const conditionGroup = (label: string) => CONDITION_GROUPS.find(([re]) => re.test(label))?.[1] ?? 'Other';

/** { id, name, kind } for every CustomElement, from the enum reverse map. `kind` (text|image|box)
 *  is the render/styling class the editor uses — it tells you which payload options apply. */
const HIDDEN_ELEMENT_IDS = new Set<number>([
	// Legacy duplicates of CurrentSetGameRecentPlayerNScore (4200/4201) — still render, hidden from the picker.
	CustomElement.MatchPlayer1Score, CustomElement.MatchPlayer2Score,
	// Nothing draws the wall techs.
	...Object.entries(CustomElement).filter(([name]) => name.includes('WallTech')).map(([, id]) => id as number),
]);
const ALL_ELEMENTS = Object.entries(CustomElement)
	.filter(([, v]) => typeof v === 'number')
	.filter(([, v]) => !HIDDEN_ELEMENT_IDS.has(v as number))
	.map(([name, id]) => ({ id: id as number, name, kind: getElementKind(id as number), category: labelFor(id as number) }));

/** The catalog lists each player element ONCE (like the editor): name with <Player>, the id per player. */
/** What a name doesn't tell. */
const NOTES: Record<number, string> = {
	...Object.fromEntries([...CHARACTERS].filter((id) => /^CurrentSetGame/.test(CustomElement[id])).map((id) => [id, 'Who somebody played in that game of the set, not in the one being played: that is InGame<Player>Character (6215, 6225, 6235)'])),
	[CustomElement.InGameTimerMinutes]: 'Only the minutes: 08. The whole timer is one element: InGameTimer (4306)',
	[CustomElement.InGameTimerSeconds]: 'Only the seconds: 00. The whole timer is one element: InGameTimer (4306)',
	[CustomElement.InGameTimer]: 'The whole timer, 7:59, in one element: take this one',
	[CustomElement.InGameTimerSecondsCountdown]: 'One number, 480 down to 0. Not mm:ss',
	[CustomElement.InGamePlayerRadar]: 'The players on the lines of the stage. Small, in a corner. The stage\'s picture behind it? InGameStage (6200) with blur 6, the same box, on the layer below',
	[CustomElement.InGameTimerMilliseconds1]: 'Tenths: .0. One of these three, not side by side',
	[CustomElement.InGameTimerMilliseconds2]: 'Hundredths: .00, as in Melee',
	[CustomElement.InGameTimerMilliseconds3]: 'Thousandths: .000',
};

const CATALOG = (() => {
	const seen = new Set<number>();
	const out: { id: number; name: string; kind: ReturnType<typeof getElementKind>; category: string; players?: Partial<Record<'current' | 'p1' | 'p2', number>> }[] = [];
	for (const e of ALL_ELEMENTS) {
		const v = playerVariants(e.id);
		const ids = v ? Object.values(v.ids) : [];
		if (!v || ids.length < 2) {
			out.push(e);
			continue;
		}
		if (ids.some((id) => seen.has(id))) continue;
		ids.forEach((id) => seen.add(id));
		const id = canonicalPlayerElement(e.id);
		out.push({ ...e, id, name: e.name.replace(/CurrentPlayer|Player1|Player2/, '<Player>'), players: v.ids });
	}
	return out;
})();

/** Chapters of their own: with them the guide would be longer than OpenCode lets through (50 KB, mcpTexts.test.ts). */
const CHAPTERS = {
	minigames: `**Minigames in an overlay** — minigames are overlay elements, so they can sit in a custom layout, in
OBS or injected into Dolphin (Windows, set_overlay_injection):
- The demo "Minigames (4:3 game)" (id minigames; minigames-73-60 for a 73:60 game) has all of this in a column beside the
  game, alone and against a friend. Copy it with duplicate_overlay before you build one from nothing.
- Player 1 = this Froggi's player, Player 2 = the friend, whose elements are empty alone. Names: MatchPlayer1Tag / 2Tag (4420/4421).
- BingoBoard (9000): the live board. Tiles in the accent color are the user's, the pale ones the friend's.
- The board, rosters and bars have Froggi's colors, light or dark like the computer. For the overlay's own: advancedStyling true and
  css.customParent "--primary-color: <paper>; --secondary-color: <ink>; --accent-color: <the user's>; --line-color: <the friend's>;", as the demo does.
- How far each is in this round, the same for both games: MinigamePlayer1Progress / 2Progress (9020/9021) and MinigameGoal
  (9022) are text, "3" and "5" (tiles, lines or characters; when one line wins, the tiles of the fullest line).
  MinigamePlayer1ProgressBar / 2ProgressBar (9023/9024, box: background/border around the bar; accent color, Player 2 paler).
- MinigameFriendLiveGame (9019, box, any size): the game the friend plays right now, as a simple drawing with percent and
  stocks, the friend's name under theirs. css.background is behind it. Between their games it is gone completely: put a frame,
  or what stands there meanwhile, on the condition "Minigame Friend Playing".
- Iron Man: IronManPlayer1Roster / 2Roster (9011/9012), only the characters and which are out ("?" while the friend still chooses); the icons
  fit the box (up to 96 px at 1080p, the grid reflows). IronManPlayer1/2CharacterTotal (9015/9016) and
  IronManPlayer1/2CharactersRemaining (9017/9018) are text. The old IronManRoster (9010) and bars (9013/9014) still
  render, but don't add them to new overlays.
- Conditions (group "Minigames"): Bingo Active, Iron Man Active (also after a win, until the user stops it), Minigame Alone, Minigame
  Friend (both off once a match is over and somebody plays on), Minigame Friend Playing, Minigame More Rounds (best of 3
  or 5), Iron Man Mode Standard / Full Roster / Challenge, Iron Man Player 1 / 2 Won, Iron Man Carry-over Pending.
- A match against a friend (best of 1, 3 or 5 rounds; a round = a whole board or a whole Iron Man) stands where a set
  stands: the set score, MatchBestOf, the set's win chance and the conditions "Player N Score", "Player N Won The Set"
  and "Post Game Player N Win" (the round) are about it, so existing scoreboards work as they are. In a scene with any of
  these or a minigame element, Player 1 = the user and Player 2 = the friend for all elements (tag,
  character…). Does the scene also show percent, stocks or controllers, Player 2 is the stranger the user plays: keep
  those off a scene that is meant to show the match. Whole-set stats and the friend's stats are a dash in a match.
In the editor they show a sample. On stream they show nothing until a game is running. The full-page
alternative is the "Game preview" browser source (/obs/game-preview).`,
	striking: `**Stage striking overlays** (the Stage striking scene, id strikePhase) — build them from elements + conditions:
- Plain stage images StrikeStageImageFoD/BF/FD/DL/YS/PS (7600–7650, image kind) — just the picture.
- Per stage exactly one state condition is true: "Strike: <Stage> Available / Locked / Struck Or
  Banned / DSR Blocked / Picked" (Locked = counterpick during game 1 or not in the ruleset). Put the
  images on a low layer and one layer per state above them with a CustomBox over each stage, shown on
  that stage's state (gray #111111b3 locked, yellow #facc158c struck, red #ef44448c DSR, green
  border picked).
- Phases: "Strike Phase: Char Select / RPS / RPS Result / Striking / Stage Ban / Stage Pick /
  Character Pick (game 2+) / Playing / Complete", "Strike: Game 1", "Strike: Stage Agreement
  Pending"; turn: "Strike Player 1/2 Turn" (+ StrikeCurrentStriker 7030 text).
- Picks: StrikePlayer1Character / StrikePlayer2Character (7200/7210) and, in doubles, each team's
  second player's pick StrikePlayer1PartnerCharacter / StrikePlayer2PartnerCharacter (7201/7211);
  names StrikePlayer1Name/2Name (7220/7230; team names in doubles); set score as striking counts it
  (Slippi games + games reported by hand) StrikePlayer1Score/2Score (7240/7250), 0 without a set started on the
  Dashboard, so a HUD uses 4200/4201; the round
  ("Winners Final", from start.gg or typed at Start set) StrikeRound (7060).
- StrikeBansRemaining (7310): stages the player whose turn it is still strikes or bans. StrikeTimerSeconds
  (7320): time left for this step (59, 1:30; 0 = up), if the host turned the timer on. Both empty otherwise.
- Rock-paper-scissors: StrikeRpsPlayer1Icon / StrikeRpsPlayer2Icon (7001/7011) = the pick as a hand icon
  (built-in Fluent Emoji hands — payload rpsIconStyle "outline" (element text color, default) | "color" —
  or the user's own files: payload rpsIcons {rock, paper, scissors} = file names in the overlay's image
  folder). Hidden until BOTH picked
  (a ✓ shows a ready player); on the reveal it shuffles ~1.5 s, then lands on the pick (element triggers
  see only the landing). After a draw the two equal hands stay ~1.5 s, then comes the next round, hidden while they pick. Text versions: StrikeRpsPlayer1Choice/2Choice (7000/7010), winner name
  StrikeRpsWinner (7020).
- How many stages the player whose turn it is still strikes or bans: StrikeBansRemaining (7310). The turn's time left: StrikeTimerSeconds
  (7320, only while the host uses a timer). Both are empty otherwise: put them where nothing is missing without them.
- Demo "Stage striking" (id stage-striking) is exactly this — copy it with duplicate_overlay.

**start.gg on overlays** (data as soon as a tournament is chosen on the dashboard, in every scene; every
element is one text and empty without data):
- Top players: TournamentStandingsName / Place / Record ("7-1", sets) / Seed (5410–5413), payload.row = 1 for
  the best, 2 for the next… up to 32. Players share places: 5, 5, 7, 7.
- Any top X: build line 1 (or start from a copy of the demo "Top 8"), then set_overlay_rows {rows: 16, columns: 2}. Don't
  add the lines one by one.
- A plate or a word of your own in a line: the condition "start.gg Row Filled" and the line's payload.row. Then it is there
  only while somebody stands in that line (4 players in a top 8 = 4 plates).
- The lines come in one after the other, in the order of their rows: the scene's animation.layerRenderDelay is the time
  between two layers and between two rows (60 to 80 ms looks good).
- The set started from start.gg: TournamentPlayer1Seed / 2Seed (5420/5421), sets the two won against each
  other before TournamentPlayer1HeadToHead / 2HeadToHead (5430/5431, singles), these earlier sets
  TournamentEarlierSetTournament / Round / Score (5440–5442, payload.row 1 = the latest; the score has
  Player 1 first).
- TournamentName, TournamentEvent, TournamentEntrants (5400–5402); the round is StrikeRound (7060).
- Conditions: "start.gg Upset" (the lower seed won), "start.gg Lower Seed Leads", "start.gg Played Before",
  "start.gg Set", "start.gg Standings", "start.gg Row Filled" (this element's own payload.row), "start.gg Winner Known" (first place is decided). Boxes and words of your own
  stay on stream without data: give them one.
- Demo "Top 8" (id top-8) is the reference for standings: a big top 8 in two columns (scene menu, which the others fall back to).
  inGame and postGame are off and show nothing, so the game has the whole picture. Copy it, then set_overlay_rows for another number.
- Demo "Tournament (start.gg)" (id startgg) has a top 8, a head to head, the columns beside the game and the result. start.gg wants its name where its
  data is shown: add a small CustomString "start.gg" to each scene with these elements, as the demo does.`,
};

const AUTHORING_GUIDE = `# Froggi overlay element authoring

## Element kind decides which options matter
Every element is text, image, or box (by id range — same rule the editor uses). \`list_element_types\`
returns each element's \`kind\`. Set only the payload fields relevant to that kind (below); the rest are
ignored. Percent value elements (ids 1001-1006) are text whose color interpolates via \`percent\`.

## How an element sits on the page
Every element lives in one cell of a square (1:1) CSS grid. The element fills its grid box.
- **Text & images** scale to fill the box on whichever axis is limiting, then align inside it.
  Alignment is \`payload.class.alignment\`: \`justify-start\` (left), \`justify-center\` (the default) or \`justify-end\` (right);
  up and down with \`items-start\`/\`items-center\`/\`items-end\` after it.
- **Images** honor \`payload.image.objectFit\` (\`contain\` = fit whole image inside box, default; a Character starts with \`crop\`, see "Character images";
  \`cover\` = fill box, crop overflow).
- **Text width:** make the grid box wide enough for the longest expected string. Text is sized to
  the box, so if the box only fits the current value the text will visibly resize as the value's
  length changes (e.g. percent 9% → 199%). Size the box for the max length up front.

## Default placement for per-player elements (don't ask — use the common convention)
When the user doesn't specify positions, use the standard Smash-broadcast layout instead of asking:
**Player 1 on the LEFT, Player 2 on the RIGHT**, anchored to the BOTTOM by default (the current player,
when used, goes wherever a single-player element makes sense — usually bottom-left). "In each corner"
means P1 bottom-left, P2 bottom-right unless the user says top. The grid is 512 columns × 288 rows for EVERY
aspect ratio (it stretches to the overlay), so y never exceeds 288. Bottom-left ≈
{x:8,y:168,w:112,h:112}, bottom-right ≈ {x:392,y:168,w:112,h:112}, top-left ≈ {x:8,y:8,...},
top-right ≈ {x:392,y:8,...}. Only ask if the request is genuinely ambiguous beyond left/right/corner.

## Payload shape
Pass a partial payload to add_overlay_element / update_overlay_element; omitted fields use defaults. Some elements have more
than these (\`assetPack\`, \`url\`, \`playerSlot\`…), named with them below. A field, condition or trigger that doesn't exist is refused, with the nearest one.
- \`string\`: text content (for text elements).
- \`description\`: YOUR note on this element (hidden from the user, only you write it): what it shows and why it is
  there, e.g. "P1 stock icons; hidden on the last stock because the big counter takes over". Give it to what you
  build; list_elements returns it as aiNote.
- \`css\`: { background, color, borderTop/Right/Bottom/Left (how thick: "0.15rem solid"), borderColor, opacity (0-1),
  fill, fillOpacity, stroke, strokeWidth (SVG/controller elements), customParent/customBox/customText/customImage
  (raw CSS strings applied to those DOM layers when advancedStyling is on) }.
- \`class\`: { alignment (see above), rounded: "" (square) | "rounded-sm" | "rounded-md" | "rounded-lg" | "rounded-full" }.
- \`transform\`: { rotate (deg), scale ("x, y"), translate {x,y} } — use to rotate/flip/nudge.
- \`shadow\`: { x, y, spread, color } (box shadow). \`textStroke\`: { size, color }.
- \`letterSpacing\` (texts and percents): the gap between letters in percent of their size, -50 to 200. -8 to -12 = tight like Ultimate's percent,
  15 to 30 = airy small captions. \`capitals\`: true = all in capitals. A text always fills its box: tighter letters come out larger in a narrow one.
- \`blur\`: 0 (sharp) to 50, on every element: how soft it is drawn, in pixels of an overlay 1920 wide, so it looks the same
  in every size. A picture, video, stage, web page or a game with \`stageBehind\` is blurred inside its box and keeps sharp edges;
  the rest gets soft edges. 10 to 20 on a picture makes a calm ground for sharp text on a layer above it.
- \`stageBehind\`: true | false, on the elements that draw a game (2101, 3202, 9019): the stage's own picture, blurred and
  dark, fills the box behind the drawn game. On for new elements, off for those made before it existed.
- \`font\`: { family, src }. Leave it at "default" = the scene font, so the user changes all of it with one choice; a new overlay's scenes
  have "Roboto Bold Italic", the standard for everything: names and words as much as numbers. The ready-made overlays use another one for names: don't copy that. Another one only when the person asks. family = a built-in ("default", "Melee", "Ultimate", "Roboto", "sans-serif", …) or, for a custom font, src = a file from add_overlay_font (family is set by the tools). \`image\`: { name, src, objectFit }.
- \`percent\`: { startColor, endColor, align } — align: "justify-start" | "justify-center" | "justify-end" (the start) for the number in its box; for percent elements, the text color interpolates from
  startColor (0%) toward endColor as the value rises. Default reddens (#ffffff → #6f1622).
- \`advancedStyling\`: true to enable the raw custom* CSS fields.
- \`animationTrigger\` and \`visibility\`: see list_overlay_conditions / list_overlay_animations.

## Animations (payload.animationTrigger & payload.visibility)
Both carry \`{ in: AnimationSettings, out: AnimationSettings, selectedOptions }\`.
- **visibility**: element shows only while its conditions hold; plays \`in\` when it appears and
  \`out\` when it hides. \`selectedOptions\` is an ARRAY of objects, the name of a condition →
  1 (it must hold) / 2 (it must not hold) / 0 (off).
- **animationTrigger** (= animation 1): replays \`in\` (then \`out\`) whenever one of its triggers fires.
  Two kinds of trigger, combine freely (any one fires it):
  - \`elementTriggers\`: \`[{ source, when }]\` — replays when an element of the SAME scene changes what it
    shows. \`source\` = "self" (this element) or another element's item id; \`when\` = "change" | "increase"
    | "decrease" (increase/decrease compare the first number the element shows, e.g. percent going up vs
    resetting to 0 on respawn). An element that is not shown has no value: appearing never fires (scene
    animations / visibility conditions handle appearing). The Media / Highlight Replay elements fire when their key gets new
    media, not on every clip. This covers EVERY element (win chance, fight/edge stats, video, characters…).
    New elements get \`[{source:"self", when:"change"}]\` by default (does nothing while in/out are "none").
  - \`selectedOptions\`: OBJECT, the name of a trigger → boolean, for game EVENTS that are
    not a shown value — e.g. "Player1 Percent Increase" to shake a character render on damage, stock loss,
    countdown, technique, stage struck. Legacy "value changed" names (not listed by
    list_overlay_conditions) still work in old overlays but are hidden in the editor — use an element trigger instead.
- **extraAnimationTriggers**: optional array of more \`{ in, out, selectedOptions, elementTriggers }\` on the
  same element (animation 2, 3…), each with its own animation and triggers, nested so they can play at
  once (e.g. a pop on "self increase" + a shake on another element's change). A trigger (a name or
  source+when) belongs to ONE animation of an element — never repeat it across its animations.
- An animation whose in and out are both "none" never replays.
- **Froggi's standard, from its own overlays** (a new element has the first two by itself; keep them unless the user wants something else):
  comes and goes: fade 150 in and out. A score that changes: scale 420; a name, a round, a tag: fade 200. What enters from the side
  (rows, cards, a post game panel): fly 420 in (x ±60 or y ±40, easing out) and 220 out. A big moment (KO, "Go", a versus screen): scale 260 in, 200 out.
  Never on the timer, and the percent elements have their own. New overlays switch scenes with "fly automatic". Froggi's examples show all of it: get_overlay on one.
- \`in.type = "count"\` (trigger animations only): instead of replaying, the element's number COUNTS from
  its old value to the new one over \`in.options.duration\` with \`in.options.easing\` (30 ticks/s, keeps
  the new value's format). Only when old and new are both pure numbers (minus, digits, 1,500 grouping,
  decimals, optional trailing %) — otherwise the value just switches. Use it with a trigger that fires on
  the change, e.g. elementTriggers [{source:"self", when:"change"}] on a percent / score / rating element.
- AnimationSettings = { type: Animation, options: { delay, duration, easing, start, x, y } }.
  Only fly MOVES an element (from x/y): "slide in from above" is a fly with a negative y. slide unfolds it from its top edge and takes no x/y.
  duration/delay in ms; one you switch on without them starts at once and takes 250.

## Player percent — which element to use
There are two families of in-game percent element:
- **Pre-animated ("Custom")** — InGamePlayer1PercentCustom (1008), InGamePlayer2PercentCustom (1009),
  InGameCurrentPlayerPercentCustom (1007), + DecimalCustom (1010-1012). Renders per-digit with a
  built-in punch animation on each number as damage rises, plus start→end color interpolation.
  **Default to this** for a player's damage percent unless the user asks for a specific/different
  animation.
- **Vanilla** — InGamePlayer1Percent (1002), InGamePlayer2Percent (1003), InGameCurrentPlayerPercent
  (1001), + Decimal (1004-1006). Plain text number with no built-in per-digit animation. Use this
  when you want to drive a *different* animation yourself via \`animationTrigger\`.
- **Number only** — InGamePlayer1PercentRaw (1014), InGamePlayer2PercentRaw (1015),
  InGameCurrentPlayerPercentRaw (1013): the percent as a plain number without "%" (pair it with a
  CustomString "%" or use a Count animation).
All support \`percent.startColor\`/\`percent.endColor\`. Percent reads as 0 when the player is dead or
not in game (the underlying value is null then).

## Default Smash HUD layout (Melee & modern Ultimate)
Standard bottom HUD: **Player 1 bottom-LEFT, Player 2 bottom-RIGHT**. Each side = a row of character
stock icons with that player's damage percent just below. Same for Melee and Ultimate (Ultimate usually
adds the player name above the stocks; Melee uses the port-colored panel) — the stock ORDER rule is
identical for both.

**Character images (stock icons, portraits, renders)** — use the Character elements:
InGamePlayer1Character (6225), InGamePlayer2Character (6235), InGameCurrentPlayerCharacter (6215), with
payload \`assetPack\` = a pack id from list_asset_packs: "builtin-stock" (default, stock icons),
"builtin-portrait", "builtin-render-left", "builtin-render-right", or a user's custom pack (their own
art per character + skin). The image follows the player's character AND skin automatically.
\`payload.image.objectFit\` "crop" = close-up: head and shoulders, the head at the top and every character
equally big; use it for renders on player plates (a wide box shows more at the sides, a tall one more
of the body, or a small character larger; make it at least 0.55 times as wide as high). That is the standard, also when you leave it out. "contain" = the whole body, feet and all: only when they ask for it.
What they are like: list_asset_packs shows every pack both ways. In somebody's drawing a head on shoulders means "crop", a figure with legs "contain". The user moves a frame under Asset packs, you suggest
one with suggest_asset_pack_close_ups. The "builtin-" packs never change: other pictures or frames go into a copy
(create_asset_pack with fromPackId), and the element gets the copy's id. The older
Every character element takes them: in the game, in the set's games (CurrentSetGame…Character), the most played ones (SlippiRank…Picture) and while striking.

**Stock icons** — use the Character element (assetPack "builtin-stock" or a custom icon pack), one
element PER stock, laid left→right. Gate each on that stock number via visibility
\`selectedOptions [{ "Player N Stock K": 1 }]\`:
- LEFTMOST icon → "Player N Stock 1", next → "Player N Stock 2", … RIGHTMOST → "Player N Stock <max>".
- "Player N Stock K" is true while the player has AT LEAST K stocks, so icons drop from the RIGHT as
  stocks are lost and the **last remaining stock stays on the LEFT**.
- Two ways that both look right: the SAME left→right = 1→max order for both players, as Melee does, or
  Player 2 mirrored, so both rows empty toward the middle and the last stock stays on the outside, as the
  demo HUD does. Take Melee's unless the two panels are mirrored. The mistake is a row whose last stock is on the inside.
- Demo HUD reference: P1 icons x=135/153/171/189 = Stock 1→4, P2 x=361/343/325/307 = Stock 1→4, all y=209, 16×16.

**Percent** — just below each player's stock row (demo: P1 x=113, P2 x=285, y=229, 92×36). Default to the
pre-animated Custom variant (see above). Reads 0 when that player is dead.

**Layers** — new scenes have ONE layer, and that is often enough. Layer 0 is drawn ON TOP; higher numbers are
further behind. Elements on one layer can't overlap: one you add or move onto another goes to a free layer by itself
(a plate that is bigger goes behind, everything else in front), and the answer says which. So place things where they
belong and don't make layers first. What belongs together can share a layer: move_overlay_layer then moves it all in one
call. At the end tidy_overlay_layers joins what need not be apart, and rename_overlay_layer names what is left
("Timer", "Player 1 panel") with a note on what it is for (the person can read it in the layer's menu). The layers come in one after the other when the scene
comes in (animation.layerRenderDelay).

**Minigames in an overlay** (Bingo, Iron Man, a friend's live game) and **stage striking and tournament overlays** have a chapter
each: call this tool again with \`about\` "minigames" or "striking" before you build one.

**Game HUD references** — before placing in-game elements, call get_game_hud_reference (list, then
fetch the one matching the user's game + HUD setup, passing the overlay's aspectRatio — 4:3 / 73:60 are
center crops of the 16:9 references). Ask which HUD placement they use if unsure (default vs. a
centered-HUD gecko code). Use the regions to ADD elements in the free space around the game HUD, or to
REPLACE it with a custom HUD by placing stock/percent/timer elements on those exact regions. Preview
in-game work over the matching screenshot: show_overlay_preview background=<reference id> (use
"melee-4x3-no-hud" for a 4:3 game in the middle of a stream and for a replacement HUD, "melee-4x3-right-no-hud" for one wide column at the left). The editor has the same screenshots under
"Background" below the canvas. After adding animations, call test_overlay_animation so the user
sees them play in the preview.

**Recoloring images** — any image element (character/stock icons, renders, rank icons, stage, Custom
Image) takes \`colorOverlay: {enabled:true, color:"#ffffff", strength:100}\`: 100 = solid silhouette in
that color (white/black/team color stock icons), lower = tint that keeps detail. Layer a silhouette in
the backdrop's color over a panel for a "hole punch" look.

**Web page** (CustomBoxIframe, 3001, any scene) — shows any web page: payload \`{"url":"https://…","zoom":100}\` (zoom in percent:
100 = as in an OBS source of that size, 150 = half as big again). Use it for stream
alerts (the StreamElements / Streamlabs alert-box URL — the same one OBS takes; it identifies the account, keep it private),
Twitch chat (https://giambaj.it/twitch/jchat/v2/?channel=<channel>&size=1; Twitch's own chat page shows a cookie notice), now-playing widgets or another tool's
scoreboard. Display-only (no clicks). Injected into Dolphin (Windows) it is drawn in-game — alerts and chat while playing,
no second monitor; its sound plays from Froggi (OBS desktop audio picks it up). \`"sound":false\` silences this one page in Froggi and
in the game; in OBS only OBS's own audio mixer can. explain_topic overlay-embed-url.
**Images** — store the image first with add_overlay_image (url, local filePath, base64, or picker:true
to let the user choose a file in Froggi), then use the returned fileName: a CustomImage element (2000)
with payload \`{"image":{"name":fileName,"objectFit":"contain"}}\`, or a scene background via
configure_overlay_scene \`background {type:"Custom Image", customImage:{name:fileName, objectFit:"cover"}}\` (\`blur\` 0 to 50 beside
\`opacity\` makes any background picture or stage soft).
**Media** (2100, any scene) — payload \`{"video":{"key":"game","volume":0,"fit":"cover"}}\` shows what a flow's
setHighlightVideo ("Set media") puts on \`key\`: a video or image file, a web link, a highlight's OBS replay-buffer clip
(with an optional start/end), or a whole flow LIST of clips, one after the other, over and over, with no gap. Or \`{"video":{"source":"file","file":fileName}}\` shows an uploaded
file (the user uploads it in the element settings, ≤ 50 MB; stored in the overlay, shared with it) on loop. volume 0–100
(0 = muted; flow card setVideoVolume overrides it in key mode), fit cover | contain. Every screen plays the same
position (shared clock). Empty (also in the editor) until a flow sets its key; a new element fades when its
key gets something else (inside a list the next clip is loaded already and comes at once). The installed, off-by-default flow
"highlights" plays its lists on the keys "game" (best 5 of the game), "set" (best 15 of the set) and "daily" (today's top, shuffled).
Old elements' \`{"highlight":{key, sound}}\` still read.
**Text from a flow** (FlowText 1100, any scene) — payload \`{"text":{"key":"title"},"string":""}\`: shows the newest text a flow's
setText card ("Set text") wrote on that name, \`string\` (or nothing) while there is none. The card can keep it up to date with the
game, with the trigger appCall another program sends the words, and a stat from the user's own games keeps itself up to date
(get_flow "demo-win-rate"). Styled like any text; animationTrigger source "self", when
"change" plays with every new text. Empty after Froggi restarts, until the flow runs again.
**Values in a text** — a CustomString's \`string\` can hold {{state.me.peakRating}} (the user's rating, peak, rank, wins and streaks) and
{{shared.<name>}} (the user's own values, e.g. a goal), live and between other words: "Goal: {{shared.Goal}}". list_values has them all. No other key works there.
**Highlight Replay** (2101, any scene) — payload \`{"replay":{"list":"slippiReplayGame"}}\`: plays a flow LIST by name
(any List card's list, or a lookup's; items need replay = {{state.replay.file}}, startFrame, endFrame), redrawn from the game replays (no
video, no OBS needed), one after another, looping, with the stage's picture blurred and dark behind it (\`stageBehind\`: false = see-through).
The camera follows the players; \`"camera":"stage"\` = a still picture of the whole stage, as far as the moving camera can go (smaller players: give it a large box). Empty while the list is empty. The "highlights" flow fills slippiReplayGame / slippiReplaySet / slippiReplayDaily. Demo
overlay "Highlights" has both in one place: the video on top, the drawn one behind it for when OBS saved nothing. The best of the week or of all time: get_flow "demo-best-highlights" (key "best", list bestHighlights). Both DEPEND on a flow: the drawn one on "highlights" (on, unless the user turned it off), the video on one with OBS's clips, like the example "demo-highlights".
**Videos** — an .mp4/.webm stored the same way plays muted on a loop in a CustomImage element (not as a
scene background: for a moving background use a full-size CustomImage on the bottom layer). The live
overlay preloads its images and videos (current scene first, thin bar at the top while loading).

**Backdrops for several elements** — duplicate_overlay_layer copies a layer ON TOP of the original
(the original moves to layerIndex+1); turn the lower copy's elements into translucent boxes
(CustomBox 3000, e.g. css.background "#00000080") so every element gets a matching backdrop.

**Timer** — InGameTimer (4306) is the whole timer, 7:59, in one element. Its parts, for a timer with small hundredths beside it as in Melee:
InGameTimerMinutes (4300), a text ":", InGameTimerSeconds (4301), side by side, and ONE of
InGameTimerMilliseconds1/2/3: 4302 is .0, 4303 is .00 (hundredths), 4304 is .000. They are alternatives, never side by side.
Placement differs by game:
- **Melee**: timer CENTERED at the top, and INCLUDE the hundredths (minutes:seconds + 4303, a
  little smaller, on the same line and close to the seconds).
- **Ultimate**: timer TOP-RIGHT, NO decimals (minutes + seconds only).
Gate timer digits on \`Game Running=True, Game Paused=False, Game Countdown=False, Game Ready=False,
Game Go=False\` so they hide during the intro/countdown.

**Player radar** (InGamePlayerRadar 3200): the stage and a dot for each player in the color of their port (doubles: their team). \`{"players":"characters"}\`
draws the characters instead, with their items and effects.
- **Melee**: NO radar (it shows a magnifying bubble instead). **Ultimate**: include the radar.
- Dots in a small box: \`dotSize\` (their radius, 5 unless you say so) 8 to 12. Take the characters only when the user wants them on it.
  css.stroke = the stage's lines on 3200, 3202, the friend's game 9019 and the highlight replay 2101, white unless you say so (2101 with \`stageBehind\` off: dark red). On all but 3200 a light line gets a thin dark edge, so it shows on a light box too; on 3200 take a dark line there. The radar has no picture of the stage: leave it so on the game itself. For a full live game view with a following camera use InGameLiveCamera (3202).
- Show it ONLY while someone is off stage (never for a player who is KO'd or back on the platform), in ONE top corner: the one AWAY from
  them, so that it never covers the play. The game conditions "Radar Left" / "Radar Right" say on which side
  the FIRST fighter left, until everyone is back, and only one is ever on, so two radars never show at once:
  top-left radar = groups [{Radar Right:1}, {Game Running:1}, {Game Paused:2}], top-right = the same with
  "Radar Left". Ultimate has it on the SAME side (off right → top-right): swap the two. (Other conditions:
  "Player N Off Stage Left/Right" = that player off stage on that side, per player — can be true on
  both sides at once; "Player N Off Stage" = a single fixed radar.)
- Mirror the pair (x and 512-x-w) and keep them clear of the timer (Ultimate's timer is top-right →
  put the right radar under it). Demo HUD: x=84 / x=336, y=30, 92×66.

**Colors in the game views** (Highlight Replay 2101, InGameLiveCamera 3202, MinigameFriendLiveGame 9019, the radar with characters): what a player
holds, throws and does (blaster, boomerang, bolts, flames, shine) is in that player's color, like the character: the port's,
in teams the team's. What nobody owns is grey. Payload \`{"effectColors":"own"}\` draws it in its own colors instead (fire
orange, bolts yellow; the explosion when somebody dies stays in their color), \`"player"\` = back to the default. In the editor: Content, "Items and effects".

**Visibility logic** — \`payload.visibility.selectedOptions\` is a LIST OF GROUPS. The element is visible
when EVERY group matches; a group matches when ANY of its entries holds (1 = condition true, 2 =
condition false, 0 = ignored). So: AND across groups, OR inside a group. Examples:
- "while Player 1 or Player 2 is dead": one group {Player 1 Alive:2, Player 2 Alive:2}
- "while the game runs AND player 2 has ≥ 3 stocks": groups [{Game Running:1}, {Player 2 Stock 3:1}]
list_elements shows each element's groups as visibleWhen.
The person's own values (Stream, Automation, Values; flows write them) can be an entry too: "{{shared.Name}} <check> <text>",
checks ==, !=, contains, starts with, >, >=, <, <=, and "is empty" without a text. {"{{shared.Season_wins}} >= 10": 1},
{"{{shared.Event}} is empty": 2}. Also {{state.me.winStreak}} and the other ready-made ones; the text can hold {{keys}}. Text ignores
upper and lower case. This is how a flow shows and hides an element: it saves a value, the element asks for it.

**Stock-loss display (Ultimate-style)** — both players' stocks shown big mid-screen while someone is
respawning: a centered row of stock icons where each icon has groups [{Player N Stock K:1},
{Player 1 Alive:2, Player 2 Alive:2}, {Game Running:1}] (it shows while either player is dead, i.e.
between the KO and the respawn). The demo HUD's layers "After a KO" are exactly this.

**Countdown & end text** — the "3..2..1" and TIME/GAME callouts:
- Countdown: InGameTimerSecondsCountdown (4305), centered, visible only the last ~5s via visibility
  \`Game Countdown=True, Game Paused=False\`, with \`animationTrigger.in.type = "scale"\` so each number
  pops as it counts.
- Timer runs out → show a "Time" text element gated on visibility \`Game Time\`.
- Game ends (by stocks) → show a "Game" text element gated on visibility \`Game End\`.
- Intro Ready/Go use conditions \`Game Ready\` / \`Game Go\` (see the game-start sequence below).

**Game-start sequence** (how the intro maps to conditions — Slippi frames start at −123, the match
timer starts at frame 0):
- \`Game Ready\` = frame ≤ −36: the intro, before characters can move (Melee shows "READY").
- \`Game Go\` = frames −36 … −1: the "GO!" moment (~0.6s) right before control starts.
- \`Game Running\` = the match is live (frame ≥ 0); \`Game Paused\` while paused.
- \`Game Countdown\` = the LAST 5 seconds of the match timer (the 5…1 before TIME), not the intro.
  Melee has no 3-2-1 at the start; Ultimate shows 3-2-1-GO during its intro (still \`Game Ready\`/\`Game Go\`).
- End: \`Game End\` (stocks), \`Game Time\` (timer ran out), \`Game Tie\`.
Recipe — custom "READY" / "GO!" callouts: two centered CustomString elements, one visible on
\`Game Ready=True\`, the other on \`Game Go=True\`, each with a scale or fade visibility in/out animation.
Hide in-game HUD elements during the intro with \`Game Ready=False, Game Go=False\` (as the timer does).
Recipe — a versus screen over the game at the start (as Ultimate's loading screen): layers on top of \`inGame\`, each player a
half of the picture: a CustomBox, on it their character as a close-up, then the names. All on \`Game Ready=True\`, visibility in/out
= fly from and to their own side. It lasts 1.4 s, so let the scene come at once (scene animation.in.options.delay −1000).

**Set score** — CurrentSetGameRecentPlayer1Score / 2Score (4200 / 4201) = games each player has won in
the current set, also those added by hand (updates after every game), in a match of Bingo or Iron Man the rounds. For a "1 - 0" scoreboard: score, a CustomString "-", score.
(MatchPlayer1Score/2Score 4422/4423 are older duplicates kept only so existing overlays still render.)

**The set's games so far** — CurrentSetGameN… = game N of the set (1 to 5): Stage, Player1/2Score (after it), Character
(the same pictures and close-up as in the game), StocksRemaining. CurrentSetGameRecent… = the last one. They fill as each game ends and stay while the
next one runs, so a HUD in inGame can show them. A game not played yet has no picture and 0 as its numbers: show its elements on
"Post Game N Summary Completed", its winner on "Post Game N Summary Player P Win". The set's statistics (PostGameMatch…) add up the
finished games as well; PostGame… are the last game's, so during a game they belong to the one before.

**Players & doubles** — per-player elements are Player 1 / Player 2 / Current Player. In doubles (Slippi
teams games) Team 1 is the team with the lowest port in the set's first game (color doesn't matter) and keeps its slot
for the whole set even if colors swap; within a team the lower port is Player 1. Player 1 elements
show Team 1's first player and Player 2 elements Team 2's first player. Set payload.playerSlot
("t1p1" | "t1p2" | "t2p1" | "t2p2") on any Player 1/2 element to show another doubles player (e.g. a
Player1 percent with playerSlot "t1p2" = Team 1's second player). Two teammates on the same character:
the higher port's icons are drawn lighter automatically. The set score counts team wins. Visibility
conditions "Player 1/2 …" refer to Team 1 · P1 / Team 2 · P1. Free-for-all (3+ teams) isn't supported.
Doubles elements: Team1Name/Team2Name (1910/1911; the host's team names from the dashboard, else
"Tag & Tag"), Team1Stocks/Team2Stocks (1920/1921), CurrentPlayerTeamName/OpponentTeamName and
…TeamStocks (1930–1933), Player1Port/Player2Port (1900/1901, "P1"–"P4", slot-aware). Doubles conditions:
"Doubles Game", "Team N Player 2 Alive / Stock 1–4 / Combo / Off Stage (Left/Right)", "Team N Alive",
"Team N Stocks <= 1…8", "Team N Red / Blue / Green" (the color it plays in). Live fight stats (singles too; Team = both players, in singles just that
player): Live{Player1|Player2|Team1|Team2}{Damage|Kos|AvgKoPercent|AvgDeathPercent} for this game
(1940–1955) and LiveMatch… for the whole set (1960–1975) — damage dealt to opponents, KOs (last hitter),
average percent of KO'd opponents, average own death percent. Win chance (1976–1979):
WinChance{Game|Set}{Player1|Player2} — "64%" from stocks + percent (doubles: the team), set = this game's
chance + set score with later games 50/50, in a match of Bingo or Iron Man the match (explain_topic win-chance); the game one is empty outside a game. Edge stats (update at
game end): {PostGame|PostGameMatch}{Player1|Player2}{EdgeCancels|EdgeCancelsSlow|Edgeguards|EdgeguardAttempts|
EdgeguardPercent} (1980–1989 the last game, 1990–1999 whole set; edgeguards = opponent knocked off stage in
hitstun and lost the stock before getting back). Post-game Player 1/2 stats follow
playerSlot too. The demo overlays "doubles" and "doubles-73-60" have a 4:3 or 73:60 game on the RIGHT of a 16:9 stream: one
column on the left with both teams (camera or characters, name, score), percent, stocks and names along the bottom of the game.
Demo "game-stats" ("Game and set stats"): the whole picture. Post game = this game, Post set = the whole set. A close-up of each
player (or team) at the sides, the numbers together in the middle, the best moments under them, and along the floor a card per game: the
stage and the winner's four stocks, the lost ones a second icon with opacity 0.25 on "Post Game N Summary Player P Stock K" = False.

## Designing a good overlay (read before building)
The reasons, and how to go through the choices with somebody: explain_topic "design-an-overlay".
**Know the shape first.** For a stream 16:9 unless they say otherwise, a phone video 9:16. For the game window
(injected) or anything else, ask that one thing: 16:9, 4:3, Dolphin's 73:60, ultrawide 21:9 or a phone-like 19:9. Any ratio works: set it with create_overlay /
update_overlay_settings aspectRatio {width,height} (e.g. 19:9). The grid stays 512×288 for every ratio —
horizontal, 4:3 or vertical — and stretches with it (on a vertical overlay each column is very narrow
and each row tall), so element proportions change with the ratio: check them in show_overlay_preview.
**Melee's own HUD is there:** its percents, stocks and timer. Build around it, never on it and never a second time, and don't
ask about it. Only when they want a HUD of their own do you build those too. So, from the use: (a) ADD around the game HUD, the
normal case (get_game_hud_reference has its places, keep off them); (b) REPLACE it when they ask for that, injected into Dolphin
or over the game in OBS (rebuild percent, stocks, timer, callouts), and say that Melee's own has to be hidden by a gecko code;
(c) full-screen scenes (Menu, Post game, Post set, Stage striking) where nothing is being played.
- **The game is 4:3 or 73:60.** That is Melee's own picture and what most tournaments show, so a stream overlay is 16:9 with the
  game in the middle at full height: x 64–448 (4:3) or 81–431 (73:60). The columns beside it, x 0–64 and 448–512, are free in
  both: names, score, characters, cameras, chat go THERE, nothing important on the game. Build for that unless they say they play
  widescreen (16:9), where only the edges are free. In OBS the game source must stand in the same place. The demos "Score" and
  "Tournament" are built so.
- **A webcam, or doubles, needs one wide column:** the game goes to the right edge. As [x, y, w, h]:
  - 4:3: game [128, 0, 384, 288], webcam [0, 0, 128, 72], Player 1's name [14, 84, 74, 18] and score [92, 84, 22, 18].
  - 73:60: game [162, 0, 350, 288], webcam [0, 0, 162, 91], Player 1's name [14, 103, 108, 18] and score [126, 103, 22, 18].
  Player 2 the same, 26 lower. Under them is room for more: stocks, rank, the event, chat. The webcam is a source of theirs in OBS:
  leave its place free or draw a thin frame around it. Look at it with background "melee-4x3-right-no-hud" ("melee-4x3-left-no-hud"
  = the game on the left, all of it mirrored). The demo "Doubles" is built so, for both shapes.
- **Keep gameplay clear.** Over the game only the edges are yours: a bottom band (y ≳ 200 of 288) for
  player panels, the top corners for timer / radar / score. Nothing large in the middle except
  short-lived callouts (READY, GO, GAME, stock-loss display) that hide again by condition.
- **Game narrower than the overlay** (injected or captured: the overlay fills the game height, centered).
  Sides are cropped: visible x ≈ 256·(1 − g/o) … 512 − that, with g = game ratio, o = overlay ratio.
  16:9 overlay on a 4:3 game → x≈64–448; on 73:60 → x≈81–431. A wider game (21:9 on 16:9) gets
  margins instead. Ask which game ratio(s) they play and keep essentials inside the visible band —
  or make the overlay the game's own ratio.
- **Symmetry and order.** P1 left, P2 right, mirrored (x₂ = 512 − x₁ − w); same sizes and styling for
  both; consistent per-player colors (port/team color accents).
- **Hierarchy.** Percent biggest, then stocks, then name/tag, then small extras (rating, rank icon,
  score). Timer medium. Demo HUD sizes: percent 92×36, stock icons 16×16, radar 92×66.
- **Characters** big = leave assetPack and image.objectFit out: one at least 40 columns wide is then the render that looks at the other
  player (builtin-render-left for Player 1, -right for Player 2) as a close-up. In a box 0.8 to 1.4 times as wide as high and as wide as the plate behind it, or an arm ends in the air.
- **Readability over gameplay.** High contrast; a translucent dark backing box (CustomBox,
  "#00000080", rounded) behind text that sits over the stage; one font family per overlay (scene font);
  text boxes sized for the longest value.
- **Show things only when they matter** (this is what makes a HUD feel like a real game):
  HUD hidden during the intro / pause / final countdown (Game Ready/Go/Countdown/Paused = false);
  callouts only at their moment; radar only while someone is off stage, on that side; stock-loss
  display only between KO and respawn; post-game stats in the Post game scene, not in-game.
- **Motion with purpose.** Scene in/out "fly automatic" (default); a flash/shake on "PlayerN Stock
  Loss"; the pre-animated percent elements; no constant looping animation. Run test_overlay_animation.
- **Structure.** One centered callout per layer; backgrounds/backdrops on lower layers; name every layer.
- **Melee vs Ultimate look.** Melee: timer top-center with centiseconds, panels in port order along the
  bottom (stocks above percent over the series emblem), no radar, READY → GO!. Ultimate: timer
  top-right, centered bottom panels (portrait + big percent with one decimal, name plate, stock heads
  below), side-aware radar, big mid-screen stocks after a KO. Details: get_game_hud_reference (hudGuide).
- **Check it.** Where the boxes stand you hear with every add, move and update. Once all is there, look at
  capture_overlay_screenshot: it also says what is cut off, empty or on top of something. Put that right in one go and look
  once more. measure_overlay has the same in numbers, and with animations: true how each element comes and goes. Then show it: show_overlay_preview with the matching HUD background (beside the game: "melee-4x3-no-hud").

## Demo HUD walkthrough (demo "HUD", inGame scene — read it with list_elements)
A complete replacement for Melee's HUD (meant for a no-HUD gecko code), 16:9, font Roboto Bold Italic. Everything lies between
x 84 and 428, so it is on the game in 4:3, 73:60 and widescreen. Its layers are named, index 0 is on top. A layer
"…, behind" or "…, 2" holds the same words fatter and darker: that is the outline. From the top:
- "Final countdown": InGameTimerSecondsCountdown, big and centered; {Game Countdown} AND {NOT Paused};
  animationTrigger "Game Countdown" pops each number.
- "Game, Time or Tie": centered CustomStrings on Game End / Game Time / Game Tie. "Go", "Ready": on Game Go / Game Ready (NOT
  Paused). "Paused": on Game Paused.
- "After a KO" (Ultimate-style), all gated {P1 dead | P2 dead} AND {Game Running}, i.e. from a KO until the respawn: each player's
  StocksRemaining as a big number (P1 left, P2 right) and 4 stock icons beside it.
- "Timer": top center, Minutes, ":", Seconds, each its own element; hidden during Game Countdown, when the big countdown takes over.
- "Percent": InGamePlayerNPercentCustom, y 229. "Stocks": 4 icons per player above it, y 209. "Names": MatchPlayerNTag under it, y 266.
- "Radar": two radars, top-left on "Radar Right" and top-right on "Radar Left", AND Running AND NOT Paused: one radar, in the corner away from
  the first fighter who went off, held until everyone is back.
- "Series symbol behind the percent": each character's emblem in the player's color, animated on "PlayerN Percent Increase".
Why split like this: the centered callouts occupy the same box, so each has its own layer; the emblem sits under the percent.
Elements that never overlap share a layer.
To restyle it: duplicate_overlay "hud", then edit/move elements on these layers (keep each layer's role).

## Controller inputs
**Controller elements are SELF-DRIVING — no triggers, no conditions.** Each button/stick/trigger
element renders its own live state from the game's controller input automatically: buttons show their
pressed art when held, sticks move, triggers fill by depth. In the demos EVERY controller element has
animationTrigger.in = none and NO visibility conditions. Just place the element — do NOT add an
animationTrigger or a "pressed" visibility condition; that's already built in.

**Controller conditions (group "Controller") are for OTHER elements** — show a text/image only while a
player holds something: "<Current Player|Player 1|Player 2> Controller <check>", checks: A/B/X/Y/Z/Start
Pressed, D-Pad Up/Down/Left/Right, L/R Analog Pressed (past the dead zone) / Fully Pressed / Clicked, Stick
and C-Stick Up/Down/Left/Right (past 0.3 — Melee's dead zone is 0.2875; diagonals turn on both directions).
Live game input, else Froggi's memory read (menus).

**Elements.** Per player there's Player1 (3120-…), Player2, and CurrentPlayer variants. Current player:
A 3100, B 3101, X 3102, Y 3103, DPad 3104, main analog stick 3160, C-stick 3161, Z 3108, Analog trigger
L 3150 / R 3151. (Player1: A/B/X/Y 3120-3123, Z 3124, DPad 3128, sticks 3160.., Analog L/R 3152/3153.)
There is no Start-button element. L and R come twice: the Analog trigger (a bar, how far it is pressed, full on
the click) and ControllerButtonL/R (Current player 3109/3110; lights up only at the digital click, for people who
watch it, e.g. to see a wavedash or a hard shield). Its \`controller.shape\`: "circle" (like A and B, the start in a new element)
or "shoulder" (older ones without it). Take the Analog ones unless the user asks for the click.

**Look (SVG, ControllerGraphic).** \`payload.controller\` = {outline, outlinePressed, fill, fillPressed,
width} — colors #rrggbbaa per state: lines in outline/outlinePressed, the body in fill/fillPressed;
width = line thickness (% of the part, default 6). Defaults = the classic look: white lines, hollow when
released (fill #00000000), white when pressed. Sticks count as pressed past the dead zone (the whole cap
fills); the D-pad fills the pressed arm. The Analog L/R bar is a plain bar: its pressed part in
fillPressed, the track = css.background, border + rounding = the css.border* / class.rounded options.
The drop shadow is the element's own \`shadow\` option.

**Layout (physical GameCube arrangement).** Read the demo "My controller" (id current-player-controller) or "Player 1
controller" with get_overlay for exact coords — replicate that relative arrangement. From the demo
(512×288 grid, x,y w×h): AnalogL top-LEFT (8,8 242×18) / AnalogR top-RIGHT (262,8 242×18) — L left, R right; Z under R at
the right (440,34 64×38); main stick left (4,34 140×140); C-stick (160,48 112×112); A big center-right (342,86 104×104);
B lower-left of A (292,158 56×56); X right of A, upright (443,84 63×90); Y above A, lying (322,32 90×63); D-pad below the
sticks (111,148 76×76); name and character along the bottom (y 232). To fill the window, scale the whole set UNIFORMLY (same factor on
x/y/w/h) about the center so the buttons keep their shape and relative positions — never distort
individual elements. Drop the D-pad/other buttons by simply not adding those elements.
Getting L and R swapped (R on the left) is wrong — L is always the LEFT trigger, R the RIGHT.
For a "simple controller in a corner" you can use the whole demo controller as the reference and scale
it into the corner; don't hand-place a broken subset.

## Rank change scene (how the rating-update animation works)
When a RANKED set ends (the best-of is decided), Froggi switches to the \`rankChange\` scene and runs a
TWO-PHASE update so the rating change can be shown/animated (logic in statsDisplay handlePostGame /
handlePredictedRank):
1. **Pre-update phase** — the player's OLD rank + rating are shown first (condition
   \`Rank Stats Pre Update\`).
2. ~2s later Froggi applies the NEW rank stats — from the Slippi API, or a local estimate via
   predictNewRating (predictedRating.win/loss) shown immediately while the API confirms — and the scene
   enters the **post-update phase** (condition \`Rank Stats Post Update\`), where the rating element now
   holds the NEW value.
The same rating element's value going old→new between the two phases is what produces the "rating
updating" effect; the rating-difference element shows the +/- delta.

Two demos for this moment, both only in the \`rankChange\` scene and made to be drawn into the game: "Rank Change - Inject" (id
rank-change-inject, small and dark) and "Rank Change Card - Inject" (id rank-change-card-inject, a big card). The demo "Rank" (id rank-preview)
is a card for every scene. Elements (read them with get_overlay):
- SlippiRankCurrentPlayerRankIcon (6000), SlippiRankCurrentPlayerRankText (4006),
  SlippiRankCurrentPlayerRating (4009), SlippiRankCurrentPlayerConnectCode (4012),
  SlippiRankCurrentPlayerTag (4000) — badge/name/rating, animated in/out with \`fly\`. As on Slippi the rank is UNRANKED until the
  fifth set of a season, and the rating is "-" before the first.
- SlippiRankChangeRatingDifference (4140) — the +/- rating delta, gated visible on BOTH
  \`Rank Stats Pre Update\` and \`Rank Stats Post Update\`.
Conditions/triggers: \`Rank Stats Pre Update\` / \`Rank Stats Post Update\` gate each phase;
to animate when the rating changes, give the rating element an element trigger
\`{source:"self", when:"change"}\` (the old named "Rating Change" triggers are legacy). With animation type
\`count\` the number runs from the old rating to the new one, as in "Rank Change Card - Inject".

## What a win and a loss bring (during a ranked match, scene \`inGame\`)
Froggi works it out from both players' ratings, about a second after the match begins, for the whole set. Ids as you (the
connect code in Settings) / Player 1 / Player 2:
- the change: win 4180 / 4183 / 4185, loss 4181 / 4184 / 4186. It comes with its sign ("+18.5", "-9.9"): never put a "+" or "-" beside it.
- the rating after it: win 4163 / 4164 / 4165, loss 4169 / 4170 / 4171. The rank after it, as text: win 4160 / 4161 / 4162,
  loss 4166 / 4167 / 4168, as an icon: win 6050 / 6051 / 6052, loss 6060 / 6061 / 6062.
They are EMPTY in every match that isn't ranked, until both ratings are known, and as soon as the new rating is there. What stands round
them (a box, the words "Win" and "Lose") needs the condition \`Rank Prediction Known\`, or it stands there without numbers.
\`Rank Prediction Promotion Game\` / \`Rank Prediction Demotion Game\`: a win raises / a loss lowers your RANK (not only the rating).
Something for one kind of match only: \`Game Mode Ranked\`, \`Game Mode Unranked\`, \`Game Mode Direct\` (offline games and watched replays
are none of the three; doubles is \`Doubles Game\`).

## Player state, techniques & frame (in-game live data)
Froggi tracks each player's live action state and detects techniques from the action-state sequence
(actionStateService). Overlay elements to surface them:
- **Action state**: InGamePlayer1ActionStateName (8100) / …Player2 (8200) / …CurrentPlayer (8000) show
  the human state name; ActionStateId (8101/8201/8001) the raw id; StateCategory (8115/8215/8015) the
  grouping. Use these for a "player state" readout.
- **Technique**: InGamePlayer1Technique (8116) / …Player2 (8216) / …CurrentPlayer (8016) show the most
  recently detected technique. Detected techniques (13): wavedash, waveland, ledgedash, shield_drop,
  ground_tech ("Tech"), tech_roll, wall_tech, ceiling_tech, pivot, dashdance, moonwalk,
  l_cancel_success, l_cancel_miss. (pivot/dashdance/moonwalk are heuristic/best-effort.)
- **Frame**: InGameFrame (8017) shows the current game frame number.
- Animate on change with the AnimationTrigger conditions "Player1/Player2/Current Player State Change"
  (action state changed) and "Player1/Player2/Current Player Technique Change" (a new technique fired) —
  set on the element's animationTrigger.selectedOptions, e.g. put a scale on InGamePlayer1Technique with
  "Player1 Technique Change" so it pops each time a technique lands. Verify names via
  list_overlay_conditions (kind:"trigger", search:"Technique") / list_elements.

## Recipes (all shipped in the demo overlays — read them with get_overlay)
- **Percent reddens as damage rises**: use a percent element (default to the Custom variant, e.g.
  InGamePlayer1PercentCustom) and set \`percent.startColor\`/\`percent.endColor\`. Built in by default.
- **Percent flashes when that player takes damage**: the Custom variant already animates per digit; to
  add your own effect use the vanilla variant, set \`animationTrigger.in.type\` (e.g. \`scale\`) and
  \`animationTrigger.selectedOptions["Player1 Percent Increase"] = true\`.
- **Countdown / Ready / Go animate**: element with \`animationTrigger.in.type = "scale"\` and trigger
  \`"Game Countdown"\`; put Ready and Go on separate layers, each with its own in/out animation and a
  visibility condition (\`"Game Ready"\` / \`"Game Go"\`).
- **Stocks drop out when lost**: stock element with \`animationTrigger.out\` (e.g. \`fly random\`, shown
  in the app as "Damage" — a hit-styled fly) and trigger \`"Player1 Stock Loss"\` (see the
  percent in the demo HUD: the old one flies off, the new one pops in). Use \`fly random\` for any damage/hit-reaction effect.
- **Show only while alive / on a given stock**: visibility \`selectedOptions\` with \`"Player 1 Alive"\`
  or \`"Player 1 Stock 3"\` set to 1.`;

/** What an element's own options do, said where an AI picks the element: the long guide has them too, but there they were overlooked. */
const OPTIONS: [has: (id: number) => boolean, Record<string, string>][] = [
	[(id) => CHARACTERS.has(id), {
		assetPack: 'which pictures. "builtin-stock": the small head of the stocks (the start). "builtin-portrait": the one of the select screen. "builtin-render-left" / "builtin-render-right": the big figure, looking left / right (Player 1 takes left, Player 2 right). Or an own pack: list_asset_packs',
		'image.objectFit': 'how it fills the box. "crop": close-up, head and shoulders fill the whole box (this is "zoomed in"). "contain": the whole body, small in a wide box. "cover": fills the box and cuts off what sticks out, often the head',
	}],
	[(id) => id === CustomElement.InGamePlayerRadar, { players: '"dots" (the start): one in each player\'s color. "characters": drawn as they move', dotSize: 'the dots\' radius, 8 to 12 in a small box' }],
	[(id) => STAGE_BEHIND.has(id), { stageBehind: 'true: the picture of the stage behind it. false: only the lines, see-through, for one that lies on the game' }],
	[(id) => id === CustomElement.CustomBoxIframe, { url: 'the page', zoom: 'how large the page is drawn, in percent' }],
	[(id) => id === CustomElement.StrikeRpsPlayer1Icon || id === CustomElement.StrikeRpsPlayer2Icon, { rpsIconStyle: '"outline" or "color"' }],
	[(id) => getElementKind(id) === 'text', { 'class.alignment': 'where the text stands in its box: "justify-start" (left), "justify-center" or "justify-end" (right). A percent has percent.align for it', textStroke: '{ size, color }: a dark edge keeps text readable on the game', letterSpacing: 'percent of the letters: -10 = tight, 20 = airy', capitals: 'true = all in capitals' }],
];

/** One whole payload to start from: a number that shows while the game runs, and pops each time it goes up or Player 1 loses a stock. */
const play = (type: Animation, duration: number, more = {}) => ({ type, options: { delay: 0, duration, easing: 'cubicOut', start: 0, x: 0, y: 0, ...more } });
const ANIMATION_EXAMPLE = {
	visibility: { in: play(Animation.Fade, 150), out: play(Animation.Fade, 150), selectedOptions: [{ [VisibilityOption.InGameRunning]: VisibilityToggle.True }] },
	animationTrigger: { in: play(Animation.Scale, 250, { start: 1.3 }), out: play(Animation.None, 0), elementTriggers: [{ source: 'self', when: 'increase' }], selectedOptions: { [AnimationTrigger.InGamePlayer1StockLost]: true } },
};

export function registerOverlaySchemaTools(server: McpServer) {
	server.registerTool(
		'describe_element_options',
		{
			description: 'The overlay-authoring guide: how elements fit the grid box, the full element payload schema, styling/transform options, how animations & conditions work, and concrete recipes (percent color, damage/stock-loss animations, Ready/Go). Read this before you build an overlay, not for a small change. Includes current default payload values. Minigames, and stage striking with tournaments, have a chapter each: about.',
			inputSchema: { about: z.enum(Object.keys(CHAPTERS) as [keyof typeof CHAPTERS, ...(keyof typeof CHAPTERS)[]]).optional().describe('Only this chapter, which the guide leaves out') },
		},
		async ({ about }) => text(about ? CHAPTERS[about] :
			`${AUTHORING_GUIDE}\n\n## Options that apply per kind\n\`\`\`json\n${JSON.stringify(ELEMENT_KIND_OPTIONS)}\n\`\`\`` +
			`\n\n## Default payload (getDefaultElementPayload)\n\`\`\`json\n${JSON.stringify(getDefaultElementPayload())}\n\`\`\``,
		),
	);

	server.registerTool(
		'list_element_types',
		{
			description: 'Catalog of CustomElement types (the elementId for add_overlay_element). Player elements are listed ONCE as "…<Player>…" with `players` = the elementId per player (current = you / the connect code in Settings, p1, p2 — in doubles each team\'s first player; a team\'s second player = the p1 id + payload.playerSlot "t1p2" / "t2p2"). Pass a filter to narrow, one or more words that must all be in the name (e.g. "percent", "stock", "rating difference", "predicted win"); names are self-describing. Omit filter to get the category legend + counts.',
			inputSchema: { filter: z.string().optional() },
		},
		async ({ filter }) => {
			if (!filter) {
				const byCat: Record<string, number> = {};
				for (const e of CATALOG) byCat[e.category] = (byCat[e.category] ?? 0) + 1;
				return text({ hint: 'Pass a filter (one or more words) to list matching elements.', categories: byCat, total: CATALOG.length });
			}
			// The names have "Rating" and "Predicted": people say elo and prediction.
			const words = filter.toLowerCase().replace(/player ?[12]|current ?player/g, '<player>').replace(/\b(elo|mmr)\b/g, 'rating').replace(/\bpredict\w*/g, 'predict').split(/\s+/);
			const matches = CATALOG.filter((e) => words.every((word) => e.name.toLowerCase().includes(word))).map(({ id, name, kind, players }) => ({ id, name, kind, ...(players ? { players } : {}), ...(NOTES[id] && { note: NOTES[id] }) }));
			if (!matches.length) return text(`No element names match "${filter}".`);
			const options = OPTIONS.flatMap(([has, does]) => { const of = matches.filter(({ id }) => has(id)); return of.length ? [{ elements: of.length === matches.length ? 'all of these' : of.map(({ name }) => name), payload: does }] : []; });
			return { content: [...text(matches).content, ...(options.length ? text({ 'What their own options do': options }).content : [])] };
		},
	);

	server.registerTool(
		'list_overlay_animations',
		{
			description: 'Animation types for payload.visibility (how an element comes and goes) and payload.animationTrigger (what it does when something happens), their options, and one complete example payload to change and send.',
			inputSchema: {},
		},
		async () => text({
			types: Object.values(Animation),
			// Human-facing meanings — the stored `type` value stays the enum string (kept stable so
			// existing overlays don't break); only the label shown to users is friendlier.
			labels: {
				[Animation.Fly]: 'Moves in from x/y (up = negative y) to its place, and out to there. This is what people mean by sliding in.',
				[Animation.Slide]: 'Unfolds from its top edge. It stays where it is: no x/y.',
				[Animation.FlyRandom]: 'Damage — a randomized fly that looks like the element getting knocked by a hit. Use this for damage/stock-loss effects.',
			},
			usesXY: [Animation.Fly, Animation.FlyRandom],
			options: { delay: 'ms before start', duration: 'ms', easing: 'a name of Svelte, not of CSS: linear, cubicOut, backOut, elasticOut…', start: 'scale/blur start value', x: 'fly x offset', y: 'fly y offset' },
			example: ANIMATION_EXAMPLE,
			note: 'in plays on appear/trigger, out on hide. Set on both visibility (condition-gated) and animationTrigger (event-gated). "fly random" is shown in the app as "Damage".',
		}),
	);

	server.registerTool(
		'list_overlay_conditions',
		{
			description: 'Conditions for showing elements and events that play an animation, in two steps to keep answers small: without `group`/`search` it returns how they are written + the groups with counts; then pass `group` (a group name from that list) or `search` (a word, e.g. "stock", "Iron Man") for the names: save `name`, and tell the user `onScreen`, which is what the editor calls it. kind="visibility" → conditions (the element shows only while they hold: payload.visibility.selectedOptions, a list of {name: 1 = must hold | 2 = must not hold | 0 = off}). kind="trigger" → game events (they replay the animation: payload.animationTrigger.selectedOptions, {name: true}) + how to react to another element. Omit kind for both.',
			inputSchema: {
				kind: z.enum(['visibility', 'trigger']).optional(),
				group: z.string().optional(),
				search: z.string().optional(),
			},
		},
		async ({ kind, group, search }) => {
			const pick = (names: string[]) => {
				if (!group && !search) {
					const groups: Record<string, number> = {};
					for (const name of names) groups[conditionGroup(name)] = (groups[conditionGroup(name)] ?? 0) + 1;
					return { groups };
				}
				const q = search?.toLowerCase();
				return {
					options: names
						.map((name) => ({ name, onScreen: optionLabel(name) }))
						.filter(({ name, onScreen }) => (!group || conditionGroup(name).toLowerCase() === group.toLowerCase()) && (!q || `${name} ${onScreen}`.toLowerCase().includes(q))),
				};
			};
			const out: Record<string, unknown> = {};
			if (kind !== 'trigger') {
				out.visibility = {
					toggle: { Disabled: VisibilityToggle.Disabled, True: VisibilityToggle.True, False: VisibilityToggle.False },
					encoding: 'payload.visibility.selectedOptions = [ { "<name>": 1 }, ... ]: each in its own {} = all must hold, several in one {} = one of them is enough',
					hide: 'To hide something while X holds: {"X": 2}, and it shows in every other case. Never another one with 1 instead: "Unranked" with 1 to hide it in ranked games hides it in direct games too.',
					values: 'Also "{{shared.Name}} <check> <text>" as the name, for a value of the person or a ready-made one: checks ==, !=, contains, starts with, >, >=, <, <=, is empty. {"{{shared.Season_wins}} >= 10": 1}. Their names: list_values',
					...pick(CONDITIONS),
				};
			}
			if (kind !== 'visibility') {
				out.trigger = {
					encoding: 'payload.animationTrigger.selectedOptions = { "<name>": true }',
					...pick(TRIGGERS.filter((t) => !LEGACY_TRIGGERS.has(t))),
					legacyNote: 'Legacy "value changed" triggers (still work, hidden in the editor) are not listed. For a new overlay use payload.animationTrigger.elementTriggers [{source: "self" | <item id>, when: "change" | "increase" | "decrease"}] instead.',
					elementTriggers: 'payload.animationTrigger.elementTriggers = [{ "source": "self", "when": "change" }] — see describe_element_options (section Animations).',
				};
			}
			return text(out);
		},
	);
}
