import { writable } from 'svelte/store';
import { pageParent, pageTitle } from './pages';

const KEY = 'froggi.trail';
const kept = (): string[] => {
	try { return JSON.parse(sessionStorage.getItem(KEY) ?? '[]'); } catch { return []; }
};

/**
 * In-app trail of visited pages (paths, no query) for the dynamic back button: revisiting a page
 * cuts the trail back to it, so "back" always means the page you came from — not a loop.
 * The tab keeps it: after a refresh "back" is still right, and Live still has a phone's bar.
 */
export const navTrail = writable<string[]>(kept());
navTrail.subscribe((trail) => {
	try { sessionStorage.setItem(KEY, JSON.stringify(trail)); } catch { /* storage is blocked, or there is none */ }
});

export const pathOf = (url: { pathname: string } | string) => (typeof url === 'string' ? url : url.pathname).replace(/\/$/, '') || '/';

export function recordNavigation(path: string) {
	navTrail.update((trail) => {
		const at = trail.lastIndexOf(path);
		return at >= 0 ? trail.slice(0, at + 1) : [...trail, path].slice(-30);
	});
}

/** Where "back" goes from `current`: the previous page of the trail, else the parent. */
export function backTarget(trail: string[], current: string, phone = false): { href: string; label: string } | undefined {
	const at = trail.lastIndexOf(current);
	const previous = at > 0 ? trail[at - 1] : undefined;
	const href = previous ?? pageParent(current, phone);
	if (!href) return undefined;
	return { href, label: pageTitle(href) ?? 'Back' };
}
