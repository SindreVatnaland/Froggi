<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import SelectOption from '../../visibilityCategories/SelectVisibilityOption.svelte';

	let { onselect }: { onselect: (value: CustomElement) => void } = $props();
</script>

<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.SlippiRankPlayer1PredictedWinRankIcon} {onselect}>Rank icon after a win</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1PredictedWinRankText} {onselect}>Rank after a win</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1PredictedWinRating} {onselect}>Rating after a win</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1PredictedLossRankIcon} {onselect}>Rank icon after a loss</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1PredictedLossRankText} {onselect}>Rank after a loss</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1PredictedLossRating} {onselect}>Rating after a loss</SelectOption>
	<SelectOption value={CustomElement.SlippiPlayer1RankChangePredictedLossRatingDifference} {onselect}>Rating lost with a loss</SelectOption>
	<SelectOption value={CustomElement.SlippiPlayer1RankChangePredictedWinRatingDifference} {onselect}>Rating gained with a win</SelectOption>
</div>
