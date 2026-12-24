import { LiveStatsScene } from '../models/enum';
import type { MessageEvents } from '../utils/customEventEmitter';

/**
 * The GitHub Pages site (docs/): one page per landing-page feature card. Pages sell what is possible: pictures
 * first, then a short `intro`; step-by-step setup stays in the app (tutorials + the AI), so visitors aren't
 * overwhelmed, and the only download buttons are the header's and the landing page's (user decisions). The text and pictures come from the app's own tutorials and
 * explainer topics, so the pages change with the app; `shots` are fresh screenshots taken by `npm run site:shots` (scripts/site/screenshots.mjs, a clean
 * "site" profile) into frontend/static/image/site/<feature>/<shot>.png. `npm run site` (part of every compile)
 * writes the pages: scripts/site/generateSite.ts. test/unit/site.test.ts checks every source and picture exists.
 */

/** Text + pictures reused from the app: tutorial pages (by title; omitted = all) or an explainer topic (title + summary). */
export type SiteSource = { tutorial: string; pages?: string[] } | { topic: string };

/** A screenshot of a (demo) overlay at a replay moment (the MCP capture_overlay_screenshot tool). */
export type OverlayShot = {
	id: string;
	caption: string;
	overlay: { id: string; scene: string; background?: string; replay?: 'latest' | number; atSeconds?: number };
};
/**
 * A button to press before a page shot: its text (`partial` = the button only starts with it, e.g. a card with a
 * description), `near` = text next to it when several buttons share the label (e.g. "Use" on an example flow).
 */
export type ShotClick = { text: string; near?: string; partial?: boolean };
/**
 * A screenshot of an app page (route on the dev app, clean "site" profile, light mode), optionally at a phone size.
 * `clicks` are pressed in order first (e.g. pick a minigame, then Start); `scrollTo` = text of a heading to scroll to.
 */
export type PageShot = {
	id: string;
	caption: string;
	/**
	 * `until` = a text to wait for after the clicks; `then` = a route to open after the clicks and capture instead (e.g. the stream view of the game just started);
	 * `clipHeight` = keep only the top of the page (a phone layout needs a portrait size, the shot can be shorter); `only` = keep only what this selector finds;
	 * `messages` = what Froggi is told first, in order (e.g. a set to show); `inObs` = the page as OBS has it, outside Froggi's window (an overlay's page is the editor inside it).
	 */
	page: { messages?: Partial<{ [K in keyof MessageEvents]: Parameters<MessageEvents[K]> }>[]; only?: string; inObs?: boolean; route: string; width?: number; height?: number; mobile?: boolean; waitMs?: number; clicks?: ShotClick[]; until?: string; then?: string; scrollTo?: string; clipHeight?: number };
};
export type SiteShot = OverlayShot | PageShot;

/** Two made-up players in a set in which Kite still has one stage to strike. */
export const RUNNING_SET: PageShot['page']['messages'] = [
	{ LiveStatsSceneChange: [LiveStatsScene.Menu] }, // the editor's picture left it in a game, and a game has no stage striking
	{ StartSet: ['Nova', 'Kite', 5, true, 'singles', undefined, 'Winners Semi-Final'] },
	{ SelectCharacter: [1, 2] }, { SelectCharacter: [2, 20] },
	{ RpsChoice: [1, 'rock'] }, { RpsChoice: [2, 'scissors'] }, { RpsWinnerOrder: [1] },
	{ StrikeStage: [2] }, { StrikeStage: [8] },
	{ StrikePlayerConnect: [1] }, { StrikePlayerConnect: [2] },
];

/** A short chat with the AI in Froggi, drawn as its panel, and a picture of what came out (in static/image/site/ai-chat, taken by hand). */
export interface ChatExample {
	id: string;
	/** Who answers: a name from CHAT_AIS. */
	ai: string;
	/** What the person asks and the AI answers, in turns. */
	talk: string[];
	/** A picture the person sent along. */
	file?: string;
	/** What comes out, in a few words. */
	result: string;
	picture: string;
}

export interface SiteFeature {
	id: string;
	title: string;
	/** The one line in the landing page's list. */
	card: string;
	shots: SiteShot[];
	/** What it gives you. Keep it short: one tutorial page or a couple of topic summaries. */
	intro: SiteSource[];
	/**
	 * Something live on the page: `liveViewer` = the app's replay viewer playing the sample clip (docs/viewer, built
	 * by `npm run site:viewer`); `discordCards` = Discord profile cards showing what Froggi's Rich Presence sends.
	 */
	embed?: 'liveViewer' | 'discordCards';
	/** The live part stands in a browser with this made-up address, and has a part of its own on the landing page. */
	address?: string;
	/** What stands under the live part. */
	embedCaption?: string;
	/** The picture beside the landing page's list (a path in frontend/static), when it isn't the first shot. */
	cover?: string;
	/** What people can ask an AI here, as they write it: shown instead of a picture. */
	asks?: string[];
	/** Chats with what came out: the whole page, and the landing page's list with the feature's section. */
	examples?: ChatExample[];
}

