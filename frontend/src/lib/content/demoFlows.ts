import { LiveStatsScene } from '../models/enum';
import type { Flow } from '../models/types/flow';
import { WebhookEvent } from '../models/types/webhook';
import { SCENE_SWITCHING_FLOW } from './sceneFlow';
import { HIGHLIGHTS_FLOW } from './highlightsFlow';

/**
 * Ready-made flows shown under "Demo flows" — "Use" copies one into your flows (disabled) so you can
 * set your own URL / OBS scene names and turn it on. URLs and scene names are placeholders.
 */
export const DEMO_FLOWS: (Flow & { description: string })[] = [
	{
		...SCENE_SWITCHING_FLOW,
		id: 'demo-scene-switching',
		name: 'Scene switching',
		description: 'The default scene rules (game start/end, Post Game → Stage Striking, rank change, Dolphin). Use it to get a copy to work from.',
		enabled: false,
	},
	{
		id: 'demo-replay-combo',
		name: 'Save a replay with L + R + D↓',
		description: 'Hold L + R + D-pad down for half a second to save the OBS replay buffer.',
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
		description: 'Sends your stocks left to a smart-home webhook (Homey, Home Assistant…) when you lose a stock in a game.',
		enabled: false,
		nodes: [
			{ id: 't', kind: 'trigger', position: { x: 40, y: 120 }, data: { type: 'stockLost', player: 'current' } },
			{
				id: 'a', kind: 'action', position: { x: 300, y: 120 },
				data: { type: 'httpPost', url: 'http://homey.local/api/manager/logic/webhook/froggi', body: 'custom', template: '{ "event": "stock_lost", "player": "{{playerName}}", "stocksLeft": {{stocksLeft}} }' },
			},
		],
		edges: [{ id: 'e1', source: 't', target: 'a' }],
	},
	{
		id: 'demo-big-hit',
		name: 'Alert your smart home when you take a big hit',
		description: 'On your last stock, a hit of 30% or more sends the damage and your percent to Homey or Home Assistant.',
		enabled: false,
		nodes: [
			{ id: 't', kind: 'trigger', position: { x: 40, y: 120 }, data: { type: 'damageTaken', player: 'current', minDamage: 30 } },
			{ id: 'c', kind: 'condition', position: { x: 300, y: 120 }, data: { type: 'playerStocks', player: 'current', compare: '==', value: 1 } },
			{
				id: 'a', kind: 'action', position: { x: 560, y: 120 },
				data: { type: 'httpPost', url: 'http://homey.local/api/manager/logic/webhook/froggi', body: 'custom', template: '{ "event": "big_hit", "damage": {{damage}}, "percent": {{percent}} }' },
			},
		],
		edges: [{ id: 'e1', source: 't', target: 'c' }, { id: 'e2', source: 'c', target: 'a' }],
	},
	{
		id: 'demo-singles-scene',
		name: 'Switch OBS to your singles scene',
		description: 'When a 1v1 starts, OBS shows the scene "Game". Works together with the doubles version below.',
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
		description: 'When a teams game starts, OBS shows the scene "Game (Doubles)", for example with four cameras.',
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
		description: 'Every strike, ban and pick goes to a web address you choose. A starting point for your own scoreboard or bot.',
		enabled: false,
		nodes: [
			{ id: 't', kind: 'trigger', position: { x: 40, y: 120 }, data: { type: 'strikeAction', event: 'all' } },
			{ id: 'c', kind: 'condition', position: { x: 300, y: 120 }, data: { type: 'gameMode', modes: ['local', 'direct'] } },
			{ id: 'a', kind: 'action', position: { x: 560, y: 120 }, data: { type: 'httpPost', url: 'http://192.168.1.50:8080/froggi', body: WebhookEvent.StrikeState } },
		],
		edges: [{ id: 'e1', source: 't', target: 'c' }, { id: 'e2', source: 'c', target: 'a' }],
	},
	{
		...HIGHLIGHTS_FLOW,
		id: 'demo-highlights',
		description: 'Scores every punish and keeps the best of the game, the set and the day. Show them with a Media element (key game / set / daily — OBS replay buffer) or a Highlight Replay element (list slippiReplayGame / slippiReplaySet / slippiReplayDaily — no OBS needed).',
	},
];
