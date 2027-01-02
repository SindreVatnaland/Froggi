/**
 * Reference screenshots of each game's own in-game HUD, so the AI assistant can place extra elements
 * around it or build a custom HUD that replaces it. References are 16:9; 4:3 / 73:60 are derived by a
 * centered crop (the tool re-maps regions and crops the screenshot): most people play Melee in one of those two. Served to Claude by the MCP tool `get_game_hud_reference`.
 *
 * Add a reference: drop the screenshot in frontend/static/image/hud-references/<image> and add an
 * entry here. Regions are approximate, measured from the screenshot, on Froggi's overlay grid of 512 columns ×
 * 288 rows (x/y = top-left, w/h = size; the grid stretches to the overlay's aspect ratio).
 */
export interface HudRegion {
	name: string;
	x: number;
	y: number;
	w: number;
	h: number;
	note?: string;
}

export interface HudReference {
	id: string;
	game: 'melee' | 'ultimate';
	aspectRatio: { width: number; height: number };
	title: string;
	/** File in frontend/static/image/hud-references/ */
	image: string;
	description: string;
	/** The game's own HUD is hidden in it: its regions are places in the picture. */
	noHud?: true;
	regions: HudRegion[];
}

/** Where a reference's regions are on an overlay of another shape: a narrower one is its middle, at full height. null: a wider one has nothing to show at the sides. */
export function regionsFor(ref: HudReference, shape: { width: number; height: number } = ref.aspectRatio): { keep: number; regions: (HudRegion & { outsideCrop?: 'fully' | 'partly' })[] } | null {
	const keep = shape.width / shape.height / (ref.aspectRatio.width / ref.aspectRatio.height);
	if (keep > 1.0001) return null;
	const offset = ((1 - keep) / 2) * 512;
	return {
		keep,
		regions: ref.regions.map((r) => {
			const x = Math.round((r.x - offset) / keep);
			const w = Math.round(r.w / keep);
			return { ...r, x, w, ...(x < 0 || x + w > 512 ? { outsideCrop: x + w <= 0 || x >= 512 ? 'fully' as const : 'partly' as const } : {}) };
		}),
	};
}

export interface HudGuideItem {
	/** What the game shows */
	element: string;
	where: string;
	when: string;
	/** How to recreate / complement it in Froggi */
	froggi: string;
}

/**
 * How each game's own HUD behaves — what is on screen, where, and when — so the AI assistant knows
 * what "looks like Melee/Ultimate" means and which Froggi elements + conditions recreate it.
 * Returned by get_game_hud_reference together with the screenshots.
 */
