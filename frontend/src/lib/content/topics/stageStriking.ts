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
					'One QR code for both phones, in the middle of the dashboard (hidden until the host clicks it, so it doesn\'t end up on stream): both players scan it and tap their name, without a password. "Copy link" under it is the same as an address. There are two of them, to choose above the code. "On this network": both phones must be on the same network as the computer, nothing else is needed. It stays the same for every set, so it can be printed or shown on a tablet, and a phone remembers who tapped there: when that player is in the next set too, on either side, it is ready by itself. "From anywhere" is for players on another network and works at the venue too. It takes Tailscale with its public link on, or ngrok, both free: until then "Set up" is there instead of the code. With both on, "Permanent" and "Temporary" under it choose whose address the code has. It is a link for one set: it is there once the set has started and stops working when the set is over, the next one has its own. "Edit set" → "More for this set" → "New QR code" makes both new, and the old ones stop working.',
					'Players can type their own name on their phone (✎ next to their name); the host can change it by clicking the name on the dashboard. A phone can only act as its own player and only on its turn; when others play the next set, it gets no further. The phone keeps the screen on (HTTPS links). After being locked, reloaded or out of reach it is back at the same place by itself; until then it says "No connection, trying again…" and its buttons are off. Pulling the page down refreshes it. Page closed? The QR code opens it again, without a name to tap.',
					'A way back on the phones: tapped the wrong name? "Not Kite?" at the bottom goes back to "Who are you?", and so does the browser\'s back. That name is free at once and the phone forgets it. A choice already made for it stays: the right player\'s "Undo" takes it back. "Undo" is for the player\'s own last action, until the other player acts or the game starts. Not after both have chosen in rock-paper-scissors or the blind character pick: then only the host can, with Undo on the dashboard.',
					'Timer (dashboard → Stage striking → Timer: Off, 30 s, 60 s, 2 min): off by default, only the host chooses it, at any time, and it stays for the next sets. It starts over with every step and every turn, runs only while the phone of whoever has to act is connected, and stops while striking is paused. When it runs out Froggi picks at random in rock-paper-scissors; in every other step it says "Time is up" and the host decides. The overlay element "Timer" shows the same countdown and "Bans left" how many stages the player whose turn it is still strikes or bans; both show nothing otherwise.',
					'Who sits where: every game remembers who was Player 1 and 2, so a result stays with its person, also when somebody takes another port later. Whoever plays the next set too keeps their side. Froggi compares Slippi\'s names (online) or the characters picked on the phones (at one setup) with the set\'s names, and turns names and phones around by itself when they sit the other way. Wrong anyway? Click a name → "Swap" → "Save": said while they play or later, it holds for the whole set.',
					'Game 1: characters double blind on the phones (all 26, Sheik beside Zelda; who picks one and starts the game as the other is still found); as soon as both have picked, each phone shows who plays what, and keeps it beside the names. Then rock-paper-scissors (after a draw the phones say "It\'s a draw, pick again"); the RPS winner chooses to strike first or second; the 5 starters are struck 1-2-1 and the last one is played.',
					'Overlay: "Player 1 pick, as an icon" and "Player 2 pick, as an icon" show each pick as a hand, hidden until both have picked (a ✓ shows who is ready), then a short shuffle lands on the pick. After a draw the two equal hands stay for a moment, then the next round is shown, also when the players were quicker: they don\'t have to wait for it. Upload your own rock / paper / scissors images in the element\'s settings → Content.',
					'Game 2+: the previous winner bans 1 stage (no ban in Bo5), the loser picks (not a stage they already won on, DSR, unless both players agree on their phones), then the winner picks a character, then the loser. While a game is played the phones show a small live view (stocks, percent, timer).',
					'Results: the set\'s games list (dashboard → Edit set) is the one source. Slippi games come in automatically, never ranked/unranked: online only those of the set\'s players, at one setup every game while the set runs (delete a friendly played in between). The set has a list of its own: another match in between is counted by itself (the dashboard says "Another match is on stream"), and the set goes on with its next game. Games during a match of Bingo or Iron Man never count for it. The host can add a game by hand (characters, stage, winner, stocks left) or from one of the latest replays, delete/reorder games, and change a game\'s winner with a required note (stored as resultOverride: forfeit, DQ, LRAS by mistake…; winner none = doesn\'t count). Score, overlays and the striking state (score, DSR, next step) all follow that list. Under Stage striking on the dashboard: Report result (adds the running game, prefilled), Cancel game (doesn\'t count, replay it), Undo / Restart step / Pause striking (devices can\'t act; the host still can), End match. The old /set page opens the dashboard. An AI can correct all of it (get_current_set, correct_set). A set left idle for 3 hours ends on startup.',
				],
			},
			{
				type: 'list',
				text: 'Watching a set, and games that are cut short:',
				items: [
					'A game you watch through a Slippi broadcast (Slippi Launcher → Spectate) is live in Froggi like one you play: overlays, scenes, and it counts for the set on the dashboard. The connect codes tell whose game it is. A replay you open yourself still counts for nothing.',
					'Who quits loses the game, also when it stood even or nobody had lost a stock yet: the other one has the point at once, and the list of games says why ("Kite left"). The dashboard asks the host to verify it: "Who gets the point?", with the one who has it as the dark button. One press, and start.gg gets the game too. Froggi is sure who quit when Slippi got their buttons (L + R + A + Start), online and on one computer. In the first game of an online set, when it also looks like a warm-up, nobody has the point until the host says so. In doubles the same when such a game stood even.',
					'Was the connection lost, the dashboard asks "Who gets the point?": one press on the one who was still there, or "Nobody". The score, the overlays and start.gg wait for it, the next game can go on. An AI can answer too (correct_set, game_winner). Slippi doesn\'t write who lost the connection, so Froggi asks instead of guessing. It also asks when a game ended early and nobody can tell whether somebody quit or closed the game. The wrong one pressed? Edit set → "Take it back", and it asks again. In a broadcast Froggi can tell more often who quit while "Start Server" is on in the launcher (topic startgg). A short warm-up that somebody leaves counts for nobody, without a question.',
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
				text: 'Doubles: choose Doubles on the dashboard (Auto follows the game being played), then Start set. One phone per team: it scans the same QR code and taps the team\'s name (team names come from the dashboard). As in the rules, a team picks for both its players: the phone shows each teammate (tag, else "Port N") and Confirm sends both characters: blind in game 1, winning team first in game 2+. Game results count for the team. Doubles stages: starters Battlefield, Dream Land, Final Destination, Pokémon Stadium, Yoshi\'s Story; no counterpicks (Fountain of Dreams is not legal). Start set asks for both team names and each player\'s tag (team names left empty: "Tag & Tag" when both have a tag, else Team 1 / Team 2). Sides the wrong way round? Tournament dashboard → "Edit set" → "Swap sides" (inside a team: "More for this set" → "Swap its players"): names, score and overlays follow, and each phone keeps its link but now plays the other side.',
			},
			{
				type: 'paragraph',
				text: 'Stages: starters Fountain of Dreams, Yoshi\'s Story, Dream Land, Battlefield, Final Destination; counterpick Pokémon Stadium. The demo overlay "Stage striking" shows it all: whoever has to act stands on yellow with what they do and how many stages they still strike or ban, the six stages with what is struck, banned or already won, the picked one big, and both characters. Copy it and restyle anything.',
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
					'Stream → Tournament dashboard → Connectivity → start.gg → "Connect". On start.gg: your picture at the bottom left, Developer Settings, Personal Access Tokens, "Create new token", a name like "Froggi", Save. Copy the token (start.gg shows it only once) and paste it into Froggi. It works for a year.',
					'The token is like a password for that start.gg account. It stays encrypted on this computer, and no phone, viewer or AI ever gets it. Never ask for it in the chat.',
					'Whoever connects needs the right to report sets in the tournament. A box "start.gg" appears on the dashboard: choose the tournament (the ones the account runs, also before they are published; "Another tournament" takes an address, for helpers), then the station or stream this setup plays, or "All sets".',
				],
			},
			{
				type: 'list',
				text: 'Play:',
				items: [
					'The box lists the next sets, called ones first (a stream: in the order of its queue). "Start" fills in the names, the round and best of 3 or 5 (it asks after the click when start.gg doesn\'t say), starts stage striking and marks the set as started on start.gg. It works the same on a phone with the host password. An online bracket has to be started on start.gg first, and start.gg lets no app do that: Froggi says so, "Open start.gg" opens the page of that very bracket (there: "Start Bracket"), and Froggi goes on by itself.',
					'The players scan the QR code and tap their name. On the same Wi-Fi the phone of a player who stays is ready by itself for the next set, the others ask who plays. Players far away get a new link for each set.',
					'Every finished game goes out at once: winner, stage, characters and stocks left. Add, change or delete a game in Edit set, and start.gg gets the new list.',
					'"Fox won game 1. Who played Fox?" (or a later game; when both play the same character "Who won game 1?"): Froggi knows which character won, not who played it. Usually it finds out by itself: online by the Slippi code linked on start.gg or the same name on Slippi (one of the two players is enough), at one setup by the characters both picked on their phones, when they also found the stage there. It asks when that doesn\'t tell: they went on without their phones, somebody played another character, or both play the same one. Two who tapped each other\'s name go back and tap their own: what they picked goes along. One answer is enough for the whole set, and no game is sent before it.',
					'Online tournaments: Froggi knows the two who play on this computer by the Slippi code they linked on start.gg. Their set is on top as "Playing now", or as a guess ("Playing now?") when only the name fits. "Start" works while they play: that game is game 1.',
					'Streaming others in an online tournament: open the Slippi Launcher on this computer, go to Spectate and press "Start Server" (Remote Control Server). A player lets you watch from the Spectate page of their own launcher, with your Spectator ID. Matches whose player broadcasts to you are marked "Broadcasting", and "Start" opens that broadcast in Dolphin. Nobody there yet? "Waiting for a broadcast from Nova or Kite", and it opens by itself when it comes. The next match uses the same window. Close that window and it stays closed: "Open again". The launcher lets in one program at a time.',
					'When the set is over, "Send result" moves the bracket on. It waits for that click, because everybody sees it. Somebody gave up: "End match", choose the winner, then "Send as DQ" or "Send result". "Close without sending" leaves the set open on start.gg.',
					'A flow can wait for that moment, or for a match that is called, started or corrected: the When card "start.gg" (Stream → Automation → Flows, topic "automation-flows"). The example "Post the result on Discord" sends it to your channel, with a picture of your overlay while it shows that result.',
				],
			},
			{
				type: 'list',
				text: 'Correct a result, by hand in the start.gg box or with an AI:',
				items: [
					'A wrong result: "Correct result" on the match under "Finished matches", or on the set that was just sent. Choose who won and the games, or "Nobody yet" to open the match again.',
					'Somebody didn\'t come: "DQ a player" on their match, also before it starts.',
					'An AI does the same: "Kite didn\'t show up, DQ them", "Game 2 was won by Nova". get_current_set shows the set and the matches. correct_set changes the set in Froggi (games, names, best of, the winner). correct_startgg_result changes start.gg: Froggi shows what will be sent, and it goes out when the person clicks "Send to start.gg". Both need "Allow edits".',
					'Is a game wrong and the result sent already? Correct the game first, then the result on start.gg.',
					'start.gg keeps a result when the next match has started already. Open that one again first: "Correct result", "Nobody yet", or reset it on start.gg.',
					'"Not on start.gg yet. The match is open there": the old result is gone and the new one was refused. "Try again" sends it, "Leave it open" stops.',
				],
			},
			{
				type: 'list',
				text: 'Good to know:',
				items: [
					'Singles and doubles of Melee events. One Froggi runs one set at a time: a second setup needs its own Froggi, with its own station.',
					'start.gg lets no other app write to players. Instead: print the setup\'s QR code ("On this network", for phones on the same Wi-Fi), or let a flow post the link of every set, with both names and the round: Automation → Flows → Examples, "Post the players\' link on Discord" (automation-flows). It stops working when the set is over. Its address opens the rest of your Froggi too, so use a channel you trust (public-link).',
					'While the dashboard is open on some device Froggi looks every 10 seconds: for new sets, and while a set is played what start.gg says about it, so a result or a DQ entered there shows up within seconds. With the dashboard closed the running set is looked at every 30 seconds, or still every 10 when a flow waits for it, and for a while after start.gg asked for a break every 30. Does start.gg not answer, games and results wait and go out by themselves.',
					'Did somebody already end the set on start.gg, Froggi stops sending and keeps that result. "Correct result" changes it.',
					'get_app_status → startgg shows what is connected, the next sets and what was sent. Starting a set and "Send result" are up to the host, there is no tool for them.',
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
					'Top players: name, place, sets won and lost, seed. Each shows one row: in its settings, "Row" 1 is the best.',
					'The set in Froggi: the seeds, and head to head (the sets each of the two has won against the other).',
					'Their earlier sets: tournament, round and score. Row 1 is the latest.',
					'The tournament: its name, the event and the number of entrants.',
				],
			},
			{
				type: 'list',
				text: 'Conditions (an element\'s "Shown when" → start.gg), for example for a line that is only there when the two have met before:',
				items: [
					'The two have played before, the set is from start.gg, there are top players, its row is filled, somebody has won the event, the lower seed is ahead (during the set), it is an upset (the lower seed won the set).',
					'Flows have the same values ("Search all values", start.gg).',
				],
			},
			{
				type: 'list',
				text: 'A top 8, a top 16, or any number up to 32:',
				items: [
					'The demo overlay "Top 8 (start.gg)" shows the standings over the whole picture before the finals, between sets and during stage striking, and nothing while they play. The lines come in one after another, first place is yellow.',
					'For another number: duplicate it, click any line, and under Content change "Rows" and "Columns". 16 rows in 2 columns is a top 16. Froggi copies the last line or removes lines, and the list keeps its place. Each scene has its own list. One Undo takes it back.',
					'It works on any overlay: make one line (a name, a place, a box behind them), then set "Rows". Everything with the same "Row" is one line.',
					'A box or a word of your own in a line: "Shown when" → start.gg → "Its row is filled", and the line\'s "Row" under Content. With five players in a top 8 there are five boxes.',
					'How fast the lines follow each other: nothing selected, Animations, "Between layers and rows".',
				],
			},
			{
				type: 'paragraph',
				text: 'The demo overlay "Tournament (start.gg)" has it all: a top 8 between sets, head to head before a game, names, seeds, score and characters in the columns beside the 4:3 or 73:60 game, and the result. Duplicate it and restyle anything. start.gg wants its name where its data is shown: keep the small "start.gg", also on an overlay of your own. Everything stays empty without a tournament from start.gg, and new standings come every minute. Before the tournament is published, the places are there, but not the sets won and lost. Seeds and head to head belong to a set that was started from the start.gg box.',
			},
			{
				type: 'paragraph',
				text: 'Names on stream are the ones of the set, also for online players, as soon as Froggi knows who is who. After the set the names from Slippi are back.',
			},
		],
	},
];
