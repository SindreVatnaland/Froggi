<script lang="ts">
	import { SCENE_TRANSITION_DELAY } from '$lib/models/const';
	import { SceneBackground } from '$lib/models/enum';
	import type { Scene } from '$lib/models/types/overlay';
	import { gameSettings, isElectron, postGame, urls } from '$lib/utils/store.svelte';
	import type { AnimationConfig } from 'svelte/animate';
	import { createAnimation } from './element/animations/Animations.svelte';
	import Blurred from '$lib/components/Blurred.svelte';
	import { blurPixels } from '$lib/utils/helper';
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
		/** Chosen while its scene is on screen: it comes at once. */
		late?: boolean;
		children?: import('svelte').Snippet;
	}

	let {
		boardHeight = undefined,
		boardWidth = undefined,
		preview = false,
		scene,
		overlayId = $page.params.overlay,
		late = false,
		children
	}: Props = $props();

	let innerHeight: number = $state()!;
	let innerWidth: number = $state()!;

	const animateIn = (node: Element, args: { scene: Scene | undefined }): AnimationConfig => {
		const { scene } = args;
		if (!scene) return fly(node, { duration: 0 });
		const animation = createAnimation(
			node,
			scene.background.animation.in,
			boardHeight ?? innerHeight,
			boardWidth ?? innerWidth,
			SCENE_TRANSITION_DELAY,
		);
		return late ? { ...animation, delay: 0 } : animation;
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

	let background = $derived(scene?.background);
	let picture = $derived.by(() => {
		const { type, image, customImage } = background ?? {};
		if (type === SceneBackground.Image) return { src: `/image/backgrounds/${image?.src}`, fit: image?.objectFit ?? 'cover' };
		if (type === SceneBackground.ImageCustom) return { src: `${url}/public/custom/${overlayId}/image/${customImage?.name}`, fit: customImage?.objectFit ?? 'cover' };
		const stageId = type === SceneBackground.InGameImageStage ? $gameSettings.stageId : type === SceneBackground.PostGameImageStage ? $postGame?.settings?.stageId : null;
		return stageId ? { src: `/image/stages/${stageId}.png`, fit: image?.objectFit ?? 'cover' } : null;
	});
	/** One that can't be loaded: nothing is there, as without a blur, and not the sign of a broken picture. */
	const visible = (yes: boolean) => (e: Event) => ((e.currentTarget as HTMLElement).style.visibility = yes ? '' : 'hidden');
	let blur = $derived(blurPixels(background?.blur, boardHeight ?? innerHeight, boardWidth ?? innerWidth));
	let style = $derived(
		[
			background?.type === SceneBackground.Color && `background: ${background.color}`,
			picture && !blur && `background-image: url('${picture.src}'); background-size: ${picture.fit}`,
			background?.opacity !== undefined && `opacity: ${background.opacity / 100}`,
			'background-repeat: no-repeat',
		]
			.filter(Boolean)
			.join('; '),
	);
</script>

<svelte:window bind:innerHeight bind:innerWidth />

{#snippet inside()}
	{#if picture && blur}
		<Blurred {blur} fit={picture.fit}><img class="w-full h-full" style:object-fit={picture.fit} src={picture.src} alt="" onload={visible(true)} onerror={visible(false)} /></Blurred>
	{/if}
	{@render children?.()}
{/snippet}

<!-- No exit animation in previews and the editor: see GridContent.svelte. -->
{#if preview}
	<div class="w-full h-full bg-center absolute z-0" {style}>{@render inside()}</div>
{:else}
	<!-- What it says, not the object: every change in the editor brings a new one, and the background would go for a second. -->
	{#key `${scene.id} ${JSON.stringify(scene.background)}`}
		<div in:animateIn|global={{ scene }} out:animateOut|global={{ scene }} class="w-full h-full bg-center absolute z-0" {style}>{@render inside()}</div>
	{/key}
{/if}
