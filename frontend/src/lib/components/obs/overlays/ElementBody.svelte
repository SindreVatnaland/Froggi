<script lang="ts">
	import type { GridContentItem } from '$lib/models/types/overlay';
	import AnimationStack from './element/animations/AnimationStack.svelte';
	import { elementValue } from './element/animations/elementValue';
	import { createAnimation } from './element/animations/Animations.svelte';
	import GridElements from '$lib/components/obs/overlays/GridElements.svelte';
	import VisibilityAnimationLayer from './element/animations/VisibilityAnimationLayer.svelte';

	/** An element with its own conditions and animations; the scene's in and out are GridContent's. */
	interface Props {
		dataItem: GridContentItem;
		boardHeight: number;
		boardWidth: number;
		preview?: boolean;
		designWidth?: number | undefined;
		designHeight?: number | undefined;
		overlayId?: string | undefined;
		sceneFont?: string | undefined;
	}

	let {
		dataItem,
		boardHeight,
		boardWidth,
		preview = false,
		designWidth = undefined,
		designHeight = undefined,
		overlayId = undefined,
		sceneFont = undefined
	}: Props = $props();

	const animate = (way: 'in' | 'out') => (node: HTMLElement) =>
		createAnimation(
			node,
			dataItem.data.visibility[way],
			node.parentElement?.clientHeight ?? 0,
			node.parentElement?.clientWidth ?? 0,
			0,
			dataItem,
		);
</script>

<VisibilityAnimationLayer
	animationIn={animate('in')}
	animationOut={animate('out')}
	{dataItem}
	{preview}
	{overlayId}
>
	<AnimationStack {dataItem} {boardHeight} {boardWidth} {preview} {overlayId}>
		<div style="display: contents" data-item-id={dataItem.id} use:elementValue={dataItem.id}>
			<GridElements {dataItem} {preview} {designWidth} {designHeight} {overlayId} {sceneFont} />
		</div>
	</AnimationStack>
</VisibilityAnimationLayer>
