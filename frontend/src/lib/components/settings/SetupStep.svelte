<script lang="ts">
	import { Check } from 'lucide-svelte';

	/** One step of a setup, in order: done, to do now, or `locked` until the step before it is done. */
	interface Props {
		n: number;
		label: string;
		note?: string;
		done?: boolean;
		locked?: boolean;
		/** Yellow: begun, and this is the step it stands at. */
		waits?: boolean;
		children?: import('svelte').Snippet;
	}

	let {
		n,
		label,
		note = '',
		done = false,
		locked = false,
		waits = false,
		children
	}: Props = $props();
</script>

<div class="row" class:locked class:row-waits={waits}>
	<span class="number" class:done>{#if done}<Check size={12} strokeWidth={3} />{:else}{n}{/if}</span>
	<span class="grow"><b>{label}</b>{#if note}<span class="note">{note}</span>{/if}</span>
	{#if !locked}{@render children?.()}{/if}
</div>

<style>
	.row { flex-wrap: wrap; }
	.grow { min-width: 12rem; }
	.locked { color: var(--muted-color); }
	.number { display: grid; place-items: center; width: 1.25rem; height: 1.25rem; border: 1px solid currentColor; border-radius: 50%; font-size: 0.75rem; font-weight: 600; }
	.done { border-color: var(--success-tint); background: var(--success-tint); color: var(--success-ink); }
</style>
