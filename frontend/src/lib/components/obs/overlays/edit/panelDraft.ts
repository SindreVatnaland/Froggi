import { patch } from '../../../../utils/sceneMerge';

// The editor's panels save by themselves: shown on the canvas at once, saved 400 ms after the last change
// (one entry in the edit history for a whole drag of a colour, a word, a held arrow key).

let timer: ReturnType<typeof setTimeout> | undefined;
let waitingSave: (() => void) | undefined;

/** Save now what still waits: before undo, another element, another page. True = there was something. */
export const saveNow = () => {
	clearTimeout(timer);
	const save = waitingSave;
	waitingSave = undefined;
	save?.();
	return !!save;
};

export const saveSoon = (save: () => void) => {
	if (waitingSave !== save) saveNow();
	waitingSave = save;
	clearTimeout(timer);
	timer = setTimeout(saveNow, 400);
};

const words = (value: unknown) =>
	JSON.stringify(value, (_, v) => (v === null || Number.isNaN(v) ? undefined : v)) ?? '';

/**
 * A panel's own copy of something in the overlay.
 * `put` writes it into the store and returns what it wrote, `send` saves it, `load` takes the store's version.
 * Every save comes back as a new version of the scene. Our own changes nothing, an older one of ours is overwritten
 * by the panel's, and anything else (undo, the AI, another window) is loaded. While a save is on its way that waits
 * for it, unless Froggi can say no to it (`canRefuse`): then the old version comes back, and that one counts.
 * `take`: with an unsaved change here, what somebody else changed comes into the panel beside it (an AI colors the text that is typed).
 */
export function panelDraft(put: () => unknown, send: () => void, load: () => void, canRefuse = false, take?: (value: unknown) => void) {
	let stored: string | undefined; // what the store has, as far as the panel knows
	let mine: string | undefined;
	let ours: string | undefined; // just put there by the panel: hearing of it is no answer from Froggi
	let sent: string[] = []; // saved, not back yet
	let touched = false;
	let heard: unknown; // Froggi's newest version,
	let base: unknown; // the same with what the panel fills in where older elements lack it,
	let value: unknown; // and the panel's: what differs from `base` is the person's
	let unsaved = false;

	const show = () => {
		ours = stored = words(put());
	};
	const save = () => {
		unsaved = false;
		const version = stored ?? '';
		sent.push(version);
		setTimeout(() => (sent = sent.filter((v) => v !== version)), 2000);
		send();
	};

	return {
		/** Someone clicked or typed in the panel. Before that a change is only a field filling in what older elements lack. */
		touch: () => {
			touched = true;
		},
		changed: (panel: unknown) => {
			const now = words(panel);
			if (now === mine) return;
			mine = now;
			value = panel;
			if (!touched) return void (base = panel);
			unsaved = true;
			show();
			saveSoon(save);
		},
		incoming: (version: unknown) => {
			const now = words(version);
			if (stored === undefined) { stored = now; heard = version; }
			const echo = now === ours;
			ours = undefined;
			if (echo) return;
			const was = base;
			base = patch(base, heard, version);
			heard = version;
			const at = sent.indexOf(now);
			if (at >= 0) sent = sent.slice(at + 1);
			if (now === stored) return;
			if (at >= 0 || unsaved || (sent.length && !canRefuse)) {
				const both = take && at < 0 && mine !== undefined ? patch(base, was, value) : undefined;
				return both === undefined || words(both) === mine ? show() : take!(both); // then `changed` shows and saves it
			}
			stored = now;
			mine = undefined;
			touched = false;
			load();
		},
	};
}
