<script lang="ts">
	import { page } from '$lib/utils/pageStore';
	import { backTarget, navTrail, pathOf } from '$lib/utils/navHistory';
	import { isMobile } from '$lib/utils/store.svelte';

	// One back button for every page: goes to the page you came from (in-app trail), else the
	// page's parent. `href`/`label` override it for in-page sub views (e.g. a selected asset pack).
	interface Props {
		href?: string | undefined;
		label?: string | undefined;
		/** Does something instead of opening a page: leaves a game, stops hosting. */
		action?: (() => void) | undefined;
	}

	let { href = undefined, label = undefined, action = undefined }: Props = $props();

	let target = $derived(href ? { href, label: label ?? 'Back' } : backTarget($navTrail, pathOf($page.url), $isMobile));
</script>

{#if action}
	<button class="back-btn" onclick={action}>← {label}</button>
{:else if target}
	<a class="back-btn self-start" href={target.href}>← {target.label}</a>
{/if}

<style>
	.back-btn { display: inline-block; font-size: 0.8125rem; color: var(--muted-color); }
	.back-btn:hover { color: var(--secondary-color); }
</style>
