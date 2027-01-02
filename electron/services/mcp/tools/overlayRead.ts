import { shownScene } from '../../../../frontend/src/lib/utils/overlayAssets';
import { overlayWarnings } from '../../../../frontend/src/lib/utils/overlayWarnings';
import { manualChangesSinceAi as manualChangesSinceAi_ } from '../../../utils/overlayHistory';
import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { mcpContext } from '../mcpContext';
import { LiveStatsScene } from '../../../../frontend/src/lib/models/enum';
import type { Overlay, Scene } from '../../../../frontend/src/lib/models/types/overlay';
import { CustomElement } from '../../../../frontend/src/lib/models/constants/customElement';
import { BACKEND_PORT, COL } from '../../../../frontend/src/lib/models/const';
import { GAME_HUD_GUIDES, HUD_REFERENCES, regionsFor } from '../../../../frontend/src/lib/content/hudReferences';
import { nativeImage } from 'electron';
import { createHash } from 'crypto';
import fs from 'fs';
import path from 'path';
import { SCENE_NAMES } from '../../../../frontend/src/lib/utils/flowProblems';
import { layerList } from '../../../utils/overlayItems';
import { overlayPicture } from '../../../utils/overlayPicture';
import type { McpCaller } from '../mcpTokens';
import { PREVIEW_HTML } from './overlayPreviewView';

const text = (value: unknown) => ({ content: [{ type: 'text' as const, text: typeof value === 'string' ? value : JSON.stringify(value) }] });
const error = (message: string) => ({ content: [{ type: 'text' as const, text: message }], isError: true });

const STATS_SCENES = Object.values(LiveStatsScene);

// Loopback origins only — the preview iframe and edit link never point at a LAN/remote address.
const LOOPBACK_ORIGINS = [`http://127.0.0.1:${BACKEND_PORT}`, `http://localhost:${BACKEND_PORT}`];
const PREVIEW_UI_URI = 'ui://froggi/overlay-preview';
const loopbackUrls = (overlayId: string, statsScene?: string, background?: string) => ({
	previewUrl: `${LOOPBACK_ORIGINS[0]}/obs/overlay/${overlayId}/preview?controls${statsScene ? `&scene=${statsScene}` : ''}${background ? `&bg=${background}` : ''}`,
	editUrl: `${LOOPBACK_ORIGINS[0]}/obs/overlay/${overlayId}/edit${statsScene ? `?scene=${statsScene}` : ''}`,
});

/** Claude hands a view an answer of up to about 150,000 characters; as base64 this is 120,000. */
const MAX_PICTURE = 90_000;
function smallJpeg(png: Buffer) {
	const picture = nativeImage.createFromBuffer(png);
	let jpeg = picture.toJPEG(85);
	for (const quality of [70, 50, 30]) if (jpeg.length > MAX_PICTURE) jpeg = picture.toJPEG(quality);
	return jpeg;
}

function summarizeOverlay(overlay: Record<string, unknown> & { id: string; title: string; isDemo: boolean; aspectRatio: unknown; deletedAt?: string | null; aiNote?: string | null }) {
	const scenes: Record<string, { layers: number; items: number; active: boolean; fallback?: string; showsInstead?: string }> = {};
	for (const statsScene of STATS_SCENES) {
		const scene = overlay[statsScene] as { layers?: { items?: unknown[] }[]; active?: boolean; fallback?: string } | undefined;
		const layers = scene?.layers ?? [];
		scenes[statsScene] = {
			layers: layers.length,
			items: layers.reduce((sum, l) => sum + (l.items?.length ?? 0), 0),
			active: scene?.active ?? false,
			fallback: scene?.fallback,
			// A fallback that is off itself leads on to its own.
			...(!scene?.active && { showsInstead: shownScene(overlay as unknown as Overlay, statsScene as LiveStatsScene) ?? 'nothing' }),
		};
	}
	return { id: overlay.id, title: overlay.title, isDemo: overlay.isDemo, aspectRatio: overlay.aspectRatio, deletedAt: overlay.deletedAt ?? undefined, aiNote: overlay.aiNote || undefined, scenes };
}

