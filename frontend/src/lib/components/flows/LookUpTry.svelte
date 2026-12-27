<script lang="ts">
	import { onMount } from 'svelte';
	import type { MessageEvents } from '$lib/utils/customEventEmitter';
	import { showValue, words } from '$lib/utils/flowLabels';
	import { page } from '$lib/utils/pageStore';
	import { electronEmitter, historyStatus, localEmitter } from '$lib/utils/store.svelte';
	import { watch } from '$lib/utils/watch.svelte';

	/** "Try it" on a "Look up in my games" card: what it finds right now. */
	interface Props {
		sql: string;
		/** The card keeps all rows, not only the first. */
		all: boolean;
	}

	let { sql, all }: Props = $props();

	const SHOWN = 5;
	let asking = $state(false);
	let found: Parameters<MessageEvents['FlowLookedUp']>[0] | undefined = $state.raw();
	let rows = $derived(found?.rows ?? []);

	/** In a small window the answer comes below the edge of the panel. */
	const inView = (node: HTMLElement) => node.scrollIntoView({ block: 'nearest' });

	const tryIt = () => {
		found = undefined;
		asking = true;
		$electronEmitter.emit('FlowLookUp', $page.params.id, sql);
	};
	onMount(() => {
		$electronEmitter.emit('HistoryStatusRequest');
		const emitter = $localEmitter;
		const show: MessageEvents['FlowLookedUp'] = (answer) => {
			if (answer.sql !== sql) return; // it was changed meanwhile
			found = answer;
			asking = false;
		};
		emitter.on('FlowLookedUp', show);
		return () => emitter.off('FlowLookedUp', show);
	});
	watch(() => sql, () => {
		found = undefined;
		asking = false;
	});
</script>

{#if $historyStatus && !$historyStatus.games && !/\bhighlights\b/i.test(sql)}
	<p class="note">No games yet. <a class="underline" href="/settings#game-history">Import your replays</a></p>
{:else}
	<button class="btn self-start" disabled={asking || !sql.trim()} onclick={tryIt}>Try it</button>
	{#if found?.problem}<p class="note problem" use:inView>{found.problem}</p>{/if}
	{#if rows.length}
		<div class="found" use:inView>
			<table>
				<thead><tr>{#each Object.keys(rows[0]) as column (column)}<th>{words(column)}</th>{/each}</tr></thead>
				<tbody>
					{#each rows.slice(0, all ? SHOWN : 1) as row, i (i)}
						<tr>{#each Object.values(row) as value, k (k)}<td>{showValue(value)}</td>{/each}</tr>
					{/each}
				</tbody>
			</table>
		</div>
		{#if all && rows.length > SHOWN}<p class="note">and {rows.length - SHOWN} more</p>{/if}
	{/if}
	{#if $historyStatus?.pending && !/\bhighlights\b/i.test(sql)}
		<p class="note">{$historyStatus.pending.toLocaleString()} replays aren't counted yet.{#if $historyStatus.state === 'idle'} <a class="underline" href="/settings#game-history">Import them</a>{/if}</p>
	{/if}
{/if}

<style>
	.problem { color: var(--danger-color); }
	.found { overflow-x: auto; border: 1px solid var(--line-color); border-radius: 0.25rem; }
	table { width: 100%; border-collapse: collapse; }
	th, td { padding: 0.3rem 0.5rem; text-align: left; white-space: nowrap; }
	th { color: var(--muted-color); font-weight: 400; }
	td { font-weight: 700; font-variant-numeric: tabular-nums; }
	tbody tr + tr { border-top: 1px solid var(--line-color); }
</style>
