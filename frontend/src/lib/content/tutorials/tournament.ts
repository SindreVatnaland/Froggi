import type { Tutorial } from './types';

export const tournamentTutorial: Tutorial = {
	id: 'tournament',
	title: 'Run a tournament',
	description: 'Stage striking on phones, automatic results, and a stream that runs itself. Singles and doubles.',
	icon: 'Trophy',
	path: '/set/tutorial',
	pages: [
		{
			title: 'Players strike on their phones',
			blocks: [
				{ type: 'text', text: 'Froggi runs your Melee sets by the tournament rules, **at a venue or online**. Setup takes seconds: the players **scan a QR code**, tap their name, and their phones are ready for striking.' },
				{ type: 'text', text: 'On the phone they pick **characters**, play **rock-paper-scissors**, **strike** and **ban stages** and **counterpick**. It shows whose turn it is, so the order always follows the rules.' },
				{ type: 'image', src: '/image/tutorial/tournament/phone-striking.jpg', caption: 'A player\'s phone during striking: struck stages crossed out, and how many they still strike.' },
			],
		},
		{
			title: 'Your stream follows along',
			blocks: [
				{ type: 'text', text: 'Viewers see the striking live: which stages are left and whose turn it is. When a game ends, **the result counts itself** from Slippi.' },
				{ type: 'image', src: '/image/tutorial/tournament/overlay-striking.jpg', caption: 'The Stage striking demo overlay on stream.' },
				{ type: 'text', text: 'With OBS connected, OBS switches scenes on its own too: striking between games, the game during a game, your camera after.' },
			],
		},
		{
			title: 'You stay in control',
			blocks: [
				{ type: 'text', text: 'The **Tournament dashboard** shows the set as it happens. Act for a player, undo, restart a step or pause the phones, and fix the score whenever you need to.' },
				{ type: 'image', src: '/image/tutorial/tournament/dashboard-striking.jpg', caption: 'Stage striking on the dashboard: click a stage to act for whoever\'s turn it is.' },
				{ type: 'text', text: 'It works from your phone too: walk around the venue with the set and your OBS scenes in your hand.' },
				{ type: 'image', src: '/image/tutorial/tournament/phone-dashboard.jpg', caption: 'The dashboard on a phone.' },
			],
		},
		{
			title: 'What you need',
			blocks: [
				{ type: 'list', items: ['**Froggi** on the PC that plays or spectates the games (Slippi Dolphin)', 'A phone or any browser per player (per team in doubles)', 'For online sets: **ngrok** or **Tailscale** (next page)', 'Optional: your tournament on **start.gg**', 'Optional: OBS connected, and an overlay with a Stage striking scene. The **Stage striking** demo overlay is ready to use'] },
				{ type: 'text', text: 'Now let\'s set it up.' },
			],
		},
		{
			title: 'One QR code for both phones',
			blocks: [
				{ type: 'text', text: 'Both players scan **the same QR code** on the dashboard and tap their name. Each phone acts for that player (or team) only, and only on their turn.' },
				{ type: 'list', items: ['**On this network**: for phones on the same Wi-Fi as your PC. The code stays the same for every set, so you can **print it**, and a phone remembers its player.', '**From anywhere**: for players far away, and it works at the venue too. A link for one set: it stops working **when the set is over**, and the next set has its own.', 'From anywhere takes **Tailscale** (recommended) with its **Public link**, or **ngrok** with the **Online** switch on the dashboard. Both are free, and **Set up** there shows the way.'] },
				{ type: 'text', text: 'The QR code stays **hidden until you click it**, so it doesn\'t end up on stream. A player far away? Send them **Copy link** under the code. Its address opens your Froggi, so only to people you trust.' },
			],
		},
		{
			title: 'Start a set',
			blocks: [
				{ type: 'list', ordered: true, items: ['Open **Stream** → **Tournament dashboard**. Pick **Singles** or **Doubles** (Auto follows the game being played).', 'Click **Start set** at the top: the names (empty = the players\' Slippi tags), **Best of 3** or **Best of 5**, the round, and whether players may agree to replay a stage DSR blocks.', 'Players scan the **QR code** and tap their name. They can type their own name on their phone (✎), and you can change it on the dashboard.'] },
				{ type: 'text', text: 'Froggi switches your overlay to the **Stage striking** scene.' },
			],
		},
		{
			title: 'Sets from start.gg',
			blocks: [
				{ type: 'text', text: 'Is your tournament on **start.gg**? Then the next sets are already there, and the results go back by themselves.' },
				{ type: 'list', ordered: true, items: ['On the dashboard under **Connectivity**, press **Connect** beside start.gg and follow the steps.', 'Choose your tournament, then the **station** or **stream** this setup plays.', 'Press **Start** beside a set: names, round and best of are filled in, and start.gg shows it as started. **Best of 3 or 5** can be changed under the names at any time.'] },
				{ type: 'image', src: '/image/tutorial/tournament/startgg.jpg', caption: 'The next sets of a station on the dashboard.' },
				{ type: 'text', text: 'Every game goes to the bracket as it ends. When the set is over, press **Send result**, and the bracket moves on. Somebody didn\'t come? **DQ a player** beside the match. A wrong result? **Correct result** under **Finished matches**.' },
			],
		},
		{
			title: 'The rules on the phones',
			blocks: [
				{ type: 'heading', text: 'Game 1' },
				{ type: 'list', ordered: true, items: ['**Characters**, double blind: both pick at the same time without seeing each other.', '**Rock, paper, scissors**: ties go again.', 'The RPS winner chooses to **strike first or second**, then the starters are struck **1, 2, 1**. The last stage is played.'] },
				{ type: 'heading', text: 'Game 2 and later' },
				{ type: 'list', ordered: true, items: ['The winner **bans** a stage (no ban in a best of 5).', 'The loser **picks** the stage: not one they already won on (**DSR**), unless both agree on their phones.', 'The winner picks a character, then the loser.'] },
				{ type: 'heading', text: 'Something went wrong?' },
				{ type: 'list', items: ['Tapped the wrong name? **Not Kite?** at the bottom, or simply go back.', '**Undo** takes back your last choice, until the other player acts.', 'Lost the connection? The phone comes back to the same place by itself. **Pull the page down** to refresh it.'] },
				{ type: 'note', text: '**Doubles:** each team\'s phone picks for **both** teammates and confirms them together. Doubles stages: Battlefield, Dream Land, Final Destination, Pokémon Stadium, Yoshi\'s Story.' },
			],
		},
		{
			title: 'During the set',
			blocks: [
				{ type: 'text', text: '**Results come in by themselves**: when a Slippi game ends, Froggi counts the winner and the phones move on. Online only the set\'s players count, and never ranked or unranked games.' },
				{ type: 'list', items: ['**The set** at the top: the names, the score, the QR code for the phones and the set\'s games. **Edit set**, under the score, changes all of it: the names, the sides, and every game. **Edit** a game to change who won it, with a short reason (forfeit, DQ, LRAS by mistake), **Delete** it, or **add** one by hand (characters, stage, winner, stocks left) or from a replay. The score, your overlays and the striking all follow it.', '**Stage striking**: who is connected, what has happened and the stages. Click a stage to act for whoever\'s turn it is; **Undo**, **Restart step**, **Pause striking**. **Timer** gives players 30 seconds to 2 minutes for each step. While a game runs: **Report result** (adds the game to the list, prefilled) or **Cancel game** (doesn\'t count, play it again). **End match** ends the set, and **Close set** puts it away.', '**Edit set**, then **More for this set**: Froggi was closed or Slippi started a new session? Load the set\'s earlier games from your latest replays; in doubles, fix who is on which color and port.'] },
				{ type: 'note', text: 'A disconnect that starts a new Slippi session simply continues the set, and a ranked match in between doesn\'t touch it.' },
			],
		},
		{
			title: 'Run it from your phone',
			blocks: [
				{ type: 'list', ordered: true, items: ['Click the **phone icon** in Froggi\'s sidebar.', 'Choose **On this network** for the venue Wi-Fi, or **From anywhere** (Tailscale or ngrok). With both on, choose **Permanent** or **Temporary** too.', 'Scan the QR. The first time you control something, your phone asks for the host password (on this PC: Settings → Host password) and checks it.'] },
				{ type: 'note', text: 'This code is for you: it opens your control panel. The players get the one on the **Tournament dashboard**.' },
			],
		},
		{
			title: 'What\'s next',
			blocks: [
				{ type: 'text', text: 'That\'s everything you need to run sets. When you want more:' },
				{ type: 'list', items: ['[**Flows**](/obs/tutorial/flows): "when this happens, and this is true, do that". Flash your Hue / Homey / Home Assistant lights when a player is on their last stock, or switch OBS to the Game scene when a game starts and a camera scene when it ends.', '[**Webhooks**](/obs/tutorial/webhook): send every set event (games, results, strikes) to your own server or a Discord bot.', '[**Remote control OBS**](/obs/tutorial/remote-obs): scenes that switch by themselves and a combo that saves a replay clip.', '[**AI assistant**](/obs/tutorial/ai-assistant): ask Claude to build your striking overlay or a flow for you.'] },
			],
		},
	],
};
