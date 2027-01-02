import type { ContentTopic } from '../types';

export const appTopics: ContentTopic[] = [
	{
		id: 'troubleshooting-no-game-data',
		title: 'Dolphin is connected but overlays show nothing',
		category: 'app',
		summary: 'Froggi connects to Dolphin but no game data arrives (no percent/stocks, scene never leaves Menu). Usually Dolphin was not started from Slippi Launcher, or the replay folder is wrong.',
		blocks: [
			{
				type: 'list',
				text: 'Check in this order (nothing is written to the error log for these, so diagnose_errors will not show them; read_recent_logs with search "Slippi" shows "Game found" and "Connected to"):',
				items: [
					'Dolphin started outside Slippi Launcher (a standalone Dolphin, an old shortcut, or opening the .app/.exe directly): Froggi can find and connect to the process, but that Dolphin does not send Slippi game data. Fix: close Dolphin and start it from Slippi Launcher (Play / Watch). The log then shows "Game found" and "Connected to", and game start appears when a game begins.',
					'Replay folder: post-game stats and rank changes are read from the replays. If Slippi Launcher → Settings → Replays points at a folder that does not exist (on Windows often OneDrive\\Documents\\Slippi instead of Documents\\Slippi), live data works but post-game stats do not. Set the real folder and restart Froggi.',
					'Still nothing: restart Dolphin from Slippi Launcher after Froggi is open, then start a game (menus alone send no game data).',
				],
			},
		],
	},
	{
		id: 'melee-not-found',
		title: "My Melee isn't found",
		category: 'app',
		summary: "Froggi finds Slippi's Dolphin and Melee Unlocked by itself. Any other Melee is added once: Settings → Game → Add a game.",
		blocks: [
			{
				type: 'list',
				text: 'In this order:',
				items: [
					'Start the game itself. A launcher alone is not the game.',
					'Settings → Game shows what Froggi looks for. "Connected": everything works. "Open": the program runs, and in Dolphin Melee is not started yet.',
					'It is not in the list: "Add a game", then click its window. Froggi remembers the program and looks for it from then on. "Remove" takes it out again. The AI can do it too: list_open_programs, ask which one is their game, then set_game_program.',
					'"Shares no live data": this game tells other programs nothing, so there is no score, no stats and no flows from it. On Windows and Linux overlays without live values (Twitch chat, a picture, a web page) can still be shown in it.',
				],
			},
			{
				type: 'list',
				text: 'What each Melee shares:',
				items: [
					"Slippi's Dolphin, started from Slippi Launcher: everything. Controller buttons as a trigger work only here (Windows).",
					'Melee Unlocked: score, stats and flows, as long as spectating is on in its settings (it is from the start). In its YouGame modes since version 1.0.73, so update an older one. With compressed replays (.slpz) there are no stats after the game: turn that off in its launcher.',
					'melee-pc (melee.exe): nothing. Added as a game, it can show overlays without live values on Windows and Linux.',
					'One game at a time: Froggi stays with the one it found until that one closes.',
					'In flows "Dolphin connects or disconnects" means whichever game is connected.',
				],
			},
			{
				type: 'note',
				text: 'Only for games without anti-cheat: to show an overlay in a game, Froggi loads something into it.',
			},
		],
	},
	{
		id: 'share-live-game',
		title: 'Share your live game with friends',
		category: 'app',
		summary: 'Send friends a link and they watch your game live in their browser while you play.',
		blocks: [
			{
				type: 'list',
				text: 'How it works:',
				items: [
					'Home → "Share live game" opens "Share your live game" with a preview of what friends see: the stage with its own picture blurred behind it, the characters moving, with their projectiles and effects in each player\'s color, and a Melee-style HUD (percent and stocks along the bottom by port, centered; timer and set score on top). In a ranked game each player\'s rank and rating stand under their name.',
					'They can go back in the game while you play it: the bar below it has pause, 15 seconds back, a line to drag, 15 seconds forward, and "Live" for the present (keys: Space, left and right arrow). It says how far behind they are. Whoever opens the link in the middle of a game gets the part before it too, and whoever is behind when it ends can watch it to its end. On a phone held upright the bar is always there, otherwise it comes with a tap or the mouse.',
					'The icon in the corner leads to SlippiLab, the open source replay viewer whose characters are drawn here and in the elements live camera, player radar with characters, highlight replay and friend\'s live game. The bar and the icon are only on this page, never on your stream.',
					'"Permanent link" (Tailscale) never changes. "Temporary link" (ngrok) is new each time ngrok starts. Both stay hidden until you click them, and Copy works either way. "Open it in a window" shows it on this computer.',
					'A link that isn\'t ready says what is missing, and "Set up" beside it goes to Settings → Remote access. On another device it says "At the computer".',
					'Up to 5 people can watch at a time. Controlling Froggi still needs the host password.',
					'The same link opens the rest of your Froggi too (public-link), so share it only with people you trust.',
				],
			},
		],
	},
	{
		id: 'discord-rich-presence',
		title: 'Discord Rich Presence',
		category: 'app',
		summary: 'Your Discord profile shows what you play: both characters, the names, the score, the round and your rank. Friends watch live or join your minigame with one click.',
		blocks: [
			{
				type: 'list',
				text: 'What your profile shows:',
				items: [
					'In a game: the mode and which game it is ("Ranked, game 2"), both connect codes with the score, a picture of the two characters (the stage\'s name when you point at it) with your rank badge, and the time left. Two buttons show each player\'s tag, character, stocks and percent and open their slippi.gg profile. The friends list shows the line with the score.',
					'In a set of the Tournament dashboard: its round ("Winners Semi-Final, game 2") and the players\' names. Doubles: both teams, the stage, and the stocks of each team.',
					'"Watch live" (Settings → Privacy, off until you turn it on, needs a public link: remote-access-why): a button that opens your live game, and one with both players\' stocks and percent. Everyone who sees the profile gets the public address, which shows the rest of Froggi too, only to look.',
					'Between games: the score. In the menus: your rank and rating.',
					'Minigames (Bingo, Iron Man): the game and its progress. While you host with a free spot, Discord shows a Join button: a friend who clicks it joins your game in Froggi.',
					'In the menus, between games and in minigames without a free spot, a "Get Froggi" button links to the download page.',
				],
			},
			{
				type: 'note',
				text: 'It works when the Discord desktop app is running on the same computer. Turn it off with "Show your game on Discord" in Settings → Privacy (then friends can\'t join from your profile either). Discord\'s own setting (User Settings → Activity Privacy) decides whether others can see it.',
			},
		],
	},
	{
		id: 'app-overview',
		title: 'What Froggi does',
		category: 'app',
		summary: 'Froggi reads live Slippi (Melee) replay data from Dolphin and drives OBS overlays in real time.',
		blocks: [
			{
				type: 'paragraph',
				text: 'Froggi is a desktop app that connects to Slippi Dolphin while you play, reads the live game state (players, stocks, percent, stage, rank), and pushes that data to overlays you build and place in OBS as browser sources. It also handles player rank tracking, session stats, replay simulation, remote/co-op minigames (Bingo, Iron Man), and controller-combo or game-state automation for OBS.',
			},
			{
				type: 'list',
				text: 'Core pieces:',
				items: [
					'Overlay editor: build custom HUDs from elements you drag and resize on a canvas',
					'OBS integration: connect via obs-websocket, embed overlays as browser sources, automate scene switching',
					'Overlays inside the game (Windows and Linux): an overlay on top of the game, not just in OBS',
					'Minigames: Bingo and Iron Man, alone, with two at one computer (Iron Man), or online with a friend by a short code',
					'Remote access: Tailscale or ngrok let you reach Froggi from outside your local network',
					'Game history: your replays in a local database the AI assistant can query (records, matchups, tech skill; Settings → Game history)',
					'AI chat: Claude, ChatGPT, OpenCode or LM Studio beside the app, or your own AI app connected to Froggi (ai-chat, connect-ai-app)',
					'On your phone: run a set, watch the game and ask your AI (froggi-on-a-phone)',
				],
			},
		],
	},
	{
		id: 'os-limitations',
		title: 'Platform differences (Windows / macOS / Linux)',
		category: 'app',
		summary: 'Controller buttons as a trigger need Windows, overlays inside the game window need Windows or Linux. Everything else (overlays in OBS, minigames, remote access) works on all three platforms.',
		blocks: [
			{
				type: 'paragraph',
				text: 'Froggi runs on Windows, macOS, and Linux. Two things don\'t work everywhere: controller buttons as a trigger need Windows (and Slippi\'s Dolphin), and showing an overlay inside the game window needs Windows or Linux (see "show-inside-the-game", also for what to do instead on macOS). Everything else works on all three: overlays in OBS, minigames, remote access, flows and the AI chat.',
			},
			{
				type: 'note',
				text: '"Overlays in the game do not work on this computer" on Windows: the part of Froggi that draws in the game did not load. The log has the reason (read_recent_logs, or main.log); often an antivirus blocks the file.',
			},
			{
				type: 'note',
				text: '"Turn on the effects of your desktop to see overlays in the game" on Linux: this desktop shows no see-through windows at the moment. Turn on its effects (the compositor), or start one, for example picom.',
			},
		],
	},
	{
		id: 'updates',
		title: 'Updating Froggi, and when it doesn\'t open',
		category: 'app',
		summary: 'Froggi looks for a new version when it starts. When a version doesn\'t open, the first window offers one that works: a newer one, or back to the last one that opened on this computer.',
		blocks: [
			{
				type: 'list',
				text: 'A new version:',
				items: [
					'When Froggi starts, a small window looks for one. "Update" gets it, installs it and opens Froggi again. "Not now" opens the version you have',
					'While Froggi is open, the version in the left bar becomes a button: Update, then Install. Settings has the same button in the row "Version"',
					'Betas come more often: Settings → "Get beta releases". It is on by itself when you downloaded a beta. Up to beta.109 it has to be turned on, and Froggi started again, or no newer beta is offered',
					'Without internet, or when no answer comes, Froggi opens by itself after a few seconds',
				],
			},
			{
				type: 'list',
				text: '"Froggi didn\'t open": the small window came back, because the last start failed. It offers what helps:',
				items: [
					'"Update" when a newer version is out',
					'"Go back" when there is none: to the last version that opened on this computer. The one that didn\'t open isn\'t offered again, the next one is',
					'"Open Froggi" tries the same version once more, for example after a power cut',
					'"Download page" has all versions, to install one by hand',
					'"Froggi can\'t open yet" names a port that another program uses: close that program or restart the computer. The version is fine',
					'"Move Froggi to your Applications folder first": on a Mac, Froggi can\'t update itself where it was downloaded',
				],
			},
			{
				type: 'paragraph',
				text: 'Before it goes back, Froggi copies the settings, overlays and game history: an older version removes what it doesn\'t know yet. The copy lies beside Froggi\'s own folder and is called froggi-backup, with the version and the date (Windows: %APPDATA%, macOS: ~/Library/Application Support, Linux: ~/.config). Froggi never deletes it.',
			},
			{
				type: 'paragraph',
				text: '"Froggi started with new settings": the settings file could not be read. Froggi put it aside in its folder as config.broken with the date. Overlays and game history are in other files and are still there.',
			},
			{
				type: 'list',
				text: 'On Linux (also a Steam Deck) Froggi is one file, the AppImage:',
				items: [
					'Allow it to run (right-click → Properties → Permissions → "Is executable") and start it. Froggi asks once whether to add itself to your apps: then it moves to the folder Applications in your home folder and is in the menu, with its icon',
					'After "No thanks": Settings → Updates → "Froggi among your apps"',
					'Froggi can only update itself when it was started from the AppImage. One that isn\'t among your apps and has a version number in its name gets a new name with every update, so a shortcut to it stops working',
					'To remove it, delete Froggi.AppImage in that folder. The entry in the menu goes away with it. Overlays and settings stay in ~/.config/froggi',
				],
			},
		],
	},
	{
		id: 'ai-chat',
		title: 'The AI chat in Froggi',
		category: 'app',
		summary: 'Chat with Claude, ChatGPT, OpenCode or LM Studio right beside the app. It knows the page you have open, shows live previews and builds for you, also with your own images, videos and fonts.',
		blocks: [
			{
				type: 'list',
				text: 'Open and use it:',
				items: [
					'The speech bubble in the left bar (also while you edit an overlay), or Settings → AI assistant → "Chat in Froggi". Froggi\'s window gets wider while the chat is open, so the app keeps its size (a maximized window shares its space)',
					'Pick the AI at the top of the chat, the model and the effort under the message field. Effort = how long it thinks before it answers: more for big builds, less for quick questions, and more uses more. "Standard effort" is the model\'s own',
					'Enter sends, Shift + Enter makes a new line, the square button stops an answer',
					'Write on while it works: your messages wait under the answer and go one after the other when it is done. Edit changes one, Take back removes it. After a problem they wait until you press Send now',
					'Before each group of steps it says in one line what it does. A click on the steps shows them all, and the quieter text is what it thinks',
					'Attach images, MP4 or WebM videos and fonts with the + button, by dragging them onto the chat, or by pasting. Say where they go ("put this logo top left"). Froggi keeps the whole file on this computer: the AI gets a small picture of it and places the original. Images up to 15 MB, videos up to 50, fonts up to 5. A replay (.slp), an exported overlay (.froggi) or a text file (.txt, .log, .json) can come along too, up to 10 MB: the AI reads a text, and sends any of them with a bug report when you say yes',
					'Type / for the commands: /connect (sign in, or add a key), /mcp, /usage, /model, /effort, /memory, /clear (new chat) and /resume (earlier chats)',
					'"New chat" starts over. The clock at the top holds your earlier chats: open one to go on with it, with any AI, or delete it. They stay on this computer',
					'It answers short. Ask for more when you want the details',
					'It looks into your other chats only when you ask about them ("what did we change yesterday?")',
				],
			},
			{
				type: 'list',
				text: 'What each AI needs (the chat shows the next step by itself):',
				items: [
					'The chat says which plan the picked AI takes and what comes next. Its program is missing? "Install" runs its maker\'s own installer, or copy the command under it, or use the download page',
					'Claude: Claude Code on this computer, then "Sign in to Claude Code" and finish in the browser, with the person\'s own account and plan. Or an API key from platform.claude.com. If the browser doesn\'t open: run "claude auth login" in a terminal',
					'ChatGPT: Codex on this computer (OpenAI\'s program), then "Sign in with ChatGPT" in the browser ("Open the page" if none opens), or an API key',
					'Everybody signs in with their own account, in the AI\'s own program. Froggi never sees, keeps or passes on a login',
					'OpenCode: many models in one program. Paste a key for OpenRouter (it has free models too), DeepSeek or Google Gemini right in the chat and pick a model. What you connected in OpenCode itself, like Ollama, shows up as well. Its own free models only answer in OpenCode itself (topic ai-plans). Get it from https://opencode.ai/docs (2.5 or newer; OpenCode 1 works too). OpenCode 2 also keeps these chats in its own archive',
					'LM Studio: free models on this computer. Start its server under Developer, turn on "Allow per-request MCPs" in the Server Settings, and download a model with tool use',
					'The AI assistant switches in Settings decide what it may do: "Read & explain" and "Allow edits"',
				],
			},
			{
				type: 'list',
				text: 'How much you have used (/usage, or the small number under the message field):',
				items: [
					'With a Claude or ChatGPT plan: how much of the 5-hour and weekly limit is used and when it starts again. Claude\'s numbers are new each time you open it, ChatGPT\'s are from its last answer in this chat',
					'With an API key, and with OpenCode: what this chat has cost. OpenAI shows the cost of a key only on its own page, /usage links to it',
					'LM Studio is free',
					'A free model or a free plan has the word "Free" beside it: it is limited, and small things go best',
				],
			},
			{
				type: 'list',
				text: 'Other MCP servers in the chat, like your smart home or notes (/mcp):',
				items: [
					'"Add a server" takes its address, its command, or the JSON from its guide. Some need a key. Others show "Sign in", which opens your browser',
					'Tick the ones the chat may use. They work with every AI, in this chat only: an AI app you connect to Froggi doesn\'t get them',
					'Looking something up runs by itself. A step that changes or sends something shows what it will do first, with "Allow" and "Don\'t allow". A server that doesn\'t say what a step does is asked about every time',
					'Their addresses, commands and keys are stored locked on this computer',
					'When one doesn\'t connect, the reason stands under its name. "npx" isn\'t on this computer: install Node.js from nodejs.org',
				],
			},
			{
				type: 'list',
				text: 'What it knows and shows:',
				items: [
					'Every message tells it which page, overlay, scene and element is open, so "make this bigger" is enough',
					'It can look at Froggi\'s window when that helps. The host password, links to this computer, QR codes, invite codes and webhook addresses are painted over first',
					'It shows its steps, screenshots and live previews, and links to the pages it talks about',
					'While OBS streams or records it knows, and asks before it changes something viewers would see',
					'Choices come as live versions with a play button for the animation. "Use this" picks one; nothing changes before that',
					'It checks its own overlays: with every step it knows how things stand on the grid, and at the end it looks at a picture once. A model that can\'t see pictures measures instead, and the chat says so when you attach one',
					'It keeps layers in order: what lies on something else gets a free layer by itself, a whole layer can be moved at once, and "Tidy up the layers" joins the ones that need not be apart. The picture stays the same',
				],
			},
			{
				type: 'list',
				text: 'Searching the web:',
				items: [
					'"How does Ultimate show who plays?" The AI may look that up. The chat shows what it wants to search for and asks: Once, Always or No. "Once" counts for that answer',
					'"Always" is the switch "Search the web without asking" in Settings → AI assistant. Turn it off there to be asked again',
					'Claude, ChatGPT and OpenCode search with their own search. LM Studio can\'t search. On a phone the question shows on the phone',
					'It can also look at the picture behind a link you send or it found, and asks the same way: an image, a page\'s own picture or a YouTube video\'s picture. It can\'t watch the video',
				],
			},
			{
				type: 'list',
				text: 'What it remembers (/memory):',
				items: [
					'Small facts that help next time, like the colors you like or who you play. Say "remember that…", or it writes one down by itself and shows the step',
					'Every AI in the chat gets the same notes. /memory shows them, and "Forget" takes one away',
					'It also knows from Froggi: the character you play most, and the names of your overlays and flows',
					'The notes stay in Froggi\'s database on this computer and go to the AI you ask, with your question. A phone\'s chat reads and writes them too',
				],
			},
			{
				type: 'note',
				text: 'The chat gets Froggi\'s tools, the files you attach, the servers you add with /mcp and a web search it asks you about, nothing else: it can\'t run commands or open files on this computer. When it needs a password or token, a small window opens where you paste it, so the AI only gets its name. An API key is stored locked on this computer and never shown again; with a key the chat shows what it has cost so far. A phone gets a chat of its own when you allow it (froggi-on-a-phone).',
			},
		],
	},
	{
		id: 'ai-plans',
		title: 'Which AI works with which account, and what is free',
		category: 'app',
		summary: 'Claude, ChatGPT, OpenCode, LM Studio and desktop apps: the account each one takes, the free ways to start, and what free models are good for.',
		blocks: [
			{
				type: 'list',
				text: 'In the chat beside the app:',
				items: [
					'ChatGPT: a free or paid ChatGPT plan, or an API key. OpenAI decides what a free plan gets and may change it',
					'Claude: a paid Claude plan (Pro, Max, Team or Enterprise) or an API key. A free Claude account can\'t sign in here, it works in the Claude desktop app',
					'OpenCode: with a key for OpenRouter, DeepSeek or Google Gemini, pasted in the chat (/connect), or with what the person connected in OpenCode itself. An OpenRouter account has free models too, and they work in this chat. OpenCode\'s own free models aren\'t in this chat: they only answer in OpenCode itself',
					'LM Studio: free. The model runs on this computer',
				],
			},
			{
				type: 'list',
				text: 'In the AI app they already have (Settings → AI assistant → "Connect an AI app"):',
				items: [
					'Claude Desktop: also with a free Claude account',
					'OpenCode in its own window: also with its free models, without an account. Press "Copy command", run it in a terminal, then start opencode there and ask it to use Froggi',
					'Cursor, VS Code and every other app that speaks MCP, with whatever plan that app needs',
				],
			},
			{
				type: 'list',
				text: 'Free and small models are limited, so tell the person:',
				items: [
					'Good for them: questions, one overlay with a few elements, a change to something that is there, a simple flow',
					'Too big: several overlays or scenes, building a drawing, a flow with many steps, going through many games. Say so before you start, offer the part that goes well, and name a bigger model',
					'After many questions they stop for a while, and some makers keep what is written. No private things there',
				],
			},
		],
	},
	{
		id: 'connect-ai-app',
		title: 'Connecting an AI app to Froggi',
		category: 'app',
		summary: 'Settings → AI assistant → "Connect an AI app": pick your app and press the button. Works with Claude Desktop, Claude Code, Cursor, VS Code and any other MCP app.',
		blocks: [
			{
				type: 'list',
				text: 'Turn on "Read & explain" in Settings → AI assistant (and "Allow edits" if it may change things), then pick your app and press its button. Each button makes a new token (that app\'s own access) and puts it in for you:',
				items: [
					'Claude Desktop: "Add to Claude Desktop" installs the local Froggi extension (.mcpb) with its token inside; nothing to paste, and the connection stays on this computer',
					'Claude Code: "Copy command" copies a `claude mcp add` command with the token in the address (it first removes an older froggi entry; "No MCP server named froggi" there is fine). Run it in a terminal, then /mcp',
					'OpenCode: "Copy command" copies `opencode mcp add froggi` with the address. Run it in a terminal, then start opencode. Works with its free models too',
					'Cursor / VS Code: opens the app and asks you to confirm adding the Froggi server',
					'Other app: "Copy config" copies the server config (HTTP URL with the token) to paste into any app that supports MCP',
					'Link: "Copy link" copies just the address with its token, for apps that ask for a URL',
				],
			},
			{
				type: 'list',
				text: 'Connected apps (the list under the buttons):',
				items: [
					'Shows every connection: the app, when it was added and when it last used Froggi',
					'"Revoke" locks that app out from its next request; the others keep working. Add it again to give it new access',
					'A token is shown to nobody again after it is made (Froggi keeps only a fingerprint of it). Lost it? Add the app again and revoke the old one',
					'The address with its token works like a password for that app: keep it out of streams, screenshots and shared files. Never ask for it in chat',
				],
			},
			{
				type: 'note',
				text: '"No valid token" in an AI app means it was revoked, or was connected before Froggi used tokens (2.0.0-beta.99). Fix: Settings → AI assistant → "Connect an AI app" and add it again. Tokens can only be made and revoked in the Froggi app on the computer it runs on, never from another device.',
			},
			{
				type: 'note',
				text: 'The assistant keeps short notes for itself on the overlays, elements and flows it builds or changes (what they are for, what you asked for) so it understands them next time. They are hidden in Froggi and travel with exported overlays and flows. Ask it to show or change them.',
			},
			{
				type: 'note',
				text: 'In Claude Desktop, and other apps that can show it, an overlay appears in the conversation as a picture that keeps itself up to date. "Open live preview" opens it in your browser with its animations, "Open in editor" opens Froggi\'s editor there, with the host password. Claude asks before it opens a link. Both work on this computer.',
			},
			{
				type: 'note',
				text: 'If the assistant seems to be missing tools after a Froggi update, restart the AI app (or toggle the Froggi extension/server off and on) so it reloads the tool list.',
			},
			{
				type: 'note',
				text: 'Apps on this computer need no Tailscale. Settings → AI assistant → Advanced (collapsed) → "AI apps on your other devices" is only for an AI app on ANOTHER of your devices in the same tailnet: turn it on, then "Copy link" gives an address with its own token (https://<this computer>:3300/froggi/mcp/<token>). It runs on its own port, so the public link of "Share live game" (Tailscale Funnel) never reaches it. Web/cloud apps (claude.ai, the Claude mobile app\'s connectors) run on remote servers and can\'t reach a tailnet address.',
			},
		],
	},
	{
		id: 'game-history',
		title: 'Game history: ask the AI about your play',
		category: 'app',
		summary: 'Froggi imports your Slippi replays into a local game history so the AI assistant can answer questions about your performance: records vs a player, matchups, stages, tech skill, trends. A flow can keep any of it up to date on your stream.',
		blocks: [
			{
				type: 'list',
				text: 'Settings → Game history:',
				items: [
					'"Import replays" imports every replay in the Slippi replay folder that isn\'t in the history yet (the card shows how many), newest first, with a progress bar. Froggi starts it by itself about 30 seconds after its start. It runs in the background (~0.5 s per replay) and pauses while a game is running.',
					'"Stop" ends the import. Imported games stay, and "Resume import" picks up the rest.',
					'"Add new replays by itself" (on by default): everything new when Froggi starts, and each game when it ends. The front page shows your 10 newest games. Its button "Game history" (/games) has all of them, with a search: opponent, character, stage, ranked, doubles, won or lost. Click a game to watch it with the drawn characters.',
					'"Me" is the connect code you are signed in to Slippi with. Offline games have no connect code, so they are in the history but not in your personal record.',
				],
			},
			{
				type: 'paragraph',
				text: 'Ask the assistant things like "what is my record vs ABC#123 in friendlies", "which matchup do I lose most in ranked", "how is my L-cancel rate this month", "my best stage as Falco". It reads the history with read-only queries (get_game_history_schema → query_game_history); with edits allowed it can also start or stop an import (import_replays). Doubles games are included: stocks, KOs, damage, tech skill and inputs per player; punish / neutral stats are singles-only (Slippi computes them for two players). Every game says what it was: a game, a tie, the tiebreaker that settled it, a sudden death or a warm-up.',
			},
			{
				type: 'paragraph',
				text: 'On your stream: an answer can stay there and count every new game. Ask the assistant to put it on your overlay and keep it up to date, or use the example "Show your win rate against Falco" under Stream → Automation → Flows: "Every 2 minutes", "Look up in my games", "Set text" (topic "automation-flows").',
			},
			{
				type: 'note',
				text: 'The history is a separate local file (history.sqlite in the Froggi app-data folder) built only from your replays. The assistant can\'t read anything else through it. Only replays in the Slippi replay folder are included; deleting history.sqlite rebuilds it from the replays.',
			},
		],
	},
	{
		id: 'feature-requests',
		title: 'Ask for a new feature',
		category: 'app',
		summary: 'Something missing in Froggi? Tell your AI: it looks whether Froggi can do it already, helps you put your wish into words, draws how it could look and sends it to Froggi\'s developer when you say so.',
		blocks: [
			{
				type: 'list',
				text: 'With the AI, in Froggi\'s chat or in your own AI app:',
				items: [
					'Say it in your own words and language: "I wish Froggi could…". It looks first, because often Froggi can do it already or a flow can',
					'Not there yet: it asks a short question or two (what you want to do, when, and why), draws how it could look and shows you both. It sends them only after your yes',
					'Not quite right? "Put the flag on the left" and it draws it again. A photo or picture you attach to Froggi\'s chat, at the computer or on a phone, can go along too',
					'It needs "Allow edits" in Settings → AI assistant',
				],
			},
			{
				type: 'list',
				text: 'What helps Froggi most:',
				items: [
					'Something you miss on the Tournament dashboard or from start.gg, a card or value for flows, an overlay element, a stat',
					'An idea for a Bingo challenge (bingo-challenges)',
					'Another app, such as Discord or your lights, rarely needs a feature: a flow or webhook reaches it already, and your AI can build that with you (automation-flows, webhooks-overview)',
				],
			},
			{
				type: 'paragraph',
				text: 'By hand: Settings → Feedback → Feature request. "Add files" takes up to four photos, pictures or other files. With your Discord name the developer can answer you: it is filled in while Discord is open, and you can change or empty it.',
			},
			{
				type: 'note',
				text: 'The text and the pictures you saw go to Froggi\'s developer with your Froggi and system version, without logs. From the AI\'s text Froggi takes out connect codes, passwords, keys and links to your computer, as far as it recognizes them. A picture goes out as you see it, another file as it is. Nobody can promise a feature. An answer comes on Discord, when you add your name there, never into Froggi. To talk about an idea: Froggi\'s Discord (the button in the left bar).',
			},
		],
	},
	{
		id: 'troubleshooting-crash-reports',
		title: 'Troubleshooting errors and reporting bugs',
		category: 'app',
		summary: 'Your AI assistant reads Froggi\'s logs, tells you how to fix things and sends a bug report to the developer when you say so, with a picture when that helps.',
		blocks: [
			{
				type: 'paragraph',
				text: 'Logs live in main.log in the Froggi app-data folder (Windows: %APPDATA%\\froggi\\main.log; macOS: ~/Library/Application Support/Froggi/main.log). With Settings → AI assistant → "Read & explain" on, Claude can call diagnose_errors: it reads the last few app sessions (so a crash that closed Froggi is still visible), groups repeated errors, and labels known causes as local (you can fix it, e.g. Slippi replay folder missing, OBS WebSocket off, port already in use), benign, or dev (a bug).',
			},
			{
				type: 'paragraph',
				text: '"This page stopped" means that the page ran into an error. "Load it again" brings it back, and the log has the reason. On an overlay only the element with the error goes away, and Froggi tries it again by itself.',
			},
			{
				type: 'list',
				text: 'Reporting a bug:',
				items: [
					'Through Claude: with "Allow edits" on, Claude asks before sending and only sends after you agree. The report contains its summary plus the log lines around the chosen errors, or this session\'s recent log. Is it about an overlay, its file can go along too, with its texts, notes, pictures and fonts: your AI asks for that as well. Steps of an AI that failed stand in the log with the tool\'s name (read_recent_logs, search "AI step"), without your texts.',
					'Something only looks wrong, without an error? Say so with that page open. Claude can take a picture of Froggi\'s window, or use a photo or screenshot you attach, shows it to you and sends it along when you agree. Passwords and links are painted over in its own picture, names are not.',
					'A game was counted or drawn wrong? Its replay (.slp) helps most. Attach it to Froggi\'s chat and say what is wrong, or add it by hand. An overlay that looks wrong: export it (.froggi) and add that.',
					'Manually: Settings → Feedback → Bug report, with or without logs. "Add files" takes up to four photos, pictures, replays, exported overlays or text files, 10 MB together. On a phone it offers the camera too. Your Discord name is for an answer: it is filled in while Discord is open, and you can change or empty it. Your AI asks for it once.',
					'Automatic crash reports only go out if "Send crash reports" is on in Settings → Privacy.',
					'From the AI\'s text and the logs, Froggi takes out your home folder and user name, players\' names, connect codes, passwords, links to this computer and IP addresses, as far as it recognizes them, before anything is sent. A picture goes out as you see it, and a file as it is, with the names and codes in it.',
				],
			},
		],
	},
];
