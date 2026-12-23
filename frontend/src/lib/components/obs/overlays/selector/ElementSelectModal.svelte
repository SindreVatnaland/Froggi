<script lang="ts">
	import Modal from '$lib/components/modal/Modal.svelte';
	import type { CustomElement } from '$lib/models/constants/customElement';
	import ElementCategorySelect from './elementCategories/ElementCategorySelect.svelte';

	export let selectedElementId: CustomElement | undefined;
	export let open = false;
	export let title = 'Add element';
</script>

<Modal bind:open on:close={() => (open = false)}>
	<div class="dialog" style="width: min(94vw, 54rem); height: 80vh">
		<p class="dialog-title">{title}</p>
		<ElementCategorySelect bind:selectedElementId bind:open />
	</div>
</Modal>
