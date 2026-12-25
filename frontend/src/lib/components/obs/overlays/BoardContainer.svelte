<script lang="ts">
	import { SCENE_TRANSITION_DELAY } from '$lib/models/const';
	import { SceneBackground } from '$lib/models/enum';
	import type { Scene } from '$lib/models/types/overlay';
	import { gameSettings, isElectron, postGame, urls } from '$lib/utils/store.svelte';
	import type { AnimationConfig } from 'svelte/animate';
	import { createAnimation } from './element/animations/Animations.svelte';
	import { fly } from 'svelte/transition';
	import { page } from '$lib/utils/pageStore';

	let url = $derived($isElectron ? $urls?.localResource : $urls?.externalResource);

	interface Props {
		boardHeight?: number | undefined;
		boardWidth?: number | undefined;
		preview?: boolean;
		scene: Scene;
		// Passed in for thumbnails/previews (the page param is only set on /obs/overlay/<id> routes).
		overlayId?: string | undefined;
		children?: import('svelte').Snippet;
	}

	let {
		boardHeight = undefined,
		boardWidth = undefined,
		preview = false,
		scene,
		overlayId = $page.params.overlay,
		children
	}: Props = $props();

	let innerHeight: number = $state()!;
	let innerWidth: number = $state()!;

	const animateIn = (node: Element, args: { scene: Scene | undefined }): AnimationConfig => {
		const { scene } = args;
		if (!scene) return fly(node, { duration: 0 });
		return createAnimation(
			node,
			scene.background.animation.in,
			boardHeight ?? innerHeight,
			boardWidth ?? innerWidth,
			SCENE_TRANSITION_DELAY,
		);
	};
	const animateOut = (node: Element, args: { scene: Scene | undefined }): AnimationConfig => {
		const { scene } = args;
		if (!scene) return fly(node, { duration: 0 });
		return createAnimation(
			node,
			scene.background.animation.out,
			boardHeight ?? innerHeight,
			boardWidth ?? innerWidth,
		);
	};

	let style = $derived(`
				${scene?.background.type === SceneBackground.Color ? `background: ${scene.background.color};` : ''};
				${
					scene?.background.type === SceneBackground.Image
						? `background-image: url('/image/backgrounds/${
								scene.background.image.src
						  }');
						background-size: ${scene.background.image.objectFit ?? 'cover'};`
						: ''
				}
				${
					scene?.background.type === SceneBackground.ImageCustom
						? `background-image: url('${url}/public/custom/${overlayId}/image/${
								scene.background.customImage.name
						  }'); 
						background-size: ${scene.background.customImage.objectFit ?? 'cover'};`
						: ''
				}
				${
					scene?.background.type === SceneBackground.InGameImageStage &&
					$gameSettings.stageId
						? `background-image: url('/image/stages/${$gameSettings.stageId}.png');
						background-size: ${scene.background.image.objectFit ?? 'cover'};`
						: ''
				}
				${
					scene?.background.type === SceneBackground.PostGameImageStage &&
					$postGame?.settings
						? `background-image: url('/image/stages/${
								$postGame?.settings?.stageId
						  }.png');
						background-size: ${scene.background.image.objectFit ?? 'cover'};`
						: ''
				}
				${scene?.background.opacity !== undefined ? `opacity: ${scene.background.opacity / 100};` : ''}
				background-repeat: no-repeat;`);
</script>

<svelte:window bind:innerHeight bind:innerWidth />

<!-- No exit animation in previews and the editor: see GridContent.svelte. -->
{#if preview}
	<div class="w-full h-full bg-center absolute z-0" {style}>{@render children?.()}</div>
{:else}
	{#key scene.background}
		<div in:animateIn|global={{ scene }} out:animateOut|global={{ scene }} class="w-full h-full bg-center absolute z-0" {style}>{@render children?.()}</div>
	{/key}
{/if}
