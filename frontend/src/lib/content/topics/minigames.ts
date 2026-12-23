import type { ContentTopic } from '../types';

export const minigamesTopics: ContentTopic[] = [
	{
		id: 'bingo-rules',
		title: 'How Bingo works',
		category: 'minigames',
		summary: 'Bingo: complete Melee challenges on a board and be the first to finish a line. You pick the board size, difficulty and win condition.',
		blocks: [
			{
				type: 'paragraph',
				text: 'A board of tiles (3x3, 4x4 or 5x5), each a challenge from a real Melee game. Froggi watches your games on Slippi and marks the tiles for you. Two players have the same board, each plays their own games. Every one on one game counts (doubles do not). Quit a game, or SD twice right after the start, and what that game gave you is taken back.',
			},
			{
				type: 'list',
				text: 'Settings (the host chooses for both):',
				items: [
					'Board size (3x3 / 4x4 / 5x5) and difficulty',
					'1 to 5 lines: complete that many rows, columns or diagonals',
					'Full Board: complete every tile yourself',
					'Lockout: the first to complete a tile keeps it, more than half of the board wins',
					'Row Control: the first to complete a tile keeps it, most of the tiles in a row or column controls it, control 3 to win',
					'Timer: a countdown on the page and the overlay (it does not end the game)',
					'Twitch: your chat votes every few minutes to freeze, swap, shuffle or change tiles, also when you play alone. With a friend both need a Twitch name in Froggi',
				],
			},
		],
	},
	{
		id: 'ironman-rules',
		title: 'How Iron Man works',
		category: 'minigames',
		summary: 'Iron Man: play through a roster of characters one win at a time, on your own or racing a friend.',
		blocks: [
			{
				type: 'paragraph',
				text: 'Each player works through a roster of 5 to 26 characters, picked or random. Froggi follows the games on Slippi and keeps score.',
			},
			{
				type: 'list',
				text: 'Variants:',
				items: [
					'Standard (two players): a crew battle. Lose a game, and that character is out. The last player with characters left wins',
					'Full Roster: win a game with every character. Two players race',
					'Challenge (not at one computer): win with every character in a row. One loss, and you start over',
				],
			},
			{
				type: 'paragraph',
				text: 'Which games count: one on one games with the character that is next (order Fixed or Random) or any that is left (order Free). With a friend, games count once both have chosen their characters. When a game does not count, Froggi says why. Quitting your own game does not count.',
			},
			{
				type: 'paragraph',
				text: 'Carry-over (Standard, off by default, the host turns it on in the setup): the winner keeps the stocks they lost, so at the start of the next game they SD down to the stocks they kept. The overlay condition "Iron Man Carry-over Pending" is on from the win until they have.',
			},
		],
	},
	{
		id: 'minigames-hosting-joining',
		title: 'Hosting or joining a minigame session',
		category: 'minigames',
		summary: 'Solo (practice alone), Local (same PC, split-screen style), Host (open a lobby for a remote friend), or Guest (join someone else\'s lobby with their code).',
		blocks: [
			{
				type: 'list',
				text: 'Session modes:',
				items: [
					'Solo: play your own games, with best times',
					'Local VS: two players at the same computer (Iron Man only)',
					'Host: Froggi gives you a code (and a link) for a friend, and you choose the game. The friend stays between games',
					'Join: paste the code of a friend and follow along in the game they choose',
				],
			},
			{
				type: 'note',
				text: 'Hosting remotely needs a public address on the HOST\'s machine: ngrok (free account, temporary address) or Tailscale with Funnel on (permanent address). The Share Code uses ngrok when it runs, otherwise Tailscale. Pressing Host opens a "Set up hosting" popup with the next step while neither is ready ("Set up" in the Share Code row reopens it). Public Discord posts and the Discord Join button use ngrok only, because a Tailscale address is permanent: anyone with it can open the host\'s Froggi again later (view only). Guests need nothing extra: just Froggi and the host\'s code or join link. Both need the same Froggi version. A lost connection is picked up again by itself for two minutes, and the game goes on. The host finds the Share Code (and a join link) in the lobby; the friend pastes it in Minigames → Join. To show the game on stream, add the "Game Preview" URL from the Minigames page as an OBS browser source (800×1100). You can also add the Bingo Board or the Iron Man elements (Add Element → Bingo / Iron Man: Player 1 / Player 2 roster, progress bar, character total, characters remaining; conditions in the Iron Man group: active, mode, who won, carry-over pending) to a custom overlay and use it in OBS or inject it into Dolphin (Windows). The AI assistant can explain or help set up ngrok and the OBS source.',
			},
		],
	},
];
