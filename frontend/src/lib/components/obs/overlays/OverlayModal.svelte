<script lang="ts">
	import Modal from '$lib/components/modal/Modal.svelte';
	import { electronEmitter, isElectron } from '$lib/utils/store.svelte';

	function importOverlay() {
		$electronEmitter.emit('OverlayUpload');
		open = false;
	}

	function createHorizontalOverlay() {
		$electronEmitter.emit('OverlayCreate', { width: 16, height: 9 });
		open = false;
	}

	function createVerticalOverlay() {
		$electronEmitter.emit('OverlayCreate', { width: 9, height: 16 });
		open = false;
	}

	interface Props {
		open?: boolean;
	}

	let { open = $bindable(false) }: Props = $props();
</script>

<Modal {open} onclose={() => (open = false)}>
	<div class="dialog">
		<p class="dialog-title">New overlay</p>
		<div class="shapes">
			<button class="shape" onclick={createHorizontalOverlay}>
				<span class="picture" style="aspect-ratio: 16 / 9;"></span>
				<span><b>Horizontal</b><span class="note">16:9</span></span>
			</button>
			<button class="shape" onclick={createVerticalOverlay}>
				<span class="picture" style="aspect-ratio: 9 / 16;"></span>
				<span><b>Vertical</b><span class="note">9:16</span></span>
			</button>
		</div>
		{#if $isElectron}
			<div class="dialog-actions">
				<button class="btn" onclick={importOverlay}>Import .froggi</button>
			</div>
		{/if}
	</div>
</Modal>

<style>
	.shapes { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
	.shape { display: flex; flex-direction: column; align-items: center; justify-content: space-between; gap: 0.75rem; padding: 0.875rem; border: 1px solid var(--secondary-color); border-radius: 0.375rem; text-align: center; }
	.shape:hover { background: var(--tint-color); }
	.shape b { display: block; font-weight: 600; }
	.picture { height: 5rem; border: 1px solid var(--line-color); border-radius: 0.25rem; background: var(--tint-color); }
	.shape:hover .picture { background: var(--primary-color); }
</style>
