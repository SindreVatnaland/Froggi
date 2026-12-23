<script lang="ts">
	import MainOverlay from '$lib/components/obs/overlays/MainOverlay.svelte';
	import SecondaryOverlay from '$lib/components/obs/overlays/SecondaryOverlay.svelte';
	import { isElectron, overlays } from '$lib/utils/store.svelte';
	import { page } from '$app/stores';

	// ?edit opens the editor in a regular browser — loopback only (this machine), never remote clients.
	const isLoopback = ['localhost', '127.0.0.1', '[::1]'].includes($page.url.hostname);
	$: showEditor = $isElectron || (isLoopback && $page.url.searchParams.has('edit'));

	// The editor reads its overlay once, and "Duplicate" or a link in the chat can lead from one overlay to another: then
	// it starts over. On the way to another page the address has no overlay: that is not such a change.
	let overlayId = $page.params.overlay;
	$: overlayId = $page.params.overlay ?? overlayId;

	// A picture of it (electron/utils/overlayPicture.ts) waits for this, as in ./preview: the overlay and the game are in.
	$: if (!showEditor && $overlays[overlayId]) setTimeout(() => ((window as unknown as { __froggiReady?: boolean }).__froggiReady = true), 1500);
</script>

{#if showEditor}
	{#key overlayId}<MainOverlay />{/key}
{:else}
	<SecondaryOverlay />
{/if}
