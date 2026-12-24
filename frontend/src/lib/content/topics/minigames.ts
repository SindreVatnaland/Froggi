import { CHALLENGE_DEFINITIONS } from '../../models/constants/bingoChallenges';
import type { ContentTopic } from '../types';

/** Each with the lowest numbers of the middle difficulty. */
const challenges = CHALLENGE_DEFINITIONS.map(({ label, difficulties: { medium } }) => {
	const least = (value?: number | { min: number }) => (typeof value === 'object' ? value.min : value);
	return label({ target: least(medium.target), percent: least(medium.percent), characterName: 'a given character', direction: 'one' });
});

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
					'Full board: complete every tile yourself',
					'Lockout: the first to complete a tile keeps it, more than half of the board wins',
					'Row control: the first to complete a tile keeps it, most of the tiles in a row or column controls it, control 3 to win',
					'Timer: a countdown on the page and the overlay (it does not end the game)',
					'Twitch: your chat votes every few minutes to freeze, swap, shuffle or change tiles, also when you play alone. With a friend both need a Twitch name in Froggi',
				],
			},
		],
	},
	{
		id: 'bingo-challenges',
		title: 'Every Bingo challenge, and ideas for new ones',
		category: 'minigames',
		summary: 'What a tile on a Bingo board can ask for. Got an idea for another one? Tell your AI.',
		blocks: [
			{
				type: 'paragraph',
				text: `The numbers change with the difficulty: ${challenges.join('; ')}.`,
			},
			{
				type: 'list',
				text: 'A good new one:',
				items: [
					'You can do it yourself, against anybody. It never depends on the character the other player picks',
					'It needs no comeback: people would lose stocks on purpose to get there',
					'Froggi can see it in the game: moves, combos, how a stock was taken, percent, techs, stages, the clock',
					'It is fun to watch, like a finish with a spike',
				],
			},
			{
				type: 'note',
				text: 'Tell your AI "I have an idea for a Bingo challenge": it helps you word it and sends it to Froggi\'s developer when you say so (feature-requests).',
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
					'Full roster: win a game with every character. Two players race',
					'Challenge (not at one computer): win with every character in a row. One loss, and you start over',
				],
			},
			{
				type: 'paragraph',
				text: 'Which games count: one on one games with the character that is next (order Fixed or Random) or any that is left (order Free). With a friend, games count once both have chosen their characters. When a game does not count, Froggi says why. Quitting a game is a loss.',
			},
			{
				type: 'paragraph',
				text: '"Carry stocks over" (Standard, off by default, the host turns it on in the setup): the winner keeps the stocks they lost, so at the start of the next game they SD down to the stocks they kept. The overlay condition "Carry-over is pending" is on from the win until they have.',
			},
		],
	},
	{
		id: 'minigames-hosting-joining',
		title: 'Hosting or joining a minigame session',
		category: 'minigames',
		summary: 'Play alone, with two at one computer (Iron Man), or online with a friend by a short code. Nothing else to set up.',
		blocks: [
			{
				type: 'list',
				text: 'Session modes:',
				items: [
					'Solo: play your own games, with best times',
					'Two at this computer: Iron Man for two players at the same computer',
					'Host a game: Froggi gives you a short code (five letters and digits) and a link for a friend, and you choose the game. The friend stays between games',
					'Join a game: type the code of a friend, open their link, or press Join on their Discord profile, and follow along in the game they choose',
				],
			},
			{
				type: 'note',
				text: 'The two computers connect directly, as in Slippi, so nobody needs ngrok or Tailscale. Free public servers help them find each other and only see scrambled data. The two computers see each other\'s address, also with a stranger in a public game ("Public game" posts the code on the Froggi Discord until the game starts). Both need internet and the same Froggi version. The code is new each time you host, works for one friend at a time, and keeps working when they leave and come back. A lost connection is picked up again by itself, and the game goes on.',
			},
			{
				type: 'note',
				text: 'Some networks block direct connections (the page then says so for both). Then the host presses "Get a long code" at "Your friend can\'t connect?" under the code: ngrok (free account, new address each session) or Tailscale with its public link on (permanent address: it opens the host\'s Froggi later too, so only for people the host trusts: public-link) gives a long code that works there. The guest types it in the same field and needs nothing extra.',
			},
			{
				type: 'note',
				text: 'On stream: press "Connect OBS" ("Add to OBS" once connected) beside "Game preview" on the Minigames page, or add its address as an OBS browser source (800×1100). The Bingo Board and the Iron Man elements ("Add element" → Minigames; "Shown when" has conditions for them: Iron Man is running, its mode, who won) also go into a custom overlay, in OBS or in the Dolphin window (Windows).',
			},
		],
	},
];
