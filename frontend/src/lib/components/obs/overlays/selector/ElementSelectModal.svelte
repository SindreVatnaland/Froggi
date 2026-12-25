<script lang="ts">
	import Modal from '$lib/components/modal/Modal.svelte';
	import type { CustomElement } from '$lib/models/constants/customElement';
	import ElementCategorySelect from './elementCategories/ElementCategorySelect.svelte';

	interface Props {
		selectedElementId: CustomElement | undefined;
		open?: boolean;
		title?: string;
	}

	let { selectedElementId = $bindable(), open = $bindable(false), title = 'Add element' }: Props = $props();
</script>

<Modal {open} onclose={() => (open = false)}>
	<div class="dialog" style="width: min(94vw, 54rem); height: 80vh">
		<p class="dialog-title">{title}</p>
		<ElementCategorySelect bind:selectedElementId bind:open />
	</div>
</Modal>
