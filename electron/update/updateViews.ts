/** What the updater window draws (update.js). `full`: how much of the frog is green, in percent. */
export interface View {
	title: string;
	note: string;
	full?: number;
	works?: boolean;
	/** There is a cross, and this is what it does. */
	close?: string;
	buttons?: { id: string; says: string; look?: 'main' | 'quiet' }[];
}

export interface Situation {
	/**
	 * look: asking for a new version · new: there is one · fix: Froggi didn't open and there is one · back: …and there is only an older one ·
	 * none: …and there is neither · net: …and no internet · copy, room: going back needs a copy of the data first · get, stop: the download ·
	 * install, stuck, place: the new version goes in · open: Froggi opens
	 */
	is: 'look' | 'new' | 'fix' | 'back' | 'none' | 'net' | 'copy' | 'room' | 'get' | 'stop' | 'install' | 'stuck' | 'place' | 'open';
	/** The version this is about. */
	next?: string;
	/** `next` is an older one. */
	back?: boolean;
	/** `next` opened on this computer before. */
	worked?: boolean;
	/** Of the download, in bytes. */
	got?: number;
	total?: number;
}

/** 2.0.0-beta.107 is "beta 107", as in the corner of the app; with other numbers than the installed one also which. */
function nameOf(version: string, have: string): string {
	const [number, beta] = version.split('-');
	if (!beta) return `version ${number}`;
	const name = beta.replace('.', ' ');
	return number === have.split('-')[0] ? name : `${number} ${name}`;
}

/** The words and buttons of every situation. `failed`: Froggi didn't open the last time. */
export function viewOf(now: Situation, have: string, failed: boolean): View {
	const mine = nameOf(have, have), next = nameOf(now.next ?? have, have), Next = next[0].toUpperCase() + next.slice(1);
	const youHave = `You have ${mine}.`;
	const open = { id: 'open', says: 'Open Froggi' }, page = { id: 'page', says: 'Download page' }, cancel = { id: 'cancel', says: 'Cancel' };
	const again = { id: now.back ? 'back' : 'get', says: 'Try again', look: 'main' as const };
	const mb = (bytes = 0) => Math.round(bytes / 1e6);
	const full = now.total ? Math.min(100, (100 * (now.got ?? 0)) / now.total) : 0;
	const broken = { title: "Froggi didn't open", full: 0 }, close = failed ? { close: 'Quit' } : {};
	switch (now.is) {
		case 'look':
			return failed ? { ...broken, note: 'Looking for a version that works.', works: true, close: 'Quit', buttons: [open] } : { title: 'Looking for updates', note: youHave, works: true };
		case 'new':
			return { title: `${Next} is ready`, note: youHave, buttons: [{ ...open, says: 'Not now' }, { id: 'get', says: 'Update', look: 'main' }] };
		case 'fix':
			return { ...broken, note: `Update to ${next} to get going again.`, close: 'Quit', buttons: [{ ...page, look: 'quiet' }, open, { id: 'get', says: 'Update', look: 'main' }] };
		case 'back':
			return {
				...broken,
				note: now.worked ? `${Next} worked here. Go back to it until a new one is out.` : `Go back to ${next} until a new one is out.`,
				close: 'Quit',
				// The three have to fit beside each other: the note says a long name.
				buttons: [{ ...page, look: 'quiet' }, open, { id: 'back', says: next.length > 8 ? 'Go back' : `Go back to ${next}`, look: 'main' }],
			};
		case 'none':
			return { ...broken, note: 'Get a version that works from the download page.', close: 'Quit', buttons: [open, { ...page, look: 'main' }] };
		case 'net':
			return { ...broken, note: 'Connect to the internet to get a version that works.', close: 'Quit', buttons: [open, { id: 'look', says: 'Try again', look: 'main' }] };
		case 'copy':
			return { title: `Getting ${next}`, note: 'Your settings and overlays are copied first.', full: 0, buttons: [cancel] };
		case 'room':
			return { title: "Can't go back yet", note: "Your settings and overlays couldn't be copied. Make some room and try again.", full: 0, ...close, buttons: [open, again] };
		case 'get':
			return { title: `Getting ${next}`, note: now.total ? `${mb(now.got)} of ${mb(now.total)} MB` : 'The download starts.', full, buttons: [cancel] };
		case 'stop':
			return { title: 'The download stopped', note: 'Check your connection and try again.', full, ...close, buttons: [open, again] };
		case 'install':
			return { title: `Installing ${next}`, note: 'Froggi opens by itself when it is done.', works: true };
		case 'stuck':
			return { title: `${Next} didn't install`, note: 'Get it from the download page.', full: 0, ...close, buttons: [open, { ...page, look: 'main' }] };
		case 'place':
			return { title: `${Next} can't go in here`, note: 'Move Froggi to your Applications folder first.', full: 0, ...close, buttons: [open] };
		case 'open':
			return { title: 'Opening Froggi', note: youHave, works: true };
	}
}
