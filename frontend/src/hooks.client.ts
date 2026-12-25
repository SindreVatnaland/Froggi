import type { HandleClientError } from '@sveltejs/kit/hooks';

let last = '';

/** An error while a page is drawn goes the way of all others: into Froggi's log, and an overlay in OBS loads itself again
 *  (Board.svelte). Once: an element that can't be drawn is tried again every 2 s. */
export const handleError: HandleClientError = ({ kind, error }) => {
	if (kind !== 'unknown' || String(error) === last) return;
	last = String(error);
	reportError(error);
};
