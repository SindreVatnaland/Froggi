<script lang="ts">
	import { page } from '$lib/utils/pageStore';
	import SecondaryOverlay from '$lib/components/obs/overlays/SecondaryOverlay.svelte';
	import { overlays, statsScene } from '$lib/utils/store.svelte';

	let layers = $derived($overlays[$page.params.overlay]?.[$statsScene]?.layers ?? []);
	let layerIds = $derived(layers.flatMap((layer) => (layer.preview && layer.id !== undefined ? layer.id : [])));
</script>

<SecondaryOverlay {layerIds} preview={true} />
