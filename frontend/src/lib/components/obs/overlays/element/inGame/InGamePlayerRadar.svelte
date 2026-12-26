<script lang="ts">
	import { STAGE_DATA, Stage } from '$lib/models/constants/stageData';
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import PlayerSpot from './PlayerSpot.svelte';
	import StageRender from './StageRender.svelte';
	import { stageLine } from '$lib/utils/viewer/stageLine';
	import StageBehind from '$lib/components/viewer/StageBehind.svelte';
	import Blurred from '$lib/components/Blurred.svelte';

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
		style: boxStyle,
		stageId,
		fallbackStageId = null
	}: Props = $props();

	let stage = $derived(defaultPreview ? fallbackStageId : stageId ? stageId : null);
	let viewBox = $derived(STAGE_DATA[stage ?? 0]?.viewbox ?? '-300 - 300 590 440');
	let stageBehind = $derived(!!dataItem?.data?.stageBehind);
	let style = $derived(`${boxStyle.cssValue}; ${dataItem?.data.advancedStyling ? dataItem?.data.css.customBox : ''};`);
</script>

{#snippet radar()}
	<g class="-scale-y-100" style={`${style} ${stageBehind ? 'opacity: 1' : ''}`}>
		<g class="origin-top-left scale-[1.2]" style="stroke: {stageLine(dataItem?.data?.css?.stroke)}">
			<StageRender stageId={stage!} />
			<PlayerSpot example={defaultPreview} size={dataItem?.data?.dotSize ?? 5} />
		</g>
	</g>
{/snippet}

{#if stage && stageBehind}
	<div class={`relative w-full h-full overflow-hidden ${boxStyle.classValue}`} {style}>
		<Blurred blur={boxStyle.blur}>
			<StageBehind stageId={stage} />
			<svg class="w-full h-full" {viewBox}>{@render radar()}</svg>
		</Blurred>
	</div>
{:else if stage}
	<svg class={`w-full h-full flex ${boxStyle.classValue} overflow-hidden`} {style} {viewBox}>{@render radar()}</svg>
{/if}
