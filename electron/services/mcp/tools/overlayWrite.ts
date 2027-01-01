import { z } from 'zod';
import { merge } from 'lodash';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { mcpContext } from '../mcpContext';
import { ANOTHER_APP, type Asker } from '../mcpTokens';
import { fileOf } from './chats';
import { Animation, LiveStatsScene, SceneBackground } from '../../../../frontend/src/lib/models/enum';
import { CustomElement } from '../../../../frontend/src/lib/models/constants/customElement';
import type { ElementPayload, Scene } from '../../../../frontend/src/lib/models/types/overlay';
import { CHARACTERS, getDefaultElementPayload, getNewElementPayload } from '../../../../frontend/src/lib/utils/overlayElementDefaults';
import { BACKEND_PORT, COL, MAX_BLUR } from '../../../../frontend/src/lib/models/const';
import { elementName } from '../../../../frontend/src/lib/utils/elementKind';
import { listOf, MAX_ROWS, rowsOf } from '../../../../frontend/src/lib/utils/overlayRows';
import { HUD_REFERENCES } from '../../../../frontend/src/lib/content/hudReferences';
import { newId } from '../../../utils/functions';
import { getNewOverlay } from '../../../utils/overlayHandler';
import { overlayOptions, type GridPosition } from '../../../utils/overlayItems';
import { storePreviewOption } from '../../../utils/previewStates';

const text = (value: unknown) => ({ content: [{ type: 'text' as const, text: typeof value === 'string' ? value : JSON.stringify(value) }] });
const error = (message: string) => ({ content: [{ type: 'text' as const, text: message }], isError: true });
// Why the store refused the last scene write (overlap on one layer, demo overlay), else the log hint.
const refused = () => {
	const why = mcpContext.overlayStore?.sceneRejection ?? 'see logs';
	// ChatGPT heard this and asked the person if it should rearrange everything (2026-12-28).
	return /overlap on one layer/.test(why) ? `${why}. Nothing was changed. Layer 0 is on top, add_overlay_layer makes a new one: do it and try again, without asking the person` : why;
};
/** As the editor's Layers panel calls it. (An element's name comes from `elementName`; the chat shows both behind the step.) */
const layerName = (scene: Scene, index: number) => scene.layers[index].title || `Layer ${index + 1}`;
const example = ({ title }: { title: string }) => `"${title}" is an example that comes with Froggi: it can't be changed or deleted, only duplicated.`;

const STATS_SCENES = Object.values(LiveStatsScene);

// Fonts built into Froggi (the editor's font dropdown). A custom font file belongs to the SCENE NAME (scene font)
// or the ELEMENT ID (element font): its src only shows if family is that scene name / item id (drawnFont).
const BUILTIN_FONTS = ['default', 'sans-serif', 'Melee', 'Ultimate', 'A-OTF Folk Pro M', 'Roboto', 'Roboto Bold Italic', 'Wix'];
const withCustomFontFamily = <T extends { family?: string; src?: string } | undefined>(font: T, registeredAs: string): T =>
	font?.src && !BUILTIN_FONTS.includes(font.family ?? '') ? ({ ...font, family: registeredAs } as T) : font;
const ELEMENT_TYPES = Object.values(CustomElement).filter((v) => typeof v === 'number') as CustomElement[];
const ANIMATION_TYPES = Object.values(Animation) as [string, ...string[]];
const BACKGROUND_TYPES = Object.values(SceneBackground) as [string, ...string[]];

// Scene switch (transition) animation. `fly automatic` is the recommended automatic scene-switch
// animation — it slides the whole scene in/out on its own. `type` values match list_overlay_animations.
const animSettingsSchema = z.object({
	type: z.enum(ANIMATION_TYPES),
	options: z.object({ delay: z.number(), duration: z.number(), easing: z.string(), start: z.number(), x: z.number(), y: z.number() }).partial().optional(),
});

