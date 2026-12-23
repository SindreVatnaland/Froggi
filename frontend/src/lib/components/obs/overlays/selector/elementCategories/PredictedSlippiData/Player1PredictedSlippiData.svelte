<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import { createEventDispatcher } from 'svelte';
	import SelectOption from '../../visibilityCategories/SelectVisibilityOption.svelte';

	const dispatch = createEventDispatcher();

	function select(customElement: CustomEvent<CustomElement>) {
		dispatch('select', customElement.detail);
	}
</script>

<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.SlippiRankPlayer1PredictedWinRankIcon} on:select={select}>Rank icon after a win</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1PredictedWinRankText} on:select={select}>Rank after a win</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1PredictedWinRating} on:select={select}>Rating after a win</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1PredictedLossRankIcon} on:select={select}>Rank icon after a loss</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1PredictedLossRankText} on:select={select}>Rank after a loss</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1PredictedLossRating} on:select={select}>Rating after a loss</SelectOption>
	<SelectOption value={CustomElement.SlippiPlayer1RankChangePredictedLossRatingDifference} on:select={select}>Rating lost with a loss</SelectOption>
	<SelectOption value={CustomElement.SlippiPlayer1RankChangePredictedWinRatingDifference} on:select={select}>Rating gained with a win</SelectOption>
</div>
