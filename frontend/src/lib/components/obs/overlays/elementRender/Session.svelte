<script lang="ts">
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import CurrentGameSession from './Session/CurrentGameSession.svelte';

	interface Props {
		dataItem: GridContentItem;
		defaultPreview: boolean;
		style: GridContentItemStyle;
	}

	let { dataItem, defaultPreview, style }: Props = $props();
</script>

<CurrentGameSession {dataItem} {defaultPreview} {style} />
