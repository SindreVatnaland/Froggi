<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import Page from '$lib/components/Page.svelte';
	import { isOverlayPage } from '$lib/utils/store.svelte';

	// A stream never shows this, and a player's phone has nobody to help it: both load again by themselves.
	let gone = $derived(page.status === 404);
	let alone = $derived($isOverlayPage && !gone);
	const again = () => location.reload();
	onMount(() => {
		if (alone) setTimeout(again, 2000);
	});
</script>

{#if !alone}
	<Page title={gone ? "This page doesn't exist" : 'This page stopped'}>
		{#if gone}<a class="btn btn-main" href="/">Home</a>{:else}<button class="btn btn-main" onclick={again}>Load it again</button>{/if}
	</Page>
{/if}
