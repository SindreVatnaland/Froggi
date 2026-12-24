<script lang="ts">
	import Page from '$lib/components/Page.svelte';
	import { onMount } from 'svelte';
	import { KeyRound } from 'lucide-svelte';
	import SecretLines from '$lib/components/secrets/SecretLines.svelte';
	import { electronEmitter, flows, isElectron, secretAsk, secrets, startgg, webhookProfiles } from '$lib/utils/store.svelte';
	import { webSenders } from '$lib/utils/flowEngine';
	import { secretsIn } from '$lib/utils/secrets';

	// Stream → Automation → Secrets: the names, where each may be sent and who uses it. Values are never shown.
	onMount(() => $electronEmitter.emit('FlowsRequest'));

	$: senders = webSenders($flows, $webhookProfiles, $startgg?.discord.secret);
	const users = (list: typeof senders, name: string) => list.filter((s) => secretsIn(s.requests).includes(name));
	let deleting = '';
	const remove = (name: string) => {
		$electronEmitter.emit('SecretDelete', name);
		deleting = '';
	};
</script>

<Page lead="Encrypted. You and your AI only see the names.">
	<svelte:fragment slot="actions">
		{#if $isElectron}<button class="btn btn-main" on:click={() => secretAsk.set({ sites: [] })}>Add a secret</button>{/if}
	</svelte:fragment>

	<SecretLines requests={senders.flatMap((s) => s.requests)} />
	{#if $secrets?.length}
		<div class="frame mt-3">
			{#each $secrets as s (s.name)}
				<div class="row">
					<KeyRound size={16} />
					<span class="grow">
						<b>{s.name}</b>
						{#if s.sites.length}<span class="note sites">{s.sites.join(', ')}</span>{/if}
						<span class="note block">
							{#each users(senders, s.name) as user, i}{i ? ', ' : 'Used by '}<a class="underline" href={user.path}>{user.name}</a>{:else}Not used yet{/each}
						</span>
					</span>
					{#if $isElectron}
						{#if deleting === s.name}
							<button class="btn" on:click={() => (deleting = '')}>Cancel</button>
							<button class="btn btn-main" on:click={() => remove(s.name)}>Delete</button>
						{:else}
							<button class="btn-quiet" on:click={() => secretAsk.set({ name: s.name, sites: [] })}>{s.added ? 'Replace' : 'Add'}</button>
							<button class="btn-quiet" on:click={() => (deleting = s.name)}>Delete</button>
						{/if}
					{/if}
				</div>
			{/each}
		</div>
	{:else if $secrets}
		<p class="note">None yet. Tokens you type in a flow or webhook land here.</p>
	{/if}
	{#if $secrets && !$isElectron}<p class="note mt-4">Add and change them on the computer Froggi runs on.</p>{/if}
</Page>

<style>
	.sites { overflow-wrap: anywhere; }
</style>
