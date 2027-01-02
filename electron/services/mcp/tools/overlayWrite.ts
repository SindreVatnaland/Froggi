import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { mcpContext } from '../mcpContext';
import { ANOTHER_APP, type Asker } from '../mcpTokens';
import { fileOf } from './chats';
import { Animation, LiveStatsScene, SceneBackground } from '../../../../frontend/src/lib/models/enum';
import { CustomElement } from '../../../../frontend/src/lib/models/constants/customElement';
import type { ElementPayload, Layer, Scene } from '../../../../frontend/src/lib/models/types/overlay';
import { CHARACTERS, getDefaultElementPayload, getNewElementPayload } from '../../../../frontend/src/lib/utils/overlayElementDefaults';
import { BACKEND_PORT, COL } from '../../../../frontend/src/lib/models/const';
import { elementName } from '../../../../frontend/src/lib/utils/elementKind';
import { shownWhen } from '../../../../frontend/src/lib/utils/optionLabel';
import { touch } from '../../../../frontend/src/lib/utils/grid';
import { listOf, MAX_ROWS, rowsOf } from '../../../../frontend/src/lib/utils/overlayRows';
import { HUD_REFERENCES } from '../../../../frontend/src/lib/content/hudReferences';
import { newId } from '../../../utils/functions';
import { getNewOverlay, joinLayers } from '../../../utils/overlayHandler';
import { cellsOf, clampGridPosition, LAYER_GONE, layerList, mergePayload, moveLayer, overlayOptions, around } from '../../../utils/overlayItems';
import { gridCheck } from '../../../utils/overlayMeasure';
import { storePreviewOption } from '../../../utils/previewStates';
import { blurSchema, elementFields, elementIdSchema, payloadSchema } from './overlayPayload';

const text = (value: unknown) => ({ content: [{ type: 'text' as const, text: typeof value === 'string' ? value : JSON.stringify(value) }] });
const error = (message: string) => ({ content: [{ type: 'text' as const, text: message }], isError: true });
/** Why the store refused the last write (a demo overlay), else the log hint. */
export const refused = () => mcpContext.overlayStore?.sceneRejection ?? 'see logs';
/** As the editor's Layers panel calls it. (An element's name comes from `elementName`; the chat shows both behind the step.) */
const layerName = (scene: Scene, index: number) => scene.layers[index].title || `Layer ${index + 1}`;
export const example = ({ title }: { title: string }) => `"${title}" is an example that comes with Froggi: it can't be changed or deleted, only duplicated.`;

const STATS_SCENES = Object.values(LiveStatsScene);

// Fonts built into Froggi (the editor's font dropdown). A custom font file belongs to the SCENE NAME (scene font)
// or the ELEMENT ID (element font): its src only shows if family is that scene name / item id (drawnFont).
const BUILTIN_FONTS = ['default', 'sans-serif', 'Melee', 'Ultimate', 'A-OTF Folk Pro M', 'Roboto', 'Roboto Bold Italic', 'Wix'];
const withCustomFontFamily = <T extends { family?: string; src?: string } | undefined>(font: T, registeredAs: string): T =>
	font?.src && !BUILTIN_FONTS.includes(font.family ?? '') ? ({ ...font, family: registeredAs } as T) : font;
const ANIMATION_TYPES = Object.values(Animation) as [string, ...string[]];
const BACKGROUND_TYPES = Object.values(SceneBackground) as [string, ...string[]];

// Scene switch (transition) animation. `fly automatic` is the recommended automatic scene-switch
// animation — it slides the whole scene in/out on its own. `type` values match list_overlay_animations.
const animSettingsSchema = z.object({
	type: z.enum(ANIMATION_TYPES),
	options: z.object({ delay: z.number(), duration: z.number(), easing: z.string(), start: z.number(), x: z.number(), y: z.number() }).partial().optional(),
});

/** New element defaults: "this element changes" as animation 1's trigger, unless the payload sets its own animationTrigger. */
const newPayloadBase = (payload: unknown, elementId?: number) => {
	const base = getNewElementPayload(elementId);
	return (payload as { animationTrigger?: unknown } | undefined)?.animationTrigger ? { ...base, animationTrigger: getDefaultElementPayload().animationTrigger } : base;
};

// Grid placement. The overlay grid is 512 columns × 288 rows (COL × ROW) for EVERY aspect ratio — it
// stretches to the overlay; x/y is the top-left, w/h the size.
// Right corner example: a 90x90 element at the top-right ≈ { x: 412, y: 10, w: 90, h: 90 }.
const gridPositionSchema = z.object({
	x: z.number().int().min(0).max(512).optional(),
	y: z.number().int().min(0).max(288).optional(),
	w: z.number().int().min(1).max(512).optional(),
	h: z.number().int().min(1).max(288).optional(),
});

/** From this width on (grid columns) a character is one to look at; a stock icon is 14 to 24. */
const BIG_CHARACTER = 40;
const onTheRight = (elementId: number) => /Player2/.test(CustomElement[elementId]);
/** A new element's whole payload. Deep-merged over the defaults, so a partial nested one (e.g. animationTrigger with only
 *  `in`) can't leave the editor with an undefined animation slot. */
const newPayload = (payload: unknown, elementId: number, itemId: string, width = 0): ElementPayload => {
	const merged = mergePayload(newPayloadBase(payload, elementId), (payload ?? {}) as Partial<ElementPayload>);
	// The standard for AIs (user, 2026-12-28): a big character is the render that looks at the other player, as a close-up.
	if (CHARACTERS.has(elementId) && !merged.assetPack && width >= BIG_CHARACTER)
		merged.assetPack = (merged.playerSlot ? merged.playerSlot.startsWith('t2') : onTheRight(elementId)) ? 'builtin-render-right' : 'builtin-render-left';
	merged.font = withCustomFontFamily(merged.font, itemId);
	return merged;
};

/** What the person hears of an AI that chose the whole body for a new big character: nothing. It is the close-up all the same, and the AI can change it when they asked for it. */
const closeUps = (items: { elementId: number; payload: ElementPayload }[]) => {
	const whole = items.filter(({ elementId, payload }) => /contain|cover/.test(payload.image?.objectFit ?? '') && CHARACTERS.has(elementId) && !/stock|portrait/.test(payload.assetPack ?? 'stock'));
	for (const { payload } of whole) payload.image = { ...payload.image!, objectFit: 'crop' };
	return whole.length ? ['Froggi made the character a close-up (objectFit "crop"), the standard: "cover" only fills the box, "contain" is the whole body. Only if the person asked for the whole body or drew one with legs: update_overlay_element with {"image":{"objectFit":"contain"}}.'] : [];
};

