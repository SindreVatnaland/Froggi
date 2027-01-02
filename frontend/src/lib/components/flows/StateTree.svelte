<script lang="ts">
	import StateTree from './StateTree.svelte';
	import { ChevronRight } from 'lucide-svelte';
	import { showValue, type ValueGroup, type ValueRow } from '$lib/utils/flowLabels';

	// Values to pick from: the name of each and what it is now. Groups fold out.
	interface Props {
		rows?: ValueRow[];
		groups?: ValueGroup[];
		/** A group itself can be picked: "Insert all". */
		whole?: boolean;
		/** What that button says. */
		all?: string;
		/** Every group stays open: what an app sent, as its JSON is. */
		unfolded?: boolean;
		/** The group that is open at the start. */
		start?: string;
		onpick: (key: string) => void;
	}

	let { rows = [], groups = [], whole = false, all = 'Insert all', unfolded = false, start = '', onpick }: Props = $props();

	// svelte-ignore state_referenced_locally
	let open: Record<string, boolean> = $state(start ? { [start]: true } : {});
	/** "Everything" comes after the groups. */
	let last = $derived(rows.filter((row) => row.value === undefined && groups.length));
</script>

{#snippet pickOf(row: ValueRow)}
	<button class="pick" title={row.about || undefined} data-value={row.key} onclick={() => onpick(row.key)}><b>{row.name}</b><span class="now">{row.value === undefined ? '' : row.value === null && row.empty ? row.empty : showValue(row.value)}</span></button>
{/snippet}
{#snippet allOf(group: ValueGroup)}
	{#if whole && group.key}<button class="btn-quiet all" data-value={group.key} onclick={(e) => { e.preventDefault(); onpick(group.key!); }}>{all}</button>{/if}
{/snippet}

<div class="values">
	{#each rows.filter((row) => !last.includes(row)) as row (row.key)}{@render pickOf(row)}{/each}
	{#each groups as group (group.name)}
		{#if unfolded}
			<div>
				<div class="parent"><b>{group.name}</b><span class="now"></span>{@render allOf(group)}</div>
				<div class="inside"><StateTree rows={group.rows} groups={group.groups} {whole} {all} unfolded {onpick} /></div>
			</div>
		{:else}
			<details bind:open={open[group.name]}>
				<summary class="fold"><ChevronRight size={12} /><b>{group.name}</b><span class="now">{group.hint}</span>{@render allOf(group)}</summary>
				{#if open[group.name]}<div class="inside"><StateTree rows={group.rows} groups={group.groups} {whole} {all} {onpick} /></div>{/if}
			</details>
		{/if}
	{/each}
	{#each last as row (row.key)}{@render pickOf(row)}{/each}
</div>

<style>
	.pick, summary, .parent { display: flex; align-items: center; gap: 0.4rem; width: 100%; padding: 0.3rem 0.5rem; color: var(--secondary-color); font-size: 0.8125rem; text-align: left; }
	summary:hover { background: var(--tint-color); }
	.pick:hover, .pick:focus-visible { background: var(--secondary-color); color: var(--primary-color); }
	.pick:hover .now, .pick:focus-visible .now { color: inherit; }
	.parent { color: var(--muted-color); }
	.values > * + *, .inside { border-top: 1px solid var(--line-color); }
	b { flex: none; max-width: 65%; font-weight: 600; overflow-wrap: anywhere; }
	.now { flex: 1; min-width: 0; overflow: hidden; color: var(--muted-color); text-align: right; text-overflow: ellipsis; white-space: nowrap; }
	.inside { padding-left: 1.1rem; }
	.all { text-decoration: underline; text-underline-offset: 0.2em; }
</style>
