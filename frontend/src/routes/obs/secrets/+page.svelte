<script lang="ts">
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import { KeyRound } from 'lucide-svelte';
	import BackButton from '$lib/components/navigation/BackButton.svelte';
	import SecretLines from '$lib/components/secrets/SecretLines.svelte';
	import { electronEmitter, flows, isElectron, secretAsk, secrets, webhookProfiles } from '$lib/utils/store.svelte';
	import { webSenders } from '$lib/utils/flowEngine';
	import { secretsIn } from '$lib/utils/secrets';

	// Stream → Automation → Secrets: the names, where each may be sent and who uses it. Values are never shown.
	onMount(() => $electronEmitter.emit('FlowsRequest'));

	$: senders = webSenders($flows, $webhookProfiles);
	const users = (list: typeof senders, name: string) => list.filter((s) => secretsIn(s.requests).includes(name));
	let deleting = '';
	const remove = (name: string) => {
		$electronEmitter.emit('SecretDelete', name);
		deleting = '';
	};
</script>

<main class="flex justify-center">
	<div class="w-full max-w-2xl">
		<BackButton />
		<div class="flex items-center gap-3 mb-1">
			<h1 class="text-xl font-semibold text-secondary-color">Secrets</h1>
			{#if $isElectron}<button class="btn text-sm h-8 px-4 border-secondary rounded ml-auto" on:click={() => secretAsk.set({ sites: [] })}>+ Add</button>{/if}
		</div>
		<p class="text-xs opacity-50 mb-5">Passwords, tokens and private addresses for your flows and webhooks. Froggi keeps them encrypted and only sends them to the sites below. You, your AI and the files you share only see the name.</p>

		<div class="list">
			<SecretLines requests={senders.flatMap((s) => s.requests)} />
			{#each $secrets ?? [] as s (s.name)}
				<div class="card border-secondary">
					<KeyRound size={16} />
					<div class="about">
						<p class="name">{s.name}</p>
						<p class="sites">{s.sites.join(', ')}</p>
						<p class="users">
							{#each users(senders, s.name) as user, i}{i ? ', ' : 'Used by '}<button on:click={() => goto(user.path)}>{user.name}</button>{:else}Not used yet{/each}
						</p>
					</div>
					{#if $isElectron}
						{#if deleting === s.name}
							<button class="action action--danger" on:click={() => remove(s.name)}>Confirm</button>
							<button class="action" on:click={() => (deleting = '')}>Cancel</button>
						{:else}
							<button class="action" on:click={() => secretAsk.set({ name: s.name, sites: [] })}>{s.added ? 'Replace' : 'Add'}</button>
							<button class="action" on:click={() => (deleting = s.name)}>Delete</button>
						{/if}
					{/if}
				</div>
			{:else}
				<p class="text-sm opacity-60">{$secrets ? 'None yet. A token you type into a flow or webhook lands here when you save.' : 'Enter the host password to see them on this device.'}</p>
			{/each}
		</div>
		{#if $secrets && !$isElectron}<p class="text-xs opacity-50 mt-4">Secrets are added and changed on the computer Froggi runs on.</p>{/if}
	</div>
</main>

<style>
	.list { display: flex; flex-direction: column; gap: 0.75rem; }
	.card { display: flex; align-items: center; gap: 0.9rem; padding: 0.8rem 1rem; border-radius: 0.375rem; }
	.about { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 0.15rem; }
	.name { font-size: 0.9rem; font-weight: 600; }
	.sites, .users { font-size: 0.72rem; opacity: 0.6; overflow-wrap: anywhere; }
	.users button { background: none; color: inherit; text-decoration: underline; }
	.action { flex: none; font-size: 0.72rem; font-weight: 600; opacity: 0.6; background: none; color: inherit; }
	.action:hover { opacity: 1; }
	.action--danger { color: #ef4444; opacity: 0.9; }
</style>