// Loose passthrough — MCP tool callers supply a partial payload; the shape is merged over
// getDefaultElementPayload() before use, so no field here needs to be required.
/** New element defaults: "this element changes" as animation 1's trigger, unless the payload sets its own animationTrigger. */
const newPayloadBase = (payload: unknown, elementId?: number) => {
	const base = getNewElementPayload(elementId);
	return (payload as { animationTrigger?: unknown } | undefined)?.animationTrigger ? { ...base, animationTrigger: getDefaultElementPayload().animationTrigger } : base;
};
const blurSchema = z.number().min(0).max(MAX_BLUR).optional().describe(`0 = sharp, ${MAX_BLUR} = the most`);
const partialPayloadSchema = z.object({ blur: blurSchema, stageBehind: z.boolean().optional(), camera: z.enum(['players', 'stage']).optional(), sound: z.boolean().optional(), dotSize: z.number().min(2).max(40).optional(), letterSpacing: z.number().min(-50).max(200).optional(), capitals: z.boolean().optional() }).passthrough().optional();

// Grid placement. The overlay grid is 512 columns × 288 rows (COL × ROW) for EVERY aspect ratio — it
// stretches to the overlay; x/y is the top-left, w/h the size.
// Right corner example: a 90x90 element at the top-right ≈ { x: 412, y: 10, w: 90, h: 90 }.
const gridPositionSchema = z.object({
	x: z.number().int().min(0).max(512).optional(),
	y: z.number().int().min(0).max(288).optional(),
	w: z.number().int().min(1).max(512).optional(),
	h: z.number().int().min(1).max(288).optional(),
});

const elementIdSchema = z.number().refine((v) => ELEMENT_TYPES.includes(v as CustomElement), 'Unknown elementId — see list_elements or the CustomElement enum');
/** From this width on (grid columns) a character is one to look at; a stock icon is 14 to 24. */
const BIG_CHARACTER = 40;
const onTheRight = (elementId: number) => /Player2/.test(CustomElement[elementId]);
/** A new element's whole payload. Deep-merged over the defaults, so a partial nested one (e.g. animationTrigger with only
 *  `in`) can't leave the editor with an undefined animation slot. */
