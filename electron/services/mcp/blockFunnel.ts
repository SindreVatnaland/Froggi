import type { NextFunction, Request, Response } from 'express';

/**
 * Refuses MCP requests that come from the public internet. The MCP is for this computer and the user's own devices, but a
 * Tailscale serve path shares its port with Funnel: with Funnel on for the app (port 443 → 3200), the MCP path on
 * the same port is public too. Tailscale sets this header on every Funnel request and drops it when a visitor
 * sends their own; requests from the user's own tailnet devices don't have it.
 */
export function blockFunnel(req: Request, res: Response, next: NextFunction) {
	if (req.headers['tailscale-funnel-request'] === undefined) return next();
	res.status(403).json({ jsonrpc: '2.0', error: { code: -32000, message: 'The Froggi MCP server is not available over the internet.' }, id: null });
}
