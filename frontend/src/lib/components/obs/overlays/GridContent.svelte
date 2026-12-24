<script lang="ts">
	import type { GridContentItem, Scene } from '$lib/models/types/overlay';
	import { fly, type TransitionConfig } from 'svelte/transition';
	import { COL } from '$lib/models/const';
	import { listOf } from '$lib/utils/overlayRows';
	import { createAnimation } from './element/animations/Animations.svelte';
	import ElementBody from './ElementBody.svelte';
	import { isNil } from 'lodash';

	export let additionalDelay: number = 0;
	export let curScene: Scene | undefined = undefined;
	export let dataItem: GridContentItem | undefined = undefined;
	export let preview: boolean = false;
	export let designWidth: number | undefined = undefined;
	export let designHeight: number | undefined = undefined;
	export let overlayId: string | undefined = undefined;
	/** The overlay is being rebuilt at a new size: the old copy goes at once (no scene out-animation). */
	export let skipOut = false;

	const animateIn = (
		node: Element,
		args: { curScene: Scene | undefined; dataItem: GridContentItem },
	): TransitionConfig => {
		const { curScene, dataItem } = args;
		if (isNil(dataItem) || isNil(curScene)) return fly(node, { duration: 0 });
		// From the top and the middle on. A list after what stands around it, line by line, each line as a whole (no time set for that: as anything else).
		const step = listOf(dataItem) ? curScene.animation.layerRenderDelay : 0;
		const place = step ? COL / 2 + ((dataItem.data.row ?? 1) - 1) * step : dataItem[COL]?.y + Math.abs(dataItem[COL]?.x + dataItem[COL]?.w / 2 - COL / 2);
		const delay = place + (additionalDelay ?? 0);
		return createAnimation(
			node,
			curScene.animation.in,
			boardHeight,
			boardWidth,
			delay,
			dataItem,
		);
	};

	const animateOut = (
		node: Element,
		args: { curScene: Scene | undefined; dataItem: GridContentItem },
	): TransitionConfig => {
		const { curScene, dataItem } = args;
		if (skipOut || !curScene) return fly(node, { duration: 0 });
		return createAnimation(node, curScene.animation.out, boardHeight, boardWidth, 0, dataItem);
	};

	let div: HTMLElement | undefined;
	$: boardWidth = div?.clientWidth ?? 0;
	$: boardHeight = div?.clientHeight ?? 0;
</script>

<svelte:window />

{#if dataItem}
	<div class="h-full w-full" bind:this={div}>
		{#if div}
			<div
				style={`${dataItem?.data.advancedStyling ? dataItem?.data.css.customParent : ''};`}
				class="h-full w-full text-secondary-color relative"
			>
				<!-- Previews and the editor have no exit animation at all: Svelte 3 keeps the whole page until every one has
					ended, and an update in that moment (a new width) ends it without telling: the page stayed for good. -->
				{#if preview}
					<div class="w-full h-full">
						<ElementBody {dataItem} preview {boardHeight} {boardWidth} {designWidth} {designHeight} {overlayId} sceneFont={curScene?.font?.family} />
					</div>
				{:else}
					<div class="w-full h-full" in:animateIn={{ curScene, dataItem }} out:animateOut={{ curScene, dataItem }}>
						<ElementBody {dataItem} {boardHeight} {boardWidth} {designWidth} {designHeight} {overlayId} sceneFont={curScene?.font?.family} />
					</div>
				{/if}
			</div>
		{/if}
	</div>
{/if}
