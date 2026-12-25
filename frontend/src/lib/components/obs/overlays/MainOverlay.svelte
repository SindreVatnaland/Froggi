<script lang="ts">
	import { overlays } from '$lib/utils/store.svelte';
	import Edit from '$lib/components/obs/overlays/edit/Edit.svelte';
	import { page } from '$lib/utils/pageStore';

	const overlayId = $page.params.overlay;
</script>

{#if $overlays[overlayId]}<Edit {overlayId} />{/if}