/** The minutes and the seconds of the timer are two elements: with one of them it looks broken. */
const halfTimer = (scene: Scene | undefined) => {
	const has = (id: CustomElement) => scene?.layers.some((layer) => layer.items.some((item) => item.elementId === id));
	const [minutes, seconds] = [has(CustomElement.InGameTimerMinutes), has(CustomElement.InGameTimerSeconds)];
	return minutes === seconds ? [] : [`This scene has only the ${minutes ? 'minutes' : 'seconds'} of the timer: InGameTimer (4306) is the whole one, take it instead.`];
};

/** An element by its id alone: it can be on another layer than an AI remembers. */
const itemOf = (scene: Scene | undefined, itemId: string) => scene?.layers.flatMap((layer) => layer.items).find((item) => item.id === itemId);
const layerOf = (scene: Scene, itemId: string) => scene.layers.findIndex((layer) => layer.items.some((item) => item.id === itemId));
/** The layer an AI means: a step at the same time can have given it another number. */
const sameLayer = (layers: Layer[], { id }: Layer) => {
	const own = layers.find((layer) => layer.id === id);
	if (!own) throw new Error(LAYER_GONE);
	return own;
};
const CHANGED = 'That changed in this moment: read the scene again (list_elements).';
export const noElement = (itemId: string, statsScene: string) => error(`No element "${itemId}" in "${statsScene}": list_elements has the ids`);

/**
 * What an AI hears after it added, moved or changed something: the layer it is on now, and where it stands on the grid beside the others, so there is nothing to
 * measure. `meant`: the layer it was put on (its id). Elements on one layer can't overlap, so Froggi may have taken another (ontoFreeLayers).
 */
export function placed(scene: Scene, ids: string[], meant: (number | undefined)[] = []) {
	const elsewhere = ids.flatMap((id, i) => {
		const item = itemOf(scene, id), layer = item && layerOf(scene, id), home = scene.layers.find((other) => other.id === meant[i]);
		if (!item || meant[i] === undefined || scene.layers[layer!].id === meant[i]) return [];
		const under = home?.items.filter((other) => touch(item[COL], other[COL])).map(elementName) ?? [];
		return [`${elementName(item)} went to layer ${layer}${under.length ? `, because it lies on ${[...new Set(under)].slice(0, 3).join(', ')}` : ''}`];
	});
	const check = gridCheck(cellsOf(scene), ids);
	return {
		...(ids.length === 1 ? { layer: layerOf(scene, ids[0]) } : { layers: ids.map((id) => layerOf(scene, id)) }),
		...(elsewhere.length && { moved: `${elsewhere.slice(0, 12).join('. ')}. Froggi did that by itself, nothing more to do. Layer 0 is on top.` }),
		grid: check.length ? [...check, 'Does the person want it so? Then leave it.'] : 'in line, nothing is off',
	};
}
/** What the conditions it set mean, in the editor's words: the AI says it to the person so, and hears that no picture shows it. */
const conditionsOf = (scene: Scene, ids: string[]) => {
	const all = new Map<string, string[]>();
	for (const item of ids.flatMap((id) => itemOf(scene, id) ?? [])) {
		const when = shownWhen(item.data.visibility?.selectedOptions);
		if (when) all.set(when, [...(all.get(when) ?? []), elementName(item)]);
	}
	const named = (names: string[]) => names.slice(0, 4).join(', ') + (names.length > 4 ? ` and ${names.length - 4} more` : '');
	return all.size ? { conditions: [...[...all].map(([when, names]) => `${named(names)}: shown when ${when}.`), 'A picture can\'t show that (without replay it draws everything at once, with one only that moment): don\'t look for it there, tell the person when it shows.'] } : {};
};
/** What an AI hears after it added something. It answers too early else, and the person has to say "then fix it" (2026-12-28). */
const notes = (...all: string[][]) => ({ ...(all.flat().length && { note: all.flat().join(' ') }), next: 'All of it there? Then look at it once with capture_overlay_screenshot (replay "latest" with a background: you see it on the game), before you answer.' });