export const GAME_HUD_GUIDES: Record<HudReference['game'], HudGuideItem[]> = {
	melee: [
		{ element: 'Match timer', where: 'Top center', when: 'Timed matches (Slippi online: 8:00), counting down while the match runs', froggi: 'InGameTimerMinutes (4300) + InGameTimerSeconds (4301) + centiseconds (4302/4303, smaller), visibility Game Running=True, Game Ready=False, Game Go=False' },
		{ element: 'Player panel (one per port)', where: 'Bottom row in port order by default (P1 ~20% across, P2 ~40%); centered pair with a centered-HUD gecko code', when: 'Whole match', froggi: 'Group per player: stock icons, percent and the series emblem behind it' },
		{ element: 'Stock icons', where: 'Small character heads in a row ABOVE the percent', when: 'One per remaining stock; the rightmost disappears on each KO', froggi: 'Character element InGamePlayerNCharacter (6225 / 6235, assetPack "builtin-stock" or a custom pack), one per stock, leftmost = visibility "Player N Stock 1" … rightmost "Stock 4"' },
		{ element: 'Damage percent', where: 'Large digits + "%" under the stocks, over a faded series emblem in the port color', when: 'Whole match; turns from white through yellow/orange to red as damage rises and shakes when hit; resets to 0% on respawn', froggi: 'InGamePlayerNPercentCustom (1008 / 1009, pre-animated) over InGamePlayerNCharacterSeriesSymbol (6221 / 6231) on a lower layer' },
		{ element: 'Stock loss', where: 'On the player panel', when: 'When a player is KO\'d (they respawn on a platform)', froggi: 'animationTrigger "PlayerN Stock Loss" (e.g. a flash); stock icons hide via their Stock conditions automatically; "Player N Alive" = false while they are dead (KO → respawn)' },
		{ element: '"READY" / "GO!"', where: 'Screen center', when: 'Match start: READY during the intro, then GO! — Melee has no 3-2-1', froggi: 'Two centered CustomString elements, visibility Game Ready=True / Game Go=True, separate layers' },
		{ element: 'Final countdown', where: 'Center', when: 'Last seconds of a timed match', froggi: 'InGameTimerSecondsCountdown (4305), visibility Game Countdown=True (last 5 s), animationTrigger in "scale"' },
		{ element: '"GAME!" / "TIME!"', where: 'Center', when: 'Match end: GAME! when stocks run out, TIME! when the timer hits 0 (a tie goes to Sudden Death)', froggi: 'CustomString elements with visibility Game End / Game Time (Game Tie for ties)' },
		{ element: 'Pause', where: 'Center', when: 'Offline only (online play cannot pause)', froggi: 'visibility Game Paused=True; hide other elements with Game Paused=False if wanted' },
		{ element: 'Off-screen bubble', where: 'Screen edge near the player', when: 'While a character is off-screen (a magnifying bubble)', froggi: 'No bubble element — use the player radar InGamePlayerRadar (3200): Ultimate-style with "Radar Left/Right" (see the Ultimate radar), or one fixed radar on "Player N Off Stage"' },
		{ element: 'Doubles (teams)', where: 'Same bottom row, four panels in PORT order (not grouped by team), each panel tinted in its team color', when: 'Teams games', froggi: 'No separate screenshot — it is the normal 4-port HUD. Rebuild per player with playerSlot on Player 1/2 elements (Percent, Character stocks with "Team N Player 2 Stock K" for second players); group teams together instead of by port, as the demo overlays "doubles" and "doubles-73-60" do' },
		{ element: 'Online frame delay', where: 'Small "Delay: Nf" bottom-right', when: 'Slippi online, if enabled', froggi: 'Leave that corner free' },
	],
	ultimate: [
		{ element: 'Match timer', where: 'Top-right', when: 'Timed matches, counting down; small centiseconds after the seconds', froggi: 'InGameTimerMinutes/Seconds (+ centiseconds 4302/4303 smaller), top-right, visibility Game Running=True, Game Ready=False, Game Go=False' },
		{ element: 'Player panel (one per player)', where: 'Bottom, centered as a row: P1 left of center, P2 right of center', when: 'Whole match', froggi: 'Group per player: portrait, percent, name plate, stocks' },
		{ element: 'Character portrait', where: 'Left part of the panel, framed in the player color', when: 'Whole match; swaps with the character', froggi: 'Character element InGamePlayerNCharacter (6225 / 6235) with assetPack "builtin-portrait" (or "builtin-render-left/right", or a custom pack), on a lower layer than the percent' },
		{ element: 'Damage percent', where: 'Large, right of the portrait, with a small one-decimal fraction', when: 'Whole match; shifts from white toward red as damage rises and bumps when hit', froggi: 'InGamePlayerNPercentCustom (1008/1009) + DecimalCustom (1010–1012) for the small decimal' },
		{ element: 'Name plate', where: 'Bar under the percent with the name (character name or player tag)', when: 'Whole match', froggi: 'MatchPlayerNTag (4420 / 4421) in a dark rounded CustomBox (3000) under the percent' },
		{ element: 'Stock icons', where: 'Small heads under the name plate / portrait', when: 'One per remaining stock (large stock counts show as a number)', froggi: 'Character element InGamePlayerNCharacter (6225 / 6235) per stock with visibility "Player N Stock K", small, in a row' },
		{ element: 'Stock-loss display', where: 'Center of the screen', when: 'Briefly after a player loses a stock: both players\' remaining stocks shown big mid-screen', froggi: 'A centered row of stock icons; each icon visible on groups [{Player N Stock K:1}, {Player 1 Alive:2, Player 2 Alive:2}, {Game Running:1}] — i.e. while either player is dead (KO → respawn). The demo HUD\'s layers "After a KO" do exactly this' },
		{ element: '"3, 2, 1, GO!"', where: 'Screen center', when: 'Match start intro', froggi: 'Game Ready covers the intro (count as you like), Game Go the GO! — separate layers' },
		{ element: 'Radar (minimap)', where: 'Upper corner on the SAME side the fighter went off-screen (off right → top-right, below the timer; off left → top-left). It stays in that corner while active.', when: 'Only while a fighter is far enough off-screen that the camera stops following them', froggi: 'Two InGamePlayerRadar (3200) elements, one per top corner, on the game conditions "Radar Right" / "Radar Left" (latched to the first fighter\'s side, only one true at a time), plus [{Game Running:1}] and [{Game Paused:2}]. Put the right radar under the top-right timer. The demo HUD layer "Radar" has the two swapped, so that its radar stands in the corner away from the fighter and never covers the play.' },
		{ element: 'Player tag above fighter', where: 'Floating "P1"/"P2"/"CP" above each character', when: 'Whole match', froggi: 'Not reproducible as an element (needs positions)' },
		{ element: '"GAME!" / "TIME!"', where: 'Center', when: 'Match end (stocks out / time up; ties go to Sudden Death)', froggi: 'CustomString elements with visibility Game End / Game Time / Game Tie' },
	],
};

