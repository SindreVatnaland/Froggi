<script lang="ts">
	import { electronEmitter, isElectron, secretAsk, secrets } from '$lib/utils/store.svelte';
	import { secretNeeds, type SecretNeed, type SecretSite, type WebRequest } from '$lib/utils/secrets';

	// What these web requests need before they can run, with the button that gives it.
	export let requests: WebRequest[];
	/** In an editor: the requests as they were stored. What is new since then, "Save" allows by itself. */
	export let before: WebRequest[] | undefined = undefined;
	/** Sites a flow only knew when it ran. */
	export let asked: SecretSite[] = [];
	$: needs = $secrets ? secretNeeds(requests, $secrets, { before: $isElectron ? before : undefined, asked }) : [];
	// A question per site: somebody can say yes to one of them only.
	$: lines = needs.flatMap((need) => (need.added ? need.sites.map((site) => ({ ...need, sites: [site] })) : [need]));

	const give = ({ name, added, sites }: SecretNeed) => (added ? $electronEmitter.emit('SecretAllow', name, sites[0]) : secretAsk.set({ name, sites }));
</script>

{#each lines as need (need.name + need.sites)}
	<div class="need">
		<span class="dot dot-warning" />
		<p>
			{need.added ? `Send the secret "${need.name}" to ${need.sites[0]}?` : `The secret "${need.name}" isn't added yet.`}
			{#if !$isElectron}{need.added ? 'Allow' : 'Add'} it on the computer Froggi runs on.{/if}
		</p>
		{#if $isElectron}<button type="button" class="btn" on:click={() => give(need)}>{need.added ? 'Allow' : 'Add'}</button>{/if}
	</div>
{/each}

<style>
	.need { display: flex; align-items: center; gap: 0.6rem; font-size: 0.8125rem; }
	p { flex: 1; min-width: 0; overflow-wrap: anywhere; }
</style>
