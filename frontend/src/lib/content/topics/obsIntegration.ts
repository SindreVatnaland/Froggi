import type { ContentTopic } from '../types';

export const obsIntegrationTopics: ContentTopic[] = [
	{
		id: 'obs-connection',
		title: 'Connecting Froggi to OBS',
		category: 'obs',
		summary: 'Froggi connects to OBS over its built-in WebSocket server (obs-websocket v5). One-click auto-setup usually works; manual host/port/password is the fallback.',
		blocks: [
			{
				type: 'paragraph',
				text: 'OBS 28+ ships a built-in WebSocket server (obs-websocket v5) that Froggi connects to as a client. There are two ways to pair them:',
			},
			{
				type: 'list',
				text: 'Setup options:',
				items: [
					'One click (recommended): with OBS open, press "Set up OBS" on Stream → OBS connection. Froggi reads OBS\'s own config to find (and enable, if needed) its WebSocket server, then connects. No values to type. It finds OBS on Windows and macOS, and on Linux from the package manager, Flatpak (Steam Deck) and Snap. If its server is already on, Froggi connects by itself, without a press.',
					'By hand: enter the IP address, port and password on the same page, then Connect. OBS shows them under Tools, WebSocket Server Settings, Show Connect Info. Use this if Froggi can\'t find OBS\'s settings, or OBS is running on a different machine on your network.',
				],
			},
			{
				type: 'note',
				text: 'Enabling OBS\'s WebSocket server via the automatic path edits OBS\'s own config file, which OBS only reads at startup. If it doesn\'t work right away, restart OBS once.',
			},
		],
	},
	{
		id: 'obs-embed-overlay',
		title: 'Adding a Froggi overlay to OBS',
		category: 'obs',
		summary: 'Once connected, Froggi can add any overlay (or a minigame view) into OBS as a browser source automatically, sized to match.',
		blocks: [
			{
				type: 'paragraph',
				text: 'Every overlay you build in Froggi is really just a web page Froggi serves locally. Once Froggi is connected to OBS, it can create a browser source pointed at that page directly: in the overlay editor, press "Add to OBS" at the top. You can also copy the address there and add a Browser Source in OBS yourself.',
			},
			{
				type: 'note',
				text: 'For minigames (Bingo, Iron Man) there is an overlay of its own, "Minigames" (minigames-on-stream). The Minigames page can also add only the board or the rosters to OBS ("Game preview").',
			},
		],
	},
	{
		id: 'obs-dashboard',
		title: 'The Tournament dashboard (running a stream or a set)',
		category: 'obs',
		summary: 'Stream → Tournament dashboard is the live control page: names and set score, the QR code for the players\' phones, the live game, the stream, OBS and automation.',
		blocks: [
			{
				type: 'list',
				text: 'From top to bottom:',
				items: [
					'"Start set" (top right, "New set" while one runs) starts stage striking: names, Best of 3 or 5, the round, and whether players may agree to replay a stage DSR blocks. In doubles it asks for the team names and each player\'s tag (team names left empty: "Tag & Tag").',
					'The set: both names (click one to change it; during a set these are the set\'s names), the score, the round, "Edit set" for everything that has to be changed, Best of 3 or 5 (can be changed at any time, also while the set runs or when it is over: it ends or goes on at once), and one QR code for both phones: each player scans it, taps their name, and strikes, bans and picks there. The code is hidden until you click it, "Copy link" copies its address. Above it stands where the phones are, both are always there. "On this network": both phones must be on the same network as the computer, nothing else is needed, and it stays the same for every set. "From anywhere": for players on another network, a link for this set, until it is over. It takes Tailscale with its public link on, or ngrok; until one of them is, "Set up" there opens the steps. The same on another device that has the host password.',
					'During a match of Bingo or Iron Man against a friend, the names and the score are the ones of that match (minigame-match).',
					'Auto / Singles / Doubles (saved per device). Auto follows the game being played (a Slippi teams game = doubles). Doubles shows the team names, and Start set uses the doubles rules.',
					'"Edit set", under the score: the names, and every game of the set with who won it. "Edit" on a game changes its winner (with a short reason) or its place in the list, "Delete" takes it out, "Add game" and "Add from replay" put one in that is missing. A game that ended even says "Tie", and the one that settles it "tiebreaker": only that one gives a point. Melee\'s own sudden death after a tie isn\'t a game of the set, and a warm-up that somebody quits counts for nobody, in doubles too. "Swap sides" turns player or team 1 and 2 around, and names, score, overlays and the striking phones follow (the phones keep their links). It is greyed out while there is nobody to swap: no names, no players, no games.',
					'"Edit set", then "More for this set", for what is seldom needed. In doubles, "Swap its players" swaps the two inside a team (player 1 is the one on the lower port until then), both are shown there in their order. Phones: "New QR code", when somebody who shouldn\'t have it has the old one. Load games into the set: the 10 newest replays in the Slippi folder; pick the set\'s games (e.g. after Froggi was closed, or Slippi started a new session) and score, DSR, striking and stats are rebuilt from them. The sides come from the earliest game you picked, and later games find the players by tag or connect code. "Keep the score in the next Slippi session" (on by default) is for games without a started set: a new Slippi session with the same players goes on with the same score. A started set always goes on. Players in this game (doubles): which color and port each player is on, for the running game (or the last finished one); later games follow the new ports. Offline doubles players are named by their color in game 1: Red-1 (lower port), Red-2, Blue-1…',
					'The games of the set stand under the names, with who won each. A click on one opens "Edit set" too.',
					'start.gg (once it is connected, under Connectivity): the next sets of the tournament, station or stream you choose, each with "Start". Games go to the bracket by themselves, "Send result" ends the set there. "DQ a player" and "Correct result" (under "Finished matches") change a result. See topic startgg.',
					'Stage striking (while a set runs): which phones are connected, what has happened, and the stages. Click a stage to act for the player whose turn it is. Timer: off, or the time players have for each step. Report result / Cancel game, Undo, Restart step, Pause striking (then "Resume striking" at the top), End match, and Close set when it is over. A yellow row waits for the host: a stage request, a pause, time is up.',
					'"Game 2, live": the game itself, drawn as it happens (stage, characters, projectiles, percent, stocks and time), in doubles all four. Between the games of a set it says "Game 2 is next" and shows who plays. Stream preview: watch your own stream there (paste its Twitch, Kick or YouTube link; "Change" takes another link, "Hide" stops it). Saved per device.',
					'OBS controls (when OBS is connected). Scenes: click one to switch OBS to it, and "Pick favorite scenes" puts yours first as big buttons (saved per device). Replay buffer: "Keep the last 30 seconds" turns on OBS\'s replay buffer; if OBS asks for it, restart OBS once. In this scene: show or hide its sources. Volume: one slider per sound source.',
					'Automation: the "Controller commands" and "Scene switching" switches, and a link to all flows.',
					'Connectivity (in the Froggi app): Tailscale, a permanent address, and ngrok, a temporary one. Each has a switch and Copy, or "Set up" when it isn\'t ready. The address is hidden until you click it. The round arrow gives a new ngrok address. With one of them on, the players\' QR code has a link from anywhere too. start.gg: "Connect" and "Disconnect".',
				],
			},
			{
				type: 'note',
				text: 'Explain the relevant section first; only act (switch scenes, start ngrok, start a set) when the user asks you to.',
			},
		],
	},
];
