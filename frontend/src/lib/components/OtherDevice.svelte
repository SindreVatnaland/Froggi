<script lang="ts">
	// Froggi's address for another device: on the same network, or from anywhere over Tailscale or ngrok. Rows of a .frame.
	// A click on "Set up" goes on to the parent: a dialog closes with it.
	import QrReveal from '$lib/components/QrReveal.svelte';
	import SecretUrl from '$lib/components/SecretUrl.svelte';
	import { notifications } from '$lib/components/notification/Notifications.svelte';
	import { isElectron, remoteAccess, urls } from '$lib/utils/store.svelte';
	// @ts-ignore
	import Clipboard from 'svelte-clipboard';

	/** The page it opens. */
	export let path = '';
	export let title = 'On another device';
	export let anywhere = false;

	$: base = anywhere ? $remoteAccess.tailscale || $remoteAccess.ngrok : $urls?.external;
	$: url = base ? base.replace(/\/$/, '') + path : '';
</script>

<div class="row wrap">
	<b class="grow">{title}</b>
	<div class="choices">
		<button class="choice" aria-pressed={!anywhere} on:click={() => (anywhere = false)}>On this network</button>
		<button class="choice" aria-pressed={anywhere} on:click={() => (anywhere = true)}>From anywhere</button>
	</div>
</div>
{#if url}
	<div class="row wrap">
		<QrReveal value={url} size={140} />
		<div class="grow">
			{#if anywhere}<b>{$remoteAccess.tailscale ? 'Tailscale, always the same address' : 'ngrok, a new address each time'}</b>{/if}
			<SecretUrl class="note" value={url} />
			{#if anywhere}<p class="note">Opens your Froggi. Share it only with people you trust.</p>{/if}
		</div>
		<Clipboard text={url} let:copy on:copy={() => notifications.success('Copied', 2000)}>
			<button on:click={copy} class="btn">Copy</button>
		</Clipboard>
	</div>
{:else if anywhere}
	<div class="row">
		<span class="grow note">With Tailscale or ngrok, both are free</span>
		{#if $isElectron}<a class="btn" href="/settings#remote-access" on:click>Set up</a>{:else}<span class="note">At the computer</span>{/if}
	</div>
{/if}
