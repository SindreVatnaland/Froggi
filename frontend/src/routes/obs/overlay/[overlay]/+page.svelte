<script lang="ts">
	import MainOverlay from '$lib/components/obs/overlays/MainOverlay.svelte';
	import SecondaryOverlay from '$lib/components/obs/overlays/SecondaryOverlay.svelte';
	import { isElectron, overlays, statsScene } from '$lib/utils/store.svelte';
	import { page } from '$lib/utils/pageStore';
	import { LiveStatsScene } from '$lib/models/enum';
	import { watch } from '$lib/utils/watch.svelte';
	import { untrack } from 'svelte';

	// ?edit opens the editor in a regular browser — loopback only (this machine), never remote clients.
	const isLoopback = ['localhost', '127.0.0.1', '[::1]'].includes($page.url.hostname);
	let showEditor = $derived($isElectron || (isLoopback && $page.url.searchParams.has('edit')));

	// The editor reads its overlay once, and "Duplicate" or a link in the chat can lead from one overlay to another: then
	// it starts over. On the way to another page the address has no overlay: that is not such a change.
	let overlayId = $state($page.params.overlay);

	// The card "Take a picture of an overlay" can ask for a scene (?scene=postSet): a result is often sent when the next one is on.
	const scene = Object.values(LiveStatsScene).find((s) => s === $page.url.searchParams.get('scene'));
	if (scene && untrack(() => showEditor)) statsScene.set(scene); // "Open in editor" in an AI app: the scene that was shown there

	watch(() => $page.params.overlay, (id) => {
		if (id) overlayId = id;
	});
	// A picture of it (electron/utils/overlayPicture.ts) waits for this, as in ./preview: the overlay and the game are in.
	watch(() => !showEditor && !!$overlays[overlayId], (ready) => {
		if (ready) setTimeout(() => ((window as unknown as { __froggiReady?: boolean }).__froggiReady = true), 1500);
	});
</script>

{#if showEditor}
	{#key overlayId}<MainOverlay />{/key}
{:else}
	<SecondaryOverlay sceneOverride={scene} />
{/if}
