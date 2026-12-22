<script lang="ts">
	import { electronEmitter, isElectron, secretAsk, secrets } from '$lib/utils/store.svelte';
	import { needWords, secretNeeds, type WebRequest } from '$lib/utils/secrets';

	// What these web requests need before they can run, with the button that gives it.
	export let requests: WebRequest[];
	$: needs = $secrets ? secretNeeds(requests, $secrets) : [];
</script>

{#each needs as need (need.name)}
	<div class="need">
		<p>{needWords(need)}.{#if !$isElectron}{' '}Do it on the computer Froggi runs on.{/if}</p>
		{#if $isElectron && need.added}
			<button type="button" class="btn border-secondary" on:click={() => need.sites.forEach((site) => $electronEmitter.emit('SecretAllow', need.name, site))}>Allow</button>
		{:else if $isElectron}
			<button type="button" class="btn border-secondary" on:click={() => secretAsk.set({ name: need.name, sites: need.sites })}>Add</button>
		{/if}
	</div>
{/each}

<style>
	.need { display: flex; align-items: center; gap: 0.6rem; font-size: 0.75rem; color: #f59e0b; }
	p { flex: 1; min-width: 0; overflow-wrap: anywhere; }
	button { flex: none; font-size: 0.72rem; height: 1.75rem; padding: 0 0.8rem; border-radius: 0.25rem; }
</style>
