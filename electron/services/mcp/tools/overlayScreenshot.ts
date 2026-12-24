import path from 'path';
import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { mcpContext } from '../mcpContext';
import { LiveStatsScene } from '../../../../frontend/src/lib/models/enum';
import { HUD_REFERENCES } from '../../../../frontend/src/lib/content/hudReferences';
import { shownScene } from '../../../../frontend/src/lib/utils/overlayAssets';
import { overlayPicture } from '../../../utils/overlayPicture';
import { forReport } from '../reportPictures';
import { previewStateFromReplay, storePreviewState } from '../../../utils/previewStates';

const STATS_SCENES = Object.values(LiveStatsScene) as [string, ...string[]];

export function registerOverlayScreenshotTools(server: McpServer) {
	server.registerTool(
		'capture_overlay_screenshot',
		{
			description:
				'Take a screenshot of an overlay so YOU can see it (returns a PNG image) — use it to check your work after building or changing an overlay, and to compare against a HUD reference. Pick the scene with statsScene (default inGame) and the game state: replay = "latest" or 0–9 (0 = newest of the 10 latest replays in the user\'s Slippi folder) shown at atSeconds after GO — players, characters, percent, stocks, timer, team data and fight stats are that game\'s at that moment; postGame/postSet scenes show its result. Omit replay to see the editor\'s placeholder data (same as the editor). Pass background = a get_game_hud_reference id to see the overlay over the game. Rendered in a hidden window: the user\'s OBS and live overlays are not affected. Takes ~2–5 s.',
			inputSchema: {
				overlayId: z.string(),
				statsScene: z.enum(STATS_SCENES).optional(),
				background: z.string().optional().describe('HUD reference id to draw behind the overlay'),
				replay: z.union([z.literal('latest'), z.number().int().min(0).max(9)]).optional(),
				atSeconds: z.number().min(0).optional().describe('Seconds after GO (default 30; clamped to the game)'),
			},
		},
		async ({ overlayId, statsScene, background, replay, atSeconds }) => {
			const overlay = await mcpContext.overlayStore!.getOverlayById(overlayId);
			if (!overlay) return { isError: true, content: [{ type: 'text' as const, text: `No overlay with id "${overlayId}"` }] };
			if (background && !HUD_REFERENCES.some((r) => r.id === background)) {
				return { isError: true, content: [{ type: 'text' as const, text: `Unknown background "${background}" — use an id from get_game_hud_reference.` }] };
			}

			let stateId = '';
			let note = 'placeholder data';
			if (replay !== undefined) {
				const files = (await mcpContext.statsDisplay?.latestReplayFiles()) ?? [];
				const file = files[replay === 'latest' ? 0 : replay];
				if (!file) return { isError: true, content: [{ type: 'text' as const, text: 'No replay found at that index — is the Slippi replay folder set in Slippi Launcher?' }] };
				const state = previewStateFromReplay(file, atSeconds ?? 30);
				if (!state) return { isError: true, content: [{ type: 'text' as const, text: `Could not read ${path.basename(file)}` }] };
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
			if (background) params.set('bg', background);
			if (stateId) params.set('state', stateId);
			const { png, width, height, webPage, failed } = await overlayPicture(`${overlayId}/preview?${params}`, overlay.aspectRatio);
			if (webPage) note += failed.length ? `; did not load: ${failed.join(', ')}` : '; its web pages loaded (a chat stays empty until somebody writes)';
			return {
				content: [
					{ type: 'image' as const, data: png.toString('base64'), mimeType: 'image/png' },
					{ type: 'text' as const, text: `"${overlay.title}" — scene ${scene}, ${note}, ${width}×${height}.${forReport('An overlay', png)}` },
				],
			};
		},
	);
}
