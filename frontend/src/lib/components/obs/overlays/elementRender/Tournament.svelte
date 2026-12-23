<script lang="ts">
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import { tournament } from '$lib/utils/store.svelte';
	import { SAMPLE_TOURNAMENT, tournamentText } from '$lib/utils/tournament';
	import TextElement from '../element/TextElement.svelte';

	/** start.gg on stream, one fact an element. Without data there is nothing to see. */
	export let dataItem: GridContentItem;
	export let defaultPreview: boolean;
	export let style: GridContentItemStyle;
</script>

<TextElement {style} {dataItem}>{tournamentText(dataItem.elementId, defaultPreview ? SAMPLE_TOURNAMENT : $tournament, dataItem.data.row)}</TextElement>
