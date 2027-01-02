import { LiveStatsScene } from '../models/enum';
import type { Flow } from '../models/types/flow';
import { WebhookEvent } from '../models/types/webhook';
import { best, versus } from '../utils/lookUp';
import { SCENE_SWITCHING_FLOW } from './sceneFlow';
import { HIGHLIGHTS_WITH_CLIPS } from './highlightsFlow';

/**
 * Ready-made flows shown under "Examples" on the Flows page: "Use" copies one into your flows (disabled) so you can
 * set your own URL / OBS scene names and turn it on. URLs and scene names are placeholders.
 */
export const DEMO_FLOWS: (Flow & { description: string })[] = [
	{
		...SCENE_SWITCHING_FLOW,
		id: 'demo-scene-switching',
		name: 'Scene switching',
		description: 'The rules Froggi changes scenes by',
		enabled: false,
	},
	{
		id: 'demo-replay-combo',
		name: 'Save a replay with L + R + D↓',
		description: 'Hold L, R and D-pad down, and OBS saves the last moments',
		enabled: false,
		nodes: [
			{ id: 't', kind: 'trigger', position: { x: 40, y: 120 }, data: { type: 'controllerCombo', buttons: { isLPressed: true, isRPressed: true, isDPadDownPressed: true } } },
			{ id: 'a', kind: 'action', position: { x: 300, y: 120 }, data: { type: 'obsSaveReplay' } },
		],
		edges: [{ id: 'e1', source: 't', target: 'a' }],
	},
	{
		id: 'demo-stock-lights',
		name: 'Flash the lights when you lose a stock',
		description: 'Your lights react when you lose a stock',
		enabled: false,
		nodes: [
			{ id: 't', kind: 'trigger', position: { x: 40, y: 120 }, data: { type: 'stockLost', player: 'current' } },
			{
				id: 'a', kind: 'action', position: { x: 300, y: 120 },
				data: { type: 'httpPost', url: 'http://homey.local/api/manager/logic/webhook/froggi', body: 'custom', template: '{\n  "event": "stock_lost",\n  "player": "{{playerName}}",\n  "stocksLeft": {{stocksLeft}}\n}' },
			},
		],
		edges: [{ id: 'e1', source: 't', target: 'a' }],
	},
	{
		id: 'demo-big-hit',
		name: 'Alert your smart home when you take a big hit',
		description: 'Your lights react to a big hit on your last stock',
		enabled: false,
		nodes: [
			{ id: 't', kind: 'trigger', position: { x: 40, y: 120 }, data: { type: 'damageTaken', player: 'current', minDamage: 30 } },
			{ id: 'c', kind: 'condition', position: { x: 300, y: 120 }, data: { type: 'playerStocks', player: 'current', compare: '==', value: 1 } },
			{
				id: 'a', kind: 'action', position: { x: 560, y: 120 },
				data: { type: 'httpPost', url: 'http://homey.local/api/manager/logic/webhook/froggi', body: 'custom', template: '{\n  "event": "big_hit",\n  "damage": {{damage}},\n  "percent": {{percent}}\n}' },
			},
		],
		edges: [{ id: 'e1', source: 't', target: 'c' }, { id: 'e2', source: 'c', target: 'a' }],
	},
	{
		id: 'demo-singles-scene',
		name: 'Switch OBS to your singles scene',
		description: 'OBS shows the scene "Game" when a 1v1 starts',
		enabled: false,
		nodes: [
			{ id: 't', kind: 'trigger', position: { x: 40, y: 120 }, data: { type: 'sceneChange', scene: LiveStatsScene.InGame } },
			{ id: 'c', kind: 'condition', position: { x: 300, y: 120 }, data: { type: 'gameFormat', format: 'singles' } },
			{ id: 'a', kind: 'action', position: { x: 560, y: 120 }, data: { type: 'obsScene', sceneName: 'Game' } },
		],
		edges: [{ id: 'e1', source: 't', target: 'c' }, { id: 'e2', source: 'c', target: 'a' }],
	},
	{
		id: 'demo-doubles-scene',
		name: 'Switch OBS to your doubles scene',
		description: 'OBS shows the scene "Game (Doubles)" when a teams game starts',
		enabled: false,
		nodes: [
			{ id: 't', kind: 'trigger', position: { x: 40, y: 120 }, data: { type: 'sceneChange', scene: LiveStatsScene.InGame } },
			{ id: 'c', kind: 'condition', position: { x: 300, y: 120 }, data: { type: 'gameFormat', format: 'doubles' } },
			{ id: 'a', kind: 'action', position: { x: 560, y: 120 }, data: { type: 'obsScene', sceneName: 'Game (Doubles)' } },
		],
		edges: [{ id: 'e1', source: 't', target: 'c' }, { id: 'e2', source: 'c', target: 'a' }],
	},
	{
		id: 'demo-strike-display',
		name: 'Send stage striking to your own website or app',
		description: 'Sends every strike, ban and pick to your own scoreboard or bot',
		enabled: false,
		nodes: [
			{ id: 't', kind: 'trigger', position: { x: 40, y: 120 }, data: { type: 'strikeAction', event: 'all' } },
			{ id: 'c', kind: 'condition', position: { x: 300, y: 120 }, data: { type: 'gameMode', modes: ['local', 'direct'] } },
			{ id: 'a', kind: 'action', position: { x: 560, y: 120 }, data: { type: 'httpPost', url: 'http://192.168.1.50:8080/froggi', body: WebhookEvent.StrikeState } },
		],
		edges: [{ id: 'e1', source: 't', target: 'c' }, { id: 'e2', source: 'c', target: 'a' }],
	},
	{
		id: 'demo-record-sets',
		name: 'Record every set',
		description: 'OBS records each set from the Dashboard as its own file, named after the players',
		enabled: false,
		nodes: [
			{ id: 's', kind: 'trigger', position: { x: 40, y: 40 }, data: { type: 'setStart' } },
			{ id: 'k', kind: 'action', position: { x: 300, y: 40 }, data: { type: 'cancelTimer', key: 'recording' } },
			{ id: 'p', kind: 'action', position: { x: 580, y: 40 }, data: { type: 'obsStopRecording' } },
			{ id: 'r', kind: 'action', position: { x: 860, y: 40 }, data: { type: 'obsStartRecording' } },
			{ id: 'e', kind: 'trigger', position: { x: 40, y: 180 }, data: { type: 'setEnd' } },
			{ id: 'w', kind: 'action', position: { x: 300, y: 180 }, data: { type: 'timer', key: 'recording', seconds: 10 } },
			{ id: 'o', kind: 'condition', position: { x: 580, y: 180 }, data: { type: 'compare', left: '{{state.set.isActive}}', op: '==', right: 'false' } },
			{ id: 'x', kind: 'action', position: { x: 860, y: 180 }, data: { type: 'obsStopRecording', fileName: '{{p1Name}} vs {{p2Name}}' } },
			{ id: 'n', kind: 'note', position: { x: 40, y: 320 }, data: { type: 'note', text: 'The 10 seconds keep the last moments and the handshake. A set you cancel stops the recording too, one you open again goes on.\n\nStart the next set sooner, and the last one still gets its own file, with the name OBS gave it.\n\nThe files land in the folder OBS records to.' } },
		],
		edges: [{ id: 'e1', source: 's', target: 'k' }, { id: 'e2', source: 'k', target: 'p' }, { id: 'e3', source: 'p', target: 'r' }, { id: 'e4', source: 'e', target: 'w' }, { id: 'e5', source: 'w', target: 'o' }, { id: 'e6', source: 'o', target: 'x' }],
	},
	{
		id: 'demo-matchup-picture',
		name: 'Take a picture of the matchup',
		description: 'Saves your overlay as a picture when both players have picked a character',
		enabled: false,
		nodes: [
			{ id: 't', kind: 'trigger', position: { x: 40, y: 120 }, data: { type: 'strikeAction', event: 'character' } },
			{ id: 'c', kind: 'condition', position: { x: 300, y: 120 }, data: { type: 'strikePhase', phase: 'rps' } },
			{ id: 'a', kind: 'action', position: { x: 560, y: 120 }, data: { type: 'overlayPicture', overlay: 'startgg' } },
			{ id: 'm', kind: 'action', position: { x: 900, y: 120 }, data: { type: 'notify', message: 'Picture of the matchup saved' } },
			{ id: 'n', kind: 'note', position: { x: 300, y: 260 }, data: { type: 'note', text: 'Rock paper scissors comes when both have picked: now the overlay shows who plays whom.\n\nChoose your own overlay and folder on the card "Picture of…". "OBS: take a picture" takes everything viewers see.' } },
		],
		edges: [{ id: 'e1', source: 't', target: 'c' }, { id: 'e2', source: 'c', target: 'a' }, { id: 'e3', source: 'a', target: 'm' }],
	},
	{
		id: 'demo-matchup-discord',
		name: 'Post the matchup picture on Discord',
		description: 'Your viewers on Discord see who plays whom as soon as both have picked',
		enabled: false,
		nodes: [
			{ id: 't', kind: 'trigger', position: { x: 40, y: 120 }, data: { type: 'strikeAction', event: 'character' } },
			{ id: 'c', kind: 'condition', position: { x: 300, y: 120 }, data: { type: 'strikePhase', phase: 'rps' } },
			{ id: 'a', kind: 'action', position: { x: 560, y: 120 }, data: { type: 'overlayPicture', overlay: 'startgg' } },
			// A name is "author": Discord shows that as plain text, so a player called **x**, <@1> or [x](https://…) is only a name.
			{ id: 'd', kind: 'action', position: { x: 900, y: 120 }, data: { type: 'httpPost', method: 'POST', url: '{{secret.discord_webhook}}', body: 'custom', template: '{\n  "payload_json": {\n    "embeds": [\n      {\n        "author": {\n          "name": "Now playing: {{state.strike.p1.name}} vs {{state.strike.p2.name}}"\n        }\n      }\n    ]\n  }\n}', file: '{{picturePath}}' } },
			{ id: 'n', kind: 'note', position: { x: 300, y: 260 }, data: { type: 'note', text: 'Choose your own overlay on the card "Picture of…".\n\nThe address comes from Discord: the settings of your channel, Integrations, Webhooks, New webhook, Copy webhook URL. Open the last card and add it there as a secret.' } },
		],
		edges: [{ id: 'e1', source: 't', target: 'c' }, { id: 'e2', source: 'c', target: 'a' }, { id: 'e3', source: 'a', target: 'd' }],
	},
	{
		id: 'demo-players-link',
		name: "Post the players' link on Discord",
		description: 'Both players open it on their phones and pick stages and characters, from anywhere',
		enabled: false,
		nodes: [
			{ id: 't', kind: 'trigger', position: { x: 40, y: 120 }, data: { type: 'setStart' } },
			{ id: 's', kind: 'condition', position: { x: 300, y: 120 }, data: { type: 'compare', left: '{{newSet}}', op: '==', right: 'true' } },
			{ id: 'l', kind: 'condition', position: { x: 560, y: 120 }, data: { type: 'compare', left: '{{state.links.players}}', op: '!=', right: '' } },
			// The names are "author": Discord shows that as plain text, so a player called **x**, <@1> or [x](https://…) is only a name.
			// Its own secret, the one of the switch in beta.102: "discord_webhook" can be the viewers' channel, and who has this link can pick for a player.
			{ id: 'd', kind: 'action', position: { x: 820, y: 120 }, data: { type: 'httpPost', method: 'POST', url: '{{secret.discord_matches}}', body: 'custom', template: '{\n  "embeds": [\n    {\n      "author": {\n        "name": "{{state.strike.p1.name}} vs {{state.strike.p2.name}}"\n      },\n      "title": "Pick stages and characters",\n      "url": "{{state.links.players}}",\n      "description": "{{state.strike.round ?? Next set}}, best of {{state.strike.bestOf}}"\n    }\n  ],\n  "allowed_mentions": {\n    "parse": []\n  }\n}' } },
			{ id: 'n', kind: 'note', position: { x: 300, y: 260 }, data: { type: 'note', text: 'The link opens your Froggi, and everybody in the channel can pick for a player with it. Use a channel you trust.\n\nThe address comes from Discord: the settings of that channel, Integrations, Webhooks, New webhook, Copy webhook URL. Froggi keeps it as the secret "discord_matches".\n\nIt needs Tailscale or ngrok (Settings, Remote access). Without one, nothing is posted.' } },
		],
		edges: [{ id: 'e1', source: 't', target: 's' }, { id: 'e2', source: 's', target: 'l' }, { id: 'e3', source: 'l', target: 'd' }],
	},
	{
		id: 'demo-result-discord',
		name: 'Post the result on Discord',
		description: 'As soon as the bracket has the result, with a picture of your overlay',
		enabled: false,
		nodes: [
			{ id: 't', kind: 'trigger', position: { x: 40, y: 120 }, data: { type: 'resultConfirmed', late: true } },
			// Its scene: the overlay is often back on "Menu" when the result is sent.
			{ id: 'a', kind: 'action', position: { x: 300, y: 120 }, data: { type: 'overlayPicture', overlay: 'startgg', scene: LiveStatsScene.PostSet } },
			// After the picture: the next match can be on by then, and a DQ or a correction says something else than the games on the overlay.
			{ id: 's', kind: 'condition', position: { x: 640, y: 120 }, data: { type: 'compare', left: '{{p1Name}} {{score}} {{p2Name}}', op: '==', right: '{{state.strike.p1.name}} {{state.strike.score.p1}}-{{state.strike.score.p2}} {{state.strike.p2.name}}' } },
			{ id: 'd', kind: 'action', position: { x: 980, y: 120 }, data: { type: 'httpPost', method: 'POST', url: '{{secret.discord_webhook}}', body: 'custom', template: '{\n  "payload_json": {\n    "embeds": [\n      {\n        "author": {\n          "name": "{{result}}"\n        },\n        "description": "{{round}}"\n      }\n    ]\n  }\n}', file: '{{picturePath}}' } },
			{ id: 'w', kind: 'action', position: { x: 980, y: 330 }, data: { type: 'httpPost', method: 'POST', url: '{{secret.discord_webhook}}', body: 'custom', template: '{\n  "embeds": [\n    {\n      "author": {\n        "name": "{{result}}"\n      },\n      "description": "{{round}}"\n    }\n  ]\n}' } },
			{ id: 'n', kind: 'note', position: { x: 300, y: 330 }, data: { type: 'note', text: 'It starts when you press "Send result", or when somebody enters the result on start.gg. A corrected result is posted again.\n\nThe picture goes along when your overlay shows this result. After a DQ, or when you are at the next match already, only the words are posted.\n\nChoose your own overlay on the card "Picture of…". The address comes from Discord: the settings of your channel, Integrations, Webhooks, New webhook, Copy webhook URL. Open a card on the right and add it there as a secret.' } },
		],
		edges: [{ id: 'e1', source: 't', target: 'a' }, { id: 'e2', source: 'a', target: 's' }, { id: 'e3', source: 's', target: 'd' }, { id: 'e4', source: 's', target: 'w', sourceHandle: 'false' }, { id: 'e5', source: 'a', target: 'w', sourceHandle: 'error' }],
	},
	{
		id: 'demo-app-text',
		name: 'Show a text from another app',
		description: 'A bot, script or Stream Deck writes on your overlay',
		enabled: false,
		nodes: [
			{ id: 't', kind: 'trigger', position: { x: 40, y: 120 }, data: { type: 'appCall', example: '{ "text": "Next up: Nova vs Kite" }' } },
			{ id: 'a', kind: 'action', position: { x: 380, y: 120 }, data: { type: 'setText', key: 'title', text: '{{body.text}}' } },
			{ id: 'n', kind: 'note', position: { x: 40, y: 260 }, data: { type: 'note', text: 'Add the element "Text from a flow" to your overlay. Then copy the address on the first card into the other app.\n\nIt sends {"text": "…"}. An empty text clears it.' } },
		],
		edges: [{ id: 'e1', source: 't', target: 'a' }],
	},
	{
		id: 'demo-win-rate',
		name: 'Show your win rate against Falco',
		description: 'Counts your own games, and keeps itself up to date',
		enabled: false,
		nodes: [
			{ id: 't', kind: 'trigger', position: { x: 40, y: 120 }, data: { type: 'every', seconds: 120 } },
			{ id: 'l', kind: 'action', position: { x: 300, y: 120 }, data: { type: 'lookUp', ...versus('Falco') } },
			{ id: 'a', kind: 'action', position: { x: 640, y: 120 }, data: { type: 'setText', key: 'title', text: '{{percent}}% against Falco, {{won}} of {{games}}' } },
			{ id: 'n', kind: 'note', position: { x: 40, y: 260 }, data: { type: 'note', text: 'Add the element "Text from a flow" to your overlay. It counts the games in Settings, Game history.\n\nAnother character? Change the second and the third card.' } },
		],
		edges: [{ id: 'e1', source: 't', target: 'l' }, { id: 'e2', source: 'l', target: 'a' }],
	},
	{
		id: 'demo-best-highlights',
		name: 'Play the best highlights of the week',
		description: 'One after the other, from your library',
		enabled: false,
		nodes: [
			{ id: 't', kind: 'trigger', position: { x: 40, y: 120 }, data: { type: 'every', seconds: 300 } },
			{ id: 'l', kind: 'action', position: { x: 300, y: 120 }, data: { type: 'lookUp', ...best('This week') } },
			{ id: 'm', kind: 'action', position: { x: 640, y: 120 }, data: { type: 'setHighlightVideo', key: 'best', path: '{{bestHighlights}}' } },
			{ id: 'n', kind: 'note', position: { x: 40, y: 260 }, data: { type: 'note', text: 'Add a Media element named "best" to your overlay: it plays the clips.\n\nNo OBS clips? Add a Highlight Replay element with the list bestHighlights: it draws them from your replays.\n\nToday, all time or your starred ones? Choose it on the second card.' } },
		],
		edges: [{ id: 'e1', source: 't', target: 'l' }, { id: 'e2', source: 'l', target: 'm' }],
	},
	{
		id: 'demo-sponsors',
		name: 'Change the sponsor every 5 minutes',
		description: 'Shows your pictures one after the other',
		enabled: false,
		nodes: [
			{ id: 't', kind: 'trigger', position: { x: 40, y: 120 }, data: { type: 'every', seconds: 300 } },
			{ id: 'c', kind: 'action', position: { x: 300, y: 120 }, data: { type: 'calculate', key: 'number', formula: '{{number}} % 3 + 1', description: 'The picture to show: 1, 2, 3 and 1 again' } },
			{ id: 'm', kind: 'action', position: { x: 640, y: 120 }, data: { type: 'setHighlightVideo', key: 'sponsor', path: 'C:\\sponsors\\{{number}}.png' } },
			{ id: 'n', kind: 'note', position: { x: 40, y: 260 }, data: { type: 'note', text: 'Save your pictures as 1.png, 2.png and 3.png in the folder C:\\sponsors. Another folder? Write it on the last card.\n\nThen add a Media element named "sponsor" to your overlay. More than three pictures? Change the 3 on the second card.' } },
		],
		edges: [{ id: 'e1', source: 't', target: 'c' }, { id: 'e2', source: 'c', target: 'm' }],
	},
	{
		id: 'demo-drive-pictures',
		name: 'Show the pictures of a Google Drive folder',
		description: 'One after the other, and new ones come by themselves',
		enabled: false,
		nodes: [
			{ id: 't', kind: 'trigger', position: { x: 40, y: 120 }, data: { type: 'every', seconds: 600 } },
			{ id: 'g', kind: 'action', position: { x: 300, y: 120 }, data: { type: 'httpPost', method: 'GET', url: "https://www.googleapis.com/drive/v3/files?q='FOLDER' in parents and mimeType contains 'image/' and trashed = false&orderBy=name&fields=files(id,name)&key={{secret.google_key}}", body: 'trigger', key: 'drive', answer: ['files[]', 'files[].id', 'files[].name'] } },
			{ id: 'c', kind: 'action', position: { x: 640, y: 120 }, data: { type: 'calculate', key: 'number', formula: '({{number}} + 1) % {{drive.files.count}}', description: 'The next picture, and the first one after the last' } },
			{ id: 'm', kind: 'action', position: { x: 980, y: 120 }, data: { type: 'setHighlightVideo', key: 'pictures', path: 'https://drive.google.com/thumbnail?id={{drive.files[number].id}}&sz=w1920' } },
			{ id: 'w', kind: 'action', position: { x: 980, y: 330 }, data: { type: 'timer', key: 'next picture', seconds: 10 } },
			{ id: 'n', kind: 'note', position: { x: 40, y: 290 }, data: { type: 'note', text: 'Share the folder with everyone who has the link. Its address ends with its id: write that in place of FOLDER on the second card.\n\nGoogle wants a key: make one at console.cloud.google.com, turn on the Google Drive API there, and add it on the same card.\n\nThen add a Media element named "pictures" to your overlay.' } },
		],
		edges: [{ id: 'e1', source: 't', target: 'g' }, { id: 'e2', source: 'g', target: 'c' }, { id: 'e3', source: 'c', target: 'm' }, { id: 'e4', source: 'm', target: 'w' }, { id: 'e5', source: 'w', target: 'c' }],
	},
	{
		id: 'demo-ai-line',
		name: 'Let AI comment on every game',
		description: 'Your AI writes a line about the game on your overlay',
		enabled: false,
		nodes: [
			// The line about the last game goes when the next one starts. First in the list: "Test" runs the cards in this order.
			{ id: 's', kind: 'trigger', position: { x: 40, y: 300 }, data: { type: 'gameStart' } },
			{ id: 'x', kind: 'action', position: { x: 300, y: 300 }, data: { type: 'setText', key: 'title', text: '' } },
			{ id: 't', kind: 'trigger', position: { x: 40, y: 120 }, data: { type: 'gameEnd' } },
			{ id: 'q', kind: 'action', position: { x: 300, y: 120 }, data: {
				type: 'askAi', perHour: 20,
				question: 'Write one line about the game that just ended.\n\n{{state.players.1.name}} ({{state.players.1.character}}): {{state.players.1.stocks}} stocks left, {{state.players.1.percent}} percent\n{{state.players.2.name}} ({{state.players.2.character}}): {{state.players.2.stocks}} stocks left, {{state.players.2.percent}} percent\nTheir partners, only in doubles: {{state.players.3.name ?? none}} ({{state.players.3.stocks ?? 0}} stocks left) and {{state.players.4.name ?? none}} ({{state.players.4.stocks ?? 0}} stocks left)\nStage: {{state.stage.name}}. Games won: {{score}}.',
				fields: [{ name: 'line', kind: 'text', about: 'Funny and friendly, at most 60 characters' }],
			} },
			{ id: 'a', kind: 'action', position: { x: 640, y: 120 }, data: { type: 'setText', key: 'title', text: '{{line}}' } },
			{ id: 'n', kind: 'note', position: { x: 40, y: 440 }, data: { type: 'note', text: 'Add the element "Text from a flow" to your overlay.\n\nThe AI knows only what the question tells it. Each answer uses a little of your plan.' } },
		],
		edges: [{ id: 'e1', source: 't', target: 'q' }, { id: 'e2', source: 'q', target: 'a' }, { id: 'e3', source: 's', target: 'x' }],
	},
	{
		id: 'demo-ai-check',
		name: 'Let AI check messages from viewers',
		description: 'A bot sends them on, and only friendly ones come on your overlay',
		enabled: false,
		nodes: [
			{ id: 't', kind: 'trigger', position: { x: 40, y: 120 }, data: { type: 'appCall', example: '{ "name": "Juno", "text": "What a comeback!" }' } },
			{ id: 'q', kind: 'action', position: { x: 380, y: 120 }, data: {
				type: 'askAi', perHour: 60,
				question: 'A viewer sent a message for the stream.\n\nName: {{body.name}}\nMessage: {{body.text}}',
				fields: [{ name: 'fits', kind: 'yesNo', about: 'Name and message are friendly, with no bad words, links or private details' }],
			} },
			{ id: 'c', kind: 'condition', position: { x: 720, y: 120 }, data: { type: 'compare', left: '{{fits}}', op: '==', right: 'yes' } },
			{ id: 'a', kind: 'action', position: { x: 980, y: 120 }, data: { type: 'setText', key: 'title', text: '{{body.name}}: {{body.text}}' } },
			{ id: 'n', kind: 'note', position: { x: 40, y: 330 }, data: { type: 'note', text: 'Add the element "Text from a flow" to your overlay. Then copy the address on the first card into your bot.\n\nIt sends {"name": "…", "text": "…"}. Each answer uses a little of your plan.' } },
		],
		edges: [{ id: 'e1', source: 't', target: 'q' }, { id: 'e2', source: 'q', target: 'c' }, { id: 'e3', source: 'c', target: 'a' }],
	},
	{
		...HIGHLIGHTS_WITH_CLIPS,
		id: 'demo-highlights',
		name: 'Highlights with OBS clips',
		description: 'Like your Highlights flow, and OBS saves a video of each one',
	},
];
