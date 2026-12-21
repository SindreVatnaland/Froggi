import { MCP_SERVER_PATH, MCP_SERVER_PORT } from '../../../frontend/src/lib/models/const';

type ServeStatus = { Web?: Record<string, { Handlers?: Record<string, { Proxy?: string }> }> };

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
