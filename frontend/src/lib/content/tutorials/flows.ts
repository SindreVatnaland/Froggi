import type { Tutorial } from './types';

export const flowsTutorial: Tutorial = {
	id: 'flows',
	title: 'Flows',
	description: 'When something happens in game, and conditions hold, then control OBS or your smart home.',
	icon: 'Workflow',
	path: '/obs/tutorial/flows',
	pages: [
		{
			title: 'What are flows?',
			blocks: [
				{ type: 'text', text: 'A flow is a small rule: **When** something happens in the game, **And** your conditions hold, **Then** Froggi acts. You build it by connecting cards on a canvas.' },
				{ type: 'list', items: ['**When** a game starts or ends, a player loses a stock, stage striking moves on', '**And** singles or doubles, the game mode, a player\'s stocks or percent', '**Then** switch an OBS scene, flash your lights, post to Discord, save a replay'] },
			],
		},
		{
			title: 'Build a flow',
			blocks: [
				{ type: 'list', ordered: true, items: ['Go to **Stream** → **Automation** → **Flows** and click **New flow**, or press **Use** on one of the **Examples**.', 'Click the **When** card, then add an **And** or a **Then**: each new card is connected to the one you clicked.', 'Click a card to set it up: what it is about, what happens, which player, how many stocks, which OBS scene.', 'Only for singles or doubles? Add the **And** card **Game**, **Singles or doubles**.', 'Press **Test** to run the actions once, then switch the flow on. New flows start **off**.'] },
				{ type: 'heading', text: 'Controller combos' },
				{ type: 'list', items: ['A combo fires after you **hold it for half a second**, then waits a second before it can fire again. No accidents mid-game.', 'Dolphin must be open so Froggi can read your controller.'] },
				{ type: 'note', text: '**Windows only**: Froggi can\'t read controllers on macOS or Linux.' },
			],
		},
		{
			title: 'Example: your smart home',
			blocks: [
				{ type: 'text', text: 'Most smart home systems, like **Homey**, **Home Assistant** and **IFTTT**, can start an automation from a **webhook** (a web address you POST to). Froggi\'s **Web request** card calls it.' },
				{ type: 'list', ordered: true, items: ['In your smart home app, create an automation started by a webhook and copy its URL.', 'In Froggi: **When** "Player", "Loses a stock" → **And** "Player", "Stocks", at most 1 → **Then** "Web request" with that URL.', 'Is a part of it private, like your Homey ID? Select it and press **Secret…**. Froggi stores it encrypted and shows only its name.', 'Pick what to send: the event, a game-state snapshot, or your own text. A name under **Insert**, like **Player name** or **Stocks left**, puts that value in your text. **Search all values** has everything else about the game.', 'Press **Test**: Froggi sends it once and shows the answer it got back.'] },
				{ type: 'text', text: 'Now your lights flash red on your last stock. More ideas: dim the room when a game starts, a sound when a set ends, a light in the winner\'s color.' },
			],
		},
		{
			title: 'Share flows, and let the AI build them',
			blocks: [
				{ type: 'list', items: ['**Examples**, on the Flows page: save a replay with a combo, lights on a lost stock, game scenes for singles and doubles, stage striking for your own website or app, a picture of the matchup, also posted on Discord, the players\' link on Discord, a recording of every set, a text from another app.', '**Share**: **Export** saves a flow as a `.froggi` file; **Import .froggi** loads one. Your secrets stay with you: the file only has their names. Imported flows start off.', '**Ask the AI**: "make a flow that switches OBS to my Game scene when a game starts, and to my big camera scene when it ends". It explains the flow first and saves it switched off for you to test.'] },
				{ type: 'text', text: 'Want every event sent somewhere, no conditions? [Webhooks](/obs/tutorial/webhook) (Stream → Automation → Webhooks) post all game events to one address.' },
			],
		},
	],
};
