<script lang="ts">
	import Modal from '$lib/components/modal/Modal.svelte';
	import { notifications } from '$lib/components/notification/Notifications.svelte';
	import { authPromptOpen } from '$lib/utils/store.svelte';
	import Unlock from './Unlock.svelte';

	// Asks another device for the host password when one of its commands was blocked (initEventListener).
	const close = () => authPromptOpen.set(false);

	function done() {
		if (!$authPromptOpen) return;
		close();
		notifications.success('Unlocked. Try that again.', 2500);
	}
</script>

<Modal open={$authPromptOpen} on:close={close}>
	<div class="dialog">
		<p class="dialog-title">Enter the host password</p>
		<Unlock on:ok={done} />
		<div class="dialog-actions">
			<button type="button" class="btn" on:click={close}>Cancel</button>
		</div>
	</div>
</Modal>
