<script lang="ts">
	import Page from '$lib/components/Page.svelte';
	/** OBS connection: live status, one-click setup (enables OBS's WebSocket server; OBS may need a
	 * restart) and the manual WebSocket address, e.g. for OBS on another computer. */
	import { notifications } from '$lib/components/notification/Notifications.svelte';
	import { electronEmitter, isElectron, obsConnection, obsProcessStatus } from '$lib/utils/store.svelte';
	import { ConnectionState } from '$lib/models/enum';
	import { onMount } from 'svelte';
	import { waitingRow } from '$lib/utils/waitingRow';

	const DEFAULT_AUTH = { ipAddress: '127.0.0.1', port: '4455', password: '' };
	let auth = { ...DEFAULT_AUTH };
	let configApplied = false;
	let enabling = false;

	$: connected = $obsConnection?.state === ConnectionState.Connected;
	$: connecting = $obsConnection?.state === ConnectionState.Searching;
	$: running = $obsProcessStatus?.running ?? false;
	$: websocketEnabled = $obsProcessStatus?.websocketEnabled;
	$: if (websocketEnabled) enabling = false;

	// Prefill with the local OBS's own WebSocket settings once Froggi has read them.
	$: if ($obsProcessStatus?.port && !configApplied) {
		auth = { ipAddress: 'localhost', port: $obsProcessStatus.port, password: $obsProcessStatus.password ?? '' };
		configApplied = true;
	}

	onMount(() => {
		if ($isElectron) $electronEmitter.emit('ObsProcessRefresh');
	});

	const isValidIp = (v: string) => /^(localhost|(?:25[0-5]|2[0-4]\d|[01]?\d?\d)(?:\.(?:25[0-5]|2[0-4]\d|[01]?\d?\d)){3})$/.test(v);
	const isValidPort = (v: string) => /^(0|[1-9]\d{0,4})$/.test(v) && Number(v) <= 65535;
	$: valid = isValidIp(auth.ipAddress) && isValidPort(auth.port);

	const enable = () => {
		enabling = true;
		$electronEmitter.emit('ObsWebsocketEnable');
	};
	const connect = () => {
		if (!valid) return notifications.danger('Check the IP address and port', 2000);
		$electronEmitter.emit('ObsManualConnect', auth);
	};
	const reset = () => {
		auth = { ...DEFAULT_AUTH };
		configApplied = false;
	};

	const waits = waitingRow();
	$: waits.set($isElectron && running && !connected && !connecting && !enabling ? 2 : 0);
	$: headline = connected ? 'Connected to OBS' : connecting ? 'Connecting…' : running ? 'OBS is open, but not connected yet' : $isElectron ? 'OBS is not running' : 'Not connected';
	$: detail = connected || connecting ? ''
		: running ? (websocketEnabled === false ? "OBS's WebSocket server is off" : 'OBS may need a restart')
		: $isElectron ? 'Open OBS, and Froggi connects by itself' : '';
</script>

<Page>
	<div class="frame">
		<div class="row" class:row-waits={$waits}>
			{#if !$waits}<span class="dot" class:dot-ok={connected} class:dot-warning={!connected && (running || connecting)} class:dot-danger={!connected && !running && !connecting} />{/if}
			<span class="grow"><b>{headline}</b>{#if detail}<span class="note">{detail}</span>{/if}</span>
			{#if $isElectron && !connected}
				<button class="btn btn-main" on:click={enable} disabled={!running || enabling}>{enabling ? 'Setting up…' : 'Set up OBS'}</button>
			{/if}
		</div>
	</div>

	<h2 class="heading">OBS on another computer</h2>
	<p class="note mb-3">In that OBS: Tools, WebSocket Server Settings</p>
	<form class="address" on:submit|preventDefault={connect}>
		<label>
			<span>IP address {#if !isValidIp(auth.ipAddress)}<span class="dot dot-danger" />{/if}</span>
			<input class="field" type="text" placeholder="localhost" bind:value={auth.ipAddress} />
		</label>
		<label class="port">
			<span>Port {#if !isValidPort(auth.port)}<span class="dot dot-danger" />{/if}</span>
			<input class="field" type="text" placeholder="4455" bind:value={auth.port} />
		</label>
		<label>
			<span>Password</span>
			<input class="field" type="password" placeholder="Optional" bind:value={auth.password} />
		</label>
		<div class="buttons">
			<button class="btn" type="button" on:click={reset}>Reset</button>
			<button class="btn btn-main" disabled={!valid || connected || connecting}>{connecting ? 'Connecting…' : connected ? 'Connected' : 'Connect'}</button>
		</div>
	</form>
</Page>

<style>
	.address { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 0.75rem; }
	label { flex: 1 1 9rem; display: flex; flex-direction: column; gap: 0.25rem; font-size: 0.8125rem; font-weight: 600; }
	.port { flex: 0 1 5rem; }
	.buttons { display: flex; gap: 0.5rem; margin-left: auto; }
</style>
