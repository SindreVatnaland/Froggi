<script lang="ts">
	import AnimationStack from './AnimationStack.svelte';
	import type { GridContentItem } from '$lib/models/types/overlay';
	import AnimationLayer from './AnimationLayer.svelte';
	import { createAnimation } from './Animations.svelte';
	import { triggerAnimations } from '$lib/utils/elementTriggers';

	// One AnimationLayer per trigger animation of the element (animation 1 outermost), nested so they
	// can play at the same time; the element content sits in the innermost one.
	interface Props {
		dataItem: GridContentItem;
		boardHeight: number;
		boardWidth: number;
		preview?: boolean;
		overlayId?: string | undefined;
		index?: number;
		children?: import('svelte').Snippet;
	}

	let {
		dataItem,
		boardHeight,
		boardWidth,
		preview = false,
		overlayId = undefined,
		index = 0,
		children
	}: Props = $props();

	let animations = $derived(triggerAnimations(dataItem.data));
	let trigger = $derived(animations[index]);
	const animationIn = (node: Parameters<typeof createAnimation>[0]) => createAnimation(node, trigger.in, boardHeight, boardWidth, 0, dataItem);
	const animationOut = (node: Parameters<typeof createAnimation>[0]) => createAnimation(node, trigger.out, boardHeight, boardWidth, 0, dataItem);
</script>

{#if trigger}
	<AnimationLayer
		{trigger}
		{animationIn}
		{animationOut}
		{dataItem}
		{preview}
		{overlayId}
	>
		{#if index + 1 < animations.length}
			<AnimationStack {dataItem} {boardHeight} {boardWidth} {preview} {overlayId} index={index + 1}>{@render children?.()}</AnimationStack>
		{:else}
			{@render children?.()}
		{/if}
	</AnimationLayer>
{:else}
	{@render children?.()}
{/if}
