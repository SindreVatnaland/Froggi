<script lang="ts">
	import { overlays } from '$lib/utils/store.svelte';
	import SecondaryOverlay from '$lib/components/obs/overlays/SecondaryOverlay.svelte';

	import SamplePlayer from '../sample/SamplePlayer.svelte';
	import type { SampleRun } from '$lib/utils/sampleGame';

	interface Props {
		overlayId: string;
		/** The sample game is played in it. */
		run?: SampleRun;
		/** … and drawn behind it. */
		drawn?: boolean;
	}

	let { overlayId, run, drawn = false }: Props = $props();

	let containerWidth = $state(0);

	let overlay = $derived($overlays[overlayId]);
	let arW = $derived(overlay?.aspectRatio?.width ?? 16);
	let arH = $derived(overlay?.aspectRatio?.height ?? 9);

	let designWidth = $derived(arW >= arH ? 1920 : Math.round(1920 * arW / arH));
	let designHeight = $derived(arW >= arH ? Math.round(1920 * arH / arW) : 1920);

	let scale = $derived(containerWidth ? containerWidth / designWidth : 0);

	// Lazy: each preview is a full live overlay subscribed to the game state, so only mount it once
	// it scrolls near the viewport (and keep it). Hidden cards (display:none) never mount.
	let visible = $state(false);
	/** One with the sample game is a page of its own: only while somebody sees it. */
	let inView = $state(false);
	const lazy = (node: HTMLElement) => {
		const io = new IntersectionObserver(
			(entries) => {
				inView = entries.at(-1)!.isIntersecting;
				visible ||= inView;
			},
			{ rootMargin: '200px' },
		);
		io.observe(node);
		return { destroy: () => io.disconnect() };
	};
</script>

<div
	class="relative overflow-hidden w-full"
	style="aspect-ratio: {arW} / {arH};"
	bind:clientWidth={containerWidth}
	use:lazy
>
	<!-- Not gated on scale: hiding a card (width → 0) must not unmount a live preview mid-update. -->
	{#if run && overlay}
		{#if inView}<SamplePlayer {overlayId} {run} {drawn} />{/if}
	{:else if visible && overlay}
		<div
			class="absolute top-0 left-0 pointer-events-none select-none"
			style="width: {designWidth}px; height: {designHeight}px; transform: scale({scale}); transform-origin: top left;"
		>
			<SecondaryOverlay {overlayId} {designWidth} {designHeight} preview={true} />
		</div>
	{/if}
</div>
