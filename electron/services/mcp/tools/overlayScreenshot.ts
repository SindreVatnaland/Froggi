import path from 'path';
import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { mcpContext } from '../mcpContext';
import { LiveStatsScene } from '../../../../frontend/src/lib/models/enum';
import { HUD_REFERENCES, regionsFor } from '../../../../frontend/src/lib/content/hudReferences';
import { CustomElement } from '../../../../frontend/src/lib/models/constants/customElement';
import { getElementKind } from '../../../../frontend/src/lib/utils/elementKind';
import { shownScene } from '../../../../frontend/src/lib/utils/overlayAssets';
import { measureOverlay, overlayPicture } from '../../../utils/overlayPicture';
import { overlayReport } from '../../../utils/overlayMeasure';
import { forReport } from '../reportPictures';
import { previewStateFromReplay, storePreviewState } from '../../../utils/previewStates';

const STATS_SCENES = Object.values(LiveStatsScene) as [string, ...string[]];

/** Which scene, and at which moment: the same for the picture and for the numbers. */
const WHAT = {
	overlayId: z.string(),
	statsScene: z.enum(STATS_SCENES).optional(),
	background: z.string().optional().describe('HUD reference id (get_game_hud_reference)'),
	replay: z.union([z.literal('latest'), z.number().int().min(0).max(9)]).optional(),
	atSeconds: z.number().min(-2).optional().describe('Seconds after GO (default 30; -1 = READY, for what shows before the game; clamped to the game)'),
};
type What = { overlayId: string; statsScene?: string; background?: string; replay?: 'latest' | number; atSeconds?: number };
const refuse = (text: string) => ({ isError: true as const, content: [{ type: 'text' as const, text }] });

async function find({ overlayId, statsScene, background, replay, atSeconds }: What) {
	const overlay = await mcpContext.overlayStore!.getOverlayById(overlayId);
	if (!overlay) return refuse(`No overlay with id "${overlayId}"`);
	const reference = HUD_REFERENCES.find((r) => r.id === background);
	if (background && !reference) return refuse(`Unknown background "${background}" — use an id from get_game_hud_reference.`);

	let stateId = '';
	let note = 'placeholder data';
	if (replay !== undefined) {
		const files = (await mcpContext.statsDisplay?.latestReplayFiles()) ?? [];
		const file = files[replay === 'latest' ? 0 : replay];
		if (!file) return refuse('No replay found at that index — is the Slippi replay folder set in Slippi Launcher?');
		const state = previewStateFromReplay(file, atSeconds ?? 30);
		if (!state) return refuse(`Could not read ${path.basename(file)}`);
		stateId = storePreviewState(state);
		const who = state.currentPlayers.map((p) => p.displayName || p.connectCode || `Port ${p.port}`).join(' vs ');
		note = `replay ${path.basename(file)} (${who}${state.gameSettings.isTeams ? ', doubles' : ''}) at ${atSeconds ?? 30}s`;
	}

	const asked = (statsScene as LiveStatsScene | undefined) ?? LiveStatsScene.InGame;
	const shown = shownScene(overlay, asked); // as on stream
	const scene = shown ?? asked;
	if (!shown) note += `; ${asked} is off and nothing shows on stream then, this is what is in it`;
	else if (scene !== asked) note += `; ${asked} is off, so Froggi shows ${scene}`;
	const params = new URLSearchParams({ scene });
	if (stateId) params.set('state', stateId);
	// READY (-1 s) and what comes before it may cover everything: a versus screen.
	return { overlay, scene, note, reference, params, frozen: !!stateId, playing: !!reference && scene === LiveStatsScene.InGame && (!stateId || (atSeconds ?? 30) >= 0) };
}

/** In numbers and sentences: utils/overlayMeasure.ts. */
async function measure({ overlay, scene, reference, params, frozen, playing }: Exclude<Awaited<ReturnType<typeof find>>, { content: unknown }>, animations?: boolean) {
	const names = (overlay[scene]?.layers ?? []).flatMap((l, layer) => l.items.map((i) => ({ id: i.id, name: CustomElement[i.elementId] ?? String(i.elementId), kind: getElementKind(i.elementId), layer, when: JSON.stringify(i.data?.visibility?.selectedOptions ?? []), color: i.data?.css?.color?.slice(0, 7).toLowerCase(), align: i.data?.class?.alignment })));
	const { drawn, ways } = await measureOverlay(`${overlay.id}/preview?${params}`, overlay.aspectRatio, animations);
	const game = (reference && regionsFor(reference, overlay.aspectRatio)?.regions.filter((r) => r.outsideCrop !== 'fully')) ?? [];
	return overlayReport(drawn, names, { frozen, game, ways, playing });
}

