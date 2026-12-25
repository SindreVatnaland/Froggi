<script lang="ts">
	import { isAuthorized } from '$lib/utils/store.svelte';
	interface Props {
		children?: import('svelte').Snippet;
	}

	let { children }: Props = $props();

	// A part of a page that another device can see, but only use with the host password: its buttons and fields are
	// greyed out by the browser itself. A whole page like that has `needsPassword` in utils/pages.ts instead.
</script>

<fieldset disabled={!$isAuthorized}>{@render children?.()}</fieldset>

<style>
	fieldset { display: contents; }
	:global(*) + fieldset > :global(.heading:first-child) { margin-top: 1.5rem; } /* as between any two parts */
</style>
