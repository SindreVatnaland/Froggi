<script lang="ts">
	import { page } from '$app/stores';
	import { backTarget, navTrail, pathOf } from '$lib/utils/navHistory';
	import { isMobile } from '$lib/utils/store.svelte';

	// One back button for every page: goes to the page you came from (in-app trail), else the
	// page's parent. `href`/`label` override it for in-page sub views (e.g. a selected asset pack).
	export let href: string | undefined = undefined;
	export let label: string | undefined = undefined;
	/** Does something instead of opening a page: leaves a game, stops hosting. */
	export let action: (() => void) | undefined = undefined;

	$: target = href ? { href, label: label ?? 'Back' } : backTarget($navTrail, pathOf($page.url), $isMobile);
</script>

{#if action}
	<button class="back-btn" on:click={action}>← {label}</button>
{:else if target}
	<a class="back-btn self-start" href={target.href}>← {target.label}</a>
{/if}

<style>
	.back-btn { display: inline-block; font-size: 0.8125rem; color: var(--muted-color); }
	.back-btn:hover { color: var(--secondary-color); }
</style>
