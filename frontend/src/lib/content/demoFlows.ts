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
				data: { type: 'httpPost', url: 'http://homey.local/api/manager/logic/webhook/froggi', body: 'custom', template: '{ "event": "stock_lost", "player": "{{playerName}}", "stocksLeft": {{stocksLeft}} }' },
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
				data: { type: 'httpPost', url: 'http://homey.local/api/manager/logic/webhook/froggi', body: 'custom', template: '{ "event": "big_hit", "damage": {{damage}}, "percent": {{percent}} }' },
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
		...HIGHLIGHTS_FLOW,
		id: 'demo-highlights',
		description: 'Finds the best moments and plays them on stream',
	},
];
