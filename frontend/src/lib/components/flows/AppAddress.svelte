<script lang="ts">
	// The address of an "Another app calls" card. Froggi makes it as soon as the card is there, and it is not a part of the flow.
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
	/** Tailscale's stays the same, ngrok's is another one each time it starts. */
	let isTemporary = $state(false);

	let token = $derived($flowAddresses[`${$page.params.id}/${card}`]);
	let base = $derived({ here: $urls?.localResource, network: $urls?.externalResource, anywhere: (isTemporary && $remoteAccess.ngrok) || $remoteAccess.tailscale || $remoteAccess.ngrok }[from]);
	let url = $derived(token && base ? `${base.replace(/\/$/, '')}/in/${token}` : '');
	let isOff = $derived(!$flows.find((f) => f.id === $page.params.id)?.enabled);

	const renew = () => {
		$electronEmitter.emit('FlowNewAddress', $page.params.id, card);
		asking = false;
	};
</script>

{#if !token}
	<p class="note">Making its address</p>
{:else}
	<p class="note">The other app is on</p>
	<div class="choices">
		{#each FROM as [value, label] (value)}<button class="choice" aria-pressed={from === value} onclick={() => (from = value)}>{label}</button>{/each}
	</div>
	{#if from === 'anywhere' && $remoteAccess.tailscale && $remoteAccess.ngrok}
		<div class="choices">
			<button class="choice" aria-pressed={!isTemporary} onclick={() => (isTemporary = false)}>Permanent (Tailscale)</button>
			<button class="choice" aria-pressed={isTemporary} onclick={() => (isTemporary = true)}>Temporary (ngrok)</button>
		</div>
	{/if}
	<p class="note">Its address</p>
	{#if url}
		<!-- Another one is hidden again: the public link must not show because the one of this computer did. -->
		<div class="address">
			{#key url}<SecretUrl always hidden="••••••••••••" class="grow" value={url} />{/key}
			<button class="btn-quiet" onclick={() => copyText(url).then(() => notifications.success('Copied', 2000))}>Copy</button>
		</div>
		<p class="note">{isOff ? 'Opening it starts the flow, once the flow is on.' : 'Opening this address starts the flow.'}</p>
		{#if from === 'anywhere' && base === $remoteAccess.ngrok}<p class="note">It changes each time ngrok starts.</p>{/if}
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
		<button class="btn-quiet self-start" onclick={() => (asking = true)}>New address</button>
	{/if}
{/if}

<style>
	.address { display: flex; align-items: center; gap: 0.5rem; min-width: 0; min-height: 2rem; padding: 0.25rem 0.625rem; border: 1px solid var(--line-color); border-radius: 0.25rem; overflow-wrap: anywhere; }
	.buttons { display: flex; flex-wrap: wrap; gap: 0.5rem; }
</style>
