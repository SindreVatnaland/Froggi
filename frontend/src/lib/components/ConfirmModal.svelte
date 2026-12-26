<script lang="ts">
	import Modal from '$lib/components/modal/Modal.svelte';

	interface Props {
		open?: boolean;
		children?: import('svelte').Snippet;
		onconfirm: () => void;
		/** The word on the button that does it. */
		yes?: string;
	}

	let { open = $bindable(false), children, onconfirm, yes = 'Confirm' }: Props = $props();

	function confirm() {
		onconfirm();
		open = false;
	}
</script>

<Modal {open} onclose={() => (open = false)}>
	<div class="dialog">
		<p>{@render children?.()}</p>
		<div class="dialog-actions">
			<button class="btn" onclick={() => (open = false)}>
				Cancel
			</button>
			<button class="btn btn-main" onclick={confirm}>
				{yes}
			</button>
		</div>
	</div>
</Modal>
