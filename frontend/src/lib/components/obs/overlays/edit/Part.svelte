<script lang="ts" context="module">
	import { writable } from 'svelte/store';
	// Which groups are open stays the same from one element to the next.
	const openParts = writable<Record<string, boolean>>({});
</script>

<script lang="ts">
	import { ChevronDown } from 'lucide-svelte';
	/** One group of settings in a panel. */
	export let name: string;
	/** In short, for when it is closed. */
	export let value = '';
	export let open = false;
</script>

<details class="part" open={$openParts[name] ?? open} on:toggle={(e) => ($openParts[name] = e.currentTarget.open)}>
	<summary><span class="grow">{name}</span><span class="note">{value}</span><ChevronDown size={14} /></summary>
	<div class="part-body"><slot /></div>
</details>

<style>
	.part { border-top: 1px solid var(--line-color); }
	summary { display: flex; align-items: center; gap: 0.5rem; min-height: 2.375rem; padding: 0 0.75rem; font-size: 0.8125rem; font-weight: 600; cursor: pointer; }
	summary:hover { background-color: var(--tint-color); }
	summary .note { overflow: hidden; font-weight: 400; text-overflow: ellipsis; white-space: nowrap; }
	summary .grow { flex: 1; white-space: nowrap; }
	summary :global(svg) { flex: none; transition: transform 0.15s; }
	.part[open] > summary :global(svg) { transform: rotate(180deg); }
	.part[open] > summary .note { display: none; } /* the fields say it */
	.part-body { display: flex; flex-direction: column; gap: 0.5rem; padding: 0.125rem 0.75rem 0.875rem; }
</style>
