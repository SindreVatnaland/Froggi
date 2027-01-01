import 'reflect-metadata';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';

jest.mock('electron', () => ({ nativeImage: {}, app: undefined }));

import { mcpContext } from '../../electron/services/mcp/mcpContext';
import { registerOverlayWriteTools } from '../../electron/services/mcp/tools/overlayWrite';
import { CustomElement } from '../../frontend/src/lib/models/constants/customElement';
import type { ElementPayload } from '../../frontend/src/lib/models/types/overlay';
import { getNewElementPayload } from '../../frontend/src/lib/utils/overlayElementDefaults';

describe('a character an AI adds', () => {
	let added: { payload: ElementPayload; layerIndex: number }[] = [];
	let layers: { items: object[] }[] = [{ items: [] }];
	const made: [count: number, at?: number][] = [];
	const add = async (...elements: object[]) => {
		mcpContext.overlayStore = { inTurn: (change: () => unknown) => change(), getOverlayById: async () => ({ inGame: { layers } }), addLayersToScene: async (_id: string, _scene: string, count: number, at?: number) => void made.push([count, at]), addItemsToScene: async (_id: string, _scene: string, items: typeof added) => ((added = items), { addedIds: items.map(() => 'x'), scene: { layers: [{ items }] } }) } as never;
		const server = new McpServer({ name: 'test', version: '0' }), client = new Client({ name: 'test', version: '0' }), [a, b] = InMemoryTransport.createLinkedPair();
		registerOverlayWriteTools(server);
		await Promise.all([server.connect(a), client.connect(b)]);
		const { content } = await client.callTool({ name: 'add_overlay_elements', arguments: { overlayId: 'a1', statsScene: 'inGame', elements } });
		const { note } = JSON.parse((content as { text: string }[])[0].text);
		return { note, looks: added.map(({ payload }) => [payload.assetPack, payload.image?.objectFit]) };
	};
	const [NOVA, KITE] = [CustomElement.InGamePlayer1Character, CustomElement.InGamePlayer2Character], big = { x: 40, y: 14, w: 160, h: 160 };

	it('is a close-up of the render that looks at the other player, without a word about it', async () => {
		expect(await add({ elementId: NOVA, position: big }, { elementId: KITE, position: { ...big, x: 210 } }, { elementId: NOVA, position: { ...big, y: 175, h: 110 }, payload: { playerSlot: 't2p2' } })).toEqual({
			note: undefined,
			looks: [['builtin-render-left', 'crop'], ['builtin-render-right', 'crop'], ['builtin-render-right', 'crop']],
		});
	});

	it('stays a stock icon where it is small, and keeps what was chosen', async () => {
		expect((await add({ elementId: NOVA }, { elementId: NOVA, position: { ...big, w: 16, h: 16 } }, { elementId: NOVA, position: big, payload: { assetPack: 'mine' } }, { elementId: NOVA, position: big, payload: { assetPack: 'builtin-portrait', image: { objectFit: 'contain' } } })).looks).toEqual([[undefined, 'crop'], [undefined, 'crop'], ['mine', 'crop'], ['builtin-portrait', 'contain']]);
	});

	it('is the close-up also when the AI wants the whole body, and it hears how to get that', async () => {
		const { note, looks } = await add({ elementId: KITE, position: big, payload: { image: { objectFit: 'contain' } } });
		expect(looks).toEqual([['builtin-render-right', 'crop']]);
		expect(note).toContain('the standard');
	});

	// "Froggi blocked the update because the new timer and rank icons overlap. Should I rearrange the HUD?" (ChatGPT, 2026-12-28)
	it('what would overlap goes to another layer by itself: on top, or below when it is the bigger one', async () => {
		const on = async (...boxes: [x: number, y: number, w: number, h: number][]) => {
			layers = [{ items: [{ id: 'score', elementId: CustomElement.CustomString, 512: { x: 100, y: 10, w: 60, h: 20 } }] }];
			made.length = 0;
			const { note } = await add(...boxes.map(([x, y, w, h]) => ({ elementId: CustomElement.CustomString, position: { x, y, w, h } })));
			return { at: added.map((item) => item.layerIndex), made: [...made], told: /another one/.test(note ?? '') };
		};
		expect(await on([300, 10, 60, 20])).toEqual({ at: [0], made: [], told: false });
		expect(await on([110, 12, 20, 10])).toEqual({ at: [0], made: [[1, 0]], told: true }); // a new layer on top
		expect(await on([90, 0, 200, 40])).toEqual({ at: [1], made: [[1, undefined]], told: true }); // a plate: a new layer below
		expect(await on([300, 0, 100, 40], [310, 10, 20, 10], [350, 10, 20, 10])).toEqual({ at: [1, 0, 0], made: [[1, 0]], told: true }); // a plate and two texts on it share one new layer
		layers = [{ items: [] }];
	});

	it('"cover" is what they take for zoomed in: on a character it becomes the close-up, also in a change', async () => {
		expect((await add({ elementId: NOVA, position: big, payload: { image: { objectFit: 'cover' } } })).looks).toEqual([['builtin-render-left', 'crop']]);
		// ChatGPT searched for "render" and took the one of the set's last game.
		expect((await add({ elementId: CustomElement.CurrentSetGameRecentPlayer1Character, position: big, payload: { image: { objectFit: 'contain' } } })).looks[0][1]).toBe('crop');
		let fit: unknown;
		const scene = { layers: [{ items: [{ id: 'fox', elementId: NOVA, data: {}, 512: big }] }] };
		mcpContext.overlayStore = { inTurn: (change: () => unknown) => change(), getOverlayById: async () => ({ inGame: scene }), updateItemInLayer: async (...[, , , , patch]: ElementPayload[]) => ((fit = patch.image?.objectFit), scene) } as never;
		const server = new McpServer({ name: 'test', version: '0' }), client = new Client({ name: 'test', version: '0' }), [a, b] = InMemoryTransport.createLinkedPair();
		registerOverlayWriteTools(server);
		await Promise.all([server.connect(a), client.connect(b)]);
		await client.callTool({ name: 'update_overlay_element', arguments: { overlayId: 'a1', statsScene: 'inGame', layerIndex: 0, itemId: 'fox', payload: { image: { objectFit: 'cover' } } } });
		expect(fit).toBe('crop');
	});

	it('half a timer is told', async () => {
		const [minutes, seconds] = [CustomElement.InGameTimerMinutes, CustomElement.InGameTimerSeconds].map((elementId, i) => ({ elementId, position: { x: i * 40, y: 0, w: 30, h: 20 } }));
		expect((await add(seconds)).note).toContain('InGameTimer (4306)');
		expect((await add(minutes, seconds)).note).toBeUndefined();
	});

	it('what is new fades in and out at once, like in Froggi\'s own overlays; the score pops when it changes', () => {
		const plays = ({ type, options: { duration, delay } }: any) => [type, duration, delay];
		const [text, score, name] = [CustomElement.CustomString, CustomElement.CurrentSetGameRecentPlayer1Score, CustomElement.MatchPlayer1Tag].map((id) => getNewElementPayload(id));
		expect([plays(text.visibility.in), plays(text.visibility.out), text.animationTrigger.in.type]).toEqual([['fade', 150, 0], ['fade', 150, 0], 'none']);
		expect([plays(score.animationTrigger.in).slice(0, 2), plays(name.animationTrigger.in).slice(0, 2)]).toEqual([['scale', 420], ['fade', 200]]);
	});
});
