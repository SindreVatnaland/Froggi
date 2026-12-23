<script>
	import CharacterIcon from '$lib/components/leaderboard/CharacterIcon.svelte';
	import { isMobile } from '$lib/utils/store.svelte';
	import { fade, fly } from 'svelte/transition';

	// TODO: Click on name directs to profile page
	// TODO: Implement player type

	const animate = (node) =>
		$isMobile ? fly(node, { duration: 150, x: 50 }) : fade(node, { duration: 150 });

	export let player;
</script>

<!-- The twelve columns of the table's head (routes/leaderboard). -->
<div class="line grid grid-cols-12 gap-1 items-center" in:animate>
	<span class="col-span-2 text-center">{player.rank}</span>
	<span class="col-span-3 min-w-0"><b>{player.nickname}</b><span class="note">{player.connectCode}</span></span>
	<span class="col-span-3 flex gap-2">
		{#each player.characters as characterId}
			<CharacterIcon {characterId} imgClass="w-7 h-7" />
		{/each}
	</span>
	<span class="col-span-2 text-center">{player.rating}</span>
	<span class="col-span-2 text-center">{player.winLoss}</span>
</div>

<style>
	.line { min-height: 3.375rem; border-top: 1px solid var(--line-color); font-size: 0.875rem; line-height: 1.45; font-variant-numeric: tabular-nums; }
	b { display: block; font-weight: 600; }
</style>
