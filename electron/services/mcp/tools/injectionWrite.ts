import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { mcpContext } from '../mcpContext';
import { canDrawInGame, inGameHelp } from '../computer';

const text = (value: unknown) => ({ content: [{ type: 'text' as const, text: typeof value === 'string' ? value : JSON.stringify(value) }] });

/** On a computer that can't draw in the game a switch would only look like it worked. */
const notHere = () => ({ ...text({ ok: false, changed: false, ...inGameHelp() }), isError: true });

export function registerInjectionWriteTools(server: McpServer) {
	server.registerTool(
		'set_auto_inject',
		{
			description: 'Windows only. The overlays switched on with set_overlay_injection come back inside the game every time Dolphin connects. The same setting as Settings → In the game.',
			inputSchema: { enabled: z.boolean() },
		},
		async ({ enabled }) => {
			if (enabled && !canDrawInGame()) return notHere();
			mcpContext.froggiStore!.setAutoInjectEnabled(enabled);
			return text({ ok: true, autoInjectEnabled: enabled });
		},
	);

	server.registerTool(
		'set_overlay_injection',
		{
			description: 'Windows only: show one overlay INSIDE the game window (enabled: true, right away when Dolphin is running, otherwise as soon as it starts) or take it out again (false). Until that game window closes, unless set_auto_inject is on. For a Bingo board, Twitch chat or alerts in the game: get_injection_status has the steps, and what to offer on macOS and Linux. The same switch as "Show inside the game" on the overlay.',
			inputSchema: { overlayId: z.string(), enabled: z.boolean() },
		},
		async ({ overlayId, enabled }) => {
			if (enabled && !canDrawInGame()) return notHere();
			const overlay = await mcpContext.overlayStore!.getOverlayById(overlayId);
			if (!overlay) return text(`No overlay with id "${overlayId}"`);
			const inTheGameNow = await mcpContext.overlayInjector!.setOverlayInjection(overlayId, enabled);
			if (!enabled) return text({ ok: true, overlayId, enabled });
			return text({
				ok: true,
				overlayId,
				enabled,
				inTheGameNow,
				...(!inTheGameNow && { next: 'It appears as soon as Dolphin starts.' }),
				comesBackEveryTime: mcpContext.froggiStore!.getAutoInjectEnabled(), // false: only for this one game (set_auto_inject)
			});
		},
	);
}
