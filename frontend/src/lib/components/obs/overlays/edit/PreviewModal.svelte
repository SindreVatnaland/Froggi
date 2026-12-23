<script lang="ts">
	import QrReveal from '$lib/components/QrReveal.svelte';
	import { page } from '$app/stores';
	import Modal from '$lib/components/modal/Modal.svelte';
	import { notifications } from '$lib/components/notification/Notifications.svelte';
	import { urls } from '$lib/utils/store.svelte';
	//@ts-ignore
	import Clipboard from 'svelte-clipboard';

	const overlayId = $page.params.overlay;
	$: localUrl = `${$urls?.local}/obs/overlay/${overlayId}/layers/external`;
	$: externalUrl = `${$urls?.external}/obs/overlay/${overlayId}/layers/external`;

	export let open: boolean = false;
</script>

<Modal bind:open on:close={() => (open = false)}>
	<div class="dialog" style="width: min(90cqw, 30rem); overflow-y: auto;">
		<p class="dialog-title">Open on another screen</p>
		<div class="frame">
			<div class="row">
				<span class="grow"><b>A window of its own</b><span class="note">On this computer, for a second screen.</span></span>
				<a class="btn btn-main" target="popup" href={localUrl} on:click={() => (open = false)}>Open window</a>
			</div>
			<div class="row flex-wrap">
				<QrReveal value={externalUrl} size={140} />
				<span class="grow" style="min-width: 9rem;"><b>A phone or another computer</b><span class="note">On the same network. Scan the code, or copy the address.</span></span>
				<Clipboard text={externalUrl} let:copy on:copy={() => notifications.success('Copied', 2000)}>
					<button on:click={copy} class="btn">Copy</button>
				</Clipboard>
			</div>
		</div>
	</div>
</Modal>
