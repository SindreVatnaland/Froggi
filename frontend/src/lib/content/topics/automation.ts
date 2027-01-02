import type { ContentTopic } from '../types';

export const automationTopics: ContentTopic[] = [
	{
		id: 'automation-overview',
		title: 'Automating OBS from Froggi',
		category: 'automation',
		summary: 'Two ways to trigger OBS actions automatically: a physical controller button combo, or a Froggi game-state change (e.g. the game ending).',
		blocks: [
			{
				type: 'list',
				text: 'Two trigger types:',
				items: [
					'Controller combo: hold a set of buttons on your GameCube controller (e.g. L+R+Start) to fire an OBS action instantly',
					'Game-state trigger: an OBS action fires automatically when Froggi\'s tracked game state reaches a given scene (Waiting, Menu, In game, Post game, Post set, Rank change, Stage striking)',
				],
			},
			{
				type: 'paragraph',
				text: 'Both map to the same set of OBS actions: switch the current program scene, save the replay buffer, set an input\'s volume, or toggle a scene item\'s visibility. "Switch OBS scene to Menu when the game ends" is a game-state trigger on the Post game scene; "switch to my Game scene when I press L+R+Start" is a controller combo.',
			},
			{
				type: 'note',
				text: 'Each trigger type can be checked for existing bindings before adding a new one, so you don\'t accidentally rebind a combo or double up a trigger on the same scene.',
			},
		],
	},
	{
		id: 'tournament-automation',
		title: 'Tournament & stream automation (lights, scene switching, other devices)',
		category: 'automation',
		summary: 'What Froggi can automate today and how: OBS scenes follow the game, lights/devices follow webhooks, OBS on another PC is reachable by IP. Anything beyond that is a feature request.',
		blocks: [
			{
				type: 'list',
				text: 'Built in:',
				items: [
					'OBS scene switching from game state: Stream → Automation → Scene commands, with a switch there ("Switch scenes by themselves") and on the Tournament dashboard ("Scene switching"). Each command runs in Both, Singles or Doubles (one for Singles or Doubles takes the place of one for Both).',
					'Flows (Stream → Automation → Flows): When / And / Then automations with POST and OBS actions; see "automation-flows".',
					'OBS on another computer: Stream → OBS connection → enter that PC\'s IP address, port (4455) and password; Froggi controls it over the network (both on the same LAN, or reachable via Tailscale).',
					'Lights / smart home (Homey, Home Assistant, Node-RED, Streamer.bot): webhooks for game start/end, percent, stock loss, set score, stage striking phase. Example: tournament stage lighting goes "match" on GameStart, flashes on StockChange, resets on GameEnd. Use get_webhook_reference for exact payloads.',
					'Another app reacting live: the WebSocket stream (ws://<host>:3100) carries every event with no auth for read-only listeners.',
				],
			},
			{
				type: 'note',
				text: 'Not built yet: driving SEVERAL OBS instances at once, flow conditions beyond the basic set, and per-setup automation across multiple Froggi installs in a tournament. Explain the workaround first (a flow that POSTs to Home Assistant/Node-RED which calls each OBS), then offer to ask Froggi\'s developer for it (feature-requests).',
			},
		],
	},
	{
		id: 'scene-switching',
		title: 'How Froggi picks the scene (Scene switching flow)',
		category: 'automation',
		summary: 'Scenes (what overlays show: Waiting, Menu, In game, Post game, Post set, Rank change, Stage striking) are switched only by flows. Froggi comes with a "Scene switching" flow with the default rules, turned on. Edit it to change them.',
		blocks: [
			{
				type: 'list',
				text: 'The default rules (the "Scene switching" flow, Stream → Automation → Flows):',
				items: [
					'Dolphin connects → Menu; disconnects → Waiting. A game starts → In game.',
					'A game ends: set decided + ranked → Rank change (Post set after 30 s if no new rank comes); set decided → Post set (150 s, then Menu); during a stage striking set → Post game for 15 s, then Stage striking (only if Post game is still showing); otherwise → Post game (150 s, then Menu).',
					'Rank changes (the new rank arrived) → Rank change, 8 s later Post set, then Menu. A set starts on the dashboard, or a player makes a stage striking choice on their phone (RPS, character, strike, ban, pick) → Stage striking (never over a running game, or during a match of Bingo or Iron Man).',
				],
			},
			{
				type: 'list',
				text: 'What data each scene has, and why the default rules are what they are (keep this in mind when editing the flow):',
				items: [
					'Waiting: no Dolphin connection, so no game data at all, only saved data (rank, session, set score, overlays\' static content).',
					'Menu: Dolphin connected but no game running, so there are no live frames (percent, stocks, positions, controller inputs are empty). Rank, session and the last game\'s stats are still available.',
					'In game: the only scene with live frame data (percent, stocks, combos, controller inputs, live fight stats). Live frames are cleared when the game ends, so live elements are empty in every other scene. That is why nothing should switch away from In game while a game runs (striking choices never do).',
					'Post game: the game\'s stats are read from the replay file after the game ends. They appear about 1 to 3 s later and need the replay to be found (the replay folder set in Slippi Launcher). Until then the previous game\'s stats are shown. They stay available until the next game ends.',
					'Post set: set totals across the set\'s games; meaningful once the set is decided (state.set.isComplete).',
					'Rank change: ranked games only, with your connect code set. The new rank comes from Slippi\'s servers (a few seconds; a predicted rating is shown first when available). Showing it outside ranked sets has no data.',
					'Stage striking: needs a set started on the dashboard (stage striking state); without one it is empty.',
					'Timers in the defaults: 15 s of Post game between games of a set (time to read the stats before striking), 150 s before Post game / Post set fall back to Menu (stale stats should not stay up forever), 8 s of Rank change before Post set.',
				],
			},
			{
				type: 'paragraph',
				text: 'The flow must be on for scenes to change by themselves. If no flow switches scenes, the Flows page says how many problems there are: "See them" opens Flow problems, where "Restore Froggi\'s own scene flow" brings it back (also after deleting it). On the Flows page, Examples → "Scene switching" → Use gives a copy to work from. Picking a scene by hand always works (the scene bar under the Overlays page; the tabs in the overlay editor only change what you edit, the stream stays as it is), and any flow can switch scenes with "Set Froggi scene". Timer cards wait, then continue; "Cancel timer" stops one by its name (the scene flow\'s timer is named "scene", so a new game or set cancels a pending switch). Note cards hold text and never run.',
			},
		],
	},
	{
		id: 'highlights',
		title: 'Highlights: the best moments on stream',
		category: 'automation',
		summary: 'Froggi picks the best moments of each game, set and day and plays them on stream, as video clips or redrawn from the replay.',
		blocks: [
			{
				type: 'list',
				text: 'How it works:',
				items: [
					'The "Highlights" flow (Stream → Automation → Flows) is on from the start and scores every punish: kills count most, plus damage, speed, how much it swung the win chance and doubles multi-kills. Long chases lose points, and moments against CPUs or idle opponents are skipped.',
					'No OBS needed: a Highlight Replay element draws the best moments from the replay file: this game\'s best 5, the set\'s best 15, or the day\'s best.',
					'Video too: add the example flow "Highlights with OBS clips" and turn it on. OBS\'s replay buffer saves each moment, and a Media element plays the clips.',
					'The demo overlay "Highlights" has both in one place: OBS\'s clip, or the drawn moment when there is none. Every rule is a card in the flow. Change what counts as a highlight, or ask the AI assistant to.',
					'Your library: every highlight is kept, with who did it to whom, the stage, the points and the moves, under Stream → Highlights. The newest or the best first, by character, opponent, stage or day, KOs only, starred only. Press one to watch it: its clip, or drawn from the replay when there is no clip.',
					'On stream again: the example flow "Play the best highlights of the week" plays them from the library, and its card "Look up in my games" takes today, this week, all time or your starred ones.',
					'Room on your disk: a clip is 20 to 75 MB. At the end of the example "Highlights with OBS clips" the card "Clean up clips" puts the ones of earlier days into the computer\'s trash, but only clips this flow had OBS save, and none that has a star, is in a list, is on an overlay or is all there is of its highlight (no replay to draw it from). The highlight stays in the library and is drawn from then on. Star what you want to keep as a video, let the card keep them for more days, or remove it to keep them all. Froggi never touches a replay, a recording or any other file.',
				],
			},
		],
	},
	{
		id: 'automation-flows',
		title: 'Flows: When, And, Then',
		category: 'automation',
		summary: 'Stream → Automation → Flows: build automations on a canvas like Homey flows: when something happens in the game, and your conditions hold, then Froggi sends a web request, shows a message, controls OBS or asks your AI. The And card "Game", "Singles or doubles" limits a flow to singles or doubles.',
		blocks: [
			{
				type: 'list',
				text: 'Building blocks:',
				items: [
					'When (one or more per flow, "+ When"; any of them starts the flow). Pick what it is about first, then what happens, and for a player who it is; one line on the card says when it starts. Player (takes damage, at least a percent you choose; loses a stock; a combo reaches so many hits, while it still goes on; a combo or punish ends), Game (starts, ends), Rank (goes up, goes down, any change), Dolphin (connects, disconnects), Set (starts: "Start set" on the dashboard, or a match of Bingo or Iron Man against a friend, and "Is it a new set" is no when the same two only start over; ends: won, ended by the host or cancelled, "Was it cancelled" tells), Stage striking (a player\'s choice on their phone: a stage struck, banned or picked, a character picked…), start.gg (a match is called, started or finished, its score changes, its result is corrected, or any of these; see below), OBS (a replay is saved, the scene changes, the stream or the recording starts or stops), Froggi scene (changes), Controller (buttons held, Windows), Another app (calls), Time (repeats).',
					'start.gg: first which match, then what happens to it. "The one on the Dashboard" is the set you started in Froggi ("Also the one before it": its result can come after you started the next one, right for a post, wrong for a card that stops a recording). "My station or stream" is the place you chose on the Tournament dashboard, "All matches" the whole tournament. "Match finished" comes when you pressed "Send result" or somebody entered it there, "Result corrected" when that changes. It works with the dashboard closed too: your own match is looked at every 10 seconds, the others every 30, while the tournament is on and such a flow is turned on. What happened before Froggi looked for the first time starts nothing. The next cards get the match in words ("Nova beats Kite 2-1"), both names, the score, the round, the station or stream, the winner, and whether it was a DQ. "Match called" is for your station, stream or all matches, because a match is on the Dashboard only when it is started. Example: "Post the result on Discord".',
					'Another app: a Stream Deck, a bot, a script or a music player starts a flow. The card has its own address, and opening it starts the flow, once it is saved and on. Pick where the other app runs (this computer, this network, or anywhere with Tailscale or ngrok), press Copy and paste it there. With both on you choose: "Permanent" is Tailscale\'s address, "Temporary" is ngrok\'s, a new one each time it starts. "Try it" calls the address the way another app does, with the card\'s example, and says "It arrived" with what was sent, or why not. With the flow on this starts it, with the flow off or not saved nothing runs. The address can be opened (GET) or get JSON or a form (POST), up to 64 KB and 5 calls a second. Under "What it sends" press "Wait for a call" and let the other app call once: the card shows what it sent, and under Insert on the next cards you click the field you want, named as that app names it, like "user.name". That works while the flow is off too, and then nothing runs. Typing {{user.name}} finds it as well. Until then the card has an example, for Test, Try it and Insert, and you can write your own. One window waits at a time. Passwords, tokens and mail addresses in a call aren\'t kept in the example, and a shared flow has only its names. The address is like a password: hidden until you click it, not in an exported flow, and an AI never sees it. "New address" stops the old one. It answers "Not found" while the flow is off. The example "Show a text from another app" is a start.',
					'How other apps call "Another app", for example. Always copy the address from the card and paste it there, never into a chat. Stream Deck: the action "Website" with the address and "GET request in background" on, so no browser opens; on the same computer pick "This computer". Twitch bot on this computer, like Streamer.bot: the sub-action "Fetch URL" with the address, in an action that a chat command starts. Twitch bot on the internet, like Nightbot: a command with $(urlfetch <the address>), and "Anywhere" on the card; the chat shows what Froggi answers, {"ok":true}. Smart home, like Home Assistant: a rest_command with the address as its url, started from an automation or a button; at home "This network" is enough. iPhone: in Shortcuts the action "Get Contents of URL" with the address, then put the shortcut on the home screen or say its name to Siri. Android: an app that sends web requests from a button, like HTTP Shortcuts. A phone in the same Wi-Fi takes "This network", anywhere else "Anywhere". To send something along, like a text or a name, send JSON with POST, or write it behind the address: ?text=Hello. On the card it is then "text".',
					'Time: the flow repeats every so many seconds, minutes or hours, from 1 second to 24 hours (with an "Ask AI" card at least a minute). The card says how often that is in an hour. The flow runs a few seconds after you turn it on or start Froggi, then again and again while it is on, also when nobody plays. One run is over before the next one starts. Another time starts it over; any other change shows the next time, or at once with "Test". The example "Change the sponsor every 5 minutes" shows your pictures one after the other.',
					'And (any number, on the path): Compare values, see below. Game: singles or doubles (any teams game, offline or online), game mode (Local = offline, Direct, Teams = the Slippi online Teams mode, Unranked, Ranked). Player: stocks or percent compared to a number (Player 1/2 or You). Stage striking: the phase. OBS: its scene, whether it is live, records, or has its replay buffer on. Froggi scene: which one it is. Compare values: if one is / is not / is more than / is less than / contains another. Numbers compare as numbers, yes and no work for values that are one of them, anything else compares as text (capitals do not matter). "is" or "is not" with nothing in the last field asks whether it is empty.',
					'Then, also by what it is about: OBS, Overlay, Froggi scene, Highlights, Values, Timer, Web request, Ask AI, Look up in my games, Message. Web request: POST, GET, or "Another method" like PUT, PATCH or DELETE (URL; passwords, tokens and private addresses as secrets, see the topic "secrets"; authentication: none, a bearer token, or OAuth 2 client credentials: token URL, client ID/secret, optional scope; Froggi fetches the access token, reuses it until it expires and refreshes it on a 401; optional extra headers, with values in them too, and they override the defaults; POST body = the event that fired, a game-state snapshot, the latest payload of any webhook event, or your own text, sent as JSON (Content-Type application/json) when it is valid JSON, else plain text; "Format JSON" lays JSON out, and so does saving; a GET sends no body, so put values in the address, they are URL-encoded; "File" sends one picture, clip or recording from a card before along, as a form with the values of your JSON text as its fields, which is what a Discord webhook takes: only files that Froggi or OBS just made, at most 25 MB). OBS: switch scene, show or hide a source, set volume, save replay, start recording, stop recording ("Name of the file" can hold values, like the two names; empty: as OBS names it; never over another file; recording already, or not at all, is no error), take a picture (of what viewers see, or of one scene or source), replay buffer settings (it keeps the buffer in memory, about 45 MB per minute at 6 Mbit/s; up to 8 minutes covers a whole game; a change restarts it and what it held is lost). Froggi: set the scene, take a picture of an overlay (as it is on stream at that moment, or one scene of it, transparent around it). "Save in" on a picture card is the folder (empty: Pictures/Froggi), and "Set media" after it can show the picture on an overlay. Note cards: text only. Timer: wait N seconds, then continue with the cards after it (conditions checked then; a timer with the same name restarts it; names are shared by all flows, and a name with a value in it, like save-{{startFrame}}, gives each run its own), Cancel timer. Message: one in Froggi, or a line in Froggi\'s log file (main.log). A new And or Then card is connected to the card you have selected; drag from a card\'s right dot to another card\'s left dot to connect them yourself.',
					'Text on an overlay: the Then card "Set text" writes on the elements "Text from a flow" (under "Your own" when you add an element) with the same name: a title, a score line, a now-playing song. Values work in it. "Keep it up to date" lets the values from the game change with the game; without it the text stays as it was when the card ran. An empty text clears it, and so does a restart of Froggi. The element can have its own text for until then, and it plays its animation when the text changes.',
					'Stats that keep themselves up to date: the Then card "Look up in my games" asks your game history (Settings → Game history) and hands the numbers on as values. Pick what to look up: your win rate against a character, wins and losses today or against who you play now (singles), your win streak, your last 20 games, your best stage, your L-cancels, or your best highlights (today, this week, all time or starred: they come as a list that "Set media" and a Highlight Replay element play). "Try it" shows what it finds. For anything else your AI writes the lookup (the SQL on the card); every column becomes a value, like "Percent", and with a list name all rows are kept as a list. With "Time" before it and "Set text" after it the text on your stream keeps itself up to date: the example "Show your win rate against Falco" is just that. When it finds nothing, or no games are imported yet, the card fails: the text on stream stays as it was, the reason stands on the flow\'s page, and "Error" on the card can do something else. After "Game ends" it waits a moment, so the game that just ended counts too.',
					'What a site answers: write a name in "Save the answer as" on a web request, and the cards after it can use the answer. "Try it" sends the request and shows what came back; click a value to copy it for another card. From then on Insert has the answer as its JSON is, and you click the field you want, like "weather: current.temp", also when the flow has never run. A list in the answer works like a List card\'s, e.g. "How many in drive.files". "status code" is how it went: 200 is fine. The last good answer stays for the next runs of the flow, also while the site is down, until Froggi closes. A request that fails goes on at Error, and there the answer says why. An answer is text, at most 1 MB. A picture or a file isn\'t kept: "Set media" shows a picture by its link. The example "Show the pictures of a Google Drive folder" gets the list every 10 minutes and shows one picture after the other on the Media element named "pictures". The fade of that element leaves a short moment without a picture between two; with its animation set to None the next one takes the place at once. Everyone who has the link has to be able to see the folder, and Google wants an API key: at console.cloud.google.com make a project, turn on the Google Drive API, then Credentials, Create credentials, API key. It goes in as the secret "google_key", on the second card. A private folder needs a sign-in, which Froggi doesn\'t have.',
					'Ask AI: the Then card "Ask AI" asks the AI you picked in Froggi\'s chat one question and hands its answer on as values. You choose what the answer has: a text, a number, yes or no, or one of a list, each with a name and, if you like, what goes there. Froggi checks that the answer has exactly that. The AI knows only the question and a few rules from Froggi: nothing from your chat, no tools, and nothing is remembered, so put the values it needs into the question. The cards after it still have the game\'s values from the moment it was asked. It answers with the chat\'s model on low effort, which takes some seconds. On the card you can pick another model and more effort: high effort takes longer and uses much more, and low is usually enough. Every answer uses your own plan (or your key, or your model in OpenCode; LM Studio answers on your computer), mostly 1,000 to 2,000 tokens. The card says about how many, and Froggi asks you once, when you turn such a flow on, never while it runs. A card asks at most 30 times an hour unless you change it. The AI has to be signed in; if it isn\'t, the card goes on at Error. Examples: "Let AI comment on every game", "Let AI check messages from viewers". Ask the AI in the chat to build one for you.',
					'Stage striking (one trigger): pick "Any player choice" (a choice on a phone, or by the host for a player), "Any change, also results" (also a game reported, a set starting…) or one event (RPS, strike order, strike, ban, pick, character, agreement, other change); its values say who acted and what: stage, character, hand.',
					'Values: every When card hands values to the cards after it. Each of those cards has a dot in its own color, and so has every value that comes from it; a globe marks the ones that are always there. Point at a value: a small box says what it is, with an example and where it comes from, and its card lights up. "Takes damage" gives the player\'s name, the damage and the new percent; "loses a stock" the stocks left; "rank changes" the rank before and after. On the cards and in the fields a value is a label with its name, like "Player name" or "Player 1 percent", and Froggi fills in the real one when the flow runs. The buttons under Insert put one in where the cursor is. They stand under the card they come from, the nearest first, and "Show all" opens the rest. "What it hands on" on a card lists all its values with an example.',
					'"Search all values" under Insert opens "Insert a value": the values of the cards before, the ones all flows share ("My values" and "My stats", see the topic "shared-values"), and everything Froggi knows about the game now, in groups with a search. Player 1 and 2 (name, code, tag, character, port, stocks, percent, rank, fight stats for the game and the set), Doubles (partners and teams), Game (stage, rules, win chance), Set (score, round, the players\' link), Stage striking (whose turn, who struck, banned or picked each stage, everything in order), Bingo and Iron Man (how far each is, and the round), start.gg, Last game, Date and time (this computer\'s, like 2026-12-26 and 13:05: for a message, a text on stream, the name of a recording, or to compare, like "Time is less than 9:00"), and Froggi and OBS (the scene, whether OBS streams or records, and this computer\'s public addresses). Links are shown as hidden. The players\' link only goes where you put it in a text: whoever has it can pick for a player. Before the first game it shows example values.',
					'A whole structure as one value: in a web request, a question for your AI and a message, "Insert all" stands on the headings of "Insert a value" and in what an app sent or a site answered. It puts in all of it as JSON: everything about the game, Player 1, the set, or the "user" part of a call. In a JSON body write it without quotes: {"game": {{state}}}; inside a text it stays a text. Everything has no address of this computer and no secret in it. In a question for your AI it is about 2,000 tokens each time. A formula and a lookup take one value at a time.',
					'A value can be empty, like a percent while no game is played. Click it in a field and type what to use then under "If empty, use": the label becomes "Player 1 percent, or 0" (typed: {{state.players.1.percent ?? 0}}). Without it a message shows a dash, a JSON body has null, and a formula counts it as 0. When "Game ends" runs, the last percent and stocks are still there: to turn a light back, send a plain 0. After a Timer or a web request they are gone; a Calculate card before it keeps them. A yellow note under a field says when a value is always empty there, like a percent after "Stage striking" (no game runs then), and which When card has it.',
					'For who likes to type: every value has a key, e.g. {{playerName}}, {{state.players.1.percent}}, {{state.teams.2.stocks}}, {{state.strike.turn.name}} or {{state.strike.stages.dreamLand.isBanned}}. In a field a typed or pasted key becomes its label, and a copied label is the key again. A name works there too, like {{Player name}}; an AI writes the key. A value that no card in the flow makes is marked red, and the flow can\'t be saved with it. One that another When card makes isn\'t marked: it stays empty. One that a later card makes still has its result from the last run. In JSON a value that is text needs quotes around it: {"who": "{{playerName}}"}; the default body has the When card\'s values as "tokens".',
					'Services decide what body they accept, e.g. a Discord channel webhook needs a custom JSON body with "content": {"content": "{{playerName}} lost a stock"}; the default Froggi envelope is rejected there. Test shows the service\'s answer.',
					'Unsaved changes: Froggi keeps what you change on the canvas by itself, also half finished, after you leave the page and after a restart. The list of flows then says "Unsaved changes", and "Discard" brings back the saved flow. "Save" puts the flow in use; if something is missing, it says what, at the top of the canvas. Until then the saved flow is the one that runs.',
					'Your AI works on the flow you have open, as it is on the canvas, also before you saved it: ask it to fix what is missing, or about the card you selected. The cards it changed are marked, and the canvas moves to them when none of them is in the picture. "Undo" takes them all back, and "Save" puts them in use. A card you changed meanwhile stays yours. Passwords you typed in are never shown to it.',
					'New flows start turned off. "Test" shows how the flow goes, card by card: it starts at the When card you selected, or the first one, with example values and the live game, also while the flow is off. The card that works has a yellow ring, a finished one a green tick and its result under it (click it for all of it), a failed one a red cross and the reason. An And card says Yes or No; at a No the test stops with the reason, and "Go on anyway" goes on. A timer counts down, "Go on now" doesn\'t wait for it. "Stop" ends the test, and so does changing a card. Real runs light up the same way while the flow\'s page is open. On a phone "Test" shows a list of the results. What is sent in a test is really sent, but it keeps no result of "Calculate", saves nothing under Values and no highlight, and moves no clip to the trash. Controller combos must be held for half a second (then a 1s cooldown).',
					'"Timing" on a flow\'s page: how many times it ran since Froggi started, and its last, shortest, average and longest time. Froggi\'s own work is mostly under a millisecond; waiting (an AI, a website, OBS, a timer) stands apart, and every card shows its own time, an "Ask AI" card also the tokens an answer used, when its AI says them. "Record runs" keeps the last 20 runs until you turn it off or close Froggi: click one to see on the cards what they got and did. An AI can read the same: ask it why a flow does nothing or is slow.',
					'Highlights: the flow "Highlights" is installed turned on. It works from the replays alone and leaves OBS as it is; the example "Highlights with OBS clips" (demo-highlights) has the same cards and OBS save a video of each. It is also the reference for your own rules, built only from generic cards. "Player", "Punish ends" or "Combo ends" fires live when a punish (every hit until the opponent escapes, edgeguards and kills included) or a combo (hits while the opponent is in hitstun) ends (the same definitions as Slippi and Project Clippi), with values like hits, damage, seconds, hitsPerSecond, didKill, gameEnding, teamKills (doubles multi-kills), victimIsCpu, victimInputsPerSecond (the opponent\'s controller activity: 0 = not touching it, people playing do 4+), openingType, moves, offstage (edgeguard), the win-chance swing, startFrame / endFrame (game frames) and startTime / endTime (wall clock, ms). Self-destructs are not sequences. Calculate cards (key = formula, e.g. kill = {{didKill}} * 50: the result is {{kill}} for the cards after it and stays until a Clear values card clears it; each run keeps its own results while it waits on a timer; formulas are safe JavaScript-style expressions, never run as code, with keys as {{key}} or plain names, + − × ÷, comparisons, a ? b : c, min, max, clamp, round) score each rule, a depth card makes later moments count a bit more (up to +20 % for the last stocks of a game, +10 % for the last game of a set: gameStocksLeft / gameStocksTotal and state.match.gameNumber / bestOf), and a total adds them up. List cards keep lists of items (objects with fields, plus "added" = when): add an item, add all of another list, sort / keep where / set a field with a formula per item ({{item.score}}), keep the first N (a number or a formula), keep the first N per field value (e.g. 3 per game), shuffle; formulas read lists with count, sum, avg, lowest, highest, find; single items by position: {{list.1.score}}, {{list.first.score}}, {{list[-1].score}}, or by a key: {{list[i].file}} with {{i}} counted up by a Calculate card (0 = the first). Lists and values are kept across restarts. A timer\'s name may hold a value (save-{{startFrame}}: every punish its own timer). "OBS: save replay" waits for OBS\'s file and hands on {{file}} (its id: store that, never a path), {{path}}, {{fileSeconds}} (its length) and {{savedAt}} (when it ends); a moment at {{startTime}} begins {{fileSeconds}} − ({{savedAt}} − {{startTime}}) / 1000 s into the file. {{state.replay.file}} is the running game\'s .slp (id). Media: "Set media" shows something on the Media elements with a name ("Named" in the element\'s settings, "From a flow"): a file id, a file path or a web link, from second to second (empty = the whole video). Or a whole list: with just {{list}} in "Show" its videos play one after the other, again and again, with no gap between them. Every item has a "file", and can have a "start" and an "end" in seconds. A clip that comes into the list later plays too, and an empty list shows nothing. An empty "Show" clears them; all with that name show it in sync. "Set media", "List" and "Clear values" take several names, separated by commas ("game, set"): one card then does the same for each. A Highlight Replay element plays a list by its name: items with replay ({{state.replay.file}}), startFrame and endFrame, redrawn from the replay, no OBS needed. The shipped flow: a punish → skipped when the victim is a CPU or idle (no inputs) → score (a victim below 3 inputs per second shrinks it, down to ×0.25) → total ≥ 40 → frames 2.5 s before to 1 s after (at most 10 s) → "Save highlight" puts it into the library → slippiReplayGame / Set / Today; the example goes on: 1.5 s → save the buffer → where the moment is in the file into replayBufferGame / Set / Today and to its highlight in the library; game end → each kind: game = best 5, set = best 15 (time order), daily = today\'s top 20 % (at least 20, at most 100, at most 5 per game, best first; the clips in a new random order after every game) → the Media elements named game / set / daily play their replayBuffer list; Highlight Replay lists slippiReplayGame / Set / Daily. A game start empties the game lists (and in the example the Media elements); a new set empties the set lists. A flow you turned on or changed stays as it is when Froggi brings a new version. With none left, Stream → Highlights brings the standard one back. Demo overlay "Highlights" has both kinds in one place. "Set media volume" overrides a Media element\'s volume. "OBS: replay buffer settings" sets length, format and file name prefix, and starts the buffer when it is off. Tell the AI assistant what a highlight is for you, and it adapts the cards. "Save highlight" keeps a moment for good: its points, its first and last frame and, with a clip, the file and from where to where; who did it to whom comes from the When card. The same punish saved twice is one highlight. "Clean up clips" is the last card (see the topic "highlights").',
					'Outputs (like Homey): an And card has Yes (right) and No (bottom). Decisions always live in And cards. Every Then card has Continue (right, after it ran). Cards that can fail (web request, Ask AI, Look up in my games, OBS, pictures, Set media, replay buffer settings) also have Error (bottom right): it runs when the card failed, and {{error}} holds the reason, so a "Message" card, "In the log", can record it. Cards run one after another; a card sees the values as they are when it runs (e.g. the result of a Calculate card before it).',
					'Flow problems (Flows → "See them") lists flows that are on but not ready to run, recent action failures, and scenes no enabled flow switches to (scenes change only through flows).',
					'Sharing: Export a flow as a .froggi file (secrets go along by name only, so whoever imports it adds their own); "Import .froggi" brings it in turned off. "Examples" on the Flows page are ready-made: "Use" copies one to edit. "Record every set" gives each set from the Dashboard its own video, named after the players; "Post the matchup picture on Discord" needs your channel\'s webhook address as a secret. "Post the players\' link on Discord" sends one message for every set, from start.gg or started by hand: both names, the round and the link where they pick stages and characters. Each set has its own link, which stops working when the set is over, and is posted once: to send it again, "Copy link" on the Dashboard ("From anywhere") has the same one. It needs Tailscale or ngrok and a channel you trust, whose webhook address is a secret of its own, "discord_matches".',
				],
			},
			{
				type: 'paragraph',
				text: 'Examples: lights flash (POST to Homey/Home Assistant) when you lose a stock on your last two stocks; switch OBS to the Game scene when a game starts and to a big camera scene when it ends; POST the StrikeState payload to a tournament display whenever a ban is due. The AI assistant can build flows (save_flow). It explains the flow first.',
			},
			{
				type: 'note',
				text: 'Scene commands and Controller commands have "Runs in" too: Both runs in singles and doubles; a Singles or Doubles command for the same trigger (same scene / same button combo) takes the place of the Both one in that format.',
			},
		],
	},
	{
		id: 'shared-values',
		title: 'Values: shared by all flows and overlays',
		category: 'automation',
		summary: 'Your own words and numbers (a goal, the event, points) and the ones Froggi keeps for you: rating, peak rating, rank, wins today, win streaks. Every flow and every overlay can use them, and they are still there after a restart.',
		blocks: [
			{
				type: 'list',
				text: '"My values", under Stream → Automation → Values:',
				items: [
					'Type a name and a value, like "Goal" and 1800, and press Add. Change it right in its row: every flow and every overlay has it at once, also on stream.',
					'A flow can keep one too. On the cards "Calculate" and "Set text" turn on "Share with all flows" and type or pick its name: "Season wins = {{shared.Season_wins}} + 1" after each won game counts over days. An empty one counts as 0. "Clear values" empties it and its name stays. "Test" saves nothing there.',
					'Upper and lower case are the same value. When you delete one, a text that uses it is empty there.',
				],
			},
			{
				type: 'list',
				text: '"My stats", kept by Froggi for the player who is signed in to Slippi:',
				items: [
					'My rating: what Slippi says, once you played a ranked set this season. My rank: from the fifth set of a season on, as on Slippi. Both begin again with every new season.',
					'My peak rating: your best over all seasons, at first the best one Slippi remembers, then every new high. Was it higher before Froggi? Type it there. Empty the field, and it is what Froggi knows again.',
					'Wins, losses and win rate today, win streak and best win streak: your singles games from the game history (Settings → Game history). A game counts the moment it ends, so a flow at "Game ends" has it already. Ties and warm-ups don\'t count. Today\'s numbers and the streak need "Add each game when it ends".',
				],
			},
			{
				type: 'list',
				text: 'Use them:',
				items: [
					'In a flow: "Search all values" under Insert has them as "My values" and "My stats", and says why one is still empty, like "No games today". Typed: {{shared.Goal}}, {{state.me.peakRating}}.',
					'On an overlay: the element "Text" has "Insert a value" below its text. "Peak: 1723.8" changes by itself on stream.',
					'As a condition of an overlay element: Shown when → My values, "Season wins is higher than 10" (topic "overlay-value-conditions").',
					'One that is empty shows nothing. Click it in the field to say what to use then ("If empty, use").',
					'The AI lists, adds, changes and deletes them (list_values, set_value).',
				],
			},
			{
				type: 'note',
				text: 'Everybody with the link of an overlay can see all values (public-link). Passwords, tokens and private addresses belong under Secrets (secrets).',
			},
		],
	},
	{
		id: 'secrets',
		title: 'Secrets: passwords, tokens and private addresses in flows and webhooks',
		category: 'automation',
		summary: 'A password, token or private address is stored once, encrypted, and used by its name: {{secret.homey}}. From then on only the name is shown, and it only goes to the sites you use it for.',
		blocks: [
			{
				type: 'list',
				text: 'Add one, whichever is easiest:',
				items: [
					'Your AI can also fill in the webhook form you have open: it sees what you typed, without passwords, and you press Save or Undo.',
					'In a web request card or a webhook: press "Use a secret", paste the value and Save. In an address, select the private part first (e.g. your Homey ID); the name takes its place.',
					'Under Stream → Automation → Secrets: "Add a secret", with a name and the value. The page also shows which flows and webhooks use each one, and replaces or deletes them.',
					'Let the AI do it: it sets up the card and opens a small window in Froggi, where you paste the value. It never goes through the chat.',
					'A token changed? "Replace" on that page, or tell the AI: the same name gets the new value, and every flow and webhook that uses it goes on with that. A whole new address, like a new Discord webhook: paste it in the card itself.',
					'Typed right into a field? Froggi makes it a secret by itself when you save. Tokens and private addresses from before moved over the same way.',
				],
			},
			{
				type: 'list',
				text: 'Good to know:',
				items: [
					'A secret only goes to the sites you use it for. Put it in a card or webhook yourself and save: that site is allowed.',
					'When an AI, an imported flow or another device wants to send one to a new site, the card asks you first: "Allow".',
					'They work in the address, headers, token, client secret and own text of a web request, and in webhooks. A notification, log line or OBS card can\'t use them.',
					'This computer\'s own password store locks them (Keychain on a Mac). The Mac may ask once: "Always Allow".',
					'Add and change them in Froggi on this computer. A phone or another device picks one by its name.',
					'A shared flow holds names only. Whoever imports it adds their own value; the flow\'s page and the Secrets page say which one is missing.',
				],
			},
			{
				type: 'note',
				text: 'Froggi finds these by itself: tokens, client secrets, headers like Authorization, and long random parts of an address (Discord, Slack, Homey). A short private part looks like a normal word: select it and press "Use a secret". Without a password store (some Linux computers) a new secret lasts until Froggi closes, and Froggi says so. An answer that repeats a value shows the name instead.',
			},
		],
	},
];
