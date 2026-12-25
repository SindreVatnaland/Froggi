<script lang="ts">
	import { electronEmitter, isElectron, secretAsk, secrets } from '$lib/utils/store.svelte';
	import { waitingRow } from '$lib/utils/waitingRow';
	import { secretNeeds, type SecretNeed, type SecretSite, type WebRequest } from '$lib/utils/secrets';
	import { watch } from '$lib/utils/watch.svelte';

	// What these web requests need before they can run, with the button that gives it.
	interface Props {
		requests: WebRequest[];
		/** In an editor: the requests as they were stored. What is new since then, "Save" allows by itself. */
		before?: WebRequest[] | undefined;
		/** Sites a flow only knew when it ran. */
		asked?: SecretSite[];
		/** false = it is switched off: nothing waits for them. */
		on?: boolean;
	}

	let {
		requests,
		before = undefined,
		asked = [],
		on = true
	}: Props = $props();
	let needs = $derived($secrets ? secretNeeds(requests, $secrets, { before: $isElectron ? before : undefined, asked }) : []);
	// A question per site: somebody can say yes to one of them only.
	let lines = $derived(needs.flatMap((need) => (need.added ? need.sites.map((site) => ({ ...need, sites: [site] })) : [need])));

	const waits = waitingRow();

	const give = ({ name, added, sites }: SecretNeed) => (added ? $electronEmitter.emit('SecretAllow', name, sites[0]) : secretAsk.set({ name, sites }));

	watch(() => ($isElectron && on && lines.length ? 2 : 0), waits.set);
</script>

{#each lines as need, i (need.name + need.sites)}
	{@const yellow = $waits && i === 0}
	<div class="need" class:row-waits={yellow}>
		{#if !yellow}<span class="dot dot-warning"></span>{/if}
		<p>
			{need.added ? `Send the secret "${need.name}" to ${need.sites[0]}?` : `The secret "${need.name}" isn't added yet.`}
			{#if !$isElectron}{need.added ? 'Allow' : 'Add'} it on the computer Froggi runs on.{/if}
		</p>
		{#if $isElectron}<button type="button" class="btn" class:btn-main={yellow} onclick={() => give(need)}>{need.added ? 'Allow' : 'Add'}</button>{/if}
	</div>
{/each}

<style>
	.need { display: flex; align-items: center; gap: 0.6rem; font-size: 0.8125rem; }
	.row-waits { flex-wrap: wrap; padding: 0.5rem 0.625rem 0.5rem 0.875rem; border-radius: 0.25rem; }
	.row-waits p { flex-basis: 8rem; }
	p { flex: 1; min-width: 0; overflow-wrap: anywhere; }
</style>
