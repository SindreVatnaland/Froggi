<script lang="ts">
	import NavButton from './NavButton.svelte';
	import { page } from '$lib/utils/pageStore';
	import { goto } from '$app/navigation';
	import { fly } from 'svelte/transition';
	import { tooltip } from 'svooltip';
	import { ChevronLeft } from 'lucide-svelte';

	let route = $derived($page.route.id);
	let routeDepthArray = $derived(route?.split('/').slice(1) ?? []);
	let routeDepth = $derived(routeDepthArray.length);
	let prevRoute = $derived(`/${routeDepthArray.slice(0, -1).join('/')}`);
</script>

<div
	transition:fly|global={{ duration: 150, x: -50 }}
	use:tooltip={{
		content: `<p>Back</p>`,
		html: true,
		placement: 'right',
		delay: [1000, 0],
		offset: 25,
	}}
>
	{#if routeDepth > 1}
		<NavButton click={() => goto(prevRoute)}><ChevronLeft size={20} /></NavButton>
	{/if}
</div>
