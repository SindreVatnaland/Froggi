<script lang="ts">
	import { bmcOpen } from '$lib/components/bmc/BuyMeACoffeeModal.svelte';
	import Cup from '$lib/components/bmc/Cup.svelte';

	// The cup in the sidebar: an icon like the ones above it, opens the shared modal.
</script>

<button class="bmc nav" onclick={() => bmcOpen.set(true)} aria-label="Buy me a coffee"><Cup /></button>

<style>
	.nav { display: flex; align-items: center; justify-content: center; width: 2.5rem; height: 2.5rem; border-radius: 0.375rem; }
	.nav:not(:hover, :focus-visible) { color: var(--muted-color); }
</style>
