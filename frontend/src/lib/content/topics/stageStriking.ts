import type { ContentTopic } from '../types';

export const stageStrikingTopics: ContentTopic[] = [
	{
		id: 'stage-striking',
		title: 'Stage striking (tournament sets)',
		category: 'app',
		summary: 'Run a set with the Melee tournament ruleset: the TO starts it on the Tournament dashboard, each player picks/strikes on their phone, and game winners come in automatically from Slippi.',
		blocks: [
			{
				type: 'list',
				text: 'Flow (Melee ruleset):',
				items: [
					'Only the host (the Froggi app, or a browser with the host password) starts a set: Stream → Tournament dashboard → "Start set": names, Best of 3 or 5, and whether players may agree to replay a stage DSR blocks (on by default). Player 1 = the lower controller port.',
					'Players scan their own "Striking link" code under their name (hidden until the host clicks "Show QR", so links don\'t end up on stream; Copy copies the link). Players can type their own name on their phone (✎ next to their name); the host can change it by clicking the name on the dashboard. Each link carries a secret for that player, so a phone can only act as its own player and only on its turn; resetting the set makes new links. The phone keeps the screen on (HTTPS links) and reconnects by itself after being locked.',
					'Game 1: characters double blind on the phones, then rock-paper-scissors (30s, random pick on timeout); the RPS winner chooses to strike first or second; the 5 starters are struck 1-2-1 and the last one is played.',
					'Overlay: "Player 1 pick, as an icon" and "Player 2 pick, as an icon" show each pick as a hand, hidden until both have picked (a ✓ shows who is ready), then a short shuffle lands on the pick. Upload your own rock / paper / scissors images in the element\'s settings → Content.',
					'Game 2+: the previous winner bans 1 stage (no ban in Bo5), the loser picks (not a stage they already won on, DSR, unless both players agree on their phones), then the winner picks a character, then the loser. While a game is played the phones show a small live view (stocks, percent, timer).',
					'Results: the set\'s games list (dashboard → Edit games) is the one source. Slippi games of the set\'s players (never ranked/unranked) come in automatically; the host can add a game by hand (characters, stage, winner, stocks left) or from one of the latest replays, delete/reorder games, and change a game\'s winner with a required note (stored as resultOverride: forfeit, DQ, LRAS by mistake…; winner none = doesn\'t count). Score, overlays and the striking state (score, DSR, next step) all follow that list. Under Stage striking on the dashboard: Report result… (adds the running game, prefilled), Cancel game (doesn\'t count, replay it), Undo / Restart step / Pause striking (devices can\'t act; the host still can), End match. The old /set page opens the dashboard. A set left idle for 3 hours ends on startup.',
				],
			},
			{
				type: 'list',
				text: 'Scenes:',
				items: [
					'Starting a set shows the Stage striking scene. After each game the normal Post game scene shows; the first striking action (a character pick, RPS, a ban or pick) switches back to Stage striking. A running game is never interrupted.',
					'Overlays without a Stage striking scene simply keep showing their Menu content.',
				],
			},
			{
				type: 'paragraph',
				text: 'Doubles: choose Doubles on the dashboard (Auto follows the game being played), then Start set. One phone per team, with its own striking link; team names come from the dashboard. As in the rules, a team picks for both its players: the phone shows each teammate (tag, else "Port N") and Confirm sends both characters: blind in game 1, winning team first in game 2+. Game results count for the team. Doubles stages: starters Battlefield, Dream Land, Final Destination, Pokémon Stadium, Yoshi\'s Story; no counterpicks (Fountain of Dreams is not legal). Start set asks for both team names and each player\'s tag (team names left empty: "Tag & Tag" when both have a tag, else Team 1 / Team 2). Sides the wrong way round? Tournament dashboard → "Fix set…" → "Swap sides" (or "Swap its players" inside a team): names, score and overlays follow, and each phone keeps its link but now plays the other side.',
			},
			{
				type: 'paragraph',
				text: 'Stages: starters Fountain of Dreams, Yoshi\'s Story, Dream Land, Battlefield, Final Destination; counterpick Pokémon Stadium. The demo overlay "Stage Striking" shows all six from plain stage-image elements plus coloured layers driven by the per-stage conditions (grey = locked/counterpick in game 1, yellow = struck or banned, red = DSR, green outline = picked), with a caption per phase. Copy it and restyle anything.',
			},
		],
	},
];
