import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { mcpContext } from '../mcpContext';
import { LiveStatsScene } from '../../../../frontend/src/lib/models/enum';

const text = (value: unknown) => ({ content: [{ type: 'text' as const, text: JSON.stringify(value) }] });
const error = (message: string) => ({ content: [{ type: 'text' as const, text: message }], isError: true });
const SCENES = Object.values(LiveStatsScene) as [string, ...string[]];

export function registerOverlayCopyTools(server: McpServer) {
	server.registerTool(
		'copy_overlay_elements',
		{
			description: 'Copy or move elements, with their look and their own files, to another layer, scene or overlay, as the editor\'s copy and paste does. They keep their place, size and order; where something is in the way they go on a free layer above, or on a new one. One step in the undo history. Copies get new ids, in the answer. Or paste what the user cut or copied in the editor: clipId instead of itemIds; called without both it lists those clips, newest first.',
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
			const [source, target] = [await store.getOverlayById(overlayId), await store.getOverlayById(toOverlayId)];
			const from = source?.[statsScene as LiveStatsScene];
			if (!from) return error(`No scene "${statsScene}" on overlay "${overlayId}"`);
			if (!target?.[toScene as LiveStatsScene]) return error(`No scene "${toScene}" on overlay "${toOverlayId}"`);
			if (target.isDemo || (move && source.isDemo)) return error(`"${(target.isDemo ? target : source).title}" is an example that comes with Froggi: its elements can be copied to another overlay, it can't be changed.`);
			if (clipId && !store.clips.some(({ id }) => id === clipId)) return error(`No clip "${clipId}". Call without itemIds and clipId for the list`);
			const missing = itemIds?.filter((id) => !from.layers.some((layer) => layer.items.some((item) => item.id === id))) ?? [];
			if (!clipId && missing.length) return error(`Not in "${statsScene}": ${missing.join(', ')}. Nothing was changed`);
			const done = clipId
				? await store.pasteItems(toOverlayId, toScene as LiveStatsScene, toLayerIndex, clipId)
				: await store.inTurn(() => store.transferItems({ overlayId, statsScene: statsScene as LiveStatsScene, itemIds: itemIds! }, { overlayId: toOverlayId, statsScene: toScene as LiveStatsScene, layerIndex: toLayerIndex }, move));
			if (!done) return error('Not copied, see logs');
			return text({ ok: true, elements: done.scene.layers.flatMap(({ items }, layerIndex) => items.filter(({ id }) => done.itemIds.includes(id)).map(({ id }) => ({ itemId: id, layerIndex }))) });
		},
	);
}