/** A 16:9 stream with the 4:3 game on it and its HUD hidden. */
const stream = (id: string, where: string, what: string, regions: HudRegion[]): HudReference => ({
	id, regions, game: 'melee', aspectRatio: { width: 16, height: 9 }, noHud: true, image: `${id}.jpg`,
	title: `Melee 4:3 ${where} of 16:9, no HUD`,
	description: `A 16:9 stream with Super Smash Bros. Melee ${where}, 4:3 and at full height, the game HUD hidden: ${what}.`,
});

export const HUD_REFERENCES: HudReference[] = [
	{
		id: 'melee-16x9-default',
		game: 'melee',
		aspectRatio: { width: 16, height: 9 },
		title: 'Melee 16:9 — default HUD placement',
		image: 'melee-16x9-default-hud.png',
		description:
			"Super Smash Bros. Melee in 16:9 (widescreen) with the game's default HUD placement. Timer centered at the top (MM:SS with smaller centiseconds). The player HUDs sit along the bottom in port order from the LEFT: Player 1's panel is around 20% across, Player 2's around 40% (ports 3 and 4 would continue to the right). Each panel = a row of stock icons (up to 4) with the damage percent below it, drawn over a faded character/series emblem. Leave these areas clear or design around them; the middle-right and top corners are free.",
		regions: [
			{ name: 'timer', x: 210, y: 32, w: 102, h: 15, note: 'MM:SS + centiseconds, top center' },
			{ name: 'p1-stocks', x: 79, y: 218, w: 66, h: 13, note: 'up to 4 stock icons, left to right' },
			{ name: 'p1-percent', x: 93, y: 243, w: 75, h: 24, note: 'damage % over the faded character emblem' },
			{ name: 'p2-stocks', x: 170, y: 218, w: 66, h: 13 },
			{ name: 'p2-percent', x: 184, y: 243, w: 75, h: 24 },
		],
	},
	{
		id: 'melee-16x9-centered',
		game: 'melee',
		aspectRatio: { width: 16, height: 9 },
		title: 'Melee 16:9 — centered player HUD (gecko code)',
		image: 'melee-16x9-centered-hud.png',
		description:
			"Super Smash Bros. Melee in 16:9 with a gecko code that centers the player HUD. Timer centered at the top. The two player panels sit side by side around the horizontal center at the bottom: Player 1 just left of center, Player 2 just right of center. Each panel = stock icons (up to 4) with the damage percent below. Slippi online shows a small 'Delay: Nf' readout at the bottom right. The left and right thirds of the bottom are free for overlay elements (e.g. names, ranks, controller displays).",
		regions: [
			{ name: 'timer', x: 215, y: 32, w: 92, h: 15, note: 'MM:SS + centiseconds, top center' },
			{ name: 'p1-stocks', x: 159, y: 216, w: 56, h: 15, note: 'up to 4 stock icons, left to right' },
			{ name: 'p1-percent', x: 177, y: 242, w: 58, h: 23 },
			{ name: 'p2-stocks', x: 276, y: 216, w: 57, h: 15 },
			{ name: 'p2-percent', x: 297, y: 242, w: 57, h: 23 },
			{ name: 'online-delay', x: 384, y: 276, w: 36, h: 6, note: "Slippi online 'Delay: Nf' (netplay only)" },
		],
	},
	{
		id: 'ultimate-16x9-default',
		game: 'ultimate',
		aspectRatio: { width: 16, height: 9 },
		title: 'Ultimate 16:9 — default HUD',
		image: 'ultimate-16x9-default-hud.jpg',
		description:
			"Super Smash Bros. Ultimate in 16:9 with its default HUD. Timer at the TOP-RIGHT (M:SS with smaller centiseconds in this shot). Player panels along the bottom, P1 left of center and P2 right of center; each panel = character portrait on the left, large damage percent (with a small decimal) to its right, the character name in a bar under the percent, and the stock icons as small heads under the portrait/name. A 'P1'/'P2' tag floats above each character in play. The player radar (minimap of off-screen fighters) sits TOP-LEFT here — Froggi's radar element (InGamePlayerRadar) can replace or mirror it. The top-center, the left/right edges, and the area between the two panels are free.",
		regions: [
			{ name: 'timer', x: 443, y: 11, w: 55, h: 16, note: 'M:SS.cc, top-right' },
			{ name: 'radar', x: 12, y: 33, w: 120, h: 69, note: 'player radar / minimap, top-left' },
			{ name: 'p1-panel', x: 102, y: 237, w: 89, h: 46, note: 'portrait + percent + name + stocks' },
			{ name: 'p1-portrait', x: 102, y: 237, w: 41, h: 40 },
			{ name: 'p1-percent', x: 146, y: 241, w: 41, h: 25, note: 'large %, small decimal' },
			{ name: 'p1-name', x: 148, y: 267, w: 42, h: 6 },
			{ name: 'p1-stocks', x: 127, y: 277, w: 14, h: 6, note: 'small stock heads' },
			{ name: 'p2-panel', x: 301, y: 237, w: 86, h: 46 },
			{ name: 'p2-portrait', x: 301, y: 237, w: 34, h: 40 },
			{ name: 'p2-percent', x: 333, y: 241, w: 51, h: 25 },
			{ name: 'p2-name', x: 343, y: 267, w: 37, h: 6 },
			{ name: 'p2-stocks', x: 324, y: 277, w: 14, h: 6 },
		],
	},
	stream('melee-4x3-no-hud', 'in the middle', 'how most people show the game. The preview backdrop for an overlay beside the game (its place is in the two columns) and for a custom HUD that REPLACES the game HUD (place stocks/percent/timer where the default or centered references show them)', [
		{ name: 'left-column', x: 0, y: 0, w: 64, h: 288, note: 'free beside the game, also with 73:60 (81 wide there)' },
		{ name: 'game', x: 64, y: 0, w: 384, h: 288, note: '73:60: x 81, w 350' },
		{ name: 'right-column', x: 448, y: 0, w: 64, h: 288 },
	]),
	stream('melee-4x3-right-no-hud', 'on the right', 'for an overlay with one wide column beside the game: a webcam, doubles', [
		{ name: 'column', x: 0, y: 0, w: 128, h: 288, note: 'free beside the game, 162 wide with 73:60. A 16:9 webcam over its whole width is 72 high (91 with 73:60)' },
		{ name: 'game', x: 128, y: 0, w: 384, h: 288, note: '73:60: x 162, w 350' },
	]),
	stream('melee-4x3-left-no-hud', 'on the left', 'the same as melee-4x3-right-no-hud, mirrored', [
		{ name: 'game', x: 0, y: 0, w: 384, h: 288, note: '73:60: w 350' },
		{ name: 'column', x: 384, y: 0, w: 128, h: 288, note: '73:60: x 350, w 162' },
	]),
];
