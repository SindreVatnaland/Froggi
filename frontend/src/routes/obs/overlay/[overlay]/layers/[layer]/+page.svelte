<script lang="ts">
	import { page } from '$lib/utils/pageStore';
	import SecondaryOverlay from '$lib/components/obs/overlays/SecondaryOverlay.svelte';
	import { overlays, statsScene } from '$lib/utils/store.svelte';

	let layerId = $derived(Number($page.params.layer));
	let layers = $derived($overlays[$page.params.overlay]?.[$statsScene]?.layers ?? []);
	let layerIds = $derived(layers.some((layer) => layer.id === layerId) ? [layerId] : []);
</script>

<SecondaryOverlay {layerIds} preview={true} />
