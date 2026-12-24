import { onDestroy } from 'svelte';
import { derived, writable } from 'svelte/store';

/** 3 = somebody stands and waits, 2 = something isn't sent or doesn't work until then, 1 = it can wait. 0 = nothing to do. */
type Urgency = 0 | 1 | 2 | 3;

const rows = writable(new Map<object, Urgency>());

/** The yellow ones: never more than two on a screen, the most urgent first. */
export const mostUrgent = <T>(asking: Map<T, Urgency>): T[] =>
	[...asking].filter(([, urgency]) => urgency).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([row]) => row);

/**
 * A row that stands still until the person does something (.row-waits in app.css). For a component's script:
 * `const waits = waitingRow()`, `$: waits.set(…)` says how urgent it is, `$waits` = it is yellow.
 */
export function waitingRow() {
	const row = {};
	onDestroy(() => rows.update((all) => (all.delete(row), all)));
	return {
		subscribe: derived(rows, (all) => mostUrgent(all).includes(row)).subscribe,
		set: (urgency: Urgency) => rows.update((all) => all.set(row, urgency)),
	};
}
