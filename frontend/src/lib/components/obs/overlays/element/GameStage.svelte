<script lang="ts">
	import { colorOverlay } from '$lib/utils/colorOverlay';
	import Blurred from '$lib/components/Blurred.svelte';
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import type { Stage } from '@slippi/slippi-js';

	interface Props {
		dataItem: GridContentItem;
		defaultPreview?: boolean;
		style: GridContentItemStyle;
		stageId: Stage | undefined | null;
		fallbackStageId?: Stage | undefined | null;
	}

	let {
		dataItem,
		defaultPreview = false,
		style,
		stageId,
		fallbackStageId = null
	}: Props = $props();

	let stage = $derived(defaultPreview ? fallbackStageId : stageId);
	let imageCss = $derived(dataItem?.data.advancedStyling ? dataItem?.data.css.customImage : '');
	let fit = $derived(dataItem?.data.image.objectFit ?? 'contain');
</script>

{#if stage}
	<div
		class={`w-full h-full flex ${style.classValue} overflow-hidden`}
		style={`${style.cssValue}; ${
			dataItem?.data.advancedStyling ? dataItem?.data.css.customBox : ''
		}; `}
	>
		<Blurred blur={style.blur} fit={imageCss ? undefined : fit}>
			<img
				use:colorOverlay={dataItem?.data.colorOverlay}
				class="w-full h-full aspect-video"
				style={`object-fit: ${fit}; ${imageCss};`}
				src={`/image/stages/${stage}.png`}
				alt="stage"
			/>
		</Blurred>
	</div>
{/if}
