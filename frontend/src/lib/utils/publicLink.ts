import { derived, writable } from 'svelte/store';
import { pickLink, type LinkKind } from './hostSetup';
import { remoteAccess } from './store.svelte';

const KEY = 'froggi.link';
const kept = (): LinkKind => {
	try { return localStorage.getItem(KEY) === 'temporary' ? 'temporary' : 'permanent'; } catch { return 'permanent'; }
};
/** What this device chose last: one choice for every "From anywhere". */
const wanted = writable<LinkKind>(kept());
export const chooseLink = (kind: LinkKind) => {
	wanted.set(kind);
	try { localStorage.setItem(KEY, kind); } catch { /* storage is blocked: until the page closes */ }
};

export const publicLink = derived([remoteAccess, wanted], ([$addresses, $wanted]) => pickLink($addresses, $wanted));
