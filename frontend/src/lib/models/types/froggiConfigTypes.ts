
export interface Froggi {
  betaOptIn: boolean | undefined;
  version: string | undefined;
  /** The host's OS (process.platform) — remote browsers need it to know what the host supports. */
  platform: string | undefined;
  closeAction: 'minimize' | 'quit' | undefined;
  /** Linux, started from the AppImage: whether Froggi is among the person's apps. false = not wanted when asked. undefined = another system */
  inApps?: boolean;
  /** undefined = not yet asked, true/false = user's crash-report consent */
  crashReportsEnabled: boolean | undefined;
  /** Your game as your Discord status. undefined = on */
  discordStatusEnabled: boolean | undefined;
  /** "Watch live" on that status: opens the public address. undefined = off */
  discordWatchLive: boolean | undefined;
  /** Lets a local MCP client (Claude Desktop/Code) read app state, logs, and explain setup */
  mcpReadEnabled: boolean | undefined;
  /** Lets a local MCP client mutate overlays, OBS, and automation rules */
  mcpWriteEnabled: boolean | undefined;
  /** Exposes the MCP over the user's Tailscale (tailnet-only HTTPS, never funnel). Off by default. */
  mcpTailscaleEnabled: boolean | undefined;
  /** The chat looks at the web without asking first. */
  webWithoutAsking?: boolean;
  /** Auto-inject the toggled overlay set into Dolphin when it connects. undefined = not yet asked. */
  autoInjectEnabled: boolean | undefined;
}