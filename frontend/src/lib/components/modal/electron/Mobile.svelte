<script lang="ts">
	import SecretUrl from '$lib/components/SecretUrl.svelte';
	import QrReveal from '$lib/components/QrReveal.svelte';
	import { notifications } from '$lib/components/notification/Notifications.svelte';
	import { urls, remoteAccess } from '$lib/utils/store.svelte';
	// @ts-ignore
	import Clipboard from 'svelte-clipboard';
	import Modal from '../Modal.svelte';

	export let open: boolean;

	let tab: 'local' | 'remote' = 'local';
	$: tsUrl = $remoteAccess.tailscale;
	$: activeUrl = tab === 'remote' && tsUrl ? tsUrl : $urls?.external;
</script>

<Modal bind:open on:close={() => (open = false)}>
	<div class="dialog" style="width: min(90cqw, 32rem); overflow-y: auto;">
		<p class="dialog-title">Mobile app</p>
		{#if tsUrl}
			<div class="choices">
				<button class="choice" aria-pressed={tab === 'local'} on:click={() => (tab = 'local')}>Local</button>
				<button class="choice" aria-pressed={tab === 'remote'} on:click={() => (tab = 'remote')}>Remote</button>
			</div>
		{/if}
		<div class="frame">
			<div class="row flex-wrap">
				<QrReveal value={activeUrl} size={160} />
				<div class="grow" style="min-width: 12rem;">
					<b>Scan it with your phone</b>
					<span class="note block">{tab === 'remote' && tsUrl ? 'Works on any network' : 'On the same Wi-Fi as this computer'}</span>
					<span class="note block">“Add to Home Screen” keeps it as an app</span>
				</div>
			</div>
			<div class="row wrap">
				<span class="grow"><b>Address</b><SecretUrl class="note" value={activeUrl} /></span>
				<Clipboard text={activeUrl} let:copy on:copy={() => notifications.success('Copied', 2000)}>
					<button on:click={copy} class="btn">Copy</button>
				</Clipboard>
			</div>
		</div>
		{#if tab === 'remote' && tsUrl}
			<p class="note">Anyone with the address can watch. Controlling Froggi needs your host password.</p>
		{:else}
			<p class="note">Stopped working? Scan the code again.</p>
		{/if}
	</div>
</Modal>

