import 'reflect-metadata';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';

jest.mock('electron', () => ({ nativeImage: {}, app: undefined }));

import { mcpContext } from '../../electron/services/mcp/mcpContext';
import { registerOverlayWriteTools } from '../../electron/services/mcp/tools/overlayWrite';
import { CustomElement } from '../../frontend/src/lib/models/constants/customElement';
import type { ElementPayload } from '../../frontend/src/lib/models/types/overlay';

describe('a character an AI adds', () => {
	let added: { payload: ElementPayload }[] = [];
	const add = async (...elements: object[]) => {
		mcpContext.overlayStore = { getOverlayById: async () => ({ inGame: { layers: [{ items: [] }] } }), addItemsToScene: async (_id: string, _scene: string, items: typeof added) => ((added = items), { addedIds: items.map(() => 'x') }) } as never;
		const server = new McpServer({ name: 'test', version: '0' }), client = new Client({ name: 'test', version: '0' }), [a, b] = InMemoryTransport.createLinkedPair();
		registerOverlayWriteTools(server);
		await Promise.all([server.connect(a), client.connect(b)]);
		const { content } = await client.callTool({ name: 'add_overlay_elements', arguments: { overlayId: 'a1', statsScene: 'inGame', elements } });
		const { note } = JSON.parse((content as { text: string }[])[0].text);
		return { note, looks: added.map(({ payload }) => [payload.assetPack, payload.image?.objectFit]) };
	};
	const [NOVA, KITE] = [CustomElement.InGamePlayer1Character, CustomElement.InGamePlayer2Character], big = { x: 40, y: 14, w: 160, h: 160 };

	it('is a close-up of the render that looks at the other player, without a word about it', async () => {
		expect(await add({ elementId: NOVA, position: big }, { elementId: KITE, position: big }, { elementId: NOVA }, { elementId: NOVA, position: big, payload: { playerSlot: 't2p2' } })).toEqual({
			note: undefined,
			looks: [['builtin-render-left', 'crop'], ['builtin-render-right', 'crop'], ['builtin-render-left', 'crop'], ['builtin-render-right', 'crop']],
		});
	});

	it('stays a stock icon where it is small, and keeps what was chosen', async () => {
		expect((await add({ elementId: NOVA, position: { ...big, w: 16, h: 16 } }, { elementId: NOVA, position: big, payload: { assetPack: 'mine' } }, { elementId: NOVA, position: big, payload: { assetPack: 'builtin-portrait', image: { objectFit: 'contain' } } })).looks).toEqual([[undefined, 'crop'], ['mine', 'crop'], ['builtin-portrait', 'contain']]);
	});

	it('may show the whole body, and then the AI hears what the standard is', async () => {
		const { note, looks } = await add({ elementId: KITE, position: big, payload: { image: { objectFit: 'contain' } } });
		expect(looks).toEqual([['builtin-render-right', 'contain']]);
		expect(note).toContain('The standard is the close-up');
	});
});
