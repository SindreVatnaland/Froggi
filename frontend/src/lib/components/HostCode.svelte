<script lang="ts">
	import { copyText } from '$lib/utils/copyText';
	import { directState, electronEmitter, froggiSettings } from '$lib/utils/store.svelte';
	import { joinLink } from '$lib/utils/shortCode';
	import { encryptUrl } from '$lib/utils/urlCrypto';
	import type { HostSetup } from '$lib/utils/hostSetup';

	// How a friend gets into the game I host: the short code (services/directService.ts). ngrok or Tailscale is the way
	// around it for two networks that allow no direct connection.
	interface Props {
		setup: HostSetup;
		/** Opens the popup that sets up ngrok or Tailscale. */
		onSetup: () => void;
	}

	let { setup, onSetup }: Props = $props();

	let shown = $state(false); // hidden until clicked: a code on stream is an open door
	let copied = $state('');

	async function copy(text: string) {
		await copyText(text);
		copied = text;
		setTimeout(() => (copied = ''), 1500);
	}

	let code = $derived($directState?.role === 'host' ? $directState.code : '');
	let longCode = $derived(setup.state === 'ready' ? encryptUrl(setup.url, $froggiSettings?.version ?? 'froggi') : '');
</script>

<div class="frame">
	<div class="row">
		<div class="grow">
			<b>Your code</b>
			{#if shown}
				<button class="code" data-secret title="Hide" onclick={() => (shown = false)}>{code}</button>
			{:else}
				<button class="note underline" onclick={() => (shown = true)}>Show it</button>
			{/if}
		</div>
		<button class="btn" disabled={!code} onclick={() => copy(joinLink(code))}>{copied && copied === joinLink(code) ? 'Copied' : 'Copy link'}</button>
		<button class="btn btn-main" disabled={!code} onclick={() => copy(code)}>{copied && copied === code ? 'Copied' : 'Copy code'}</button>
	</div>
	<label class="row">
		<span class="grow">
			<b>Public game</b>
			<span class="note">Anyone on Discord can join. Both computers see each other's address.</span>
		</span>
		<input type="checkbox" class="switch" checked={!!$directState?.isPublic} onchange={(e) => $electronEmitter.emit('SetLobbyPublic', e.currentTarget.checked)} />
	</label>
	<div class="row">
		<span class="grow"><b>Your friend can't connect?</b>{#if longCode}<span class="note">The long code opens your Froggi too. Only for people you trust.</span>{/if}</span>
		{#if longCode}
			<button class="btn" onclick={() => copy(longCode)}>{copied === longCode ? 'Copied' : 'Copy long code'}</button>
		{:else}
			<button class="btn" onclick={onSetup}>Get a long code</button>
		{/if}
	</div>
</div>

<style>
	.code { font-size: 1.375rem; font-weight: 700; line-height: 1.2; }
</style>
