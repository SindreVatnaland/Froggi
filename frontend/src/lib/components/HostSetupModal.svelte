<script lang="ts">
	/**
	 * "Your friend can't connect?" on the Minigames page: the next step for ngrok or Tailscale (either one is enough) to
	 * get a long code. Closes by itself when the code is there.
	 */
	import { onDestroy } from 'svelte';
	import { goto } from '$app/navigation';
	import Modal from '$lib/components/modal/Modal.svelte';
	import { electronEmitter, isElectron, ngrokStatus } from '$lib/utils/store.svelte';
	import type { HostSetup } from '$lib/utils/hostSetup';

	export let open = false;
	export let setup: HostSetup;

	const RECHECK_MS = 5000; // Installs and logins happen outside Froggi.

	let recheckTimer: ReturnType<typeof setInterval> | undefined;

	$: if (open && setup.state === 'ready') open = false;
	$: visible = open && setup.state === 'missing';

	// The last missing step stays on screen while the popup fades out (content changing mid-close leaves the
	// invisible backdrop on top of the page).
	let step: Extract<HostSetup, { state: 'missing' }> = { state: 'missing', ngrok: 'install', tailscale: 'install' };
	$: if (setup.state === 'missing') step = setup;

	$: recheck(visible);
	function recheck(on: boolean) {
		clearInterval(recheckTimer);
		if (on) recheckTimer = setInterval(() => $electronEmitter.emit('RemoteAccessRefresh'), RECHECK_MS);
	}
	onDestroy(() => clearInterval(recheckTimer));

	let token = '';
	let changeToken = false;
	function saveToken() {
		if (!token.trim()) return;
		$electronEmitter.emit('NgrokSetAuthtoken', token.trim());
		token = '';
		changeToken = false;
	}

	const openUrl = (url: string) => $electronEmitter.emit('OpenUrl', url);
	const close = () => (open = false);
	const openGuide = () => {
		close();
		goto('/obs/tutorial/minigames-online');
	};
</script>

<Modal open={visible} on:close={close}>
	<div class="dialog">
		<p class="dialog-title">Get a long code</p>
		<p>Set up one of these. Your friend only needs Froggi.</p>
		<p class="note">The long code opens your Froggi too. Only for people you trust.</p>

		<div class="frame">
			<div class="row">
				<span class="grow"><b>ngrok</b><span class="note">Free, a new code each time</span></span>
				{#if $isElectron}
					{#if step.ngrok === 'install'}
						<button class="btn" on:click={() => $electronEmitter.emit('NgrokInstall')}>
							{$ngrokStatus?.installMethod === 'download' ? 'Download' : 'Install'}
						</button>
					{:else if step.ngrok === 'start' && !changeToken}
						<button class="btn" on:click={() => $electronEmitter.emit('NgrokStart')}>Start</button>
					{/if}
				{/if}
			</div>
			{#if $isElectron && (step.ngrok === 'signIn' || (step.ngrok === 'start' && changeToken))}
				<form class="row" on:submit|preventDefault={saveToken}>
					<input class="field grow" type="password" placeholder="Paste your authtoken" autocomplete="off" bind:value={token} />
					<button class="btn" disabled={!token.trim()}>Save</button>
				</form>
				<button class="row note" on:click={() => openUrl('https://dashboard.ngrok.com/get-started/your-authtoken')}>Get your authtoken from ngrok</button>
			{:else if $isElectron && step.ngrok === 'start'}
				<button class="row note" on:click={() => (changeToken = true)}>Not starting? Change the authtoken</button>
			{/if}
			<div class="row">
				<span class="grow"><b>Tailscale</b><span class="note">Free, always the same code</span></span>
				{#if $isElectron}
					{#if step.tailscale === 'install'}
						<button class="btn" on:click={() => openUrl('https://tailscale.com/download')}>Download</button>
					{:else if step.tailscale === 'signIn'}
						<button class="btn" on:click={() => $electronEmitter.emit('TailscaleLogin')}>Log in</button>
					{:else}
						<button class="btn" on:click={() => $electronEmitter.emit('TailscaleFunnel', true)}>Turn on Funnel</button>
					{/if}
				{/if}
			</div>
		</div>
		{#if !$isElectron}<p class="note">Set this up in Froggi on the computer you host from.</p>{/if}

		<div class="dialog-actions">
			<button class="btn" on:click={openGuide}>Show me how</button>
			<button class="btn btn-main" on:click={close}>Close</button>
		</div>
	</div>
</Modal>