export interface SiteSection {
	title: string;
	features: SiteFeature[];
}

export const siteShotSrc = (feature: SiteFeature, shot: SiteShot) => `/image/site/${feature.id}/${shot.id}.png`;

export const SITE_SECTIONS: SiteSection[] = [
	{
		title: 'For streamers',
		features: [
			{
				id: 'live-overlays',
				title: 'Live overlays',
				card: 'Percent, stocks, rank, win chance and more. Build your own or start from a demo.',
				shots: [
					{ id: 'editor', caption: 'The overlay editor: your layers on the left, the overlay in the middle, its settings on the right.', page: { messages: [{ OverlayDuplicate: ['rank-preview'] }], route: '/obs/overlay', width: 1440, height: 900, waitMs: 3000, clicks: [{ text: 'Rank - copy' }, { text: 'Edit' }, { text: 'Menu' }, { text: 'Rank your rank text' }] } },
				],
				intro: [{ tutorial: 'new-overlay', pages: ['What you can build'] }],
			},
			{
				id: 'obs-one-click',
				title: 'OBS in one click',
				card: 'Adds your overlay and switches scenes by itself.',
				cover: '/image/tutorial/integrate-obs/obs-live-preview.png',
				shots: [],
				intro: [{ tutorial: 'integrate-obs', pages: ['What it gives you'] }],
			},
			{
				id: 'game-window',
				title: 'On the game window',
				card: 'Overlays right on the Dolphin game window, on Windows.',
				shots: [
					{ id: 'hud', caption: 'An overlay on the game itself: percent, stocks, names and timer in your own look.', overlay: { id: 'hud', scene: 'inGame', background: 'melee-4x3-no-hud', replay: 'latest', atSeconds: 40 } },
				],
				intro: [{ topic: 'overlay-injection' }],
			},
			{
				id: 'highlights',
				title: 'Highlights',
				card: 'The best moments of each game, set and day, as video or redrawn from the replay.',
				embed: 'liveViewer',
				embedCaption: 'A moment drawn from the replay, as your viewers see it between games.',
				cover: '/image/site/highlights/moment.png',
				shots: [],
				intro: [{ topic: 'highlights' }],
			},
			{
				id: 'singles-doubles',
				title: 'Singles & doubles',
				card: 'Every element works for all four players.',
				shots: [
					{ id: 'doubles', caption: 'The Doubles demo: characters, teams, score, stocks and percent for all four players.', overlay: { id: 'doubles', scene: 'inGame', replay: 'latest', atSeconds: 40 } },
				],
				intro: [{ topic: 'overlay-doubles' }],
			},
		],
	},
	{
		title: 'Share your live game',
		features: [
			{
				id: 'share-live-game',
				title: 'Share your live game',
				card: 'Send a friend a link and they watch your game live in their browser.',
				embed: 'liveViewer',
				address: 'nova.example/live',
				embedCaption: 'A sample game. Your friend sees yours while you play it.',
				shots: [],
				intro: [],
			},
		],
	},
	{
		title: 'Build with AI',
		features: [
			{
				id: 'ai-chat',
				title: 'AI chat',
				card: 'Claude, ChatGPT and others right beside the app. Ask in your own words.',
				shots: [],
				examples: [
					{ id: 'colors', ai: 'Claude', talk: ['Make me a scoreboard in purple and mint.', 'Done. Characters, names and score stand beside your game.'], result: 'A scoreboard in your colors', picture: '/image/site/ai-chat/colors.jpg' },
					{ id: 'drawing', ai: 'Claude', talk: ['Can you build what I drew?', 'Here it is, with live names, stocks, percent and score.'], file: '/image/site/ai-chat/sketch.png', result: 'Your drawing as a real overlay', picture: '/image/site/ai-chat/drawing.jpg' },
					{ id: 'light', ai: 'ChatGPT', talk: ['Turn the light in my room red on my last stock.', 'Done. One stock left, and your light turns red.'], result: 'A flow for your lights', picture: '/image/site/ai-chat/light.png' },
					{ id: 'set', ai: 'Claude', talk: ['Game 2 was won by Nova.', 'Fixed. Nova leads 2-0, on stream too.'], result: 'The right score, everywhere', picture: '/image/site/ai-chat/set.png' },
					{ id: 'falco', ai: 'Claude', talk: ['How do I do against Falco?', 'You won 37 of 64 games, that is 58%. Battlefield is your best stage.', 'Show that on my waiting screen.', 'Done.'], result: 'Answers from your own games', picture: '/image/site/ai-chat/falco.jpg' },
					{ id: 'discord', ai: 'ChatGPT', talk: ['Post our result on Discord after every set.', 'Done. Your channel gets the score and a picture of the stats.'], result: 'A flow that posts for you', picture: '/image/site/ai-chat/discord.png' },
				],
				intro: [{ topic: 'ai-chat' }],
			},
			{
				id: 'mcp-server',
				title: 'Built-in MCP server',
				card: 'Build overlays, flows and your OBS setup from the AI app you already use, like Claude, Cursor or VS Code.',
				shots: [{ id: 'settings', caption: 'You decide what your AI sees and what it may change.', page: { route: '/settings', width: 1000, height: 480, scrollTo: 'AI assistant' } }],
				intro: [{ tutorial: 'ai-assistant', pages: ['What it does'] }],
			},
			{
				id: 'ai-fixes',
				title: 'Quick fixes',
				card: "Your AI reads Froggi's logs and helps you fix things fast.",
				asks: ['My overlay is empty in OBS. What happened?', 'Why did the scene change in the middle of the game?', 'Send a crash report to the developer.'],
				shots: [],
				intro: [{ topic: 'troubleshooting-crash-reports' }],
			},
		],
	},
	{
		title: 'For tournaments',
		features: [
			{
				id: 'stage-striking',
				title: 'Stage striking on phones',
				card: 'Picks, strikes, bans and DSR, live on stream.',
				// The tournament tutorial's pictures show it.
				cover: '/image/tutorial/tournament/phone-striking.jpg',
				shots: [],
				intro: [{ tutorial: 'tournament', pages: ['Players strike on their phones', 'Your stream follows along'] }],
			},
			{
				id: 'tournament-dashboard',
				title: 'Tournament dashboard',
				card: 'Set score and names, with wins reported from the replays.',
				shots: [
					{ id: 'dashboard', caption: 'The Tournament dashboard.', page: { messages: RUNNING_SET, route: '/obs/dashboard', width: 1000, height: 780 } },
				],
				intro: [{ tutorial: 'tournament', pages: ['You stay in control'] }],
			},
			{
				id: 'remote-control',
				title: 'Remote tournament control',
				card: 'Run your sets from your phone, at the venue or from anywhere.',
				shots: [{ id: 'dashboard-phone', caption: 'The Tournament dashboard on your phone.', page: { messages: RUNNING_SET, route: '/obs/dashboard', width: 390, height: 844, mobile: true, clipHeight: 360 } }],
				intro: [{ topic: 'remote-tournament-control' }],
			},
		],
	},
	{
		title: 'Automate & play',
		features: [
			{
				id: 'flows',
				title: 'Flows',
				card: 'React to the game: switch scenes, control OBS, call webhooks.',
				shots: [
					{
						id: 'stock-lights',
						caption: 'A flow is a few cards: when you lose a stock, your lights flash.',
						page: { route: '/obs/flows', width: 1280, height: 720, waitMs: 2000, clicks: [{ text: 'Use', near: 'Flash the lights when you lose a stock' }], until: '+ When' },
					},
					{ id: 'flows', caption: 'Ready-made flows to start from.', page: { route: '/obs/flows', width: 1000, height: 720 } },
				],
				intro: [{ tutorial: 'flows', pages: ['What are flows?'] }],
			},
			{
				id: 'minigames',
				title: 'Minigames',
				card: 'Bingo and Iron Man, solo or online with a friend.',
				shots: [
					{ id: 'bingo', caption: 'A Bingo board, as viewers see it on stream.', page: { route: '/minigames', width: 800, height: 800, clicks: [{ text: 'Bingo', partial: true }, { text: 'Start' }], then: '/obs/game-preview' } },
					{
						id: 'ironman',
						caption: 'Iron Man: the roster, who is next and how far you are.',
						page: {
							route: '/minigames',
							width: 900,
							height: 520,
							// The Bingo game from the shot before is still running: end it, then start Iron Man with a random roster.
							clicks: [{ text: 'End' }, { text: 'End' }, { text: 'Iron Man', partial: true }, { text: 'Chance', near: 'Chosen by' }, { text: 'Start' }],
						},
					},
				],
				intro: [{ topic: 'bingo-rules' }, { topic: 'ironman-rules' }],
			},
			{
				id: 'discord-rich-presence',
				title: 'Discord Rich Presence',
				card: 'Your Discord shows the game, score and rank. Friends join your minigame lobby in one click.',
				embed: 'discordCards',
				embedCaption: 'What friends see on your Discord profile in a game and while you host a minigame lobby.',
				shots: [],
				intro: [{ topic: 'discord-rich-presence' }],
			},
		],
	},
];

export const SITE_FEATURES: SiteFeature[] = SITE_SECTIONS.flatMap((s) => s.features);
