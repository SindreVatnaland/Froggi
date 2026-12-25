import { toStore } from 'svelte/store';
import { page as state } from '$app/state';

/** The page's address as a store: `$page.url`, `$page.params`. */
export const page = toStore(() => ({ url: state.url, params: state.params as Record<string, string>, route: state.route }));
