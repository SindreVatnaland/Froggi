<script lang="ts">
	import { ConnectionState } from '$lib/models/enum';
	import { currentPlayer, dolphinState } from '$lib/utils/store.svelte';
	import { fly } from 'svelte/transition';

	$: rankIcon = $currentPlayer.rank?.current?.rank?.toUpperCase() ?? 'UNRANKED';
</script>

{#if $dolphinState === ConnectionState.Connected}
	<div class="player" in:fly={{ y: -100, duration: 500, delay: 500 }} out:fly={{ y: 0, duration: 0 }}>
		<p class="name">Welcome, {$currentPlayer?.rank?.current?.displayName}!</p>
		<p class="note">{$currentPlayer.rank?.current?.connectCode}</p>
		<img class="h-24 aspect-square" src={`/image/rank-icons/${rankIcon}.svg`} alt={'Rank icon'} />
		<p>{$currentPlayer?.rank?.current?.rank}</p>
		<p>{$currentPlayer?.rank?.current?.rating.toFixed(1)}</p>
		<p>{$currentPlayer?.rank?.current?.wins} won, {$currentPlayer?.rank?.current?.losses} lost</p>
	</div>
{:else}
	<p class="player note" in:fly={{ y: -100, duration: 500, delay: 500 }}>Connecting to Dolphin…</p>
{/if}

<style>
	.player { display: flex; flex-direction: column; align-items: center; gap: 0.5rem; font-size: 0.875rem; }
	.name { font-size: 1.375rem; font-weight: 700; }
</style>
