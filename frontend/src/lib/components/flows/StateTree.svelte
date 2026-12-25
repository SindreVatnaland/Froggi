<script lang="ts">
	import StateTree from './StateTree.svelte';
	import { ChevronRight } from 'lucide-svelte';
	import { showValue, type ValueGroup, type ValueRow } from '$lib/utils/flowLabels';

	// Values to pick from: the name of each and what it is now. Groups fold out.
	interface Props {
		rows?: ValueRow[];
		groups?: ValueGroup[];
		onpick: (key: string) => void;
	}

	let { rows = [], groups = [], onpick }: Props = $props();

	let open: Record<string, boolean> = $state({});
</script>

<div class="values">
	{#each rows as row (row.key)}
		<button class="pick" title={row.about} onclick={() => onpick(row.key)}><b>{row.name}</b><span class="now">{showValue(row.value)}</span></button>
	{/each}
	{#each groups as group (group.name)}
		<details bind:open={open[group.name]}>
			<summary class="fold"><ChevronRight size={12} /><b>{group.name}</b><span class="now">{group.hint}</span></summary>
			{#if open[group.name]}<div class="inside"><StateTree rows={group.rows} groups={group.groups} {onpick} /></div>{/if}
		</details>
	{/each}
</div>

<style>
	.pick, summary { display: flex; align-items: center; gap: 0.4rem; width: 100%; padding: 0.3rem 0.4rem; border-radius: 0.25rem; color: var(--secondary-color); font-size: 0.8125rem; text-align: left; }
	.pick:hover, summary:hover { background: var(--tint-color); }
	.values > * + *, .inside { border-top: 1px solid var(--line-color); }
	b { flex: none; max-width: 65%; font-weight: 600; overflow-wrap: anywhere; }
	.now { flex: 1; min-width: 0; overflow: hidden; color: var(--muted-color); text-align: right; text-overflow: ellipsis; white-space: nowrap; }
	.inside { padding-left: 1.1rem; }
</style>