/** Said with every picture: ChatGPT called a HUD done whose timer lay on the game's own (user, 2026-12-28). */
const verdict = (all: string[]) => {
	const problems = all.filter((p) => !p.includes('draws nothing at this moment')); // a name in singles that only doubles have
	return problems.length
		? `\n\nWRONG in this picture, measured by Froggi:\n- ${problems.join('\n- ')}\nThis isn't done: fix these and look again. Keep one only when the person asked for exactly that.`
		: '\n\nNothing is wrong by the numbers. Now look at it as strictly as a viewer: in line, evenly spaced, alike on both sides, nothing twice, easy to read? If not, fix it before you answer.';
};

export function registerOverlayScreenshotTools(server: McpServer) {
	server.registerTool(
		'capture_overlay_screenshot',
		{
			description:
				'Take a screenshot of an overlay so YOU can see it (returns a PNG image) — use it to check your work after building or changing an overlay, and to compare against a HUD reference. Pick the scene with statsScene (default inGame) and the game state: replay = "latest" or 0–9 (0 = newest of the 10 latest replays in the user\'s Slippi folder) shown at atSeconds after GO — players, characters, percent, stocks, timer, team data and fight stats are that game\'s at that moment; postGame/postSet scenes show its result. Omit replay to see the editor\'s placeholder data (same as the editor). Pass background = a get_game_hud_reference id to see the overlay over the game. Below it stands what is wrong in it, measured: fix that before you call it done. Rendered in a hidden window: the user\'s OBS and live overlays are not affected. Takes ~2–5 s.',
			inputSchema: WHAT,
		},
		async (what) => {
			const found = await find(what);
			if ('content' in found) return found;
			const { overlay, scene, params } = found;
			let { note } = found;
			// Without the background: measured is only the overlay.
			const report = await measure(found).catch(() => undefined);
			if (what.background) params.set('bg', what.background);
			const { png, width, height, webPage, failed } = await overlayPicture(`${overlay.id}/preview?${params}`, overlay.aspectRatio);
			if (webPage) note += failed.length ? `; did not load: ${failed.join(', ')}` : '; its web pages loaded (a chat stays empty until somebody writes)';
			return {
				content: [
					{ type: 'image' as const, data: png.toString('base64'), mimeType: 'image/png' },
					{ type: 'text' as const, text: `"${overlay.title}" — scene ${scene}, ${note}, ${width}×${height}.${forReport('An overlay', png)}${report ? verdict(report.problems) : ''}` },
				],
			};
		},
	);

	server.registerTool(
		'measure_overlay',
		{
			description:
				'Measure an overlay: numbers instead of a look, so you can place things exactly and check your work, also if you can\'t see pictures. Use it after you built or changed one, next to capture_overlay_screenshot, and put right what `problems` says before you show it. '
				+ 'Froggi draws the scene in a hidden window (nothing on stream changes) and gives, on the grid of 512 × 288 as [x, y, w, h]: '
				+ 'elements = each one\'s box, what is really `drawn` in it (without shadows; a text seldom fills its box), what it says and its text size. '
				+ 'rows = texts beside each other: the gaps between what is drawn, where each ends at the bottom, and how far the row is from the middle. Even gaps and equal bottoms look right. '
				+ 'problems = cut off, outside the picture, empty, text on text, almost mirrored, on the game\'s own HUD, where they fight, too small to read. '
				+ 'background = a HUD reference id: where the game\'s own HUD is and which of your elements lie on it, to keep clear of it or to cover it exactly. '
				+ 'animations: true = how each element comes and goes, in words and for what moves in five moments [ms, x, y, w, h, opacity]. "Suddenly there" is a jump one sees. '
				+ 'replay + atSeconds as in capture_overlay_screenshot: a real game\'s moment, conditions hold and `hidden` lists what doesn\'t show. Without replay everything shows at once with sample values. Takes 3 to 15 s.',
			inputSchema: { ...WHAT, animations: z.boolean().optional() },
		},
		async ({ animations, ...what }) => {
			const found = await find(what);
			if ('content' in found) return found;
			return { content: [{ type: 'text' as const, text: JSON.stringify({ overlay: found.overlay.title, scene: found.scene, state: found.note, ...await measure(found, animations) }) }] };
		},
	);
}
