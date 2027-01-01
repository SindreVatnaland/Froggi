import type { Tutorial } from './types';

export const buildOverlayTutorial: Tutorial = {
	id: 'new-overlay',
	title: 'Build an overlay',
	description: 'Design stream overlays and custom HUDs that react to the game: by hand, from a demo, or with the AI assistant.',
	icon: 'Paintbrush',
	path: '/obs/tutorial/new-overlay',
	pages: [
		{
			title: 'What you can build',
			blocks: [
				{ type: 'text', text: 'An overlay is a layer on top of your stream or right on the game window. It reads the game live: **percent, stocks, characters, timer, tags, set score, ranks, combos, controller inputs** and more.' },
				{ type: 'video', src: '/image/tutorial/new-overlay/preview-embed-demo-overlay.mp4', caption: 'A Froggi overlay reacting to a live game.' },
				{ type: 'list', items: ['**A custom HUD** in your own design', '**Stats around the game**: names, score and ranks next to a 4:3 game', '**Between games**: session, post-game and post-set stats', '**Stage striking**: which stages are left and whose turn it is', '**Doubles**: team names, team stocks and all four players'] },
			],
		},
		{
			title: 'The quickest start',
			blocks: [
				{ type: 'text', text: 'Go to **Stream** → **Overlays**. You don\'t have to start empty: the **demo overlays** (HUD, Score, Doubles, Minigames, Stage striking, ranks, controller inputs) are ready to use, made for a 4:3 or 73:60 game. Duplicate one and make it yours.' },
				{ type: 'image', src: '/image/tutorial/overlay/overlays-list.jpg', caption: 'Stream → Overlays: your overlays and the demos.' },
				{ type: 'text', text: 'Or let the **AI assistant** build it: describe what you want, like "an Ultimate-style HUD for a 4:3 game window", and it builds the overlay in Froggi and shows you a preview. More on the last pages.' },
			],
		},
		{
			title: 'Scenes',
			blocks: [
				{ type: 'text', text: 'An overlay has one **scene** per game state, and Froggi switches between them by itself:' },
				{ type: 'list', items: ['**Waiting**: no game is connected', '**Menu**: between games', '**In game**: a game is running', '**Post game** and **Post set**: after a game, and after the set is won', '**Rank change**: after a ranked game', '**Stage striking**: while players strike stages for a set'] },
				{ type: 'text', text: 'Pick a scene with the tabs above the canvas. A dot means that the scene has elements. With no element selected, the panel on the right holds the scene\'s settings: its font, its background, how it animates in and out, and what to show instead when you leave a scene out.' },
				{ type: 'note', text: 'Ask yourself first where the overlay goes: on the stream (16:9, with the 4:3 or 73:60 game in the middle and room beside it), or the game window itself. That decides the aspect ratio.' },
			],
		},
		{
			title: 'Layers and elements',
			blocks: [
				{ type: 'image', src: '/image/site/live-overlays/editor.png', caption: 'The editor: layers on the left, the scenes above the canvas, and settings on the right.' },
				{ type: 'list', items: ['**Add element** (bottom left): pick one (percent, stock icons, character, tag, timer, text, box, image…) and it lands on the canvas at once.', 'Drag it to move it, pull its corner to resize it. The **arrow keys** move it step by step, with **Shift** they resize it.', 'Move **several at once**: press on an empty place, pull a frame around them, then drag one.', '**Layers** stack on top of each other, and the first one is on top. Give each a name, and turn on **Only this layer** to work on one at a time.', 'Select an element to style it on the right: text, colors, image, box, shadow.', 'Every change is saved as you make it. **Undo** and **Redo** are at the top.'] },
				{ type: 'image', src: '/image/tutorial/overlay/add-element.jpg', caption: 'Add element: categories on the left, elements on the right.' },
				{ type: 'note', text: '**Doubles:** every Player 1 / Player 2 element has a **Player** setting to show any of the four players.' },
			],
		},
		{
			title: 'Make it react',
			blocks: [
				{ type: 'text', text: 'This is what makes an overlay feel like part of the game:' },
				{ type: 'list', items: ['**Shown when**: show an element only when something is true, like the 4th stock icon while a player has 4 stocks, "GAME!" when the game ends, the pause screen while paused, a radar when a player is off stage.', '**Animations**: how an element appears and disappears (fade, fly, scale), and **triggers** that play an animation on an event, like a flash when a stock is lost.'] },
				{ type: 'note', text: 'The canvas shows every element with placeholder data. The **Live preview** beside it shows the whole overlay as viewers see it, with a sample game: press **Stock lost**, **Game end** or **Rank up** and watch what it does.' },
			],
		},
		{
			title: 'Fonts and character art',
			blocks: [
				{ type: 'list', items: ['**Fonts**: pick a built-in font (Melee, Ultimate, Roboto…) for a whole scene or for one element, or upload your own.', '**Character art**: the Character element shows stock icons, portraits or renders. With **Asset packs** (Stream → Overlays) you add your own art per character and costume.', '**Images and boxes**: your logo, a sponsor, a background panel.'] },
			],
		},
		{
			title: 'Build it with the AI assistant',
			blocks: [
				{ type: 'text', text: 'Connected to an AI app (see the [AI assistant tutorial](/obs/tutorial/ai-assistant)), you can build overlays by describing them. The assistant knows every element, condition and animation, has screenshots of the Melee and Ultimate HUDs to work from, and the demo overlays as examples.' },
				{ type: 'list', items: ['"Make me a HUD for my 4:3 game window like Ultimate\'s."', '"Add the set score and both tags above the game."', '"Make the percent shake when a player is hit."', '"Use the Doubles demo, but with my team colors."'] },
				{ type: 'image', src: '/image/tutorial/overlay/ai-screenshot.jpg', caption: 'The assistant checks its own work: a screenshot of the overlay at a moment from one of your replays.' },
				{ type: 'text', text: 'It shows you a live preview after each change, can **take screenshots** of the overlay at any moment of a replay to check its own work, and every change can be undone. Keep refining in plain words: "bigger", "move it up", "less transparent".' },
			],
		},
		{
			title: 'Put it on stream',
			blocks: [
				{ type: 'list', items: ['**Add to OBS** (at the top of the editor) puts it in your current OBS scene, or gives you the address for a Browser source.', '**Windows and Linux:** Froggi can also draw the overlay directly in the game window (overlay injection).'] },
				{ type: 'text', text: 'Next: the [Integrate with OBS](/obs/tutorial/integrate-obs) tutorial connects OBS so this is one click.' },
			],
		},
	],
};
