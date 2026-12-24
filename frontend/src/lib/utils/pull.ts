/** How far the sign comes down (px) before letting go refreshes, as in Chrome. */
export const LINE = 64;

/**
 * May a finger that goes down here pull the page? Only at the very top, and not where it moves something else: a list that
 * scrolls, a slider, something to drag, a dialog or a bar in front of the page.
 * `still` = the page itself never scrolls, it is one box that fills the window (the players' pages, the live game, the chat): what
 * scrolls in it only has to be at its top.
 */
export function pullable(target: Element | null, still: boolean, view: Window = window): boolean {
	const { body, scrollingElement } = view.document;
	if ((view.visualViewport?.scale ?? 1) > 1.01 || (scrollingElement?.scrollTop ?? 0) > 0 || body.style.overflow === 'hidden') return false; // hidden: a dialog is open (Modal.svelte)
	for (let el = target; el && el !== body; el = el.parentElement) {
		const { overflowY, position, touchAction } = view.getComputedStyle(el);
		const scrolls = /auto|scroll/.test(overflowY) && el.scrollHeight > el.clientHeight + 1;
		if (touchAction === 'none' || el.matches('input[type=range], [draggable=true]')) return false;
		if (still ? scrolls && el.scrollTop > 0 : scrolls || position === 'fixed') return false;
	}
	return true;
}
