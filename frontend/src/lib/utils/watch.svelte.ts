import { untrack } from 'svelte';

/**
 * Runs `then` at first and each time `from` gives something else, before that is drawn. What `then` reads doesn't count.
 * More than one thing: a list ([a, b]). What `then` returns runs before the next time, and when the component goes.
 */
export function watch<T>(from: () => T, then: (now: T) => void | (() => void)) {
	const value = $derived(from());
	$effect.pre(() => {
		const now = value;
		return untrack(() => then(now));
	});
}
