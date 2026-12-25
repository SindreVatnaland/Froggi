<script lang="ts" module>
	import { writable } from 'svelte/store';
	// Which groups are open stays the same from one element to the next.
	const openParts = writable<Record<string, boolean>>({});
</script>

<script lang="ts">
	import { ChevronDown } from 'lucide-svelte';
	import { opens } from '$lib/utils/opens';

	/** One group of settings in a panel. */
	interface Props {
		name: string;
		/** In short, for when it is closed. */
		value?: string;
		open?: boolean;
		children?: import('svelte').Snippet;
	}

	let {
		name,
		value = '',
		open = false,
		children
	}: Props = $props();
</script>

<details class="part" use:opens={$openParts[name] ?? open} ontoggle={(e) => ($openParts[name] = e.currentTarget.open)}>
	<summary><span class="grow">{name}</span><span class="note">{value}</span><ChevronDown size={14} /></summary>
	<div class="part-body">{@render children?.()}</div>
</details>

<style>
	.part { border-top: 1px solid var(--line-color); }
	summary { display: flex; align-items: center; gap: 0.5rem; min-height: 2.375rem; padding: 0 0.75rem; font-size: 0.8125rem; font-weight: 600; }
	summary:hover { background-color: var(--tint-color); }
	summary .note { overflow: hidden; font-weight: 400; text-overflow: ellipsis; white-space: nowrap; }
	summary .grow { flex: 1; white-space: nowrap; }
	.part[open] > summary .note { display: none; } /* the fields say it */
	.part-body { display: flex; flex-direction: column; gap: 0.5rem; padding: 0.125rem 0.75rem 0.875rem; }
</style>
