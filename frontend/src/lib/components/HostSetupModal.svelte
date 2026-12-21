<script lang="ts">
	/**
	 * Shown after pressing Host in Minigames while this computer can't be reached by a friend yet: the next step for
	 * ngrok or Tailscale (either one is enough). Opens by itself when a step is missing, closes when hosting is ready.
	 */
	import { onDestroy } from 'svelte';
	import { goto } from '$app/navigation';
	import Modal from '$lib/components/modal/Modal.svelte';
	import { electronEmitter, isElectron, ngrokStatus } from '$lib/utils/store.svelte';
	import type { HostSetup } from '$lib/utils/hostSetup';

	/** Host mode wants a tunnel. Turned off when it is ready or the user closes the popup. */
	export let open = false;
	export let setup: HostSetup;

	const SETTLE_MS = 700; // Host also starts an installed ngrok: give it a moment before saying it's off.
	const RECHECK_MS = 5000; // Installs and logins happen outside Froggi.

	let settled = false;
	let settleTimer: ReturnType<typeof setTimeout> | undefined;
	let recheckTimer: ReturnType<typeof setInterval> | undefined;

	$: startSettling(open);
	function startSettling(isOpen: boolean) {
		clearTimeout(settleTimer);
		settled = false;
		if (isOpen) settleTimer = setTimeout(() => (settled = true), SETTLE_MS);
	}

	$: if (open && setup.state === 'ready') open = false;
	$: visible = open && settled && setup.state === 'missing';

	// The last missing step stays on screen while the popup fades out (content changing mid-close leaves the
	// invisible backdrop on top of the page).
	let step: Extract<HostSetup, { state: 'missing' }> = { state: 'missing', ngrok: 'install', tailscale: 'install' };
	$: if (setup.state === 'missing') step = setup;

	$: recheck(visible);
	function recheck(on: boolean) {
		clearInterval(recheckTimer);
		if (on) recheckTimer = setInterval(() => $electronEmitter.emit('RemoteAccessRefresh'), RECHECK_MS);
	}
	onDestroy(() => {
		clearTimeout(settleTimer);
		clearInterval(recheckTimer);
	});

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
	<div class="confirm-box background-primary-color border-secondary text-secondary-color">
		<p class="confirm-title">Set up hosting</p>
		<p class="body">Your friend needs a way to reach your computer. Set up one of these. Your friend only needs Froggi.</p>

		<div class="tool border-secondary">
			<p class="tool-name">ngrok</p>
			<p class="tool-desc">Free. A new address every session.</p>
			{#if $isElectron}
				{#if step.ngrok === 'install'}
					<button class="btn step-btn border-secondary rounded" on:click={() => $electronEmitter.emit('NgrokInstall')}>
						{$ngrokStatus?.installMethod === 'download' ? 'Download ngrok' : 'Install ngrok'}
					</button>
				{:else if step.ngrok === 'signIn' || changeToken}
					<p class="tool-desc">Installed. Paste your authtoken to sign in.</p>
					<form class="token-row" on:submit|preventDefault={saveToken}>
						<input class="token-input border-secondary rounded" type="password" placeholder="Authtoken" autocomplete="off" bind:value={token} />
						<button type="submit" class="btn step-btn border-secondary rounded" disabled={!token.trim()}>Save</button>
					</form>
					<button class="link" on:click={() => openUrl('https://dashboard.ngrok.com/get-started/your-authtoken')}>Get your authtoken</button>
				{:else}
					<button class="btn step-btn border-secondary rounded" on:click={() => $electronEmitter.emit('NgrokStart')}>Start ngrok</button>
					<button class="link" on:click={() => (changeToken = true)}>Not starting? Change the authtoken</button>
				{/if}
			{/if}
		</div>

		<div class="tool border-secondary">
			<p class="tool-name">Tailscale</p>
			<p class="tool-desc">Free. A permanent address: friends you invite can open it again later and watch.</p>
			{#if $isElectron}
				{#if step.tailscale === 'install'}
					<button class="btn step-btn border-secondary rounded" on:click={() => openUrl('https://tailscale.com/download')}>Download Tailscale</button>
				{:else if step.tailscale === 'signIn'}
					<button class="btn step-btn border-secondary rounded" on:click={() => $electronEmitter.emit('TailscaleLogin')}>Log in to Tailscale</button>
				{:else}
					<button class="btn step-btn border-secondary rounded" on:click={() => $electronEmitter.emit('TailscaleFunnel', true)}>Turn on Funnel</button>
				{/if}
			{/if}
		</div>

		{#if !$isElectron}
			<p class="body">Set this up in Froggi on the computer you host from: Settings → Remote Access.</p>
		{/if}

		<div class="confirm-actions">
			<button class="btn text-sm h-9 px-5 border-secondary rounded" on:click={close}>Not now</button>
			<button class="btn text-sm h-9 px-5 border-secondary rounded confirm-ok" on:click={openGuide}>Show me how</button>
		</div>
	</div>
</Modal>

<style>
	.confirm-box {
		padding: 1.25rem 1.5rem;
		width: min(90vw, 400px);
		display: flex;
		flex-direction: column;
		gap: 0.9rem;
		border-radius: 0.25rem;
	}
	.confirm-title { font-weight: 600; }
	.body { font-size: 0.85rem; line-height: 1.5; opacity: 0.8; }
	.tool {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.4rem;
		padding: 0.75rem 0.9rem;
		border-radius: 0.375rem;
	}
	.tool-name { font-size: 0.875rem; font-weight: 600; }
	.tool-desc { font-size: 0.75rem; line-height: 1.4; opacity: 0.6; }
	.step-btn { font-size: 0.8rem; height: 2rem; padding: 0 0.9rem; }
	.step-btn:disabled { opacity: 0.4; }
	.token-row { display: flex; gap: 0.5rem; width: 100%; }
	.token-input {
		flex: 1;
		min-width: 0;
		height: 2rem;
		padding: 0 0.6rem;
		font-size: 0.8rem;
		background: transparent;
		color: inherit;
	}
	.link { font-size: 0.72rem; opacity: 0.6; text-decoration: underline; }
	.link:hover { opacity: 1; }
	.confirm-actions { display: flex; gap: 0.5rem; justify-content: flex-end; }
	.confirm-ok { background-color: var(--secondary-color); color: var(--primary-color); }
</style>
