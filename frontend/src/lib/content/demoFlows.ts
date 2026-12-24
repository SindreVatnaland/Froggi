import { LiveStatsScene } from '../models/enum';
import type { Flow } from '../models/types/flow';
import { WebhookEvent } from '../models/types/webhook';
import { SCENE_SWITCHING_FLOW } from './sceneFlow';
import { HIGHLIGHTS_FLOW } from './highlightsFlow';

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
			{ id: 'd', kind: 'action', position: { x: 900, y: 120 }, data: { type: 'httpPost', method: 'POST', url: '{{secret.discord_webhook}}', body: 'custom', template: '{\n  "payload_json": {\n    "content": "Now playing: {{state.strike.p1.name}} vs {{state.strike.p2.name}}",\n    "allowed_mentions": {\n      "parse": []\n    }\n  }\n}', file: '{{picturePath}}' } },
			{ id: 'n', kind: 'note', position: { x: 300, y: 260 }, data: { type: 'note', text: 'Choose your own overlay on the card "Picture of…".\n\nThe address comes from Discord: the settings of your channel, Integrations, Webhooks, New webhook, Copy webhook URL. Open the last card and add it there as a secret.\n\n"allowed_mentions" keeps a player called @everyone from calling everyone.' } },
		],
		edges: [{ id: 'e1', source: 't', target: 'c' }, { id: 'e2', source: 'c', target: 'a' }, { id: 'e3', source: 'a', target: 'd' }],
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
		...HIGHLIGHTS_FLOW,
		id: 'demo-highlights',
		description: 'Finds the best moments and plays them on stream',
	},
];
