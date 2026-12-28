import { PAGES, pageTitle } from './pages';

/**
 * Where the app on a phone's home screen was. The phone ends an app nobody looks at, and starts it at "/" again: it goes on
 * where it was, when that isn't long ago. Browsers keep the address of a tab themselves.
 */
const KEY = 'froggi.page';
/** As long as a set may stand still (setService). */
const HOURS = 3;

const installed = () => !(window as { electron?: unknown }).electron && ((navigator as { standalone?: boolean }).standalone === true || !!window.matchMedia?.('(display-mode: standalone)').matches);

let nowhere = '';
/** This page leads nowhere any more (an old code): the app starts at Home the next time. */
export function forgetPage() {
	nowhere = location.href;
	try { localStorage.removeItem(KEY); } catch { /* storage is blocked */ }
}

/** As a page opens, and as the app goes out of sight. */
export function keepPage({ pathname, search }: URL | Location) {
	if (window !== window.top || !installed() || location.href === nowhere || new URLSearchParams(search).has('nonav')) return; // an overlay shown in the chat; nonav: a window without any button
	try { localStorage.setItem(KEY, JSON.stringify([pathname + search, Date.now()])); } catch { /* storage is blocked */ }
}

/** The page to go on with. null = Home, as ever. */
export function pageToOpen(kept: string | null, now: number): string | null {
	const [place, at] = JSON.parse(kept ?? '[]') as [string?, number?];
	if (typeof place !== 'string' || typeof at !== 'number' || Math.abs(now - at) > HOURS * 3600_000) return null;
	const path = place.split('?')[0].replace(/\/$/, '');
	if (!path) return null; // Home
	const code = /^\/set\/p\/[12]\?(?:.*&)?k=(\w+)/.exec(place)?.[1];
	if (code) return `/set/station?k=${code}`; // the player sits down there by themselves, and "back" leads to the names as ever
	if (PAGES.some((page) => page.path === path) || /^\/(obs\/tutorial\/[^/]+|set\/p\/[12]|set\/station)$/.test(path)) return place;
	return pageTitle(path) ? path.replace(/\/[^/]+$/, '') : null; // a flow or an overlay can be deleted by now: their list
}

/** Only as the app starts: "/" is also loaded anew from another page, after an update of Froggi (then it has a referrer). The page
 *  without a connection loads itself anew: its referrer is itself, and that is still the start. */
export function lastPage(): string | null {
	try { return installed() && location.pathname === '/' && (!document.referrer || document.referrer === location.href) ? pageToOpen(localStorage.getItem(KEY), Date.now()) : null; } catch { return null; }
}
