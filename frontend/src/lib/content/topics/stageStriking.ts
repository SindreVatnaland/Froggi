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
					'Only the host (the Froggi app, or a browser with the host password) starts a set: Stream → Tournament dashboard → "Start set": names, Best of 3 or 5, the round ("Winners Final", shown by the overlay element "Round"), and whether players may agree to replay a stage DSR blocks (on by default). Sets of a start.gg tournament are started from its box on the dashboard instead (topic startgg).',
					'One QR code for the setup, in the middle of the dashboard ("QR code for both phones", hidden until the host clicks it, so it doesn\'t end up on stream): both players scan it and tap their name. It stays the same for the next sets (with Tailscale also after a restart), so it can be printed, shown on a tablet or sent ("Copy link" under it); the phones ask again who they are when the next set starts. "Fix set…" → "New QR code" makes a new one, and the old one stops working. For players far away: "Copy striking link" under each name is that player\'s own link.',
					'Players can type their own name on their phone (✎ next to their name); the host can change it by clicking the name on the dashboard. A phone can only act as its own player and only on its turn; when others play the next set, it gets no further. The phone keeps the screen on (HTTPS links) and reconnects by itself after being locked.',
					'Who sits where: Froggi counts by controller port, a set by names. It compares Slippi\'s names (online) or the characters picked on the phones (at one setup) with the game, and turns names and phones around by itself when they sit the other way; a game stays with the port that won it. Wrong anyway? Click a name → "Swap" → "Save".',
					'Game 1: characters double blind on the phones, then rock-paper-scissors (30s, random pick on timeout); the RPS winner chooses to strike first or second; the 5 starters are struck 1-2-1 and the last one is played.',
					'Overlay: "Player 1 pick, as an icon" and "Player 2 pick, as an icon" show each pick as a hand, hidden until both have picked (a ✓ shows who is ready), then a short shuffle lands on the pick. Upload your own rock / paper / scissors images in the element\'s settings → Content.',
					'Game 2+: the previous winner bans 1 stage (no ban in Bo5), the loser picks (not a stage they already won on, DSR, unless both players agree on their phones), then the winner picks a character, then the loser. While a game is played the phones show a small live view (stocks, percent, timer).',
					'Results: the set\'s games list (dashboard → Edit games) is the one source. Slippi games come in automatically, never ranked/unranked: online only those of the set\'s players, at one setup every game (delete a friendly played in between). The host can add a game by hand (characters, stage, winner, stocks left) or from one of the latest replays, delete/reorder games, and change a game\'s winner with a required note (stored as resultOverride: forfeit, DQ, LRAS by mistake…; winner none = doesn\'t count). Score, overlays and the striking state (score, DSR, next step) all follow that list. Under Stage striking on the dashboard: Report result… (adds the running game, prefilled), Cancel game (doesn\'t count, replay it), Undo / Restart step / Pause striking (devices can\'t act; the host still can), End match. The old /set page opens the dashboard. A set left idle for 3 hours ends on startup.',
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
	{
		id: 'startgg',
		title: 'start.gg: sets and results by themselves',
		category: 'app',
		summary: 'Connect start.gg on the Tournament dashboard: the next sets show up with names, round and best of, one click starts them, and every game goes to the bracket as it ends.',
		blocks: [
			{
				type: 'list',
				text: 'Connect (once, in the Froggi app):',
				items: [
					'Stream → Tournament dashboard → Connectivity → start.gg → "Connect". The dialog links to start.gg\'s developer settings: make a token there, copy it and paste it into Froggi. It works for a year.',
					'The token is like a password for that start.gg account. It stays encrypted on this computer, and no phone, viewer or AI ever gets it. Never ask for it in the chat.',
					'Whoever connects needs the right to report sets in the tournament. A box "start.gg" appears on the dashboard: choose the tournament (the ones the account runs; "Another one…" takes an address, for helpers), then the station or stream this setup plays, or "All sets".',
				],
			},
			{
				type: 'list',
				text: 'Play:',
				items: [
					'The box lists the next sets, called ones first (a stream: in the order of its queue). "Start" fills in the names, the round and best of 3 or 5 (two buttons when start.gg doesn\'t say), starts stage striking and marks the set as started on start.gg. It works the same on a phone with the host password.',
					'The players scan the setup\'s QR code and tap their name. For the next set the same phones ask again by themselves.',
					'Every finished game goes out at once: winner, stage, characters and stocks left. Add, change or delete a game in Edit games, and start.gg gets the new list.',
					'"Who won game 1?" appears when neither Slippi\'s names nor the characters picked on the phones tell who sits on which port. No game is sent before the answer.',
					'When the set is over, "Send result" moves the bracket on. It waits for that click, because it can\'t be taken back from Froggi. Somebody didn\'t come or gave up: "End match", choose the winner, then "Send as DQ" or "Send result". "Close without sending" leaves the set open on start.gg.',
				],
			},
			{
				type: 'list',
				text: 'Good to know:',
				items: [
					'Singles and doubles of Melee events. One Froggi runs one set at a time: a second setup needs its own Froggi, with its own station.',
					'start.gg lets no other app write to players. Instead: print the setup\'s QR code, or pin its link ("Copy link" under the code) in the tournament\'s Discord. With Tailscale it stays the same.',
					'New sets are looked for every 10 seconds while the dashboard is open on some device. Does start.gg not answer, games and results wait and go out by themselves.',
					'Did somebody already end the set on start.gg, Froggi stops sending and never overwrites another result.',
					'get_app_status → startgg shows what is connected, the next sets and what was sent. Starting sets and sending results is up to the host, there is no tool for it.',
				],
			},
		],
	},
];
