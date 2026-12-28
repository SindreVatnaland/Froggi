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
				text: 'A board of tiles (3x3, 4x4 or 5x5), each a challenge from a real Melee game. Froggi watches your games on Slippi and marks the tiles for you. Two players have the same board, each plays their own games. Only unranked games count. Quit a game, or SD twice right after the start, and what that game gave you is taken back.',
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
					'Best of 1, 3 or 5, with a friend: a whole board is one round (minigame-match)',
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
					'Standard (two at this computer): a crew battle. Lose a game, and that character is out. The last player with characters left wins',
					'Full roster: win a game with every character. Two players race',
					'Challenge (not at one computer): win with every character in a row. One loss, and you start over',
				],
			},
			{
				type: 'paragraph',
				text: 'Which games count: unranked games with the character that is next (order Fixed or Random) or any that is left (order Free). For two at this computer it is their offline games. With a friend, games count once both have chosen their characters. When a game does not count, Froggi says why. Quitting a game is a loss. Two players can play best of 1, 3 or 5: a whole Iron Man is one round (minigame-match).',
			},
			{
				type: 'paragraph',
				text: '"Carry stocks over" (Standard, off by default, you turn it on in the setup): the winner keeps the stocks they lost, so at the start of the next game they SD down to the stocks they kept. The overlay condition "Carry-over is pending" is on from the win until they have.',
			},
			{
				type: 'paragraph',
				text: '"When time runs out" (Iron Man, in the setup): "Stocks, then percent" gives the game to who has more stocks, then to who has the lower percent. Decimals don\'t count, and the same percent is a rematch. "Rematch" plays every such game again. With stocks carried over, a rematch starts like the game before it: the winner SDs down again.',
			},
		],
	},
	{
		id: 'minigame-match',
		title: 'A match of Bingo or Iron Man: best of 1, 3 or 5',
		category: 'minigames',
		summary: 'Against a friend you play one round, or a best of 3 or 5. A whole board or a whole Iron Man is a point, and your overlays show the match like a set.',
		blocks: [
			{
				type: 'list',
				text: 'How it is counted:',
				items: [
					'The host chooses Best of 1, Best of 3 or Best of 5 beside the other rules, and so do two at this computer in Iron Man. It is best of 1 until you change it.',
					'A round is a whole Bingo board won, or a whole Iron Man finished. It gives its winner one point. A single game of Melee gives none.',
					'When a round is over the page says who won it, and the host presses "Next round": the same rules with a new board, or full rosters again. When both get Bingo at once nobody gets the point, and the host presses "Play it again".',
					'Only Slippi\'s unranked games count, also when you play alone. During another kind of game the page says "Only unranked games count. This one does not." For two at this computer only their offline games count.',
					'A round counts the games that start after it. While an older one still runs, the page says "This game was already running. The next one counts."',
					'The host\'s Froggi decides, so both always see the same. A lost connection keeps the score, and the match goes on when the friend is back.',
					'"End" and "Leave" end the match for both. When your friend leaves, your game opens again with the same rules for whoever joins next, and the next match starts from 0 to 0, also with "New game" in Bingo. A match that is won keeps its result.',
				],
			},
			{
				type: 'list',
				text: 'On stream a match stands where a set stands, so an overlay you already have shows it:',
				items: [
					'The set\'s score, "Best of", the set\'s win chance and the conditions for who won the set are about the rounds.',
					'A scene with one of these, a Bingo board or an Iron Man roster has you as Player 1 and your friend as Player 2, each with the character of their own game. If that scene also shows percent, stocks or controllers, Player 2 is the one you play. Every other scene shows the running game.',
					'In a match the stats of the whole set are a dash, and so are your friend\'s: your games are against other people.',
					'The result stays until your next game starts, then everything is as before. "Start set" on the Tournament dashboard puts that set on stream at once.',
					'Nothing of a match goes to start.gg or counts for a set. Stage striking leaves the stream when a match starts and stays off it.',
				],
			},
			{
				type: 'list',
				text: 'In flows:',
				items: [
					'"A set starts" and "A set is over" also run for a match. The score and "Best of" in the values are its rounds, yours first.',
					'"Insert a value" has the group "Bingo and Iron Man", also when you play alone: which one is played ({{state.minigame.game}}), my progress ({{state.minigame.mine}}), the friend\'s ({{state.minigame.theirs}}), the goal ({{state.minigame.goal}}), what is counted ({{state.minigame.unit}}: tiles, lines or characters; when one line wins, the tiles of the fullest line), both names, the round and who won it.',
				],
			},
		],
	},
	{
		id: 'minigames-on-stream',
		title: 'Bingo and Iron Man on stream',
		category: 'minigames',
		summary: 'The overlay "Minigames" shows Bingo and Iron Man beside your game: names, rounds, the board or both rosters, and the game your friend plays right now.',
		blocks: [
			{
				type: 'list',
				text: 'The overlay is under Stream → Overlays, ready to use:',
				items: [
					'"Minigames (4:3 game)" and "Minigames (73:60 game)": the game at the left, a column at the right. Add it to OBS once, and it shows whatever you play in Minigames, alone or with a friend. When you play none, it shows nothing.',
					'Bingo: both names with how far each is, the board, and your friend\'s game in a small window under it. Alone your character stands under the board.',
					'Iron Man: both names, how many characters each has left, both rosters side by side, and your friend\'s game under them.',
					'In a best of 3 or 5 the rounds each has won stand beside the names. In a best of 1 it is how far each is.',
					'Between your friend\'s games both characters stand where their game was.',
				],
			},
			{
				type: 'list',
				text: 'For an overlay of your own: "Add element" → Minigames.',
				items: [
					'"Friend\'s live game": the game your friend plays right now as a simple drawing, with percent and stocks, at any size. It is empty between their games.',
					'"Player 1 progress", "Player 2 progress" and "Round goal", as numbers or as a bar: tiles, lines or characters, the same for both games.',
					'The Bingo board, and for Iron Man each player\'s roster, characters and characters left. Names, rounds won and "Best of" are there too.',
					'Under "Shown when" → Minigames: Bingo or Iron Man is running, you play alone or with a friend, your friend\'s game is running (for the frame around it), the match is best of 3 or 5, Iron Man\'s mode and who won.',
				],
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
					'Host a game: Froggi gives you a short code (five letters and digits) and a link for a friend, and you choose the game and how many rounds (minigame-match). The friend stays between games',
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
				text: 'On stream: the overlay "Minigames" has the names, the board or the rosters and your friend\'s game beside yours (minigames-on-stream). Only the board or the rosters: press "Connect OBS" ("Add to OBS" once connected) beside "Game preview" on the Minigames page, or add its address as an OBS browser source (800×1100). "Watch opponent" beside it is your friend\'s running game.',
			},
		],
	},
];
