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

/** One part of a feature's film: the second it begins, and what it says there. */
export interface FilmStep {
	at: number;
	title: string;
	note: string;
}

/** A part of a game that is worth seeing again, and the points the shipped Highlights flow gives it. */
export interface Moment { from: number; to: number; title: string; points: number }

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
	/** What the live viewer plays, in frames: its game from `start` on, or a `reel` of moments of another one, with a list below that says which it is and takes it there. */
	plays?: { start: number } | { reel: Moment[] };
	/** The live part stands in a browser with this made-up address, and has a part of its own on the landing page. */
	address?: string;
	/** What stands under the live part. */
	embedCaption?: string;
	/** The picture beside the landing page's list (a path in frontend/static), when it isn't the first shot. */
	cover?: string;
	/** The feature's film, which stands on its page in place of its `shots` (those are then the picture beside the landing page's list) (docs/film/<id>.mp4 and .jpg, by hand, without sound) and its steps: a list beside it that says where it is and takes it there. */
	film?: FilmStep[];
	/** What else one can build here: when this happens, Froggi does that. */
	ideas?: [when: string, then: string][];
	/** What there is to choose or to show here: a heading and rows of a name and one short line. */
	more?: { title: string; rows: [name: string, note: string][] };
	/** How to connect an AI (user, 2026-12-27): on its page, and under the chats on the landing page. */
	connect?: SiteFeature['more'];
	/** All there is to do, in order, right under the headline. The front page shows the names only. */
	steps?: [name: string, note: string][];
	/** Chats with what came out: the whole page, and the landing page's list with the feature's section. */
	examples?: ChatExample[];
}

export interface SiteSection {
	title: string;
	features: SiteFeature[];
}

export const siteShotSrc = (feature: SiteFeature, shot: SiteShot) => `/image/site/${feature.id}/${shot.id}.png`;

/** The film on the landing page (docs/film/froggi.mp4): Froggi's five big parts. */
export const HOME_FILM: { id: string; title: string; film: FilmStep[] } = {
	id: 'froggi',
	title: 'Froggi in a minute',
	film: [
		{ at: 0, title: 'Build overlays in real time', note: 'Add the score, percents and controllers while the game runs.' },
		{ at: 12.92, title: 'Automate your stream', note: 'The game ends, and score, bracket and scene follow by themselves.' },
		{ at: 22.15, title: 'Manage it from anywhere', note: 'Start the next set from your phone, at home or at the venue.' },
		{ at: 29.54, title: 'Run tournaments', note: 'Players pick and strike on their phones, and the stream follows.' },
		{ at: 40.62, title: 'Build your own flows', note: 'When a set is over, a picture of the result is posted on Discord.' }
	]
};

