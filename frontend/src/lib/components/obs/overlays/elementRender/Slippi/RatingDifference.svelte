<script lang="ts">
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import TextElement from '../../element/TextElement.svelte';
	import type { CurrentPlayer } from '$lib/models/types/slippiData';
	import { CustomElement } from '$lib/models/constants/customElement';
	import { ratingChange } from '$lib/utils/ratingAtStake';

	interface Props {
		dataItem: GridContentItem;
		defaultPreview?: boolean;
		style: GridContentItemStyle;
		currentPlayer: CurrentPlayer | null | undefined;
	}

	let { dataItem, defaultPreview = false, style, currentPlayer }: Props = $props();

	const text = $derived(defaultPreview ? '+132.4' : ratingChange(currentPlayer?.rank?.current?.rating, currentPlayer?.rank?.new?.rating));
</script>

{#if dataItem?.elementId === CustomElement.SlippiRankChangeRatingDifference && text}
	<TextElement {style} {dataItem}>{text}</TextElement>
{/if}
