<script lang="ts">
	import type { ComponentType } from 'svelte';
	import { ChevronRight, Lock } from 'lucide-svelte';
	import { needsPassword } from '$lib/utils/pages';
	import { isAuthorized } from '$lib/utils/store.svelte';

	/** The pages under a page, as one list. `state` = how it is right now ("On", "Connected"). */
	interface Props {
		items: { label: string; state?: string; path: string; icon: ComponentType }[];
	}

	let { items }: Props = $props();
</script>

<div class="frame">
	{#each items as { label, state, path, icon } (path)}
		{@const locked = needsPassword(path) && !$isAuthorized}
		{@const SvelteComponent = icon}
		<a class="row" class:locked href={path}>
			<SvelteComponent size={20} strokeWidth={1.5} />
			<b class="grow">{label}</b>
			{#if locked}<Lock size={16} aria-label="Needs the host password" />{:else}{#if state}<span class="note">{state}</span>{/if}<ChevronRight size={16} />{/if}
		</a>
	{/each}
</div>
