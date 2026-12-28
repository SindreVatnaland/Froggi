<script lang="ts">
	import OtherDevice from '$lib/components/OtherDevice.svelte';
	import { page } from '$lib/utils/pageStore';
	import Modal from '$lib/components/modal/Modal.svelte';
	import { isElectron, urls } from '$lib/utils/store.svelte';

	const path = `/obs/overlay/${$page.params.overlay}/layers/external`;

	interface Props {
		open?: boolean;
	}

	let { open = $bindable(false) }: Props = $props();
</script>

<Modal {open} onclose={() => (open = false)}>
	<div class="dialog" style="width: min(90cqw, 32rem); overflow-y: auto;">
		<p class="dialog-title">Open on another screen</p>
		<div class="frame">
			<div class="row">
				<span class="grow"><b>On this computer</b><span class="note">A window of its own, for a second screen</span></span>
				<a class="btn btn-main" target="popup" href="{$isElectron ? $urls?.local : ''}{path}" onclick={() => (open = false)}>Open window</a>
			</div>
			<OtherDevice {path} onclick={() => (open = false)} />
		</div>
	</div>
</Modal>
