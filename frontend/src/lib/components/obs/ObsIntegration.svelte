<script lang="ts">
	import { electronEmitter, isElectron, obsConnection, obsProcessStatus } from '$lib/utils/store.svelte';
	import { ConnectionState } from '$lib/models/enum';

	interface Props {
		/** Browser source URL. When provided, button shows "Add to OBS" when connected. */
		url?: string;
		title?: string;
		width?: number;
		height?: number;
		/** Button CSS classes */
		cls?: string;
	}

	let {
		url = '',
		title = '',
		width = 1920,
		height = 1080,
		cls = 'btn'
	}: Props = $props();

	let isConnected = $derived($obsConnection?.state === ConnectionState.Connected);
	let websocketDisabled = $derived($obsProcessStatus?.running && $obsProcessStatus?.websocketEnabled === false);

	let label = $derived(isConnected && url
		? 'Add to OBS'
		: websocketDisabled
			? 'Enable OBS WebSocket'
			: 'Connect OBS');

	function handleClick() {
		if (isConnected && url) {
			$electronEmitter.emit('ObsCreateBrowserSource', url, title, { width, height });
		} else {
			$electronEmitter.emit('ObsWebsocketEnable');
		}
	}
</script>

{#if $isElectron && !(isConnected && !url)}
	<button class={cls} onclick={handleClick}>{label}</button>
{/if}
