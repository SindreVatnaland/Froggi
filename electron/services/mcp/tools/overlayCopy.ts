import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { mcpContext } from '../mcpContext';
import { LiveStatsScene } from '../../../../frontend/src/lib/models/enum';
import { elementName } from '../../../../frontend/src/lib/utils/elementKind';
import { LAYER_GONE } from '../../../utils/overlayItems';
import { example, noElement, placed, refused } from './overlayWrite';

const text = (value: unknown) => ({ content: [{ type: 'text' as const, text: JSON.stringify(value) }] });
const error = (message: string) => ({ content: [{ type: 'text' as const, text: message }], isError: true });
const SCENES = Object.values(LiveStatsScene) as [string, ...string[]];

export function registerOverlayCopyTools(server: McpServer) {
	server.registerTool(
		'copy_overlay_elements',
		{
			description: 'Copy or move elements, with their look and their own files, to another layer, scene or overlay, as the editor\'s copy and paste does. They keep their place, size and order. One that lies on another element there goes to a free layer by itself: a plate behind, a text in front. A whole layer brings its name and note when it gets a layer to itself. The answer says the new ids, the layers and how they stand on the grid beside the others, so you need not measure. One Undo in the editor takes all of it back. Or paste what the user cut or copied in the editor: clipId instead of itemIds; called without both it lists those clips, newest first.',
			inputSchema: {
				overlayId: z.string().describe('Where they are; with clipId: where they go'),
				statsScene: z.enum(SCENES),
				itemIds: z.array(z.string()).max(200).optional(),
				toOverlayId: z.string().optional().describe('Default: the same overlay'),
				toScene: z.enum(SCENES).optional().describe('Default: the same scene'),
				toLayerIndex: z.number().int().min(0).optional().describe('0 = on top (default)'),
				move: z.boolean().optional().describe('true = take them away where they were'),
				clipId: z.string().optional(),
			},
		},
		async ({ overlayId, statsScene, itemIds, toOverlayId = overlayId, toScene = statsScene, toLayerIndex = 0, move = false, clipId }) => {
			const store = mcpContext.overlayStore!;
			if (!itemIds?.length && !clipId) return text({ clips: store.clips.map(({ id, name, layers }) => ({ clipId: id, name, elements: layers.flat().length })) });
			const [fromScene, goalScene] = [statsScene, toScene] as LiveStatsScene[];
			const goal = (await store.getOverlayById(toOverlayId))?.[goalScene];
			if (!goal) return error(`No scene "${toScene}" on overlay "${toOverlayId}"`);
			const meant = goal.layers[toLayerIndex]; // a step at the same time can give it another number
			if (!meant && goal.layers.length) return error(`No layer at index ${toLayerIndex} in "${toScene}"`);
			// Looked up when it is its turn: what the steps before it made or took away counts.
			return store.inTurn(async () => {
				const [source, target] = [await store.getOverlayById(overlayId), await store.getOverlayById(toOverlayId)];
				const from = source?.[fromScene], now = target?.[goalScene];
				if (!from || !now) return error(`No scene "${statsScene}" on overlay "${overlayId}"`);
				if (target.isDemo || (move && source.isDemo)) return error(example(target.isDemo ? target : source));
				if (clipId && !store.clips.some(({ id }) => id === clipId)) return error(`No clip "${clipId}". Call without itemIds and clipId for the list`);
				const missing = clipId ? undefined : itemIds!.find((id) => !from.layers.some((layer) => layer.items.some((item) => item.id === id)));
				if (missing) return noElement(missing, statsScene);
				const at = meant ? now.layers.findIndex(({ id }) => id === meant.id) : 0;
				if (at < 0) return error(LAYER_GONE);
				const done = clipId
					? await store.pasteItems(toOverlayId, goalScene, at, clipId)
					: await store.transferItems({ overlayId, statsScene: fromScene, itemIds: itemIds! }, { overlayId: toOverlayId, statsScene: goalScene, layerIndex: at }, move);
				if (!done) return error(`Not ${move ? 'moved' : 'copied'}: ${refused()}`);
				const items = done.scene.layers.flatMap((layer) => layer.items);
				return text({
					ok: true,
					elements: done.itemIds.map((itemId, i) => ({ itemId, ...(itemId !== done.from[i] && { copyOf: done.from[i] }), element: elementName(items.find(({ id }) => id === itemId)!) })),
					...placed(done.scene, done.itemIds, done.itemIds.map(() => meant?.id)),
				});
			});
		},
	);
}
