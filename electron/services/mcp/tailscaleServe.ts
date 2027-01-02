import { BACKEND_PORT, MCP_SERVER_PATH, MCP_SERVER_PORT } from '../../../frontend/src/lib/models/const';

type ServeStatus = { Web?: Record<string, { Handlers?: Record<string, { Proxy?: string }> }>; AllowFunnel?: Record<string, boolean> };

/**
 * Paths on port 443 that older Froggi versions made for the MCP (`tailscale serve status --json`). Only entries that
 * point at Froggi's own MCP port; anything else in the user's Tailscale setup is theirs.
 */
export function oldMcpPaths(status: unknown): string[] {
	const paths = new Set<string>();
	for (const [host, web] of Object.entries((status as ServeStatus | null)?.Web ?? {})) {
		if (!host.endsWith(':443')) continue;
		for (const [path, handler] of Object.entries(web.Handlers ?? {})) {
			if ((path === '/mcp' || path === MCP_SERVER_PATH) && handler.Proxy === `http://127.0.0.1:${MCP_SERVER_PORT}${path}`) paths.add(path);
		}
	}
	return [...paths];
}

/** Turns Froggi's public link off and leaves the user's other Tailscale entries alone ("funnel reset" clears them all). */
export const FUNNEL_OFF = 'funnel --https=443 --set-path=/ off';

/** Is Froggi public through Tailscale? Funnel can also be on for the user's other apps only. */
export function isFroggiPublic(status: unknown): boolean {
	const { Web, AllowFunnel } = (status ?? {}) as ServeStatus;
	return Object.entries(Web ?? {}).some(
		([host, web]) => AllowFunnel?.[host] && Object.values(web.Handlers ?? {}).some((handler) => new RegExp(`:${BACKEND_PORT}/?$`).test(handler.Proxy ?? '')),
	);
}
