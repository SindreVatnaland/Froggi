<script lang="ts">
	import { page } from '$lib/utils/pageStore';
	import BackButton from '$lib/components/navigation/BackButton.svelte';
	import { pathOf } from '$lib/utils/navHistory';
	import { needsPassword, pageTitle } from '$lib/utils/pages';
	import { accessAnswers, accessChecking, isAuthorized } from '$lib/utils/store.svelte';
	import Unlock from '$lib/components/auth/Unlock.svelte';

	// The frame of every page: the way back, the title with the page's buttons, one line about it, then the content.

	interface Props {
		/** The page's name in utils/pages.ts, unless it changes (a flow's name, the game that is open). */
		title?: any;
		lead?: string;
		/** Galleries and dashboards. */
		wide?: boolean;
		/** Exactly as tall as the window (the overlay editor); the content scrolls inside itself. */
		fill?: boolean;
		/** Shown without the host password too, although the page asks for it (what a phone reads in place of the overlay editor). */
		open?: boolean;
		back?: import('svelte').Snippet;
		actions?: import('svelte').Snippet;
		children?: import('svelte').Snippet;
	}

	let {
		title = pageTitle(pathOf($page.url)) ?? '',
		lead = '',
		wide = false,
		fill = false,
		open = false,
		back,
		actions,
		children
	}: Props = $props();

	/** Another device without the host password: the page asks for it, and opens by itself once it is right. */
	let locked = $derived(!open && needsPassword(pathOf($page.url)) && !$isAuthorized);
</script>

<main class:wide class:fill>
	{#if back}{@render back()}{:else}<BackButton />{/if}
	<header>
		<h1>{title}</h1>
		{#if actions && !locked}<div class="actions">{@render actions?.()}</div>{/if}
	</header>
	{#if !locked}
		{#if lead}<p class="lead">{lead}</p>{/if}
		<div class="content">{@render children?.()}</div>
	{:else if $accessAnswers || $accessChecking}
		<!-- Not before Froggi has answered, or says that it takes a moment: a device that has the password would see this flash by. -->
		<div class="content unlock"><Unlock /></div>
	{/if}
</main>

<style>
	main { max-width: 45rem; margin: 0 auto; padding: 1.25rem 0.75rem 2.5rem; font-size: 0.875rem; line-height: 1.45; }
	main.wide { max-width: 70rem; }
	main.fill { display: flex; flex-direction: column; max-width: none; height: calc(100vh - var(--bar, 0rem)); padding-bottom: 1rem; }
	.fill .content { display: flex; flex: 1; flex-direction: column; gap: 0.75rem; min-height: 0; margin-top: 0.75rem; }
	header { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; min-height: 2.25rem; }
	.actions { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; }
	h1 { margin-right: auto; font-size: 1.375rem; font-weight: 700; line-height: 1.2; }
	.lead { max-width: 62ch; margin-top: 0.25rem; color: var(--muted-color); }
	.content { margin-top: 1rem; }
	.unlock { max-width: 25rem; }
	@media (orientation: portrait) { main, main.fill { padding-bottom: calc(1.5rem + var(--home-button, 4rem)); } }
</style>
