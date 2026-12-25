<script lang="ts">
	import Modal from '$lib/components/modal/Modal.svelte';

	interface Props {
		open?: boolean;
		children?: import('svelte').Snippet;
		onconfirm: () => void;
	}

	let { open = $bindable(false), children, onconfirm }: Props = $props();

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
				Confirm
			</button>
		</div>
	</div>
</Modal>
