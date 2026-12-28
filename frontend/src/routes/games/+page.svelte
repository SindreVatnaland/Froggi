<script lang="ts">
	/** Every game in the history (Settings, Game history), with a search. */
	import Page from '$lib/components/Page.svelte';
	import GameRows from '$lib/components/home/GameRows.svelte';
	import { electronEmitter, historyGames, historyStatus } from '$lib/utils/store.svelte';
	import { watch } from '$lib/utils/watch.svelte';

	const STEP = 50;
	let search = $state('');
	let limit = $state(STEP);

	// Asked again when somebody types or wants more, and when an import is through.
	watch(() => `${limit} ${$historyStatus?.state} ${search}`, () => {
		const soon = setTimeout(() => $electronEmitter.emit('HistoryGamesRequest', search, limit), 200);
		return () => clearTimeout(soon);
	});
</script>

<Page lead="Click a game to watch it.">
	<input class="field" type="search" placeholder="Opponent, character or stage" aria-label="Search" bind:value={search} oninput={() => (limit = STEP)} />
	{#if $historyGames.games.length}
		<div class="frame"><GameRows games={$historyGames.games} /></div>
		{#if $historyGames.more}<button class="btn" onclick={() => (limit += STEP)}>Show more</button>{/if}
	{:else}
		<p class="note">{$historyGames.search ? 'No game found.' : 'Your games show up here.'}</p>
	{/if}
</Page>

<style>
	.field { width: 100%; }
	.frame { margin-block: 0.75rem; }
</style>
