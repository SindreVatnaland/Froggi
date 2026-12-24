<script lang="ts">
	import Home from '$lib/components/home/Home.svelte';
	import { navigating } from '$app/stores';
</script>

{#if !$navigating}
<main class="background-primary-color" style="padding:0;">
	<Home />
</main>
{/if}