export const SITE_SECTIONS: SiteSection[] = [
	{
		title: 'For streamers',
		features: [
			{
				id: 'live-overlays',
				title: 'Live overlays',
				card: 'Percent, stocks, rank, win chance and more. Build your own or start from a demo.',
				film: [
					{ at: 0, title: 'Make your own HUD', note: 'Put it together piece by piece while the game runs.' },
					{ at: 2.54, title: 'Add what you like', note: 'Score, timer, percents, stocks and the recent games.' },
					{ at: 12.69, title: 'A player radar', note: 'It comes up when a player is off stage.' },
					{ at: 17.08, title: 'Controller inputs', note: 'Every press, right beside the percents.' },
					{ at: 23.08, title: 'Before the set', note: 'Players strike on their phones, and your viewers follow.' },
					{ at: 27.69, title: 'After every game', note: 'The numbers of both players, and the best moment once more.' },
					{ at: 36.46, title: 'The final standings', note: 'How the tournament ended, at a glance.' },
				],
				more: {
					title: 'What you can show',
					rows: [
						['Ranks and ratings', 'Your Slippi rank, and how it moves.'],
						['Win chance', 'Who is ahead in the game and in the set.'],
						['Combos and stats', 'Damage, neutral wins, edgeguards and more.'],
						['Your own art', 'Pictures, videos, fonts and character art.'],
						['Movement', 'Elements that come, go and react to a hit.'],
						['Ready-made overlays', 'HUD, score, stats, striking, doubles and more to start from.'],
					],
				},
				shots: [
					{ id: 'editor', caption: 'The overlay editor: your layers on the left, the overlay in the middle, its settings on the right.', page: { messages: [{ OverlayDuplicate: ['rank-preview'] }], route: '/obs/overlay', width: 1440, height: 900, waitMs: 3000, clicks: [{ text: 'Rank - copy' }, { text: 'Edit' }, { text: 'Menu' }, { text: 'Rank your rank text' }] } },
				],
				intro: [],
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
				id: 'any-screen',
				title: 'On any screen',
				card: 'Your phone, a TV or a big screen at the venue: if it has a browser, it shows your overlay.',
				cover: '/image/site/any-screen/screens.jpg',
				film: [
					{ at: 0, title: 'Build one for your phone', note: 'Pick a character, percent and stocks, and it is ready.' },
					{ at: 6.14, title: 'Scan it with your phone', note: 'The overlay opens in the browser.' },
					{ at: 8.85, title: 'Your stats while you play', note: 'Your character, percent, stocks and damage, live.' },
					{ at: 13.77, title: 'Your Bingo board', note: 'Beside you while you play.' },
					{ at: 19.67, title: 'Your Iron Man run', note: 'The characters you have left.' },
					{ at: 25.57, title: 'Stats on big screens', note: 'A page for each player at the venue.' },
					{ at: 31.47, title: 'The whole game on a TV', note: 'Simple graphics with names, timer, percents and stocks.' },
					{ at: 35.42, title: 'All at once', note: 'Every screen follows the same game in the same moment.' },
				],
				more: {
					title: 'An overlay for every screen',
					rows: [
						['Beside you', 'Your own numbers on a phone while you play.'],
						['For the audience', 'A page for each player on the big screens.'],
						['For the commentators', 'Score, stats and recent games on a tablet.'],
						['In the living room', 'The whole game drawn live on your TV.'],
						['Each in its own shape', 'It keeps its shape and fills as much as it can.'],
						['Near or far', 'On the same network, or from anywhere.'],
					],
				},
				shots: [],
				intro: [],
			},
			{
				id: 'game-window',
				title: 'On the game window',
				card: 'Overlays right on the Dolphin game window, on Windows and Linux.',
				film: [
					{ at: 0, title: 'Overlays inside your game', note: 'Right in the Dolphin window.' },
					{ at: 3.3, title: 'Flip one switch', note: 'Open an overlay in Froggi and turn on "Show inside the game".' },
					{ at: 6.5, title: 'Score and won stages', note: 'Beside the picture, where they cover nothing.' },
					{ at: 8.2, title: 'A player radar', note: 'It comes up when somebody is off stage.' },
					{ at: 12, title: 'Every button you press', note: 'Both controllers, live.' },
					{ at: 18, title: 'Your Twitch chat', note: 'Read along without looking away from the game.' },
					{ at: 24, title: 'All of it at once', note: 'Everything you turn on stands in the game together.' },
				],
				more: {
					title: 'What you can put in your game',
					rows: [
						['Win chance', 'Who is ahead, as the game goes.'],
						['The Bingo board', 'Your KOs fill the tiles.'],
						['Iron Man', 'The characters you have left, beside the game.'],
						['Ranks and ratings', 'Yours and your opponent\'s.'],
						['Any web page', 'Your chat, your alerts or a timer.'],
						['Your own look', 'Your fonts, colors and pictures.'],
					],
				},
				shots: [
					{ id: 'hud', caption: 'An overlay on the game itself: percent, stocks, names and timer in your own look.', overlay: { id: 'hud', scene: 'inGame', background: 'melee-4x3-no-hud', replay: 'latest', atSeconds: 40 } },
				],
				intro: [],
			},
			{
				id: 'highlights',
				title: 'Highlights',
				card: 'The best moments of each game, set and day, as video or redrawn from the replay.',
				embed: 'liveViewer',
				// What the shipped flow keeps of "unranked-set-1/Replay 4" (docs/viewer/highlights.txt); site.test.ts asks it again.
				plays: { reel: [
					{ from: 1794, to: 2132, title: 'Raptor Boost into Knee', points: 65 },
					{ from: 3280, to: 3644, title: 'Up throw into Knee', points: 70 },
					{ from: 5599, to: 6106, title: 'Up air off the stage', points: 65 },
					{ from: 6946, to: 7438, title: 'Four hits and a Knee', points: 97 },
					{ from: 9409, to: 9949, title: 'Eight hits for the game', points: 185 }, // the game's last frame
				] },
				embedCaption: 'The best five moments of one game, picked by Froggi and drawn from the replay.',
				more: {
					title: 'It is a flow, so make it yours',
					rows: [
						['What counts', 'KOs give the most points. Damage, speed and a turned game count too.'],
						['How many', 'The best five of a game, fifteen of a set, and the top of the day.'],
						['How they look', 'Drawn from the replay, or as OBS clips of the real game.'],
						['Your own rules', 'Every rule is a card. Change it yourself, or ask your AI to.'],
					],
				},
				cover: '/image/site/highlights/moment.jpg',
				shots: [],
				intro: [],
			},
			{
				id: 'singles-doubles',
				title: 'Singles & doubles',
				card: 'Every element works for all four players.',
				film: [
					{ at: 0, title: 'Two teams on your stream', note: 'Every player has their own character, stocks and percent.' },
					{ at: 4.8, title: 'One phone per team', note: 'A team picks both characters on one phone, hidden until everybody is ready.' },
					{ at: 12, title: 'The score counts itself', note: 'The last stock falls, and the team has its point.' },
					{ at: 16.8, title: 'Stats for all four', note: 'Damage and KOs of every player after the game.' },
				],
				more: {
					title: 'Show what you like',
					rows: [
						['Every player', 'Tag, character, stocks, percent and controller.'],
						['Both teams', 'Names, team stocks and the set score.'],
						['Stage striking for teams', 'Two phones, four players, one order.'],
						['Win chance', 'Which team is ahead, as it changes.'],
						['Fight stats', 'Combos, damage and KOs, live and after the game.'],
						['Ready to use', 'A doubles overlay for 4:3 games and one for 73:60.'],
					],
				},
				shots: [
					{ id: 'doubles', caption: 'The Doubles demo: characters, teams, score, stocks and percent for all four players.', overlay: { id: 'doubles', scene: 'inGame', replay: 'latest', atSeconds: 40 } },
				],
				intro: [],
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
				steps: [
					['Open Froggi', 'It follows your game by itself.'],
					['Share your link', 'Press Copy and send it to a friend.'],
					['Play Slippi like usual', 'They see every game while you play it.'],
				],
				embed: 'liveViewer',
				address: 'froggi.example/live',
				film: [
					{ at: 0, title: 'Your friends can watch you live', note: 'The same game, in the same moment.' },
					{ at: 3.7, title: 'Open Froggi', note: 'It follows your game by itself.' },
					{ at: 6.5, title: 'Share your link', note: 'Press Copy and send it to a friend.' },
					{ at: 11.1, title: 'Play Slippi like usual', note: 'They see every game while you play it.' },
					{ at: 16.6, title: 'They watch in their browser', note: 'Percents and stocks, and your rank and rating in ranked.' },
					{ at: 21.2, title: 'Missed it? Go 15 seconds back', note: 'See the KO again, and one tap brings you back to live.' },
				],
				plays: { start: 8390 }, // 10 s before the first KO
				embedCaption: 'A real game, drawn as it was played. Your friend sees yours while you play it.',
				shots: [],
				intro: [],
				more: {
					title: 'Nobody misses a thing',
					rows: [
						['Back to the good part', 'Your friend drags the line, or jumps 15 seconds, while you play on.'],
						['Late is fine', 'The game is there from its first second.'],
						['Live again', 'One tap brings them back to you.'],
						['On any screen', 'A phone, a tablet or a computer, right in the browser.'],
					],
				},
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
				film: [
					{ at: 0, title: 'Send your drawing', note: 'A quick sketch shows Claude what you want.' },
					{ at: 4.92, title: 'Claude helps you build it', note: 'Score, timer, stocks and more, piece by piece.' },
					{ at: 12.31, title: 'Ask for more', note: 'A player radar, only when somebody is off stage.' },
					{ at: 29.54, title: 'Try a wild idea', note: 'Both characters fill the screen before every game.' },
					{ at: 41.84, title: 'See what you play for', note: 'The rating you win or lose, right as a ranked match starts.' },
					{ at: 54.15, title: 'More than overlays', note: 'Press your buttons after a KO, and the clip is on Discord.' },
				],
				connect: {
					title: 'Connect your AI',
					rows: [
						['Sign in with your free or paid ChatGPT plan', 'Open the chat, pick ChatGPT and sign in.'],
						['Sign in with your paid Claude plan', 'Open the chat, pick Claude and sign in.'],
						['Use any model through OpenCode', 'Pick OpenCode in the chat. The models you connected there show up.'],
						['Use a desktop app with the local MCP server', 'Claude Desktop, Cursor, VS Code and more. Connect them in Settings.'],
					],
				},
				more: {
					title: 'It fits how you work',
					rows: [
						['The AI app you already use', 'Froggi has a built-in MCP server for Claude, Cursor, VS Code and more.'],
						['You decide', 'What your AI sees, and what it may change.'],
						['It knows what went wrong', "Your AI reads Froggi's logs and helps you fix things fast."],
						['Bugs and ideas', 'Your AI writes them down and sends them to the developer.'],
					],
				},
				shots: [],
				examples: [
					{ id: 'drawing', ai: 'Claude', talk: ['Can you build what I drew?', 'Here it is, with live characters, names, score and controllers.'], file: '/image/site/ai-chat/sketch.png', result: 'Your drawing as a real overlay', picture: '/image/site/ai-chat/drawing.jpg' },
					{ id: 'colors', ai: 'Claude', talk: ['Make me a scoreboard in purple and mint.', 'Done. Characters, names and score stand beside your game.'], result: 'A scoreboard in your colors', picture: '/image/site/ai-chat/colors.jpg' },
					{ id: 'discord', ai: 'ChatGPT', talk: ['Post our result on Discord after every set.', 'Done. Your channel gets the score and a picture of the stats.'], result: 'A flow that posts for you', picture: '/image/site/ai-chat/discord.png' },
					{ id: 'fix', ai: 'Claude', talk: ['My overlay is empty after a game. Can you fix that?', 'It had nothing for that moment. Now it shows the stats of the game.'], result: 'Quick fixes', picture: '/image/site/ai-chat/fix.jpg' },
					{ id: 'set', ai: 'Claude', talk: ['Game 2 was won by Nova.', 'Fixed. Nova leads 2-0, on stream too.'], result: 'The right score, everywhere', picture: '/image/site/ai-chat/set.png' },
					{ id: 'falco', ai: 'Claude', talk: ['How do I do against Falco?', 'You won 37 of 64 games, that is 58%. Battlefield is your best stage.', 'Show that on my waiting screen, and keep it up to date.', 'Done. It counts every new game.'], result: 'Answers from your own games', picture: '/image/site/ai-chat/falco.jpg' },
				],
				intro: [{ topic: 'ai-chat' }],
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
				film: [
					{ at: 0, title: 'Send both players one link', note: 'Or let them scan the code. It works at the venue and online.' },
					{ at: 3.15, title: 'They tap their names', note: 'That is all, and their phones are ready.' },
					{ at: 6.34, title: 'Both pick a character', note: 'Hidden until both are ready, then on stream and on both phones.' },
					{ at: 13.4, title: 'Rock, paper, scissors', note: 'Your viewers see the draw and who strikes first.' },
					{ at: 19.07, title: 'They strike the stages', note: 'Every strike lands on your stream. Froggi keeps the order.' },
					{ at: 25.39, title: 'One stage is left', note: 'Stream and phones show the stage and both characters.' },
				],
				more: {
					title: 'The rules run themselves',
					rows: [
						['Bans and counterpicks', 'After every game, in the right order.'],
						['DSR', 'Froggi remembers who won where.'],
						['A timer if you like one', '30 seconds, one minute or two.'],
						['Undo', 'A wrong tap is taken back on the phone.'],
						['Best of 3 or 5', 'Change it at any time.'],
						['Doubles', 'One phone per team.'],
					],
				},
				// The tournament tutorial's pictures show it.
				cover: '/image/tutorial/tournament/phone-striking.jpg',
				shots: [],
				intro: [],
			},
			{
				id: 'tournament-dashboard',
				title: 'Tournament dashboard',
				card: 'Set score and names, with wins reported from the replays.',
				film: [
					{ at: 0, title: 'Pick a match from your bracket', note: 'Names, round and seeds are on your stream at once.' },
					{ at: 5.4, title: 'The score updates by itself', note: 'Froggi sees who won, and your bracket follows.' },
					{ at: 12.17, title: 'Ban, pick, next game', note: 'The players do it on their phones between the games.' },
					{ at: 30.52, title: 'Stats and the best moment', note: 'Your stream shows them right after the set.' },
					{ at: 38.99, title: 'Send the result', note: 'One press, and the winner moves on in the bracket.' },
				],
				more: {
					title: 'You stay in control',
					rows: [
						['Edit set', 'Names, sides and every game in one place.'],
						['Act for a player', 'Click a stage for whoever has their turn.'],
						['Undo and pause', 'Go a step back, or hold the phones for a moment.'],
						['OBS beside it', 'Scenes, sources and volume on the same page.'],
						['From your phone', 'The whole dashboard in your pocket.'],
						['Best of 3 or 5', 'From the bracket, or as you like it.'],
					],
				},
				shots: [
					{ id: 'dashboard', caption: 'The Tournament dashboard.', page: { messages: RUNNING_SET, route: '/obs/dashboard', width: 1000, height: 780 } },
				],
				intro: [],
			},
			{
				id: 'remote-control',
				title: 'Remote tournament control',
				card: 'Run your sets from your phone, at the venue or from anywhere.',
				film: [
					{ at: 0, title: 'Pick the next match', note: 'One press on your phone, and the stream shows who plays.' },
					{ at: 15, title: 'Turn up the game', note: 'The volume of the game is a slider on your phone.' },
					{ at: 23.1, title: 'The game disconnects', note: 'Chat goes wild, and the wrong player gets the point.' },
					{ at: 28.9, title: 'Fix it from your phone', note: 'Say who won, and the score on stream is right again.' },
					{ at: 37.7, title: 'And you are back', note: 'The next game starts with the right score.' },
				],
				more: {
					title: 'All of it in your pocket',
					rows: [
						['Start the next set', 'Names, round and best of 3 or 5.'],
						['Act for a player', 'Pick a character or strike a stage for them.'],
						['OBS', 'Scenes, sources, volume and the replay buffer.'],
						['Flows', 'Turn your automations on and off.'],
						['Players strike by themselves', 'On their own phones, from one QR code.'],
						['On your home screen', 'Froggi opens on the page you were on.'],
					],
				},
				shots: [{ id: 'dashboard-phone', caption: 'The Tournament dashboard on your phone.', page: { messages: RUNNING_SET, route: '/obs/dashboard', width: 390, height: 648, mobile: true } }],
				intro: [],
			},
		],
	},
	{
		title: 'Automate & play',
		features: [
			{
				id: 'flows',
				title: 'Flows',
				card: 'When something happens in your game, Froggi does the rest: OBS, clips, recordings, Discord.',
				film: [
					{ at: 0, title: 'Your stream runs itself', note: 'The game ends and OBS shows the stats. Your hands stay on the controller.' },
					{ at: 3.76, title: 'Pick what starts it', note: 'A game ends, a stock is lost, a set is over, a button on your controller.' },
					{ at: 8.71, title: 'Pick what happens', note: 'OBS changes scene, saves a clip or starts recording. Discord gets a post.' },
					{ at: 12.76, title: 'Turn it on', note: 'From now on it happens by itself, every game.' },
					{ at: 17.98, title: 'Record every set', note: 'Each recording is named after the two players.' },
					{ at: 28.65, title: 'Post the result', note: 'A picture of the final score lands in your Discord.' },
				],
				ideas: [
					['Every two minutes', 'Your newest win rate against Falco is on stream'],
					['You hold L, R and D-pad down', 'The last seconds are saved as a clip'],
					['A combo ends in a KO', 'It becomes a highlight for your stats screen'],
					['Every five minutes', 'The next sponsor comes on stream'],
					['The players have picked their characters', 'A picture of the matchup goes to Discord'],
					['A game ends', 'An AI writes a line about it for your stream'],
				],
				cover: '/image/site/ai-chat/discord.png',
				shots: [],
				intro: [],
			},
			{
				id: 'minigames',
				title: 'Minigames',
				card: 'Bingo and Iron Man, solo or online with a friend.',
				film: [
					{ at: 0, title: 'Bingo on your stream', note: 'Every tile is a challenge in Melee. Do it, and Froggi marks it.' },
					{ at: 3.2, title: 'One full line wins', note: 'A row, a column or a diagonal.' },
					{ at: 6.4, title: 'Race a friend', note: 'Same board, your own games. Theirs plays live in your overlay.' },
					{ at: 16, title: 'Four ways to win', note: 'Lines, the full board, lockout or row control.' },
					{ at: 22.4, title: 'Iron Man', note: 'Win with every character. The first to finish takes the round.' },
					{ at: 30.4, title: 'Join with a short code', note: 'Your friend types five letters, and you play.' },
				],
				more: {
					title: 'Play it your way',
					rows: [
						['Your board', '3x3, 4x4 or 5x5, from easy to hard.'],
						['Your viewers join in', 'Twitch chat votes to freeze, swap or change tiles.'],
						['Your roster', '5 to 26 characters, picked by you or by chance.'],
						['One loss and you start over', 'Iron Man as a challenge: win with everyone in a row.'],
						['Best of 1, 3 or 5', 'A whole board or a whole Iron Man is one point.'],
						['On stream at once', 'A ready-made overlay shows the board, both rosters and the score.'],
					],
				},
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
				intro: [],
			},
			{
				id: 'discord-rich-presence',
				title: 'Discord Rich Presence',
				card: 'Your Discord shows the matchup, score and round. Friends watch live or join your minigame in one click.',
				embed: 'discordCards',
				embedCaption: 'What friends see on your Discord profile: a ranked game, a set in a tournament, and a minigame lobby.',
				shots: [],
				intro: [{ topic: 'discord-rich-presence' }],
			},
		],
	},
];

export const SITE_FEATURES: SiteFeature[] = SITE_SECTIONS.flatMap((s) => s.features);
