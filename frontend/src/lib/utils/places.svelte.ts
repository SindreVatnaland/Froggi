import { prefersReducedMotion } from 'svelte/motion';

/** For animate:flip: short, and no movement for who asked for none. */
export const slide = { get duration() { return prefersReducedMotion.current ? 0 : 260; } };

/**
 * Two things beside each other that can change places, whoever did it (this press, another device, the AI): a key for each,
 * that goes along with what is in it. With them in a keyed {#each} and `animate:flip` both are seen going to the other side.
 * `may` = whether this is a swap at all, where the two can look like one by themselves.
 */
export function places(of: () => unknown[], may: () => boolean = () => true) {
	let last: unknown[] = [], keys = [0, 1], at = 0;
	const now = $derived.by(() => {
		const [one, two] = of();
		if (one !== two && one === last[1] && two === last[0] && may()) [keys, at] = [[keys[1], keys[0]], Date.now()];
		last = [one, two];
		return keys;
	});
	return {
		get keys() { return now; },
		/** They changed places a moment ago. */
		justNow: () => Date.now() - at < 1000,
	};
}
