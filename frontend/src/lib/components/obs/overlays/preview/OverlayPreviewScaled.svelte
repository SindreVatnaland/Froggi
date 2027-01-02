<script lang="ts">
	import { overlays } from '$lib/utils/store.svelte';
	import SecondaryOverlay from '$lib/components/obs/overlays/SecondaryOverlay.svelte';

	interface Props {
		overlayId: string;
	}

	let { overlayId }: Props = $props();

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
	const lazy = (node: HTMLElement) => {
		const io = new IntersectionObserver(
			(entries) => {
				if (entries.some((e) => e.isIntersecting)) {
					visible = true;
					io.disconnect();
				}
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
	{#if visible && overlay}
		<div
			class="absolute top-0 left-0 pointer-events-none select-none"
			style="width: {designWidth}px; height: {designHeight}px; transform: scale({scale}); transform-origin: top left;"
		>
			<SecondaryOverlay {overlayId} {designWidth} {designHeight} preview={true} />
		</div>
	{/if}
</div>
