<script lang="ts">
	import Home from '$lib/components/home/Home.svelte';
	import { navigating } from '$app/state';
</script>

{#if !navigating.to}
<main class="background-primary-color" style="padding:0;">
	<Home />
</main>
{/if}
