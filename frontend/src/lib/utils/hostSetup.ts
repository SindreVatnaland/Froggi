/**
 * The long code for a friend whose network lets no direct connection through (the short code: directService). It is a
 * public address: ngrok (temporary, used first when it runs) or Tailscale with Funnel on (permanent). What is the next
 * step? Shared by the Minigames page (HostCode + HostSetupModal), the players' link on the Dashboard and the MCP
 * (get_online_play_status).
 */
export type NgrokInfo = { installed: boolean; authenticated: boolean; running: boolean };
export type TailscaleInfo = { installed: boolean; authenticated: boolean; funnelActive: boolean };

export type HostSetup =
	| { state: 'ready'; via: 'ngrok' | 'tailscale'; url: string }
	/** Not detected yet, or ngrok is starting: nothing for the user to do. */
	| { state: 'waiting' }
	/** The next step for each tool; finishing either one is enough. */
	| { state: 'missing'; ngrok: 'install' | 'signIn' | 'start'; tailscale: 'install' | 'signIn' | 'funnel' };

export function hostSetup(
	ngrok: NgrokInfo | null | undefined,
	tailscale: TailscaleInfo | null | undefined,
	urls: { ngrok?: string; tailscale?: string } | null | undefined,
): HostSetup {
	if (urls?.ngrok) return { state: 'ready', via: 'ngrok', url: urls.ngrok };
	// Tailscale always has an address; friends can only open it while Funnel is on.
	if (tailscale?.funnelActive && urls?.tailscale) return { state: 'ready', via: 'tailscale', url: urls.tailscale };
	if (!ngrok || !tailscale || ngrok.running) return { state: 'waiting' };
	return {
		state: 'missing',
		ngrok: !ngrok.installed ? 'install' : !ngrok.authenticated ? 'signIn' : 'start',
		tailscale: !tailscale.installed ? 'install' : !tailscale.authenticated ? 'signIn' : 'funnel',
	};
}
