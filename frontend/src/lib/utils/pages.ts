/**
 * Froggi's pages, `*` = an id. Titles are the back button's labels (navHistory.ts) and what the AI in the chat calls
 * them when it links to one. `parent` = where "back" goes when there is no trail. `needsPassword` = all of it changes
 * something, so another device opens it with the host password only: links to it are greyed out, the page asks for it.
 * `phone` = a phone has it: with a word in its bar at the bottom, or ('') from its Home or Dashboard. `phoneOnly` = Froggi's window has no way there.
 */
export const PAGES: { path: string; title: string; parent?: string; needsPassword?: true; phone?: string; phoneOnly?: true }[] = [
	{ path: '/', title: 'Home', phone: 'Home' },
	{ path: '/games', title: 'Game history', parent: '/', needsPassword: true },
	{ path: '/obs', title: 'Stream', parent: '/' },
	{ path: '/obs/overlay', title: 'Overlays', parent: '/obs', phone: '' },
	{ path: '/obs/overlay/assets', title: 'Asset packs', parent: '/obs/overlay', needsPassword: true },
	{ path: '/obs/overlay/deleted', title: 'Deleted overlays', parent: '/obs/overlay', needsPassword: true },
	{ path: '/obs/overlay/*', title: 'Overlay editor' },
	{ path: '/obs/overlay/*/edit', title: 'Overlay editor', parent: '/obs/overlay', needsPassword: true }, // in a browser (utils/overlayPath.ts)
	{ path: '/obs/dashboard', title: 'Tournament dashboard', parent: '/obs', needsPassword: true, phone: 'Dashboard' },
	{ path: '/obs/highlights', title: 'Highlights', parent: '/obs', needsPassword: true, phone: '' },
	{ path: '/obs/setup', title: 'OBS connection', parent: '/obs', needsPassword: true },
	{ path: '/obs/automation', title: 'Automation', parent: '/obs', needsPassword: true },
	{ path: '/obs/settings/scene', title: 'Scene commands', parent: '/obs/automation', needsPassword: true },
	{ path: '/obs/settings/controller', title: 'Controller commands', parent: '/obs/automation', needsPassword: true },
	{ path: '/obs/flows', title: 'Flows', parent: '/obs/automation', needsPassword: true, phone: '' },
	{ path: '/obs/flows/problems', title: 'Flow problems', parent: '/obs/flows', needsPassword: true },
	{ path: '/obs/flows/*', title: 'Flow', parent: '/obs/flows', needsPassword: true },
	{ path: '/obs/webhook', title: 'Webhooks', parent: '/obs/automation', needsPassword: true },
	{ path: '/obs/values', title: 'Values', parent: '/obs/automation', needsPassword: true, phone: '' },
	{ path: '/obs/secrets', title: 'Secrets', parent: '/obs/automation', needsPassword: true },
	{ path: '/obs/tutorial', title: 'Tutorials', parent: '/obs', phone: '' },
	{ path: '/obs/tutorial/*', title: 'Tutorial', parent: '/obs/tutorial' },
	{ path: '/set', title: 'Stage striking' },
	{ path: '/set/tutorial', title: 'Run a tournament', parent: '/obs/tutorial' },
	{ path: '/settings', title: 'Settings', phone: '' },
	{ path: '/minigames', title: 'Minigames', needsPassword: true, phone: '' },
	{ path: '/live', title: 'Live game', phone: 'Live', phoneOnly: true },
	{ path: '/chat', title: 'Chat', needsPassword: true, phone: 'Chat', phoneOnly: true },
];

/** What a phone has: its bar, its Home, the rules of its chat and the help texts all read it from here. */
export const PHONE_PAGES = PAGES.filter((p) => p.phone !== undefined);
/** The parts of Settings another device has. The others are only in Froggi's window. */
export const PHONE_SETTINGS = ['Host password', 'Updates', 'Privacy', 'Feedback'];
/** What it leaves to the computer, for its chat and the help texts. */
export const AT_THE_COMPUTER = 'building and changing overlays, commands and webhooks by hand (the AI can do it from a phone), typing in secrets, setting up OBS, Tailscale and ngrok, connecting or signing in to an AI, adding MCP servers, the list of games Froggi knows, and every part of Settings but these: ' + PHONE_SETTINGS.join(', ');

const pageOf = (path: string) => PAGES.find((p) => [path, path.replace(/[^/]+$/, '*'), path.replace(/[^/]+(\/edit)$/, '*$1')].includes(p.path));
export const pageTitle = (path: string) => pageOf(path)?.title;
/** A phone goes Home from a page whose parent it doesn't have. */
export const pageParent = (path: string, phone = false) => {
	const parent = pageOf(path)?.parent;
	return phone && parent && !PHONE_PAGES.some((p) => p.path === parent) ? '/' : parent;
};
export const needsPassword = (path: string) => Boolean(pageOf(path)?.needsPassword);
