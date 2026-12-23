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
					'Only the host (the Froggi app, or a browser with the host password) starts a set: Stream → Tournament dashboard → "Start set": names, Best of 3 or 5 (can be changed under the names at any time), the round ("Winners Final", shown by the overlay element "Round"), and whether players may agree to replay a stage DSR blocks (on by default). Sets of a start.gg tournament are started from its box on the dashboard instead (topic startgg).',
					'One QR code for the setup, in the middle of the dashboard ("QR code for both phones", hidden until the host clicks it, so it doesn\'t end up on stream): both players scan it and tap their name. It stays the same for the next sets (with Tailscale also after a restart), so it can be printed, shown on a tablet or sent to players far away ("Copy link" under it); the phones ask again who they are when the next set starts. "Fix set…" → "New QR code" makes a new one, and the old one stops working.',
					'Players can type their own name on their phone (✎ next to their name); the host can change it by clicking the name on the dashboard. A phone can only act as its own player and only on its turn; when others play the next set, it gets no further. The phone keeps the screen on (HTTPS links) and reconnects by itself after being locked.',
					'Who sits where: every game remembers who was Player 1 and 2, so a result stays with its person, also when somebody takes another port later. Whoever plays the next set too keeps their side. Froggi compares Slippi\'s names (online) or the characters picked on the phones (at one setup) with the set\'s names, and turns names and phones around by itself when they sit the other way. Wrong anyway? Click a name → "Swap" → "Save": said while they play or later, it holds for the whole set.',
					'Game 1: characters double blind on the phones, then rock-paper-scissors (30s, random pick on timeout); the RPS winner chooses to strike first or second; the 5 starters are struck 1-2-1 and the last one is played.',
					'Overlay: "Player 1 pick, as an icon" and "Player 2 pick, as an icon" show each pick as a hand, hidden until both have picked (a ✓ shows who is ready), then a short shuffle lands on the pick. Upload your own rock / paper / scissors images in the element\'s settings → Content.',
					'Game 2+: the previous winner bans 1 stage (no ban in Bo5), the loser picks (not a stage they already won on, DSR, unless both players agree on their phones), then the winner picks a character, then the loser. While a game is played the phones show a small live view (stocks, percent, timer).',
					'Results: the set\'s games list (dashboard → Edit games) is the one source. Slippi games come in automatically, never ranked/unranked: online only those of the set\'s players, at one setup every game while the set runs (delete a friendly played in between). The set has a list of its own: another match in between is counted by itself (the dashboard says "Another match is on stream"), and the set goes on with its next game. The host can add a game by hand (characters, stage, winner, stocks left) or from one of the latest replays, delete/reorder games, and change a game\'s winner with a required note (stored as resultOverride: forfeit, DQ, LRAS by mistake…; winner none = doesn\'t count). Score, overlays and the striking state (score, DSR, next step) all follow that list. Under Stage striking on the dashboard: Report result… (adds the running game, prefilled), Cancel game (doesn\'t count, replay it), Undo / Restart step / Pause striking (devices can\'t act; the host still can), End match. The old /set page opens the dashboard. A set left idle for 3 hours ends on startup.',
				],
			},
			{
				type: 'list',
				text: 'Scenes:',
				items: [
					'Starting a set shows the Stage striking scene, unless a game is being played (online the host can start it while they play). After each game the normal Post game scene shows; the first striking action (a character pick, RPS, a ban or pick) switches back to Stage striking. A running game is never interrupted.',
					'Overlays without a Stage striking scene simply keep showing their Menu content.',
				],
			},
			{
				type: 'paragraph',
				text: 'Doubles: choose Doubles on the dashboard (Auto follows the game being played), then Start set. One phone per team: it scans the same QR code and taps the team\'s name (team names come from the dashboard). As in the rules, a team picks for both its players: the phone shows each teammate (tag, else "Port N") and Confirm sends both characters: blind in game 1, winning team first in game 2+. Game results count for the team. Doubles stages: starters Battlefield, Dream Land, Final Destination, Pokémon Stadium, Yoshi\'s Story; no counterpicks (Fountain of Dreams is not legal). Start set asks for both team names and each player\'s tag (team names left empty: "Tag & Tag" when both have a tag, else Team 1 / Team 2). Sides the wrong way round? Tournament dashboard → "Fix set…" → "Swap sides" (or "Swap its players" inside a team): names, score and overlays follow, and each phone keeps its link but now plays the other side.',
			},
			{
				type: 'paragraph',
				text: 'Stages: starters Fountain of Dreams, Yoshi\'s Story, Dream Land, Battlefield, Final Destination; counterpick Pokémon Stadium. The demo overlay "Stage Striking" shows all six from plain stage-image elements plus colored layers driven by the per-stage conditions (gray = locked/counterpick in game 1, yellow = struck or banned, red = DSR, green outline = picked), with a caption per phase. Copy it and restyle anything.',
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
					'The box lists the next sets, called ones first (a stream: in the order of its queue). "Start" fills in the names, the round and best of 3 or 5 (it asks after the click when start.gg doesn\'t say), starts stage striking and marks the set as started on start.gg. It works the same on a phone with the host password.',
					'The players scan the setup\'s QR code and tap their name. For the next set the same phones ask again by themselves.',
					'Every finished game goes out at once: winner, stage, characters and stocks left. Add, change or delete a game in Edit games, and start.gg gets the new list.',
					'"Who won game 1?" (or a later one) appears when neither Slippi\'s names nor the characters picked on the phones tell who sits on which port. No game is sent before the answer.',
					'Online tournaments: Froggi knows the two who play on this computer by the Slippi code they linked on start.gg. Their set is on top as "Playing now", or as a guess ("Playing now?") when only the name fits. "Start" works while they play: that game is game 1.',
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
	{
		id: 'startgg-overlay',
		title: 'start.gg on stream: top players, seeds, head to head',
		category: 'overlays',
		summary: 'Overlay elements and conditions that fill themselves in from the start.gg tournament on the Tournament dashboard: the top players, seeds, how often two players met and who won.',
		blocks: [
			{
				type: 'list',
				text: 'Elements (Add element → start.gg). Every name and number is its own, so they can be placed and styled freely:',
				items: [
					'Top players: name, place, sets won and lost, seed. Each shows one row: in its settings, "Row" 1 is the best. A top 8 is rows 1 to 8.',
					'The set in Froggi: the seeds, and head to head (the sets each of the two has won against the other).',
					'Their earlier sets: tournament, round and score. Row 1 is the latest.',
					'The tournament: its name, the event and the number of entrants.',
				],
			},
			{
				type: 'list',
				text: 'Conditions (an element\'s "Shown when" → start.gg), for example for a line that is only there when the two have met before:',
				items: [
					'The two have played before, the set is from start.gg, there are top players, the lower seed is ahead (during the set), it is an upset (the lower seed won the set).',
					'Flows have the same values ("More…", start.gg).',
				],
			},
			{
				type: 'paragraph',
				text: 'The demo overlay "Tournament (start.gg)" has it all: a top 8 between sets, head to head before a game, name plates during it, and the result. Duplicate it and restyle anything. start.gg wants its name where its data is shown: keep the small "start.gg", also on an overlay of your own. Everything stays empty without a tournament from start.gg, and new standings come every minute. Seeds and head to head belong to a set that was started from the start.gg box.',
			},
			{
				type: 'paragraph',
				text: 'Names on stream are the ones of the set, also for online players, as soon as Froggi knows who is who. After the set the names from Slippi are back.',
			},
		],
	},
];
