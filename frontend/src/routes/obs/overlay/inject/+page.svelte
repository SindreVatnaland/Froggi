<script lang="ts">
	import { setContext } from 'svelte';
	import SecondaryOverlay from '$lib/components/obs/overlays/SecondaryOverlay.svelte';
	import { injectedOverlays } from '$lib/utils/store.svelte';
	import { page } from '$lib/utils/pageStore';
	import { LiveStatsScene } from '$lib/models/enum';

	setContext('isInjected', true);

	/** In a game that doesn't share its data nothing says which scene it is (electron/services/injectOverlay.ts). */
	const scene = Object.values(LiveStatsScene).find((s) => s === $page.url.searchParams.get('scene'));
</script>

<div class="relative w-screen h-screen">
	{#each $injectedOverlays as overlayId}
		<SecondaryOverlay {overlayId} sceneOverride={scene} />
	{/each}
</div>