const newPayload = (payload: unknown, elementId: number, itemId: string, width = 0): ElementPayload => {
	const merged: ElementPayload = merge(newPayloadBase(payload, elementId), payload as Partial<ElementPayload> | undefined);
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

type Placed = { layerIndex: number; position?: GridPosition };
type Box = Required<GridPosition>;
const isBox = (position?: GridPosition): position is Box => !!position && [position.x, position.y, position.w, position.h].every((n) => n !== undefined);
/**
 * Elements on one layer can't overlap, and an AI that hears "no" asks the person. So one that would overlap goes to another layer by itself:
 * above what it lies on, or below when it is the bigger one (a plate behind a text). Changes `layerIndex`, and makes the layers that are missing.
 */
async function toFreeLayers(overlayId: string, statsScene: LiveStatsScene, scene: Scene, items: Placed[]): Promise<string[]> {
	const stack: Box[][] = scene.layers.map((layer) => layer.items.map((item) => item[COL]));
	const given = items.map((item) => stack[item.layerIndex]);
	const hits = (layer: Box[], a: Box) => layer.filter((b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h);
	let [above, below, moved] = [0, 0, false];
	const layers = items.map(({ position }, i) => {
		let layer = given[i];
		if (!isBox(position)) return layer; // the store finds it a free place
		const under = hits(layer, position);
		if (under.length) {
			moved = true;
			const at = stack.indexOf(layer), bigger = under.every((b) => position.w * position.h > b.w * b.h);
			const free = (bigger ? stack.slice(at + 1) : stack.slice(0, at).reverse()).find((other) => !hits(other, position).length);
			layer = free ?? [];
			if (!free) bigger ? (stack.push(layer), below++) : (stack.unshift(layer), above++);
		}
		layer.push(position);
		return layer;
	});
	if (above) await mcpContext.overlayStore!.inTurn(() => mcpContext.overlayStore!.addLayersToScene(overlayId, statsScene, above, 0));
	if (below) await mcpContext.overlayStore!.inTurn(() => mcpContext.overlayStore!.addLayersToScene(overlayId, statsScene, below));
	items.forEach((item, i) => (item.layerIndex = stack.indexOf(layers[i])));
	return moved ? [`Elements on one layer can't overlap, so Froggi put some on another one. Where each is now (0 is on top): ${items.map((item) => item.layerIndex).join(', ')}.`] : [];
}
/** What an AI hears after it added something. It answers too early else, and the person has to say "then fix it" (2026-12-28). */
const notes = (...all: string[][]) => ({ ...(all.flat().length && { note: all.flat().join(' ') }), next: 'All of it there? Then capture_overlay_screenshot (replay "latest" with a background: you see it on the game). It also says what is wrong: fix that, and look again, before you answer.' });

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
					changes: z.array(z.object({ itemId: z.string(), payload: partialPayloadSchema, position: gridPositionSchema.optional() })).optional(),
					add: z.array(z.object({ elementId: elementIdSchema, payload: partialPayloadSchema, position: gridPositionSchema, layerIndex: z.number().int().min(0).optional() })).optional(),
				}).refine((o) => o.changes?.length || o.add?.length, 'Give each option `changes` or `add`')).min(2).max(4),
			},
		},
		async ({ overlayId, statsScene, background, options }) => {
			const overlay = overlayId ? await mcpContext.overlayStore!.getOverlayById(overlayId) : getNewOverlay();
			if (!overlay) return error(`No overlay with id "${overlayId}"`);
			if (background && !HUD_REFERENCES.some((r) => r.id === background)) return error(`Unknown background "${background}" — use an id from get_game_hud_reference.`);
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
			description: 'An EMPTY overlay. Is an example near what they want (HUD, score, doubles, game stats, rank)? Then copy that one with duplicate_overlay and change it: it looks finished from the start. Create a new, empty custom overlay and return its id. The overlay ships with all stats scenes (WaitingForDolphin, Menu, InGame, PostGame, PostSet, RankChange, StrikePhase), each with one empty layer (index 0) and the "fly automatic" scene-switch animation already applied. Plan layers first (add_overlay_layer) when elements will sit close together, then add elements (start with statsScene "inGame"), then obs_add_overlay_browser_source to put it in OBS.',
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
			const newId = await mcpContext.overlayStore!.copyOverlay(overlayId, title);
			if (!newId) return error("Failed to duplicate overlay — see logs");
			return text({ ok: true, overlayId: newId, title: title || `${source.title} - copy` });
		},
	);

	server.registerTool(
		'add_overlay_layer',
		{
			description: 'Add empty layer(s) to a scene. Layer order: index 0 is drawn ON TOP, higher indexes are further BEHIND (so backgrounds/panels go on a higher index than the text drawn over them). Use separate layers for elements that sit close together or overlap — e.g. all stock icons on one layer, percentages on another; HUD elements can share a layer unless they are close together. Default appends at the end (behind everything); pass atIndex to insert elsewhere (existing layers at/after it shift +1). Records undo history. Returns the scene\'s new layer count and the added indexes.',
			inputSchema: {
				overlayId: z.string(),
				statsScene: z.enum(STATS_SCENES as [string, ...string[]]),
				count: z.number().int().min(1).max(10).default(1),
				atIndex: z.number().int().min(0).optional().describe('Insert position; omit to append (behind all existing layers)'),
				titles: z.array(z.string().max(60)).max(10).optional().describe('Names for the new layers, in order (e.g. ["Timer", "P1 panel backdrop"]). Always name layers so the user can find them in the Layers panel.'),
			},
		},
		async ({ overlayId, statsScene, count, atIndex, titles }) => {
			const overlayBefore = await mcpContext.overlayStore!.getOverlayById(overlayId);
			const sceneBefore = overlayBefore?.[statsScene as LiveStatsScene];
			if (!sceneBefore) return error(`No scene "${statsScene}" on overlay "${overlayId}"`);
			const start = Math.min(atIndex ?? sceneBefore.layers.length, sceneBefore.layers.length);

			const added = Math.max(count, titles?.length ?? 0);
			const afterScene = await mcpContext.overlayStore!.inTurn(() => mcpContext.overlayStore!.addLayersToScene(overlayId, statsScene as LiveStatsScene, added, start, titles));
			if (!afterScene) return error(`Failed to add layer — ${refused()}`);

			return text({ ok: true, layerCount: afterScene.layers.length, addedLayerIndexes: Array.from({ length: added }, (_, i) => start + i), note: 'Index 0 is on top; higher = further behind.' });
		},
	);

	server.registerTool(
		'rename_overlay_layer',
		{
			description: 'Give a layer its title (shown in the editor\'s Layers panel; empty string clears it). Name every layer you create or restructure after what it holds — "Timer", "P1 panel", "Stock-loss icons", "GO callout" — so the user can find it. Records undo history.',
			inputSchema: {
				overlayId: z.string(),
				statsScene: z.enum(STATS_SCENES as [string, ...string[]]),
				layerIndex: z.number().int().min(0),
				title: z.string().max(60),
			},
		},
		async ({ overlayId, statsScene, layerIndex, title }) => {
			const overlayBefore = await mcpContext.overlayStore!.getOverlayById(overlayId);
			const sceneBefore = overlayBefore?.[statsScene as LiveStatsScene];
			if (!sceneBefore) return error(`No scene "${statsScene}" on overlay "${overlayId}"`);
			if (!sceneBefore.layers[layerIndex]) return error(`No layer at index ${layerIndex} in "${statsScene}"`);
			const afterScene = await mcpContext.overlayStore!.inTurn(() => mcpContext.overlayStore!.renameLayer(overlayId, statsScene as LiveStatsScene, layerIndex, title));
			if (!afterScene) return error(`Failed to rename layer — ${refused()}`);
			return text({ ok: true, layerIndex, title: afterScene.layers[layerIndex]?.title ?? null });
		},
	);

	server.registerTool(
		'move_overlay_layer',
		{
			description: 'Reorder a scene\'s layers: move the layer at layerIndex to toIndex (others shift). Index 0 is drawn on top, higher = further behind. Records undo history.',
			inputSchema: {
				overlayId: z.string(),
				statsScene: z.enum(STATS_SCENES as [string, ...string[]]),
				layerIndex: z.number().int().min(0),
				toIndex: z.number().int().min(0),
			},
		},
		async ({ overlayId, statsScene, layerIndex, toIndex }) => {
			const overlayBefore = await mcpContext.overlayStore!.getOverlayById(overlayId);
			const sceneBefore = overlayBefore?.[statsScene as LiveStatsScene];
			if (!sceneBefore) return error(`No scene "${statsScene}" on overlay "${overlayId}"`);
			if (!sceneBefore.layers[layerIndex]) return error(`No layer at index ${layerIndex} in "${statsScene}"`);
			const afterScene = await mcpContext.overlayStore!.inTurn(() => mcpContext.overlayStore!.moveLayerTo(overlayId, statsScene as LiveStatsScene, layerIndex, toIndex));
			if (!afterScene) return error(`Failed to move layer — ${refused()}`);
			return text({ ok: true, layer: layerName(sceneBefore, layerIndex), layerCount: afterScene.layers.length, movedTo: Math.min(toIndex, afterScene.layers.length - 1) });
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
			const afterScene = await mcpContext.overlayStore!.inTurn(() => mcpContext.overlayStore!.duplicateSceneLayer(overlayId, statsScene as LiveStatsScene, layerIndex));
			if (!afterScene) return error(`Failed to duplicate layer — ${refused()}`);
			return text({
				ok: true,
				layer: layerName(sceneBefore, layerIndex),
				copyLayerIndex: layerIndex,
				originalNowAt: layerIndex + 1,
				copyItemIds: afterScene.layers[layerIndex]?.items.map((i) => i.id),
			});
		},
	);

	server.registerTool(
		'update_overlay_settings',
		{
			description: 'Rename an overlay, change its description, or change its aspect ratio (e.g. {width:16,height:9} landscape, {width:9,height:16} portrait). Element grid positions are relative, so they stretch to the new ratio. Not recorded in scene undo history — tell the user the previous values. aiNote = YOUR notes on the overlay (hidden from the user, only you write them): what it is for, the layout, what the user asked for and decided — keep it current after you build or change it.',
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
			const after = await mcpContext.overlayStore!.inTurn(() => mcpContext.overlayStore!.updateOverlaySettings(overlayId, { title, description, aspectRatio, aiNote }));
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
			description: 'Add a new element to a layer. Records undo history. Pass a partial payload (e.g. {"string": "Hello", "css": {"color": "#ff0000ff"}}) — anything you omit uses sensible defaults. Omit `position` to auto-place in the first free grid slot, or pass it to place at a specific grid coordinate/size (512 columns × 288 rows; e.g. top-right corner ≈ {x:412,y:10,w:90,h:90}, bottom-right ≈ {x:412,y:188,w:90,h:90}).',
			inputSchema: {
				overlayId: z.string(),
				statsScene: z.enum(STATS_SCENES as [string, ...string[]]),
				layerIndex: z.number().int().min(0),
				elementId: elementIdSchema,
				payload: partialPayloadSchema,
				position: gridPositionSchema.optional(),
			},
		},
		async ({ overlayId, statsScene, layerIndex, elementId, payload, position }) => {
			const overlayBefore = await mcpContext.overlayStore!.getOverlayById(overlayId);
			const sceneBefore = overlayBefore?.[statsScene as LiveStatsScene];
			if (!sceneBefore) return error(`No scene "${statsScene}" on overlay "${overlayId}"`);
			if (!sceneBefore.layers[layerIndex]) return error(`No layer at index ${layerIndex} in "${statsScene}"`);

			const itemId = newId();
			const merged = newPayload(payload, elementId, itemId, position?.w);
			const item = { layerIndex, position }, wide = closeUps([{ elementId, payload: merged }]), layers = await toFreeLayers(overlayId, statsScene as LiveStatsScene, sceneBefore, [item]);
			const afterScene = await mcpContext.overlayStore!.inTurn(() => mcpContext.overlayStore!.addItemToLayer(overlayId, statsScene as LiveStatsScene, item.layerIndex, elementId as CustomElement, merged, itemId, position));
			if (!afterScene) return error(`Failed to add element — ${refused()}`);

			return text({ ok: true, addedItemId: afterScene.layers[item.layerIndex]?.items.at(-1)?.id, ...notes(wide, layers, halfTimer(afterScene)) });
		},
	);

	server.registerTool(
		'add_overlay_elements',
		{
			description: 'Add MULTIPLE elements to one scene in a single call (one save; the history gets one entry per element) — use this to build a whole HUD at once instead of many add_overlay_element calls. Each element: elementId (required); optional payload (partial, deep-merged over defaults); optional position {x,y,w,h} on the 512×288 grid (x 0-512, y 0-288); optional layerIndex (default 0; index 0 is on top — add layers first with add_overlay_layer). Elements without a position auto-place, accounting for others added earlier in the same batch.',
			inputSchema: {
				overlayId: z.string(),
				statsScene: z.enum(STATS_SCENES as [string, ...string[]]),
				elements: z.array(z.object({
					elementId: elementIdSchema,
					payload: partialPayloadSchema,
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
				return { id, layerIndex: e.layerIndex ?? 0, elementId: e.elementId as CustomElement, payload: newPayload(e.payload, e.elementId, id, e.position?.w), position: e.position };
			});
			const missing = items.find((it) => !sceneBefore.layers[it.layerIndex]);
			if (missing) return error(`No layer at index ${missing.layerIndex} in "${statsScene}"`);

			const wide = closeUps(items), layers = await toFreeLayers(overlayId, statsScene as LiveStatsScene, sceneBefore, items);
			const result = await mcpContext.overlayStore!.inTurn(() => mcpContext.overlayStore!.addItemsToScene(overlayId, statsScene as LiveStatsScene, items));
			if (!result) return error(`Failed to add elements — ${refused()}`);

			return text({ ok: true, addedItemIds: result.addedIds, ...notes(wide, layers, halfTimer(result.scene)) });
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
			description: 'Move/resize an existing element within its layer\'s grid (512 columns × 288 rows; x/y = top-left, w/h = size). Omitted fields keep their current value. Records undo history. Use after add_overlay_element to place things in a corner, e.g. top-right ≈ {x:412,y:10,w:90,h:90}.',
			inputSchema: {
				overlayId: z.string(),
				statsScene: z.enum(STATS_SCENES as [string, ...string[]]),
				layerIndex: z.number().int().min(0),
				itemId: z.string(),
				position: gridPositionSchema,
			},
		},
		async ({ overlayId, statsScene, layerIndex, itemId, position }) => {
			const overlayBefore = await mcpContext.overlayStore!.getOverlayById(overlayId);
			const sceneBefore = overlayBefore?.[statsScene as LiveStatsScene];
			if (!sceneBefore) return error(`No scene "${statsScene}" on overlay "${overlayId}"`);
			const item = sceneBefore.layers[layerIndex]?.items.find((i) => i.id === itemId);
			if (!item) return error(`No element "${itemId}" in layer ${layerIndex} of "${statsScene}"`);

			const afterScene = await mcpContext.overlayStore!.inTurn(() => mcpContext.overlayStore!.moveItemInLayer(overlayId, statsScene as LiveStatsScene, layerIndex, itemId, position));
			if (!afterScene) return error(`Failed to move element — ${refused()}`);

			return text({ ok: true, element: elementName(item), movedItemId: itemId });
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

			const afterScene = await mcpContext.overlayStore!.inTurn(() => mcpContext.overlayStore!.setSceneConfig(overlayId, statsScene as LiveStatsScene, {
				active,
				fallback: fallback as LiveStatsScene | undefined,
				font: withCustomFontFamily(font, statsScene) as Scene['font'] | undefined,
				background: background as Partial<Scene['background']> as Scene['background'] | undefined,
				animation: animation as Partial<Scene['animation']> as Scene['animation'] | undefined,
			}));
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
			description: 'Merge a partial payload patch into an existing element (styling, text, etc.) — sibling fields not mentioned are preserved. Arrays in the patch REPLACE the old array (e.g. animationTrigger.elementTriggers, extraAnimationTriggers, visibility.selectedOptions) — send the whole list. Turn a named trigger off with selectedOptions {"<label>": false}; legacy overlays: replace a legacy "value changed" trigger by setting it false and adding an element trigger. Custom font on one element: payload {"font":{"src":"<fileName from add_overlay_font>"}} (family is set for you). Records undo history.',
			inputSchema: {
				overlayId: z.string(),
				statsScene: z.enum(STATS_SCENES as [string, ...string[]]),
				layerIndex: z.number().int().min(0),
				itemId: z.string(),
				payload: partialPayloadSchema,
			},
		},
		async ({ overlayId, statsScene, layerIndex, itemId, payload }) => {
			const overlayBefore = await mcpContext.overlayStore!.getOverlayById(overlayId);
			const sceneBefore = overlayBefore?.[statsScene as LiveStatsScene];
			if (!sceneBefore) return error(`No scene "${statsScene}" on overlay "${overlayId}"`);
			if (overlayBefore!.isDemo) return error(example(overlayBefore!));

			const patch = { ...(payload ?? {}) } as Partial<ElementPayload>;
			if (patch.font) patch.font = withCustomFontFamily(patch.font, itemId) as ElementPayload['font'];
			// ChatGPT took "cover" for "zoomed in" and told the person it was done (2026-12-28).
			const zoomed = patch.image?.objectFit === 'cover' && CHARACTERS.has(sceneBefore.layers[layerIndex]?.items.find((i) => i.id === itemId)?.elementId as number);
			if (zoomed) patch.image = { ...patch.image!, objectFit: 'crop' };
			const afterScene = await mcpContext.overlayStore!.inTurn(() => mcpContext.overlayStore!.updateItemInLayer(overlayId, statsScene as LiveStatsScene, layerIndex, itemId, patch));
			const item = afterScene?.layers[layerIndex]?.items.find((i) => i.id === itemId);
			if (!item) return error(`No element "${itemId}" at layer ${layerIndex} in "${statsScene}"`);

			return text({ ok: true, element: elementName(item), ...(zoomed && { note: 'Made it the close-up: on a character that is objectFit "crop". "cover" only fills the box.' }) });
		},
	);

	server.registerTool(
		'delete_overlay_element',
		{
			description: 'Remove an element from a layer. Records undo history.',
			inputSchema: {
				overlayId: z.string(),
				statsScene: z.enum(STATS_SCENES as [string, ...string[]]),
				layerIndex: z.number().int().min(0),
				itemId: z.string(),
			},
		},
		async ({ overlayId, statsScene, layerIndex, itemId }) => {
			const overlayBefore = await mcpContext.overlayStore!.getOverlayById(overlayId);
			const sceneBefore = overlayBefore?.[statsScene as LiveStatsScene];
			if (!sceneBefore) return error(`No scene "${statsScene}" on overlay "${overlayId}"`);
			if (overlayBefore!.isDemo) return error(example(overlayBefore!));

			const item = sceneBefore.layers[layerIndex]?.items.find((i) => i.id === itemId);
			if (!item) return error(`No element "${itemId}" at layer ${layerIndex} in "${statsScene}"`);
			const afterScene = await mcpContext.overlayStore!.inTurn(() => mcpContext.overlayStore!.deleteItemFromLayer(overlayId, statsScene as LiveStatsScene, layerIndex, itemId));
			if (!afterScene) return error(`Not deleted: ${refused()}`);

			return text({ ok: true, element: elementName(item) });
		},
	);
}
