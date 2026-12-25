<script lang="ts">
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import TextElement from '../../element/TextElement.svelte';
	import type { CurrentPlayer, CurrentPlayerRank } from '$lib/models/types/slippiData';
	import { CustomElement } from '$lib/models/constants/customElement';

	interface Props {
		dataItem: GridContentItem;
		defaultPreview?: boolean;
		style: GridContentItemStyle;
		currentPlayer: CurrentPlayer;
	}

	let {
		dataItem,
		defaultPreview = false,
		style,
		currentPlayer
	}: Props = $props();

	const getCurrentDifference = (rank: CurrentPlayerRank | undefined): number => {
		if (!rank) return 0;
		const difference = (rank?.new?.rating ?? 0) - (rank?.current?.rating ?? 0);

		if (difference < 0.1) return Number(difference.toFixed(2));
		return Number(difference.toFixed(1));
	};

	const getPredictedWinDifference = (rank: CurrentPlayerRank | undefined) => {
		if (!rank) return 0;
		const difference = (rank?.predictedRating?.win?.ordinal ?? 0) - (rank?.new?.rating ?? 0);

		if (difference < 0.1) return Number(difference.toFixed(2));
		return Number(difference.toFixed(1));
	};

	const getPredictedLossDifference = (rank: CurrentPlayerRank | undefined) => {
		if (!rank) return 0;
		const difference = (rank?.new?.rating ?? 0) - (rank?.predictedRating?.loss.ordinal ?? 0);

		if (difference < 0.1) return Number(difference.toFixed(2));
		return Number(difference.toFixed(1));
	};
	let currentDifference = $derived(getCurrentDifference(currentPlayer.rank));
	let predictedWinDifference = $derived(getPredictedWinDifference(currentPlayer.rank));
	let predictedLossDifference = $derived(getPredictedLossDifference(currentPlayer.rank));
</script>

{#if dataItem?.elementId === CustomElement.SlippiRankChangeRatingDifference}
	{#if defaultPreview || Math.abs(currentDifference) > 0.001}
		<TextElement {style} {dataItem}>
			{defaultPreview
				? `+132.4`
				: currentDifference
				? `${currentDifference >= 0 ? '+' : ''}${currentDifference.toFixed(1)}`
				: '+0'}
		</TextElement>
	{/if}
{/if}
