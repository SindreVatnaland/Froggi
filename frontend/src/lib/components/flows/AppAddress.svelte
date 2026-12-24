<script lang="ts">
	// The address of an "Another app calls" card. It comes with the saved flow, and is not a part of it.
	import SecretUrl from '$lib/components/SecretUrl.svelte';
	import { page } from '$app/stores';
	import { electronEmitter, flowAddresses, flows, isElectron, remoteAccess, urls } from '$lib/utils/store.svelte';
	import { notifications } from '$lib/components/notification/Notifications.svelte';
	// @ts-ignore
	import Clipboard from 'svelte-clipboard';

	/** The card's id. */
	export let card: string;

	type From = 'here' | 'network' | 'anywhere';
	const FROM: [From, string][] = [['here', 'This computer'], ['network', 'This network'], ['anywhere', 'Anywhere']];
	let from: From = 'here';
	let asking = false;

	$: token = $flowAddresses[`${$page.params.id}/${card}`];
	$: base = { here: $urls?.localResource, network: $urls?.externalResource, anywhere: $remoteAccess.tailscale || $remoteAccess.ngrok }[from];
	$: url = token && base ? `${base.replace(/\/$/, '')}/in/${token}` : '';
	$: isOff = !$flows.find((f) => f.id === $page.params.id)?.enabled;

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
		{#each FROM as [value, label] (value)}<button class="choice" aria-pressed={from === value} on:click={() => (from = value)}>{label}</button>{/each}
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
			<button class="btn" on:click={() => (asking = false)}>Cancel</button>
			<button class="btn btn-main" on:click={renew}>Make a new one</button>
		</div>
	{:else}
		<div class="buttons">
			<Clipboard text={url} let:copy on:copy={() => notifications.success('Copied', 2000)}>
				<button class="btn" disabled={!url} on:click={copy}>Copy</button>
			</Clipboard>
			<button class="btn" on:click={() => (asking = true)}>New address</button>
		</div>
	{/if}
	{#if isOff}<p class="note">It answers once the flow is on.</p>{/if}
{/if}

<style>
	.address { overflow-wrap: anywhere; }
	.buttons { display: flex; flex-wrap: wrap; gap: 0.5rem; }
</style>