export function registerOverlayReadTools(server: McpServer, caller: McpCaller = 'app') {
	const uiMeta = { ui: { csp: { frameDomains: LOOPBACK_ORIGINS }, prefersBorder: false } };
	server.registerResource(
		'overlay_preview',
		PREVIEW_UI_URI,
		{ description: 'Preview of a Froggi overlay: a picture that renews itself, with links to the live preview and the editor', mimeType: 'text/html;profile=mcp-app', _meta: uiMeta },
		async () => ({ contents: [{ uri: PREVIEW_UI_URI, mimeType: 'text/html;profile=mcp-app', text: PREVIEW_HTML, _meta: uiMeta }] }),
	);

	server.registerTool(
		'get_game_hud_reference',
		{
			description: 'Reference screenshots of the GAME\'s own HUD (timer, stock icons, damage percent) with approximate positions on the overlay grid (512 columns × 288 rows). Also returns hudGuide: how that game\'s HUD behaves — each element, where it sits, WHEN it shows (intro, stock loss, off-screen, end) and which Froggi element + conditions recreate it; use it to understand what "looks like Melee/Ultimate" means. Use it two ways: (1) ADD to the game HUD — place extra elements (names, ranks, controller inputs, stats) in the free space around these regions without covering them; (2) REPLACE the game HUD — put custom stock/percent/timer elements exactly on these regions for a custom HUD. References are 16:9, Melee itself is 4:3 or 73:60: pass aspectRatio ({width:4,height:3} or {width:73,height:60}) to get the center crop for an overlay in the shape of the game — regions are re-mapped to that overlay\'s grid and the screenshot is cropped. Without id: lists references.',
			inputSchema: {
				id: z.string().optional(),
				aspectRatio: z.object({ width: z.number().positive(), height: z.number().positive() }).optional().describe('Target overlay aspect ratio; must be equal to or narrower than the reference'),
			},
		},
		async ({ id, aspectRatio }) => {
			if (!id) return text({ references: HUD_REFERENCES.map(({ id, title, game, aspectRatio }) => ({ id, title, game, aspectRatio })), note: 'Fetch one by id for its screenshot, regions and the game\'s HUD guide.' });
			const ref = HUD_REFERENCES.find((r) => r.id === id);
			if (!ref) return error(`No HUD reference "${id}" — call without id to list them.`);
			const { image, regions: _, ...info } = ref;

			// Narrower targets are a centered crop of the reference (full height kept).
			const mapped = regionsFor(ref, aspectRatio);
			if (!mapped) return error(`Target ${aspectRatio!.width}:${aspectRatio!.height} is wider than the ${ref.aspectRatio.width}:${ref.aspectRatio.height} reference — only center crops of narrower ratios are supported.`);
			const { keep, regions } = mapped;

			// Built frontend (build/image/…) in production; frontend/static in dev before a build.
			const root = path.join(__dirname, '../../../../..'); // build_electron/electron/services/mcp/tools → app root
			const file = [path.join(root, 'build/image/hud-references', image), path.join(root, 'frontend/static/image/hud-references', image)].find((f) => fs.existsSync(f));
			const content: ({ type: 'text'; text: string } | { type: 'image'; data: string; mimeType: string })[] = [
				{
					type: 'text',
					text: JSON.stringify({
						...info,
						overlayAspectRatio: aspectRatio ?? ref.aspectRatio,
						grid: '512 columns × 288 rows on the overlay (any aspect ratio); x/y top-left, w/h size; approximate',
						regions,
						hudGuide: GAME_HUD_GUIDES[ref.game],
					}, null, 2),
				},
			];
			if (file) {
				let img = nativeImage.createFromPath(file);
				if (keep < 1) {
					const { width, height } = img.getSize();
					const cropW = Math.round(width * keep);
					img = img.crop({ x: Math.round((width - cropW) / 2), y: 0, width: cropW, height });
				}
				content.push({ type: 'image', data: img.toJPEG(85).toString('base64'), mimeType: 'image/jpeg' });
			} else {
				content.push({ type: 'text', text: '(Screenshot not bundled in this build — use the description and regions.)' });
			}
			return { content };
		},
	);

	server.registerTool(
		'test_overlay_animation',
		{
			description: 'Replay element animations in every open live preview of an overlay (in Froggi\'s own chat, or previewUrl of show_overlay_preview in a browser) — for the user\'s preview. Plays each element\'s animation-trigger out→in and, for elements with visibility animations, hides then shows them. Pass itemId to animate one element (ids from list_elements), or omit for all. Use it after adding animations so the user can see them; the preview also has a "▶ Test animations" button.',
			inputSchema: { overlayId: z.string(), itemId: z.string().optional() },
		},
		async ({ overlayId, itemId }) => {
			const overlay = await mcpContext.overlayStore!.getOverlayById(overlayId);
			if (!overlay) return error(`No overlay with id "${overlayId}"`);
			mcpContext.messageHandler!.sendMessage('PreviewTestAnimation', overlayId, itemId);
			return text(`Replaying ${itemId ? `element ${itemId}` : 'all element'} animations in open previews of "${overlay.title}". If the user has none open, call show_overlay_preview and give them previewUrl first.`);
		},
	);

	server.registerTool(
		'show_overlay_preview',
		{
			description: (caller === 'app'
				? 'Show the user an overlay in the chat. Apps that show MCP Apps (Claude Desktop and others) draw a view with a picture of it that renews itself after every change, and buttons for the live preview and the editor; you get the same picture (black = nothing is there, the game or the stream shows through). The picture stands still: previewUrl is the live preview, with animations, and editUrl Froggi\'s editor. Both open only on this computer. If you have a browser pane of your own (Claude Code), open previewUrl in it; if the app shows no view, give the user both as links.'
				: 'Show the user the live preview of an overlay in this chat, with its animations.')
				+ ' Call it after creating an overlay and again after meaningful changes so the user sees what you built. Pass statsScene to pin the scene you are working on (e.g. "inGame") — otherwise it is the scene Froggi shows right now, the waiting/menu scene while Dolphin is idle. For in-game scenes pass background = a get_game_hud_reference id (matching the user\'s game/HUD; "melee-4x3-no-hud" when the overlay stands beside a 4:3 game or replaces the game HUD, "melee-4x3-right-no-hud" for one wide column) so the overlay is shown over a real game screenshot — narrower overlays get the center crop automatically. For a moment of a real game use capture_overlay_screenshot.',
			inputSchema: {
				overlayId: z.string(),
				statsScene: z.enum(STATS_SCENES as [string, ...string[]]).optional(),
				background: z.string().optional().describe('HUD reference id to draw behind the overlay'),
				known: z.string().optional().describe('Only for the view itself: the version it already shows. Leave it out.'),
			},
			_meta: { ui: { resourceUri: PREVIEW_UI_URI }, 'ui/resourceUri': PREVIEW_UI_URI }, // the second one is for older apps
		},
		async ({ overlayId, statsScene, background, known }) => {
			const overlay = await mcpContext.overlayStore!.getOverlayById(overlayId);
			if (!overlay) return error(`No overlay with id "${overlayId}"`);
			if (background && !HUD_REFERENCES.some((r) => r.id === background)) return error(`Unknown background "${background}" — use one of ${HUD_REFERENCES.map((r) => r.id).join(', ')}.`);
			const asked = (statsScene as LiveStatsScene | undefined) ?? mcpContext.storeLiveStats?.getStatsScene() ?? LiveStatsScene.Menu;
			const scene = shownScene(overlay, asked) ?? asked; // as on stream
			const caption = `${overlay.title}, ${SCENE_NAMES[scene]}`;
			const data = { overlayId, title: overlay.title, caption, statsScene, background, aspectRatio: overlay.aspectRatio, ...loopbackUrls(overlayId, statsScene, background) };
			const links = `Preview of "${overlay.title}" (${scene}): ${data.previewUrl}\nEdit in browser: ${data.editUrl}`;
			const version = createHash('sha1').update(JSON.stringify([overlay, scene, background])).digest('hex').slice(0, 12);
			// Froggi's own chat shows the live page.
			if (caller !== 'app' || known === version) return { content: [{ type: 'text' as const, text: links }], structuredContent: { ...data, version } };
			try {
				const { png } = await overlayPicture(`${overlayId}/preview?${new URLSearchParams({ scene, ...(background && { bg: background }) })}`, overlay.aspectRatio, { longSide: 960, transparent: true });
				return {
					content: [{ type: 'text' as const, text: links }, { type: 'image' as const, data: smallJpeg(png).toString('base64'), mimeType: 'image/jpeg' }],
					structuredContent: { ...data, version },
				};
			} catch (err) {
				return { content: [{ type: 'text' as const, text: `${links}\nNo picture this time: ${(err as Error).message}` }], structuredContent: data };
			}
		},
	);

	server.registerTool(
		'list_overlays',
		{
			description: 'List overlays with per-scene layer/item counts. Deleted overlays are hidden unless includeDeleted:true (they carry deletedAt; restore with restore_overlay). Use get_overlay for full detail on one.',
			inputSchema: { includeDeleted: z.boolean().optional() },
		},
		async ({ includeDeleted }) => {
			const overlays = await mcpContext.overlayStore!.getOverlays();
			return text(Object.values(overlays).filter((o) => includeDeleted || !o.deletedAt).map((o) => summarizeOverlay(o as never)));
		},
	);

	server.registerTool(
		'get_overlay',
		{
			description: 'One overlay, like a folder you open step by step. First (only overlayId, or with statsScene for one scene): every scene with the short list of its layers, each with its name, your note on it, what it holds and the box around it; layer 0 is on top. Then ONE layer in full with statsScene + layerIndex: every element on it with all its settings (payload). Ask for the layers you need, not for everything; verbose:true is the whole overlay, very long. manualChangesSinceAi = how many element / layer changes the user made by hand since your last edit (get_overlay_history shows them). `warnings` (scene → item id → [{ text, flow }]) lists what the overlay points at that does not exist: a Video key no enabled flow sets a video for, an image without a file (nothing is drawn), or an element trigger watching an element that is gone (e.g. after importing an overlay). `flow` = turning that flow on fixes it: offer it, the editor has a button for it too.',
			inputSchema: { overlayId: z.string(), statsScene: z.enum(STATS_SCENES as [string, ...string[]]).optional(), layerIndex: z.number().int().min(0).optional(), verbose: z.boolean().optional() },
		},
		async ({ overlayId, statsScene, layerIndex, verbose }) => {
			const overlay = await mcpContext.overlayStore!.getOverlayById(overlayId);
			if (!overlay) return error(`No overlay with id "${overlayId}"`);
			if (layerIndex !== undefined) {
				if (!statsScene) return error('Which scene? Pass statsScene with layerIndex.');
				const layer = overlay[statsScene as LiveStatsScene]?.layers[layerIndex];
				return layer ? text({ statsScene, ...layerList(overlay[statsScene as LiveStatsScene])[layerIndex], items: layer.items.map(({ data: payload, ...item }) => ({ ...item, payload })) }) : error(`No layer at index ${layerIndex} in "${statsScene}"`);
			}
			// Things the overlay points at that don't exist (video keys no enabled flow sets, element triggers on
			// deleted elements) — fix them or tell the user (utils/overlayWarnings.ts; the editor shows them too).
			const warnings = overlayWarnings(overlay as never, mcpContext.flowService?.getFlows() ?? []);
			const short = summarizeOverlay(overlay as never);
			const scenes = Object.entries(short.scenes).filter(([name]) => !statsScene || name === statsScene).map(([name, scene]) => [name, { ...scene, ...(scene.items && { layers: layerList(overlay[name as LiveStatsScene] as Scene) }) }]);
			const result = verbose ? overlay : { ...short, scenes: Object.fromEntries(scenes) };
			// Edits the user made by hand since your last change (details: get_overlay_history).
			const manualChangesSinceAi = manualChangesSinceAi_(await mcpContext.overlayHistory!.rows(overlayId)).overlay;
			return text({ ...result, ...(Object.keys(warnings).length ? { warnings } : {}), ...(manualChangesSinceAi ? { manualChangesSinceAi } : {}) });
		},
	);

	server.registerTool(
		'list_elements',
		{
			description: 'List elements in one scene of an overlay — id, element type, layer index, grid position/size, your aiNote, manualChangesSinceAi (the user\'s edits of an element since you last changed it — see get_overlay_history), and when each element shows (visibleWhen = visibility conditions) / what animates it (animatesOn = animation trigger). Read those to understand what an element is for (e.g. a stock row only visible on stock loss). layerIndex = only that layer. get_overlay with statsScene + layerIndex has the full styling of one layer.',
			inputSchema: { overlayId: z.string(), statsScene: z.enum(STATS_SCENES as [string, ...string[]]), layerIndex: z.number().int().min(0).optional() },
		},
		async ({ overlayId, statsScene, layerIndex: only }) => {
			const overlay = await mcpContext.overlayStore!.getOverlayById(overlayId);
			const scene = overlay?.[statsScene as LiveStatsScene];
			if (!scene) return error(`No scene "${statsScene}" on overlay "${overlayId}"`);
			const manual = manualChangesSinceAi_(await mcpContext.overlayHistory!.rows(overlayId, { statsScene: statsScene as LiveStatsScene }));

			const elements = scene.layers.flatMap((layer, layerIndex) =>
				(only ?? layerIndex) !== layerIndex ? [] : layer.items.map((item) => ({
					id: item.id,
					elementId: item.elementId,
					elementType: CustomElement[item.elementId] ?? `unknown(${item.elementId})`,
					layerIndex,
					layerTitle: layer.title || undefined,
					position: { x: item[COL]?.x, y: item[COL]?.y, w: item[COL]?.w, h: item[COL]?.h },
					string: item.data?.string || undefined,
					url: item.elementId === CustomElement.CustomBoxIframe ? item.data?.url : undefined,
					// Your note on this element (payload.description, hidden from the user).
					aiNote: item.data?.description || undefined,
					// The user's edits of this element since you last changed it (get_overlay_history itemId for what).
					manualChangesSinceAi: manual.items[item.id],
					// When it shows / what animates it — e.g. a stock icon gated on "Player 1 Stock 3", or a
					// banner that plays on "Player1 Stock Loss".
					visibleWhen: item.data?.visibility?.selectedOptions?.length ? item.data.visibility.selectedOptions : undefined,
					animatesOn: item.data?.animationTrigger?.selectedOptions && Object.keys(item.data.animationTrigger.selectedOptions).length ? item.data.animationTrigger.selectedOptions : undefined,
				})),
			);
			return text(elements);
		},
	);

	server.registerTool(
		'get_overlay_preview_url',
		{
			description: 'The URL(s) that render a custom overlay live (the same page OBS loads as a browser source). Returns the local URL, and a public URL when a tunnel is up. The overlay is a square 1:1 page that shows the current game state; with Dolphin idle it shows idle/empty art. Use the local URL for an OBS browser source or a browser on this machine; the public URL (ngrok, or Tailscale only if Funnel is on) is the one an external viewer or an in-chat iframe could load — a tailnet-only Tailscale URL and a localhost URL are NOT reachable from outside this machine.',
			inputSchema: { overlayId: z.string() },
		},
		async ({ overlayId }) => {
			const overlay = await mcpContext.overlayStore!.getOverlayById(overlayId);
			if (!overlay) return error(`No overlay with id "${overlayId}"`);
			const route = `/obs/overlay/${overlay.id}`;
			const local = mcpContext.storeSettings!.getLocalUrl();
			const ts = mcpContext.messageHandler!.getTailscaleStatus?.();
			const ngrok = mcpContext.ngrokService!.getStatus?.().url ?? mcpContext.messageHandler!.getNgrokUrl?.();
			// Tailscale Funnel serves the app/overlay port (BACKEND_PORT) publicly over real HTTPS with
			// no interstitial — the preferred embed source. Tailnet-only serve does NOT map this port.
			const tailscaleFunnelUrl = ts?.funnelActive ? mcpContext.messageHandler!.getTailscaleUrl?.() : undefined;
			const ngrokUrl = ngrok ? `${ngrok}${route}` : undefined;
			const tsUrl = tailscaleFunnelUrl ? `${tailscaleFunnelUrl}${route}` : undefined;
			return text({
				overlayId: overlay.id,
				title: overlay.title,
				aspectRatio: overlay.aspectRatio,
				aspectRatioCss: overlay.aspectRatio ? `${overlay.aspectRatio.width}/${overlay.aspectRatio.height}` : '16/9',
				localUrl: `${local.local}${route}`,
				editUrl: loopbackUrls(overlay.id).editUrl,
				localNetworkUrl: `${local.external}${route}`,
				// Prefer Tailscale Funnel for embedding: HTTPS, no warning page. ngrok works but its
				// free-tier interstitial can't be clicked through inside an iframe.
				publicUrl: tsUrl ?? ngrokUrl,
				sharing: 'publicUrl opens all of the user\'s Froggi to look at, not only this overlay (explain_topic public-link). Say so before they share it: only with people they trust.',
				tailscaleFunnelUrl: tsUrl,
				ngrokUrl,
				tailscaleFunnelActive: ts?.funnelActive ?? false,
				note: tsUrl
					? 'publicUrl is the Tailscale Funnel URL — HTTPS, no interstitial, best for an in-chat iframe.'
					: ngrokUrl
						? 'Only ngrok is public. It works but its free-tier browser-warning page blocks iframe embeds (you cannot click through inside the chat). Turn on Tailscale\'s "Public link" (Funnel, Settings → Remote access) for a clean, interstitial-free HTTPS URL.'
						: 'No public tunnel is up. Turn on the "Public link" of Tailscale (Funnel, recommended) or ngrok in Settings → Remote access. Tailnet-only Tailscale serve does NOT expose the overlay port. Otherwise open localUrl on this machine or add it to OBS.',
			});
		},
	);
}
