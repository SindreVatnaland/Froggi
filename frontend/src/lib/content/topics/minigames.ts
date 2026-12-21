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
				text: 'Each player gets a board of tiles (3x3, 4x4, or 5x5) — each tile is a challenge tied to something that can happen in a real Melee game. As you play, Froggi automatically marks tiles complete based on live game data; you don\'t click anything mid-match. Get enough completed tiles in a line (row, column, and/or diagonal, depending on settings) to win.',
			},
			{
				type: 'list',
				text: 'Configurable per lobby:',
				items: [
					'Board size (3x3 / 4x4 / 5x5) and difficulty',
					'Which line types count (rows, columns, diagonals)',
					'How many lines are needed to win',
					'An optional timer',
					'Optional Twitch chat voting — viewers vote on board events',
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
				text: 'Each player works through a character roster. Win a game with your current character and you advance to the next one; lose, and that character is out. The exact win condition (clear the full roster first, deplete the opponent\'s roster, etc.) depends on the track/mode selected for the lobby.',
			},
			{
				type: 'paragraph',
				text: 'Carry-over (Standard, off by default — the host turns it on in the setup): the winner keeps the stocks they lost, so at the start of the next game they SD down to the stocks they kept. The overlay condition "Iron Man Carry-over Pending" is on from the win until they have.',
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
					'Solo — play against yourself/practice, no lobby needed',
					'Local — you and a friend on the same PC/setup (Iron Man only)',
					'Host — open a lobby; Froggi gives you a connect code (and a shareable link) for a friend to join remotely',
					'Guest — join a friend\'s lobby by pasting their connect code or link',
				],
			},
			{
				type: 'note',
				text: 'Hosting remotely needs a public address on the HOST\'s machine: ngrok (free account, temporary address) or Tailscale with Funnel on (permanent address). The Share Code uses ngrok when it runs, otherwise Tailscale. Pressing Host opens a "Set up hosting" popup with the next step while neither is ready ("Set up" in the Share Code row reopens it). Public Discord posts and the Discord Join button use ngrok only, because a Tailscale address is permanent: anyone with it can open the host\'s Froggi again later (view only). Guests need nothing extra: just Froggi and the host\'s code or join link. The host finds the Share Code (and a join link) in the lobby; the friend pastes it in Minigames → Join. To show the game on stream, add the "Game Preview" URL from the Minigames page as an OBS browser source (800×1100). You can also add the Bingo Board or the Iron Man elements (Add Element → Bingo / Iron Man: Player 1 / Player 2 roster, progress bar, character total, characters remaining; conditions in the Iron Man group: active, mode, who won, carry-over pending) to a custom overlay and use it in OBS or inject it into Dolphin (Windows). The AI assistant can explain or help set up ngrok and the OBS source.',
			},
		],
	},
];
