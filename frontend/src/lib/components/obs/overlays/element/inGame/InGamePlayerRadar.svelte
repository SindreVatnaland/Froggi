<script lang="ts">
	import { STAGE_DATA, Stage } from '$lib/models/constants/stageData';
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import PlayerSpot from './PlayerSpot.svelte';
	import StageRender from './StageRender.svelte';
	import { stageLine } from '$lib/utils/viewer/stageLine';

	interface Props {
		dataItem?: GridContentItem | undefined;
		defaultPreview?: boolean;
		style: GridContentItemStyle;
		stageId: Stage | undefined | null;
		fallbackStageId?: Stage | undefined | null;
	}

	let {
		dataItem = undefined,
		defaultPreview = false,
		style,
		stageId,
		fallbackStageId = null
	}: Props = $props();

	let stage = $derived(defaultPreview ? fallbackStageId : stageId ? stageId : null);
	let stageData = $derived(STAGE_DATA[stage ?? 0]);
</script>

{#if stage}
	<svg
		class={`w-full h-full flex ${style.classValue} overflow-hidden`}
		style={`${style.cssValue}; ${
			dataItem?.data.advancedStyling ? dataItem?.data.css.customBox : ''
		}; `}
		viewBox={stageData?.viewbox ?? '-300 - 300 590 440'}
	>
		<g
			class="-scale-y-100"
			style={`${style.cssValue}; ${
				dataItem?.data.advancedStyling ? dataItem?.data.css.customBox : ''
			}; `}
		>
			<g class="origin-top-left scale-[1.2]" style="stroke: {stageLine(dataItem?.data?.css?.stroke)}">
				<StageRender stageId={stage} />
				<PlayerSpot example={defaultPreview} />
			</g>
		</g>
	</svg>
{/if}
