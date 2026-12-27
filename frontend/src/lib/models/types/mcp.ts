/** What a connection was made for. `link` = just the address, `tailscale` = an address for another own device. */
export type McpApp = 'claude-desktop' | 'claude-code' | 'opencode' | 'cursor' | 'vscode' | 'other' | 'link' | 'tailscale';

export const MCP_APP_LABELS: Record<McpApp, string> = {
	'claude-desktop': 'Claude Desktop',
	'claude-code': 'Claude Code',
	opencode: 'OpenCode',
	cursor: 'Cursor',
	vscode: 'VS Code',
	other: 'Other app',
	link: 'Link',
	tailscale: 'Another device',
};

/** One AI app that may use Froggi's MCP (Settings → AI assistant). Never carries the token or its hash. */
export interface McpConnection {
	id: string;
	app: McpApp;
	/** ISO times. */
	createdAt: string;
	lastUsedAt: string | null;
	/** The name the app gave itself when it connected, e.g. "claude-code". */
	client: string | null;
}
