<script lang="ts">
	import LinkKind from '$lib/components/LinkKind.svelte';
	import QrReveal from '$lib/components/QrReveal.svelte';
	import SecretUrl from '$lib/components/SecretUrl.svelte';
	import { notifications } from '$lib/components/notification/Notifications.svelte';
	import { isElectron, urls } from '$lib/utils/store.svelte';
	import { publicLink } from '$lib/utils/publicLink';
	import { copyText } from '$lib/utils/copyText';

	// Froggi's address for another device: on the same network, or from anywhere over Tailscale or ngrok. Rows of a .frame.
	// A click on "Set up" goes on to the parent: a dialog closes with it.
	interface Props {
		/** The page it opens. */
		path?: string;
		title?: string;
		anywhere?: boolean;
		onclick?: () => void;
	}

	let { path = '', title = 'On another device', anywhere = $bindable(false), onclick }: Props = $props();

	let base = $derived(anywhere ? $publicLink.url : $urls?.external);
	let url = $derived(base ? base.replace(/\/$/, '') + path : '');
</script>

<div class="row wrap">
	<b class="grow">{title}</b>
	<div class="choices">
		<button class="choice" aria-pressed={!anywhere} onclick={() => (anywhere = false)}>On this network</button>
		<button class="choice" aria-pressed={anywhere} onclick={() => (anywhere = true)}>From anywhere</button>
	</div>
</div>
{#if anywhere && $publicLink.both}<div class="row"><LinkKind /></div>{/if}
{#if url}
	<div class="row wrap">
		<QrReveal value={url} size={140} />
		<div class="grow">
			{#if anywhere}<b>{$publicLink.kind === 'permanent' ? 'Tailscale, always the same address' : 'ngrok, a new address each time'}</b>{/if}
			<SecretUrl class="note" value={url} />
			{#if anywhere}<p class="note">Opens your Froggi. Share it only with people you trust.</p>{/if}
		</div>
		<button onclick={() => copyText(url).then(() => notifications.success('Copied', 2000))} class="btn">Copy</button>
	</div>
{:else if anywhere}
	<div class="row">
		<span class="grow note">With Tailscale or ngrok, both are free</span>
		{#if $isElectron}<a class="btn" href="/settings#remote-access" {onclick}>Set up</a>{:else}<span class="note">At the computer</span>{/if}
	</div>
{/if}
