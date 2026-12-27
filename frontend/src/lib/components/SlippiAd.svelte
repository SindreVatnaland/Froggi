<script lang="ts">
	import { currentPlayer, dolphinState } from '$lib/utils/store.svelte';
	import { ConnectionState } from '$lib/models/enum';
	import { ratingOf } from '$lib/utils/playerRankHelper';

	// Under "Waiting for a live game": who the host is, once Slippi says so.
	let player = $derived($dolphinState === ConnectionState.Connected ? $currentPlayer?.rank?.current : undefined);
	let rating = $derived(ratingOf(player));
</script>

{#if player}
	<div class="player">
		<img src="/image/rank-icons/{(player.rank ?? 'UNRANKED').toUpperCase()}.svg" alt={player.rank ?? 'Unranked'} />
		<span><b>{player.displayName}</b><span>{player.connectCode}{rating === undefined ? '' : `, rating ${rating.toFixed(0)}`}</span></span>
	</div>
{/if}

<style>
	.player { display: flex; align-items: center; justify-content: center; gap: 0.75rem; font-size: 0.875rem; }
	.player > span { display: flex; flex-direction: column; }
	b { font-weight: 600; }
	img { width: 2.5rem; height: 2.5rem; }
</style>
