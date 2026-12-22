<script lang="ts">
	import MainOverlay from '$lib/components/obs/overlays/MainOverlay.svelte';
	import SecondaryOverlay from '$lib/components/obs/overlays/SecondaryOverlay.svelte';
	import { electronEmitter, isElectron } from '$lib/utils/store.svelte';
	import { onDestroy } from 'svelte';
	import { page } from '$app/stores';

	// ?edit opens the editor in a regular browser — loopback only (this machine), never remote clients.
	const isLoopback = ['localhost', '127.0.0.1', '[::1]'].includes($page.url.hostname);
	// The editor reads its overlay once, and a link in the chat can lead from one overlay to another: then it starts over.
	// Leaving the page must not count as such a change: the old editor would stay on top of the next page.
	let overlayId = $page.params.overlay;
	$: overlayId = $page.params.overlay ?? overlayId;
	$: showEditor = $isElectron || (isLoopback && $page.url.searchParams.has('edit'));

	onDestroy(() => {
		if (!$isElectron) return;
		$electronEmitter.emit('CleanupCustomResources');
	});
</script>

{#if showEditor}
	{#key overlayId}<MainOverlay />{/key}
{:else}
	<SecondaryOverlay />
{/if}
