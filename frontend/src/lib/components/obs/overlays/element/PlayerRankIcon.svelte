<script lang="ts">
	import { colorOverlay } from '$lib/utils/colorOverlay';
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';

	interface Props {
		dataItem: GridContentItem;
		rank: string | undefined;
		preview?: boolean;
		style: GridContentItemStyle;
		fallbackIcon?: string;
	}

	let {
		dataItem,
		rank,
		preview = false,
		style,
		fallbackIcon = 'GOLD 2'
	}: Props = $props();

	let getRankIcon = $derived((rankIcon: string | undefined) => {
		if (preview) return fallbackIcon;
		if (rankIcon) return rankIcon;
		return '';
	});
	let rankIcon = $derived(getRankIcon(rank));
</script>

{#if rankIcon}
	<div
		class={`w-full h-full ${style.classValue}`}
		style={`${style.cssValue}; ${
			dataItem?.data.advancedStyling ? dataItem?.data.css.customBox : ''
		}; `}
	>
		<img
			use:colorOverlay={dataItem?.data.colorOverlay}
			class="w-full h-full object-contain"
			style={`${dataItem?.data.advancedStyling ? dataItem?.data.css.customImage : ''};`}
			src={`/image/rank-icons/${rankIcon}.svg`}
			alt="rank-icon"
		/>
	</div>
{/if}
