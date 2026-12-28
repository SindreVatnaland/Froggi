import type { Tutorial } from './types';

export const aiAssistantTutorial: Tutorial = {
	id: 'ai-assistant',
	title: 'AI assistant',
	description: 'Connect Claude or another AI app to build overlays and flows, and fix problems with you.',
	icon: 'Bot',
	path: '/obs/tutorial/ai-assistant',
	pages: [
		{
			title: 'What it does',
			blocks: [
				{ type: 'text', text: 'Connect an AI like **Claude** to Froggi and it sees your running app: overlays, OBS, flows and logs. Then ask in plain words:' },
				{ type: 'list', items: ['*"Build me an Ultimate-style HUD for a 4:3 game window."*', '*"Make a flow that posts every result on Discord."*', '*"Set up stage striking for a doubles set."*', '*"Add my overlay to OBS."*'] },
				{ type: 'text', text: 'It explains first and changes things when you ask.' },
			],
		},
		{
			title: 'Turn it on',
			blocks: [
				{ type: 'text', text: 'Go to **Settings** → **AI assistant**:' },
				{ type: 'list', items: ['**Read & explain**: status, logs, settings and how-tos. Start here.', '**Allow edits**: it can also build and change overlays, flows and OBS automation.'] },
				{ type: 'note', text: 'Switch either off any time; it takes effect on the assistant\'s next step. Froggi stays on your computer; what you type goes to your AI app\'s provider, like any chat.' },
			],
		},
		{
			title: 'Chat in Froggi',
			blocks: [
				{ type: 'text', text: 'Press the **speech bubble** in the left bar. The chat opens beside the app, and every change shows up right there.' },
				{ type: 'image', src: '/image/tutorial/ai/chat.jpg', caption: 'Choices come as live versions: press play to see the animation, and "Use this" to pick one.' },
				{ type: 'list', items: ['**Claude** and **ChatGPT**: the chat shows what to install. Then sign in with your own account, or add an API key.', '**OpenCode**: many models in one program. Those you connected there show up.', '**LM Studio**: free models that run on your own computer.', '**Effort**: how long it thinks. More for big builds, less for quick questions.'] },
				{ type: 'text', text: 'It knows the page you have open, so *"make this bigger"* is enough. The **clock** at the top holds your earlier chats.' },
				{ type: 'text', text: 'Hand it your own images, videos and fonts with **+**, or drag them in: *"put this logo top left"*.' },
				{ type: 'text', text: 'It can **search the web** too, and asks you first. Tell it *"remember that I like dark red"*, and it knows next time. `/memory` shows its notes.' },
				{ type: 'text', text: 'Type `/` for more. `/usage` shows how much you have used. `/mcp` adds other MCP servers, like your smart home or notes, and asks you before a step that changes something there.' },
				{ type: 'text', text: 'On your phone too: tap **Chat** at the bottom, and say yes at the computer. It can do the same there.' },
			],
		},
		{
			title: 'Connect your AI app',
			blocks: [
				{ type: 'text', text: 'Rather use the AI app you already have? Under **Connect an AI app**, pick your app and press its button. Every app gets its own access:' },
				{ type: 'list', items: ['**Claude Desktop**: **Add to Claude Desktop** hands Claude the **Froggi extension**, a `.mcpb` file. Click **Install** in Claude.', '**Claude Code**: copies a command. Run it in a terminal, then type `/mcp` in Claude Code.', '**Cursor** / **VS Code**: opens the app and asks to add Froggi.', '**Other app**: copies a config for any app that supports MCP.', '**Link**: copies just the address.'] },
				{ type: 'text', text: 'The apps you added are listed below it. **Revoke** one and it is locked out right away.' },
				{ type: 'note', text: 'A copied command, config or link opens Froggi for the app you give it to, so treat it like a password.' },
				{ type: 'heading', text: 'What is the .mcpb file?' },
				{ type: 'text', text: 'An **MCP Bundle**: a small extension Claude Desktop installs in one click. It passes Claude\'s questions to Froggi on this computer. If Froggi is closed it tells Claude so, and reconnects when Froggi starts. If Claude doesn\'t open it by itself, Froggi shows you the file: double-click it with Claude Desktop open.' },
				{ type: 'note', text: '**AI app on another device?** With Tailscale set up, turn on **Advanced → AI apps on your other devices** and press **Copy link**. Only your own devices can reach it.' },
			],
		},
		{
			title: 'Instructions for your AI',
			blocks: [
				{ type: 'text', text: '**Not connected yet?** Copy these and paste them into any AI: it helps you connect Froggi, step by step. They\'re also good in a **Claude project** or your app\'s **custom instructions**:' },
				{ type: 'copyInstructions' },
				{ type: 'list', items: ['help you connect Froggi, and find out why it doesn\'t work', 'show you where to click first, and only change things when you ask', 'show you a preview of an overlay before it is done', 'ask before deleting, and never delete anything for good', 'never ask for passwords, tokens or connect codes in chat'] },
			],
		},
		{
			title: 'Getting good results',
			blocks: [
				{ type: 'text', text: 'Talk to it like a co-streamer who knows Froggi. Things to try:' },
				{ type: 'list', items: ['"Build a 16:9 HUD for my Melee stream that **replaces the game HUD**: names, percent and stocks along the bottom."', '"Make my post-game scene show the **set score and both players\' damage dealt**."', '"When I lose my **last stock**, switch OBS to my **close-up camera** for 5 seconds."', '"Post the **set score to my server** after every game." It builds the flow, and you paste the URL and token in the editor.', '"Why is my overlay **blank in OBS**?" It checks the connection, the scene and Froggi\'s logs.', '"**I wish Froggi could…**" Not there yet? It helps you ask Froggi\'s developer for it.'] },
				{ type: 'heading', text: 'Iterate in small steps' },
				{ type: 'text', text: 'Keep the **preview** open next to the chat (Claude shows it in the conversation, and **Open live preview** opens it with its animations in your browser; other apps give you the links) and adjust one thing at a time: "bigger percent", "move the stocks under the name", "use the Ultimate font". It checks each change with a screenshot from your own replays, and every change can be undone.' },
				{ type: 'note', text: 'It explains first and only changes things when you ask. It never deletes anything for good, and never asks for passwords, tokens or connect codes in chat.' },
			],
		},
	],
};
