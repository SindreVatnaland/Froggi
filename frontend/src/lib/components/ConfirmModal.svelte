<script lang="ts">
	import Modal from '$lib/components/modal/Modal.svelte';
	import { createEventDispatcher } from 'svelte';

	const dispatch = createEventDispatcher();
	export let open = false;

	function confirm() {
		dispatch('confirm');
		open = false;
	}
</script>

<Modal bind:open on:close={() => (open = false)}>
	<div class="dialog">
		<p><slot /></p>
		<div class="dialog-actions">
			<button class="btn" on:click={() => (open = false)}>
				Cancel
			</button>
			<button class="btn btn-main" on:click={confirm}>
				Confirm
			</button>
		</div>
	</div>
</Modal>