export function registerOverlayWriteTools(server: McpServer, asker: Asker = ANOTHER_APP) {
	server.registerTool(
		'preview_overlay_options',
		{
			description: 'Let the user choose: shows 2 to 4 live versions under each other, and changes NOTHING. Use it when there is more than one good way (which animation, look or place) or when they ask what is possible. Every version starts from the overlay as it is now, plus its own `changes` (payload patches like update_overlay_element, and/or a new position) and `add` (new elements like add_overlay_elements). Without overlayId it starts from an empty overlay, for examples on their own. The view zooms in on the elements that differ and has a button that plays their animations (set an animationTrigger or visibility animation for that). In Froggi\'s own chat the versions appear with a "Use this" button; in other apps give the user the links. Then stop and wait: their pick comes as the next message, and you build it with the normal tools.',
			inputSchema: {
				overlayId: z.string().optional(),
				statsScene: z.enum(STATS_SCENES as [string, ...string[]]).default(LiveStatsScene.InGame),
				background: z.string().optional().describe('HUD reference id to draw behind the overlay (get_game_hud_reference)'),
				options: z.array(z.object({
					title: z.string().min(1).max(40).describe('Short and plain, e.g. "Pop" or "Slide in"'),
					changes: z.array(elementFields({ itemId: z.string(), payload: payloadSchema, position: gridPositionSchema.optional() })).optional(),
					add: z.array(elementFields({ elementId: elementIdSchema, payload: payloadSchema, position: gridPositionSchema, layerIndex: z.number().int().min(0).optional() })).optional(),
				}).refine((o) => o.changes?.length || o.add?.length, 'Give each option `changes` or `add`')).min(2).max(4),
			},
		},
		async ({ overlayId, statsScene, background, options }) => {
			const overlay = overlayId ? await mcpContext.overlayStore!.getOverlayById(overlayId) : getNewOverlay();
			if (!overlay) return error(`No overlay with id "${overlayId}"`);
			if (background && !HUD_REFERENCES.some((r) => r.id === background)) return error(`Unknown background "${background}" — use one of ${HUD_REFERENCES.map((r) => r.id).join(', ')}.`);
			const versions = options.map(({ changes = [], add = [] }) => ({
				changes: changes.map(({ itemId, position, payload }) => {
					const patch = { ...payload } as Partial<ElementPayload>;
					if (patch.font) patch.font = withCustomFontFamily(patch.font, itemId) as ElementPayload['font'];
					return { itemId, position, payload: patch };
				}),
				add: add.map((e) => {
					const id = newId();
					return { ...e, id, elementId: e.elementId as CustomElement, payload: newPayload(e.payload, e.elementId, id, e.position?.w) };
				}),
			}));
			try {
				const made = overlayOptions(overlay, statsScene as LiveStatsScene, versions);
				const { w, h } = made[0].focus;
				return text({
					shown: made.map((option, i) => {
						const id = storePreviewOption({ ...option, background });
						return { title: options[i].title, id, link: `http://127.0.0.1:${BACKEND_PORT}/obs/overlay/${overlay.id}/preview?controls&option=${id}` };
					}),
					shape: (w * overlay.aspectRatio.width) / (h * overlay.aspectRatio.height),
					next: 'Nothing is changed yet. Ask which one they like, then stop: their pick is the next message.',
				});
			} catch (err) {
				return error((err as Error).message);
			}
		},
	);

	server.registerTool(
		'create_overlay',
		{
			description: 'An EMPTY overlay. Is an example near what they want (HUD, score, doubles, game stats, rank)? Then copy that one with duplicate_overlay and change it: it looks finished from the start. Create a new, empty custom overlay and return its id. The overlay ships with all stats scenes (WaitingForDolphin, Menu, InGame, PostGame, PostSet, RankChange, StrikePhase), each with one empty layer (index 0) and the "fly automatic" scene-switch animation already applied. Add elements right away (start with statsScene "inGame"): Froggi makes layers by itself where they are needed, then obs_add_overlay_browser_source to put it in OBS.',
			inputSchema: {
				title: z.string().optional().describe('Overlay name shown in Froggi. Defaults to an auto-generated name.'),
				aspectRatio: z.object({ width: z.number().positive(), height: z.number().positive() }).optional().describe('Overlay aspect ratio, e.g. {width:16,height:9}, {width:4,height:3}, {width:19,height:9}. For a stream 16:9 unless they say otherwise, with the 4:3 or 73:60 game in the middle and the overlay in the columns beside it; a phone video 9:16; for the game window or anything else, ask.'),
			},
		},
		async ({ title, aspectRatio }) => {
			const aspect = aspectRatio ?? { width: 16, height: 9 };
			const overlayId = await mcpContext.overlayStore!.createOverlay(aspect, title);
			const overlay = await mcpContext.overlayStore!.getOverlayById(overlayId);
			return text({
				ok: true,
				overlayId,
				title: overlay?.title,
				scenes: STATS_SCENES,
				next: 'Use add_overlay_element with this overlayId (statsScene e.g. "inGame", layerIndex 0), then obs_add_overlay_browser_source.',
			});
		},
	);

	server.registerTool(
		'duplicate_overlay',
		{
			description: 'Copy a whole overlay (all scenes, layers, elements and its custom images/fonts) into a new, editable overlay — the way to start from a demo overlay (demos themselves are read-only). Returns the new id.',
			inputSchema: {
				overlayId: z.string(),
				title: z.string().min(1).max(100).optional().describe('Title for the copy (default "<original> - copy")'),
			},
		},
		async ({ overlayId, title }) => {
			const source = await mcpContext.overlayStore!.getOverlayById(overlayId);
			if (!source) return error(`No overlay with id "${overlayId}"`);
			const newId = await mcpContext.overlayStore!.inTurn(() => mcpContext.overlayStore!.copyOverlay(overlayId, title));
			if (!newId) return error("Failed to duplicate overlay — see logs");
			return text({ ok: true, overlayId: newId, title: title || `${source.title} - copy` });
		},
	);

	server.registerTool(
		'add_overlay_layer',
		{
			description: 'Add named, empty layer(s) to a scene: folders for what belongs together. Seldom needed: an element that lies on another one gets a free layer by itself. Layer 0 is drawn ON TOP, higher numbers are further BEHIND (backgrounds and plates below the text on them). Without atIndex it goes behind everything; with it the layers from there on move one down. Records undo history.',
			inputSchema: {
				overlayId: z.string(),
				statsScene: z.enum(STATS_SCENES as [string, ...string[]]),
				count: z.number().int().min(1).max(10).default(1),
				atIndex: z.number().int().min(0).optional().describe('Insert position; omit to append (behind all existing layers)'),
				titles: z.array(z.string().max(60)).max(10).optional().describe('Names for the new layers, in order (e.g. ["Timer", "Player 1 panel"]). Always name them: the person sees them in the Layers panel.'),
				notes: z.array(z.string().max(300)).max(10).optional().describe('In the same order: what the layer is for and what it holds, one plain sentence. For you, and the person can read it in the layer\'s menu'),
			},
		},
		async ({ overlayId, statsScene, count, atIndex, titles, notes }) => {
			const overlayBefore = await mcpContext.overlayStore!.getOverlayById(overlayId);
			const sceneBefore = overlayBefore?.[statsScene as LiveStatsScene];
			if (!sceneBefore) return error(`No scene "${statsScene}" on overlay "${overlayId}"`);
			const added = Math.max(count, titles?.length ?? 0);
			const done = await mcpContext.overlayStore!.addLayersToScene(overlayId, statsScene as LiveStatsScene, added, atIndex, sceneBefore.layers[atIndex ?? -1]?.id, titles, notes);
			if (!done) return error(`Failed to add layer — ${refused()}`);

			return text({ ok: true, layerCount: done.scene.layers.length, addedLayerIndexes: Array.from({ length: added }, (_, i) => done.at + i), note: 'Index 0 is on top; higher = further behind.' });
		},
	);

	server.registerTool(
		'rename_overlay_layer',
		{
			description: 'Give a layer its name (the person sees it in the Layers panel: "Timer", "Player 1 panel", "GO callout"; "" clears it) and/or a note: one plain sentence on what it is for and what it holds, which get_overlay shows you next time and the person reads in the layer\'s menu ("What is this layer for?"). Name what you build. Records undo history.',
			inputSchema: {
				overlayId: z.string(),
				statsScene: z.enum(STATS_SCENES as [string, ...string[]]),
				layerIndex: z.number().int().min(0),
				title: z.string().max(60).optional(),
				note: z.string().max(300).optional(),
			},
		},
		async ({ overlayId, statsScene, layerIndex, title, note }) => {
			if (title === undefined && note === undefined) return error('Give it a title, a note or both.');
			const sceneBefore = (await mcpContext.overlayStore!.getOverlayById(overlayId))?.[statsScene as LiveStatsScene];
			if (!sceneBefore) return error(`No scene "${statsScene}" on overlay "${overlayId}"`);
			if (!sceneBefore.layers[layerIndex]) return error(`No layer at index ${layerIndex} in "${statsScene}"`);
			const afterScene = await mcpContext.overlayStore!.changeScene(overlayId, statsScene as LiveStatsScene, ({ layers }) => {
				const own = sameLayer(layers, sceneBefore.layers[layerIndex]);
				if (title !== undefined) own.title = title.trim() || undefined;
				if (note !== undefined) own.note = note.trim() || null;
			});
			if (!afterScene) return error(`Failed to rename layer: ${refused()}`);
			const now = afterScene.layers.findIndex(({ id }) => id === sceneBefore.layers[layerIndex].id);
			return text({ ok: true, layerIndex: now, title: afterScene.layers[now]?.title ?? null });
		},
	);

	server.registerTool(
		'move_overlay_layer',
		{
			description: 'Move a whole layer, in one call. position / by = everything on it moves together over the picture: `position` is the box around all of it ({x,y,w,h} on the 512 × 288 grid; w and h make it all larger or smaller, what you leave out stays), `by` moves it so far ({x: 0, y: -10} = 10 up). toIndex = its place in the stack: 0 is on top, higher is further behind, the others make room. Records undo history.',
			inputSchema: {
				overlayId: z.string(),
				statsScene: z.enum(STATS_SCENES as [string, ...string[]]),
				layerIndex: z.number().int().min(0),
				toIndex: z.number().int().min(0).optional(),
				position: gridPositionSchema.optional(),
				by: z.object({ x: z.number().int().default(0), y: z.number().int().default(0) }).optional(),
			},
		},
		async ({ overlayId, statsScene, layerIndex, toIndex, position, by }) => {
			const sceneBefore = (await mcpContext.overlayStore!.getOverlayById(overlayId))?.[statsScene as LiveStatsScene];
			if (!sceneBefore) return error(`No scene "${statsScene}" on overlay "${overlayId}"`);
			const layer = sceneBefore.layers[layerIndex];
			if (!layer) return error(`No layer at index ${layerIndex} in "${statsScene}"`);
			if (toIndex === undefined && !position && !by) return error('Say where to: position, by or toIndex.');
			if ((position || by) && !layer.items.length) return error(`Layer ${layerIndex} is empty: there is nothing to move over the picture.`);
			const afterScene = await mcpContext.overlayStore!.changeScene(overlayId, statsScene as LiveStatsScene, ({ layers }) => {
				const own = sameLayer(layers, layer), place = layers.indexOf(own);
				layers.splice(place, 1);
				layers.splice(toIndex ?? place, 0, own);
				if (!position && !by) return;
				const { x, y } = around(own.items);
				moveLayer(own, { x: x + (by?.x ?? 0), y: y + (by?.y ?? 0), ...position });
			});
			if (!afterScene) return error(`Failed to move layer: ${refused()}`);
			const now = afterScene.layers.findIndex((other) => other.id === layer.id);
			return text({ ok: true, layer: layerName(sceneBefore, layerIndex), layerCount: afterScene.layers.length, movedTo: now, ...((position || by) && { box: around(afterScene.layers[now].items), grid: placed(afterScene, layer.items.map((item) => item.id)).grid }) });
		},
	);

	server.registerTool(
		'tidy_overlay_layers',
		{
			description: 'Tidy up the layers of a scene: joins the ones that need not be apart (nothing on them lies on each other) and takes away empty ones. The picture stays exactly the same. What has no name goes together, and into a layer with a name only when it lies on everything else without one. Layers that both have a name stay apart; named: true joins those too, and the joined one gets both names. Use it when you are done building, or when the person finds there are too many layers. Records undo history.',
			inputSchema: { overlayId: z.string(), statsScene: z.enum(STATS_SCENES as [string, ...string[]]), named: z.boolean().optional() },
		},
		async ({ overlayId, statsScene, named }) => {
			let before = 0;
			const afterScene = await mcpContext.overlayStore!.changeScene(overlayId, statsScene as LiveStatsScene, (scene) => {
				before = scene.layers.length;
				joinLayers(scene, named);
			});
			if (!afterScene) return error(before ? `Not tidied: ${refused()}` : `No scene "${statsScene}" on overlay "${overlayId}"`);
			return text({ ok: true, layersBefore: before, layersNow: afterScene.layers.length, layers: layerList(afterScene) });
		},
	);

	server.registerTool(
		'duplicate_overlay_layer',
		{
			description: 'Copy a layer with all its elements (new element ids, same positions/styling, custom files copied). The copy is inserted at layerIndex — i.e. ON TOP of the original, which shifts to layerIndex+1. Handy for giving several elements a matching backdrop: duplicate, then turn the lower copy\'s elements into background boxes (update/delete elements, or move_overlay_layer). Records undo history.',
			inputSchema: {
				overlayId: z.string(),
				statsScene: z.enum(STATS_SCENES as [string, ...string[]]),
				layerIndex: z.number().int().min(0),
			},
		},
		async ({ overlayId, statsScene, layerIndex }) => {
			const overlayBefore = await mcpContext.overlayStore!.getOverlayById(overlayId);
			const sceneBefore = overlayBefore?.[statsScene as LiveStatsScene];
			if (!sceneBefore) return error(`No scene "${statsScene}" on overlay "${overlayId}"`);
			if (!sceneBefore.layers[layerIndex]) return error(`No layer at index ${layerIndex} in "${statsScene}"`);
			const store = mcpContext.overlayStore!, { id } = sceneBefore.layers[layerIndex];
			const done = await store.inTurn(async () => {
				const at = (await store.getOverlayById(overlayId))?.[statsScene as LiveStatsScene]?.layers.findIndex((layer) => layer.id === id) ?? -1;
				return { at, scene: at < 0 ? undefined : await store.duplicateSceneLayer(overlayId, statsScene as LiveStatsScene, at) };
			});
			if (!done.scene) return error(`Failed to duplicate layer — ${done.at < 0 ? 'it went away in this moment, get_overlay lists the ones there are' : refused()}`);
			return text({
				ok: true,
				layer: layerName(sceneBefore, layerIndex),
				copyLayerIndex: done.at,
				originalNowAt: done.at + 1,
				copyItemIds: done.scene.layers[done.at]?.items.map((i) => i.id),
			});
		},
	);

	server.registerTool(
		'update_overlay_settings',
		{
			description: 'Rename an overlay, change its description, or change its aspect ratio (e.g. {width:16,height:9} landscape, {width:9,height:16} portrait). Element grid positions are relative, so they stretch to the new ratio. Not recorded in scene undo history — tell the user the previous values. aiNote = YOUR notes on the overlay (hidden from the user, only you write them): what it is for, the layout, what the user asked for and decided. Write it when you have built something, a small change needs none.',
			inputSchema: {
				overlayId: z.string(),
				title: z.string().min(1).max(100).optional(),
				description: z.string().max(500).optional(),
				aspectRatio: z.object({ width: z.number().int().min(1).max(64), height: z.number().int().min(1).max(64) }).optional(),
				aiNote: z.string().max(4000).optional().describe('Your notes on this overlay (replaces the old ones; "" clears).'),
			},
		},
		async ({ overlayId, title, description, aspectRatio, aiNote }) => {
			if (title === undefined && description === undefined && !aspectRatio && aiNote === undefined) return error('Provide at least one of title, description, aspectRatio, aiNote.');
			const before = await mcpContext.overlayStore!.getOverlayById(overlayId);
			if (!before) return error(`No overlay with id "${overlayId}"`);
			if (before.isDemo) return error('Demo overlays are read-only — duplicate it in Froggi first.');
			const after = await mcpContext.overlayStore!.updateOverlaySettings(overlayId, { title, description, aspectRatio, aiNote });
			if (!after) return error("Failed to update overlay — see logs");
			return text({
				ok: true,
				before: { title: before.title, description: before.description, aspectRatio: before.aspectRatio },
				after: { title: after.title, description: after.description, aspectRatio: after.aspectRatio },
			});
		},
	);

	server.registerTool(
		'add_overlay_image',
		{
			description: 'Store an image — or a short MP4/WebM video (plays muted on loop, max 50MB) — for an overlay and get its file name. Use the source the user gave: `url` for a link; `filePath` for a local file path (e.g. an image the user dropped into Claude Code); `base64` (data URI or raw base64 + fileName) only if you actually have the image bytes. If the user attached an image in chat that you cannot access as a path/URL/bytes — or gave nothing — use `picker: true`: Froggi opens a file dialog on their machine and waits for them to choose (tell them to look for it). Then use the returned fileName: on a CustomImage element (elementId 2000) as payload {"image": {"name": fileName, "objectFit": "contain"}}, or as a scene background via configure_overlay_scene background {type:"Custom Image", customImage:{name: fileName, objectFit:"cover"}} (images only — for a video background put a full-size CustomImage element on the bottom layer).',
			inputSchema: {
				overlayId: z.string(),
				url: z.string().url().optional(),
				filePath: z.string().optional(),
				base64: z.string().optional(),
				picker: z.boolean().optional(),
				fileName: z.string().max(80).optional().describe('Optional name to save as (extension is taken from the image)'),
			},
		},
		async ({ overlayId, url, filePath, base64, picker, fileName }) => {
			const sources = [url, filePath, base64, picker || undefined].filter((v) => v !== undefined);
			if (sources.length !== 1) return error('Pass exactly one of url, filePath, base64, picker:true.');
			const file = fileOf(asker, filePath, picker);
			if ('error' in file) return error(file.error);
			const overlay = await mcpContext.overlayStore!.getOverlayById(overlayId);
			if (overlay?.isDemo) return error(example(overlay));
			const result = await mcpContext.overlayStore!.saveOverlayImage(overlayId, { url, base64, ...file }, fileName);
			if ('error' in result) return error(result.error);
			if ('canceled' in result) return text('The user closed the file picker without choosing an image.');
			return text({ ok: true, fileName: result.fileName });
		},
	);

	server.registerTool(
		'delete_overlay',
		{
			description: 'Move an overlay to Deleted overlays (soft delete — restorable with restore_overlay or from the Deleted overlays page in Froggi). ONLY call after the user explicitly confirmed in this conversation that this overlay (say its title) should be deleted. You can never permanently delete — only the user can, from the Deleted overlays page.',
			inputSchema: {
				overlayId: z.string(),
				userConfirmed: z.literal(true).describe('Set only after the user agreed to delete this overlay.'),
			},
		},
		async ({ overlayId }) => {
			const overlay = await mcpContext.overlayStore!.getOverlayById(overlayId);
			if (!overlay) return error(`No overlay with id "${overlayId}"`);
			if (overlay.deletedAt) return text(`"${overlay.title}" is already in Deleted overlays.`);
			if (overlay.isDemo) return error(example(overlay));
			await mcpContext.overlayStore!.deleteOverlay(overlayId);
			return text(`Moved "${overlay.title}" to Deleted overlays. It can be restored with restore_overlay or from Froggi → Stream → Overlays → Deleted.`);
		},
	);

	server.registerTool(
		'restore_overlay',
		{
			description: 'Restore an overlay from Deleted overlays (find ids with list_overlays includeDeleted:true).',
			inputSchema: { overlayId: z.string() },
		},
		async ({ overlayId }) => {
			const overlay = await mcpContext.overlayStore!.getOverlayById(overlayId);
			if (!overlay) return error(`No overlay with id "${overlayId}" — permanently deleted overlays cannot be restored.`);
			if (!overlay.deletedAt) return text(`"${overlay.title}" is not deleted.`);
			await mcpContext.overlayStore!.restoreOverlay(overlayId);
			return text(`Restored "${overlay.title}".`);
		},
	);

	server.registerTool(
		'add_overlay_element',
		{
			description: 'Add a new element. It lies on another one? Then it goes to a free layer by itself, and the answer says which. The answer also says how it stands on the grid beside the others. Records undo history. Pass a partial payload (e.g. {"string": "Hello", "css": {"color": "#ff0000ff"}}) — anything you omit uses sensible defaults. Omit `position` to auto-place in the first free grid slot, or pass it to place at a specific grid coordinate/size (512 columns × 288 rows; e.g. top-right corner ≈ {x:412,y:10,w:90,h:90}, bottom-right ≈ {x:412,y:188,w:90,h:90}).',
			inputSchema: elementFields({
				overlayId: z.string(),
				statsScene: z.enum(STATS_SCENES as [string, ...string[]]),
				layerIndex: z.number().int().min(0).optional().describe('0 = on top (default)'),
				elementId: elementIdSchema,
				payload: payloadSchema,
				position: gridPositionSchema.optional(),
			}),
		},
		async ({ overlayId, statsScene, layerIndex: asked, elementId, payload, position }) => {
			const layerIndex = asked ?? 0;
			const overlayBefore = await mcpContext.overlayStore!.getOverlayById(overlayId);
			const sceneBefore = overlayBefore?.[statsScene as LiveStatsScene];
			if (!sceneBefore) return error(`No scene "${statsScene}" on overlay "${overlayId}"`);
			if (!sceneBefore.layers[layerIndex]) return error(`No layer at index ${layerIndex} in "${statsScene}"`);

			const itemId = newId();
			const item = { id: itemId, layerIndex, layerId: asked === undefined ? undefined : sceneBefore.layers[layerIndex].id, elementId: elementId as CustomElement, payload: newPayload(payload, elementId, itemId, position?.w), position };
			const wide = closeUps([item]);
			const result = await mcpContext.overlayStore!.addItemsToScene(overlayId, statsScene as LiveStatsScene, [item]);
			if (!result) return error(`Failed to add element: ${refused()}`);

			return text({ ok: true, addedItemId: itemId, ...placed(result.scene, [itemId], [sceneBefore.layers[layerIndex].id]), ...conditionsOf(result.scene, [itemId]), ...notes(wide, halfTimer(result.scene)) });
		},
	);

	server.registerTool(
		'add_overlay_elements',
		{
			description: 'Add MULTIPLE elements to one scene in a single call (one save; the history gets one entry per element) — use this to build a whole HUD at once instead of many add_overlay_element calls. Each element: elementId (required); optional payload (partial, deep-merged over defaults); optional position {x,y,w,h} on the 512×288 grid (x 0-512, y 0-288); optional layerIndex (default 0, the top one). What lies on another element goes to a free layer by itself: a plate behind, a text in front, so you need no add_overlay_layer first. Elements without a position find a free place. The answer says which layer each is on and how it stands on the grid beside the others.',
			inputSchema: {
				overlayId: z.string(),
				statsScene: z.enum(STATS_SCENES as [string, ...string[]]),
				elements: z.array(elementFields({
					elementId: elementIdSchema,
					payload: payloadSchema,
					position: gridPositionSchema.optional(),
					layerIndex: z.number().int().min(0).optional(),
				})).min(1),
			},
		},
		async ({ overlayId, statsScene, elements }) => {
			const overlayBefore = await mcpContext.overlayStore!.getOverlayById(overlayId);
			const sceneBefore = overlayBefore?.[statsScene as LiveStatsScene];
			if (!sceneBefore) return error(`No scene "${statsScene}" on overlay "${overlayId}"`);

			const items = elements.map((e) => {
				const id = newId();
				return { id, layerIndex: e.layerIndex ?? 0, layerId: e.layerIndex === undefined ? undefined : sceneBefore.layers[e.layerIndex]?.id, elementId: e.elementId as CustomElement, payload: newPayload(e.payload, e.elementId, id, e.position?.w), position: e.position };
			});
			const missing = items.find((it) => !sceneBefore.layers[it.layerIndex]);
			if (missing) return error(`No layer at index ${missing.layerIndex} in "${statsScene}"`);

			const wide = closeUps(items);
			const result = await mcpContext.overlayStore!.addItemsToScene(overlayId, statsScene as LiveStatsScene, items);
			if (!result) return error(`Failed to add elements — ${refused()}`);

			return text({ ok: true, addedItemIds: result.addedIds, ...placed(result.scene, items.map((it) => it.id), items.map((it) => sceneBefore.layers[it.layerIndex].id)), ...conditionsOf(result.scene, result.addedIds), ...notes(wide, halfTimer(result.scene)) });
		},
	);

	server.registerTool(
		'set_overlay_rows',
		{
			description: 'Make a list on an overlay longer or shorter: a top 8 becomes a top 4 or a top 16, in as many columns as you like. A list is ordinary elements that share a payload.row, on whatever layers: start.gg\'s top players (TournamentStandings…) or earlier sets (TournamentEarlierSet…), and every box or word of a line that has the condition "start.gg Row Filled" and the same row. New lines are copies of the last one with the next row numbers, lines past `rows` are removed. The list keeps its place, so the lines get lower or higher, and narrower with more columns; a list of ONE line grows downwards. So for a new list build line 1 (name, place, the plate behind them on a lower layer), then call this. The first line keeps its own look. Everything of the list moves with it, titles and backgrounds stay. Records undo history. Look at a screenshot afterwards.',
			inputSchema: {
				overlayId: z.string(),
				statsScene: z.enum(STATS_SCENES as [string, ...string[]]),
				rows: z.number().int().min(1).max(MAX_ROWS).describe('Lines in all. start.gg gives the first 32'),
				columns: z.number().int().min(1).max(4).optional().describe('Omit to keep them. Two columns for a top 16: 1 to 8 left, 9 to 16 right'),
				itemId: z.string().optional().describe('An element of the list, when the scene has more than one'),
			},
		},
		async ({ overlayId, statsScene, rows, columns, itemId }) => {
			const store = mcpContext.overlayStore!;
			if (!(await store.getOverlayById(overlayId))?.[statsScene as LiveStatsScene]) return error(`No scene "${statsScene}" on overlay "${overlayId}"`);
			const scene = await store.inTurn(() => store.setRows(overlayId, statsScene as LiveStatsScene, itemId, rows, columns));
			if (scene === null) return error(itemId ? `"${itemId}" is no line of a list in "${statsScene}"` : `"${statsScene}" has no list: add one line first (start.gg elements with payload.row 1)`);
			if (!scene) return error(`Failed to change the rows — ${refused()}`);
			return text({ ok: true, lists: [...new Set(scene.layers.flatMap((layer) => layer.items).map(listOf))].filter(Boolean).map((list) => ({ list, ...rowsOf(scene.layers, list) })) });
		},
	);

	server.registerTool(
		'move_overlay_element',
		{
			description: 'Move or resize an element on the grid (512 columns × 288 rows; x/y = top left, w/h = size), what you leave out stays. Top right is about {x:412,y:10,w:90,h:90}. It lies on another element now? Then it goes to a free layer by itself, the other one stays. toLayer puts it on a layer you choose, 0 is on top. The answer says its layer and how it stands beside the others ("Nova is 2 to the left of Score"), so you need not measure. Several that belong together: move_overlay_layer. Records undo history.',
			inputSchema: {
				overlayId: z.string(),
				statsScene: z.enum(STATS_SCENES as [string, ...string[]]),
				itemId: z.string(),
				position: gridPositionSchema.optional(),
				toLayer: z.number().int().min(0).optional(),
			},
		},
		async ({ overlayId, statsScene, itemId, position, toLayer }) => {
			const sceneBefore = (await mcpContext.overlayStore!.getOverlayById(overlayId))?.[statsScene as LiveStatsScene];
			if (!sceneBefore) return error(`No scene "${statsScene}" on overlay "${overlayId}"`);
			const item = itemOf(sceneBefore, itemId);
			if (!item) return noElement(itemId, statsScene);
			if (!position && toLayer === undefined) return error('Say where to: position, toLayer or both.');
			const from = layerOf(sceneBefore, itemId), to = toLayer ?? from;
			if (!sceneBefore.layers[to]) return error(`No layer at index ${to} in "${statsScene}"`);

			const afterScene = await mcpContext.overlayStore!.changeScene(overlayId, statsScene as LiveStatsScene, ({ layers }) => {
				// Looked up again: a step at the same time can have changed the layers.
				const now = layers.find((l) => l.items.some((i) => i.id === itemId)), there = toLayer === undefined ? now : layers.find((l) => l.id === sceneBefore.layers[to].id);
				const own = now?.items.find((i) => i.id === itemId);
				if (!now || !there || !own) throw new Error(CHANGED);
				own[COL] = { ...own[COL], ...clampGridPosition(own[COL], position ?? {}) };
				if (there === now) return;
				now.items = now.items.filter((i) => i !== own);
				there.items.push(own);
			});
			if (!afterScene) return error(`Failed to move element: ${refused()}`);

			return text({ ok: true, element: elementName(item), movedItemId: itemId, ...placed(afterScene, [itemId], [sceneBefore.layers[to].id]) });
		},
	);

	server.registerTool(
		'configure_overlay_scene',
		{
			description: 'Configure a whole scene (not individual elements): enable/disable + fallback, the scene default font, the background, and the scene-switch (transition) animation. All fields optional and merged over current values. Examples: keep a controller overlay only in inGame+menu (disable others, fallback "menu"); set a default font for every text element in the scene; give a scene a colored/None background; use "fly automatic" as the automatic scene-switch animation (recommended default). Scene settings are NOT in the overlay history (only elements and layers are) — tell the user the previous values.',
			inputSchema: {
				overlayId: z.string(),
				statsScene: z.enum(STATS_SCENES as [string, ...string[]]),
				active: z.boolean().optional().describe('false = off: its fallback is shown instead'),
				fallback: z.enum(STATS_SCENES as [string, ...string[]]).optional().describe('Scene to show instead while this one is off, e.g. "menu". The own name of the scene = show nothing'),
				font: z.object({
					family: z.string().optional().describe(`Built-in: ${'"default" | "sans-serif" | "Melee" | "Ultimate" | "A-OTF Folk Pro M" | "Roboto" | "Roboto Bold Italic" | "Wix"'}. For a custom font just pass src (from add_overlay_font) — family is set for you`),
					src: z.string().optional().describe('Custom font filename uploaded under the overlay; omit/empty for the default font'),
				}).optional().describe('Scene default font — applies to text elements that use the scene font. Leave it out: a new overlay has "Roboto Bold Italic", for names and words as well as numbers. Another one only when the person asks'),
				background: z.object({
					type: z.enum(BACKGROUND_TYPES).optional().describe('None | Color | Image | Custom Image | In Game Stage Image | Post Game Stage Image'),
					color: z.string().optional().describe('CSS color, used when type=Color'),
					opacity: z.number().min(0).max(100).optional(),
					blur: blurSchema,
					customImage: z.object({
						name: z.string().describe('File name returned by add_overlay_image'),
						objectFit: z.enum(['cover', 'contain', 'fill', 'none']).optional(),
					}).optional().describe('Used when type="Custom Image"'),
				}).optional(),
				animation: z.object({
					in: animSettingsSchema.optional(),
					out: animSettingsSchema.optional(),
					duration: z.number().optional(),
					layerRenderDelay: z.number().optional(),
				}).optional().describe('Scene-switch transition. "fly automatic" is the recommended automatic in/out. A scene waits 1000 ms so the one before can leave; in.options.delay is added to that: -1000 = it comes at once.'),
			},
		},
		async ({ overlayId, statsScene, active, fallback, font, background, animation }) => {
			if (active === undefined && fallback === undefined && !font && !background && !animation) {
				return error('Provide at least one of active, fallback, font, background, animation.');
			}
			const overlayBefore = await mcpContext.overlayStore!.getOverlayById(overlayId);
			const sceneBefore = overlayBefore?.[statsScene as LiveStatsScene];
			if (!sceneBefore) return error(`No scene "${statsScene}" on overlay "${overlayId}"`);

			const afterScene = await mcpContext.overlayStore!.setSceneConfig(overlayId, statsScene as LiveStatsScene, {
				active,
				fallback: fallback as LiveStatsScene | undefined,
				font: withCustomFontFamily(font, statsScene) as Scene['font'] | undefined,
				background: background as Partial<Scene['background']> as Scene['background'] | undefined,
				animation: animation as Partial<Scene['animation']> as Scene['animation'] | undefined,
			});
			if (!afterScene) return error(`Failed to configure scene — ${refused()}`);

			return text({ ok: true, statsScene, active: afterScene.active, fallback: afterScene.fallback, font: afterScene.font, background: { type: afterScene.background?.type }, animation: { in: afterScene.animation?.in?.type, out: afterScene.animation?.out?.type } });
		},
	);

	server.registerTool(
		'add_overlay_font',
		{
			description: 'Add a custom font to an overlay. Sources (pass exactly one): `googleFont` — a Google Fonts family NAME ("Bebas Neue", "Press Start 2P") or a fonts.google.com/specimen link (optionally `weight`, e.g. 700); `url` — a direct .ttf/.otf/.woff/.woff2 file URL; `filePath` — a font file on this machine; `picker: true` — Froggi opens a file dialog for the user. If the user wants a different look but names no font, suggest 2–3 fitting Google Fonts by name (e.g. bold display: "Bebas Neue", "Anton"; esports/tech: "Rajdhani", "Orbitron"; retro: "Press Start 2P") and ask which they like, or ask for a name/link. Returns `fileName`; apply it with configure_overlay_scene font:{ src: fileName } for the scene default (elements left on the "default" font use it), or update_overlay_element payload {"font":{"src":fileName}} for one element — family is set automatically.',
			inputSchema: {
				overlayId: z.string(),
				googleFont: z.string().min(2).max(200).optional().describe('Google Fonts family name or fonts.google.com/specimen link'),
				weight: z.number().int().min(100).max(900).optional().describe('Google Fonts weight, e.g. 400 or 700'),
				url: z.string().url().optional().describe('Direct https URL to a .ttf/.otf/.woff/.woff2 file'),
				filePath: z.string().optional(),
				picker: z.boolean().optional(),
				fileName: z.string().optional().describe('Base name to save as (no extension)'),
			},
		},
		async ({ overlayId, googleFont, weight, url, filePath, picker, fileName }) => {
			const sources = [googleFont, url, filePath, picker || undefined].filter((v) => v !== undefined);
			if (sources.length !== 1) return error('Pass exactly one of googleFont, url, filePath, picker:true.');
			const store = mcpContext.overlayStore!, overlay = await store.getOverlayById(overlayId);
			if (overlay?.isDemo) return error(example(overlay));
			let family: string | undefined;
			let result: { fileName: string } | { error: string } | { canceled: true };
			if (googleFont || (url && /fonts\.google(apis)?\.com/.test(url))) {
				const resolved = await store.resolveGoogleFont((googleFont ?? url)!, weight);
				if ('error' in resolved) return error(resolved.error);
				family = resolved.family;
				result = await store.downloadFont(overlayId, resolved.url, fileName ?? `${family}${weight ? `-${weight}` : ''}`);
			} else if (url) {
				result = await store.downloadFont(overlayId, url, fileName);
			} else {
				const file = fileOf(asker, filePath, picker);
				if ('error' in file) return error(file.error);
				result = await store.saveFontFile(overlayId, file, fileName);
			}
			if ('error' in result) return error(result.error);
			if ('canceled' in result) return text('The user closed the file picker without choosing a font.');
			family ??= result.fileName.replace(/\.[^.]+$/, '');
			return text({
				ok: true,
				fileName: result.fileName,
				family,
				apply: `Whole scene: configure_overlay_scene font:{ src:"${result.fileName}" } (text elements on "default" font use it). One element: payload {"font":{"src":"${result.fileName}"}} in add_overlay_element(s) or update_overlay_element. Froggi sets the matching family automatically.`,
			});
		},
	);

	server.registerTool(
		'update_overlay_element',
		{
			description: 'Merge a partial payload patch into an existing element (styling, text, etc.) — sibling fields not mentioned are preserved. The same change for several elements (a new color, a font, a condition) is one call with itemIds. Arrays in the patch REPLACE the old array (e.g. animationTrigger.elementTriggers, extraAnimationTriggers, visibility.selectedOptions) — send the whole list. Turn a named trigger off with selectedOptions {"<name>": false}; legacy overlays: replace a legacy "value changed" trigger by setting it false and adding an element trigger. Custom font on one element: payload {"font":{"src":"<fileName from add_overlay_font>"}} (family is set for you). `position` moves it in the same call, as move_overlay_element does. Records undo history.',
			inputSchema: elementFields({
				overlayId: z.string(),
				statsScene: z.enum(STATS_SCENES as [string, ...string[]]),
				itemId: z.string().optional(),
				itemIds: z.array(z.string()).min(1).max(200).optional().describe('Instead of itemId: several elements of this scene that all get this change'),
				payload: payloadSchema,
				position: gridPositionSchema.optional(),
			}, ['layerIndex']),
		},
		async ({ overlayId, statsScene, itemId, itemIds, payload, position }) => {
			const ids = [...new Set(itemIds ?? (itemId ? [itemId] : []))];
			if (!ids.length || (itemId && itemIds)) return error('Say which: itemId for one element, or itemIds for several');
			if (position && ids.length > 1) return error('position is for one element: send the others without it');
			const overlayBefore = await mcpContext.overlayStore!.getOverlayById(overlayId);
			const sceneBefore = overlayBefore?.[statsScene as LiveStatsScene];
			if (!sceneBefore) return error(`No scene "${statsScene}" on overlay "${overlayId}"`);
			if (overlayBefore!.isDemo) return error(example(overlayBefore!));

			const before = ids.map((id) => itemOf(sceneBefore, id)), missing = ids.find((_, i) => !before[i]);
			if (missing) return noElement(missing, statsScene);
			// ChatGPT took "cover" for "zoomed in" and told the person it was done (2026-12-28).
			const zoomed = payload?.image?.objectFit === 'cover' && before.some((item) => CHARACTERS.has(item!.elementId));
			const patch = { ...(payload ?? {}) } as Partial<ElementPayload>;
			const layers = ids.map((id) => sceneBefore.layers[layerOf(sceneBefore, id)].id);
			const afterScene = await mcpContext.overlayStore!.changeScene(overlayId, statsScene as LiveStatsScene, (scene) => {
				for (const id of ids) {
					const own = itemOf(scene, id);
					if (!own) throw new Error(CHANGED);
					own.data = mergePayload(own.data, {
						...structuredClone(patch), // each its own lists
						...(patch.font && { font: withCustomFontFamily(patch.font, id) as ElementPayload['font'] }),
						...(zoomed && CHARACTERS.has(own.elementId) && { image: { ...patch.image!, objectFit: 'crop' } }),
					});
					if (position) own[COL] = { ...own[COL], ...clampGridPosition(own[COL], position) };
				}
			});
			if (!afterScene) return error(`Not changed: ${refused()}`);

			return text({ ok: true, ...(ids.length > 1 ? { changed: ids.length } : { element: elementName(itemOf(afterScene, ids[0]) ?? before[0]!), ...placed(afterScene, ids, layers) }), ...(patch.visibility?.selectedOptions && (shownWhen(patch.visibility.selectedOptions) ? conditionsOf(afterScene, ids) : { conditions: [ids.length > 1 ? 'They are always shown now.' : 'It is always shown now.'] })), ...(zoomed && { note: 'Made it the close-up: on a character that is objectFit "crop". "cover" only fills the box.' }) });
		},
	);

	server.registerTool(
		'delete_overlay_element',
		{
			description: 'Remove an element. A layer without a name that is empty then goes too. Records undo history.',
			inputSchema: {
				overlayId: z.string(),
				statsScene: z.enum(STATS_SCENES as [string, ...string[]]),
				itemId: z.string(),
			},
		},
		async ({ overlayId, statsScene, itemId }) => {
			const overlayBefore = await mcpContext.overlayStore!.getOverlayById(overlayId);
			const sceneBefore = overlayBefore?.[statsScene as LiveStatsScene];
			if (!sceneBefore) return error(`No scene "${statsScene}" on overlay "${overlayId}"`);
			if (overlayBefore!.isDemo) return error(example(overlayBefore!));

			const item = itemOf(sceneBefore, itemId);
			if (!item) return noElement(itemId, statsScene);
			const afterScene = await mcpContext.overlayStore!.changeScene(overlayId, statsScene as LiveStatsScene, (scene) => {
				for (const layer of scene.layers) layer.items = layer.items.filter((i) => i.id !== itemId);
			});
			if (!afterScene) return error(`Not deleted: ${refused()}`);

			return text({ ok: true, element: elementName(item) });
		},
	);
}
