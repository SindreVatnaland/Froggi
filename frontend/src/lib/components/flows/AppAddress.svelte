<script lang="ts">
	// The address of an "Another app calls" card. It comes with the saved flow, and is not a part of it.
	import SecretUrl from '$lib/components/SecretUrl.svelte';
	import { page } from '$lib/utils/pageStore';
	import { electronEmitter, flowAddresses, flows, isElectron, remoteAccess, urls } from '$lib/utils/store.svelte';
	import { notifications } from '$lib/components/notification/Notifications.svelte';
	import { copyText } from '$lib/utils/copyText';

	interface Props {
		/** The card's id. */
		card: string;
	}

	let { card }: Props = $props();

	type From = 'here' | 'network' | 'anywhere';
	const FROM: [From, string][] = [['here', 'This computer'], ['network', 'This network'], ['anywhere', 'Anywhere']];
	let from: From = $state('here');
	let asking = $state(false);

	let token = $derived($flowAddresses[`${$page.params.id}/${card}`]);
	let base = $derived({ here: $urls?.localResource, network: $urls?.externalResource, anywhere: $remoteAccess.tailscale || $remoteAccess.ngrok }[from]);
	let url = $derived(token && base ? `${base.replace(/\/$/, '')}/in/${token}` : '');
	let isOff = $derived(!$flows.find((f) => f.id === $page.params.id)?.enabled);

	const renew = () => {
		$electronEmitter.emit('FlowNewAddress', $page.params.id, card);
		asking = false;
	};
</script>

{#if !token}
	<p class="note">Save the flow to get the address to call.</p>
{:else}
	<p class="note">The other app is on</p>
	<div class="choices">
		{#each FROM as [value, label] (value)}<button class="choice" aria-pressed={from === value} onclick={() => (from = value)}>{label}</button>{/each}
	</div>
	{#if url}
		<!-- Another one is hidden again: the public link must not show because the one of this computer did. -->
		{#key url}<p class="address"><SecretUrl always value={url} /></p>{/key}
	{:else}
		<p class="note">With Tailscale or ngrok, both are free. {#if $isElectron}<a class="underline" href="/settings#remote-access">Set up</a>{:else}Set one up at the computer.{/if}</p>
	{/if}
	{#if asking}
		<p class="note">The old address stops working.</p>
		<div class="buttons">
			<button class="btn" onclick={() => (asking = false)}>Cancel</button>
			<button class="btn btn-main" onclick={renew}>Make a new one</button>
		</div>
	{:else}
		<div class="buttons">
			<button class="btn" disabled={!url} onclick={() => copyText(url).then(() => notifications.success('Copied', 2000))}>Copy</button>
			<button class="btn" onclick={() => (asking = true)}>New address</button>
		</div>
	{/if}
	{#if isOff}<p class="note">It answers once the flow is on.</p>{/if}
{/if}

<style>
	.address { overflow-wrap: anywhere; }
	.buttons { display: flex; flex-wrap: wrap; gap: 0.5rem; }
</style>
