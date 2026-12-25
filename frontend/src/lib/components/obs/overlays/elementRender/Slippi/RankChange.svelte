<script lang="ts">
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import RatingDifference from './RatingDifference.svelte';
	import type { CurrentPlayer } from '$lib/models/types/slippiData';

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
</script>

<RatingDifference {dataItem} {style} {defaultPreview} {currentPlayer} />
