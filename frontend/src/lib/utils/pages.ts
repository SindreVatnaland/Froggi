/**
 * Froggi's pages, `*` = an id. Titles are the back button's labels (navHistory.ts) and what the AI in the chat calls
 * them when it links to one. `parent` = where "back" goes when there is no trail. `needsPassword` = all of it changes
 * something, so another device opens it with the host password only: links to it are greyed out, the page asks for it.
 */
export const PAGES: { path: string; title: string; parent?: string; needsPassword?: true }[] = [
	{ path: '/', title: 'Home' },
	{ path: '/obs', title: 'Stream', parent: '/' },
	{ path: '/obs/overlay', title: 'Overlays', parent: '/obs' },
	{ path: '/obs/overlay/assets', title: 'Asset packs', parent: '/obs/overlay', needsPassword: true },
	{ path: '/obs/overlay/deleted', title: 'Deleted overlays', parent: '/obs/overlay', needsPassword: true },
	{ path: '/obs/overlay/*', title: 'Overlay editor' },
	{ path: '/obs/dashboard', title: 'Tournament dashboard', parent: '/obs', needsPassword: true },
	{ path: '/obs/setup', title: 'OBS connection', parent: '/obs', needsPassword: true },
	{ path: '/obs/automation', title: 'Automation', parent: '/obs', needsPassword: true },
	{ path: '/obs/settings/scene', title: 'Scene commands', parent: '/obs/automation', needsPassword: true },
	{ path: '/obs/settings/controller', title: 'Controller commands', parent: '/obs/automation', needsPassword: true },
	{ path: '/obs/flows', title: 'Flows', parent: '/obs/automation', needsPassword: true },
	{ path: '/obs/flows/problems', title: 'Flow problems', parent: '/obs/flows', needsPassword: true },
	{ path: '/obs/flows/*', title: 'Flow', parent: '/obs/flows', needsPassword: true },
	{ path: '/obs/webhook', title: 'Webhooks', parent: '/obs/automation', needsPassword: true },
	{ path: '/obs/secrets', title: 'Secrets', parent: '/obs/automation', needsPassword: true },
	{ path: '/obs/tutorial', title: 'Tutorials', parent: '/obs' },
	{ path: '/obs/tutorial/*', title: 'Tutorial', parent: '/obs/tutorial' },
	{ path: '/set', title: 'Stage striking' },
	{ path: '/set/tutorial', title: 'Run a tournament', parent: '/obs/tutorial' },
	{ path: '/settings', title: 'Settings' },
	{ path: '/minigames', title: 'Minigames', needsPassword: true },
];

const pageOf = (path: string) => PAGES.find((p) => p.path === path || p.path === path.replace(/[^/]+$/, '*'));
export const pageTitle = (path: string) => pageOf(path)?.title;
export const pageParent = (path: string) => pageOf(path)?.parent;
export const needsPassword = (path: string) => Boolean(pageOf(path)?.needsPassword);
