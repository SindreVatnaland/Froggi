<script lang="ts">
	import { isCrash } from '$lib/utils/loadAgain';
	import { isElectron, overlays, statsScene, urls } from '$lib/utils/store.svelte';
	import AssetPreloader from './AssetPreloader.svelte';
	import { fade } from 'svelte/transition';
	import Board from '$lib/components/obs/overlays/Board.svelte';
	import { page } from '$lib/utils/pageStore';
	import { getContext, onMount } from 'svelte';
	import type { LiveStatsScene } from '$lib/models/enum';
	import type { Overlay } from '$lib/models/types/overlay';

	interface Props {
		layerIds?: number[] | undefined;
		preview?: boolean;
		overlayId?: string | undefined;
		designWidth?: number | undefined;
		designHeight?: number | undefined;
		sceneOverride?: LiveStatsScene | undefined;
		/** Shown instead of a saved one (a version to choose from). */
		overlay?: Overlay | undefined;
	}

	let {
		layerIds = $bindable(undefined),
		preview = false,
		overlayId = undefined,
		designWidth = undefined,
		designHeight = undefined,
		sceneOverride = undefined,
		overlay = undefined
	}: Props = $props();

	let _overlayId = $derived(overlayId ?? $page.params.overlay);
	let curOverlay = $derived(overlay ?? $overlays[_overlayId]);

	/** Opened on a screen of its own (a phone, a TV): the overlay keeps its shape there, on a dark ground. OBS and the game's window
	 *  choose the size themselves and show what is behind it. */
	const alone = !$isElectron && !('obsstudio' in window) && window === window.top && !getContext('isInjected') && !$page.url.searchParams.has('picture');
	let ownScreen = $derived(alone && !preview);
	// Not a colour of ours: a program that shows the page on something else (vMix, XSplit) must still see through it.
	onMount(() => {
		if (!ownScreen) return;
		document.documentElement.style.colorScheme = 'dark';
		return () => (document.documentElement.style.colorScheme = '');
	});

	// The live overlay page (OBS / injection) recovers from a crash by reloading; previews never
	// reload — any error would otherwise reload the whole app page.
	const handleError = (e: Event) => {
		if (!isCrash(e)) return;
		console.error(e);
		if (!preview) setTimeout(() => location.reload(), 2000);
	};
</script>

<svelte:window onerror={handleError} />

<!-- The live overlay (OBS / injection) preloads its images and videos; previews don't. -->
{#if curOverlay && !preview}
	<AssetPreloader overlay={curOverlay} scene={sceneOverride ?? $statsScene} base={($isElectron ? $urls?.localResource : $urls?.externalResource) ?? ''} />
{/if}

<!-- |local: a preview card must not hold up page navigation (Svelte 3 waits for nested global outros
     and a still-delayed intro can stall them, leaving the old page stacked above the new one). -->
{#if curOverlay}
	<div
		class="fixed top-0 left-0 h-full w-full"
		style="margin: 0; padding: 0"
		in:fade={{ delay: 50, duration: 150 }}
		out:fade={{ duration: 300 }}
	>
		<Board {curOverlay} {layerIds} {preview} {designWidth} {designHeight} {sceneOverride} {ownScreen} />
	</div>
{/if}
