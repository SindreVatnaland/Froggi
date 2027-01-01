<script lang="ts">
	import { prevent } from '$lib/utils/prevent';
	/**
	 * The next step for ngrok or Tailscale (either one is enough) to get a public address: a long code for a friend on the
	 * Minigames page ("Your friend can't connect?"), a link for the players on the Dashboard ("From anywhere"). Closes by
	 * itself when the address is there.
	 */
	import { goto } from '$app/navigation';
	import Modal from '$lib/components/modal/Modal.svelte';
	import TailscaleUp from '$lib/components/TailscaleUp.svelte';
	import { electronEmitter, isElectron, ngrokStatus, tailscaleStatus } from '$lib/utils/store.svelte';
	import type { HostSetup } from '$lib/utils/hostSetup';
	import { watch } from '$lib/utils/watch.svelte';

	interface Props {
		open?: boolean;
		setup: HostSetup;
		/** For the players' link instead of a friend's long code. */
		players?: boolean;
	}

	let { open = $bindable(false), setup, players = false }: Props = $props();

	const RECHECK_MS = 5000; // Installs and logins happen outside Froggi.

	// The last missing step stays on screen while the popup fades out (content changing mid-close leaves the
	// invisible backdrop on top of the page).
	let step: Extract<HostSetup, { state: 'missing' }> = $state({ state: 'missing', ngrok: 'install', tailscale: 'install' });

	let token = $state('');
	let changeToken = $state(false);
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
		goto(players ? '/obs/tutorial/tournament' : '/obs/tutorial/minigames-online');
	};
	let visible = $derived(open && setup.state === 'missing');

	watch(() => open && setup.state === 'ready', (done) => {
		if (done) open = false;
	});
	watch(() => setup, (now) => {
		if (now.state === 'missing') step = now;
	});
	$effect(() => {
		if (!visible) return;
		const timer = setInterval(() => $electronEmitter.emit('RemoteAccessRefresh'), RECHECK_MS);
		return () => clearInterval(timer);
	});
</script>

<Modal open={visible} onclose={close}>
	<div class="dialog">
		<p class="dialog-title">{players ? 'A link from anywhere' : 'Get a long code'}</p>
		<p>Set up one of these. {players ? 'The players only need their phone.' : 'Your friend only needs Froggi.'}</p>
		<p class="note">{players ? 'The link' : 'The long code'} opens your Froggi too. Only for people you trust.</p>

		<div class="frame">
			<div class="row">
				<span class="grow"><b>ngrok</b><span class="note">Free, a new {players ? 'address' : 'code'} each time</span></span>
				{#if $isElectron}
					{#if step.ngrok === 'install'}
						<button class="btn" onclick={() => $electronEmitter.emit('NgrokInstall')}>
							{$ngrokStatus?.installMethod === 'download' ? 'Download' : 'Install'}
						</button>
					{:else if step.ngrok === 'start' && !changeToken}
						<button class="btn" onclick={() => $electronEmitter.emit('NgrokStart')}>Start</button>
					{/if}
				{/if}
			</div>
			{#if $isElectron && (step.ngrok === 'signIn' || (step.ngrok === 'start' && changeToken))}
				<form class="row" onsubmit={prevent(saveToken)}>
					<input class="field grow" type="password" placeholder="Paste your authtoken" autocomplete="off" bind:value={token} />
					<button class="btn" disabled={!token.trim()}>Save</button>
				</form>
				<button class="row note" onclick={() => openUrl('https://dashboard.ngrok.com/get-started/your-authtoken')}>Get your authtoken from ngrok</button>
			{:else if $isElectron && step.ngrok === 'start'}
				<button class="row note" onclick={() => (changeToken = true)}>Not starting? Change the authtoken</button>
			{/if}
			<div class="row">
				<span class="grow"><b>Tailscale</b><span class="note">{$tailscaleStatus?.step === 'browser' ? 'Finish in your browser' : step.tailscale === 'turnOn' ? 'It is off' : `Free, always the same ${players ? 'address' : 'code'}`}</span></span>
				{#if $isElectron}
					{#if step.tailscale === 'install'}
						<button class="btn" onclick={() => openUrl('https://tailscale.com/download')}>Download</button>
					{:else if step.tailscale !== 'funnel'}
						<TailscaleUp />
					{:else}
						<button class="btn" onclick={() => $electronEmitter.emit('TailscaleFunnel', true)}>Turn on Funnel</button>
					{/if}
				{/if}
			</div>
		</div>
		{#if !$isElectron}<p class="note">Set this up in Froggi on the computer you host from.</p>{/if}

		<div class="dialog-actions">
			<button class="btn" onclick={openGuide}>Show me how</button>
			<button class="btn btn-main" onclick={close}>Close</button>
		</div>
	</div>
</Modal>
