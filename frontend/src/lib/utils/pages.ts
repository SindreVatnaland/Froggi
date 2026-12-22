/**
 * Froggi's pages, `*` = an id. Titles are the back button's labels (navHistory.ts) and what the AI in the chat calls
 * them when it links to one. `parent` = where "back" goes when there is no trail.
 */
export const PAGES: { path: string; title: string; parent?: string }[] = [
	{ path: '/', title: 'Home' },
	{ path: '/obs', title: 'Stream', parent: '/' },
	{ path: '/obs/overlay', title: 'Overlays', parent: '/obs' },
	{ path: '/obs/overlay/assets', title: 'Asset packs', parent: '/obs/overlay' },
	{ path: '/obs/overlay/deleted', title: 'Deleted overlays', parent: '/obs/overlay' },
	{ path: '/obs/overlay/*', title: 'Overlay editor' },
	{ path: '/obs/dashboard', title: 'Tournament Dashboard', parent: '/obs' },
	{ path: '/obs/setup', title: 'OBS Connection', parent: '/obs' },
	{ path: '/obs/automation', title: 'Automation', parent: '/obs' },
	{ path: '/obs/settings/scene', title: 'Scene Commands', parent: '/obs/automation' },
	{ path: '/obs/settings/controller', title: 'Controller Commands', parent: '/obs/automation' },
	{ path: '/obs/flows', title: 'Flows', parent: '/obs/automation' },
	{ path: '/obs/flows/problems', title: 'Flow problems', parent: '/obs/flows' },
	{ path: '/obs/flows/*', title: 'Flow', parent: '/obs/flows' },
	{ path: '/obs/webhook', title: 'Webhooks', parent: '/obs/automation' },
	{ path: '/obs/secrets', title: 'Secrets', parent: '/obs/automation' },
	{ path: '/obs/tutorial', title: 'Tutorials', parent: '/obs' },
	{ path: '/obs/tutorial/*', title: 'Tutorial', parent: '/obs/tutorial' },
	{ path: '/set', title: 'Stage striking' },
	{ path: '/set/tutorial', title: 'Run a tournament', parent: '/obs/tutorial' },
	{ path: '/settings', title: 'Settings' },
	{ path: '/minigames', title: 'Minigames' },
];

const pageOf = (path: string) => PAGES.find((p) => p.path === path || p.path === path.replace(/[^/]+$/, '*'));
export const pageTitle = (path: string) => pageOf(path)?.title;
export const pageParent = (path: string) => pageOf(path)?.parent;
