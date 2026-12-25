<script lang="ts">
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import { tournament } from '$lib/utils/store.svelte';
	import { SAMPLE_TOURNAMENT, tournamentText } from '$lib/utils/tournament';
	import TextElement from '../element/TextElement.svelte';

	/** start.gg on stream, one fact an element. Without data there is nothing to see. */
	interface Props {
		dataItem: GridContentItem;
		defaultPreview: boolean;
		style: GridContentItemStyle;
	}

	let { dataItem, defaultPreview, style }: Props = $props();
</script>

<TextElement {style} {dataItem}>{tournamentText(dataItem.elementId, defaultPreview ? SAMPLE_TOURNAMENT : $tournament, dataItem.data.row)}</TextElement>
