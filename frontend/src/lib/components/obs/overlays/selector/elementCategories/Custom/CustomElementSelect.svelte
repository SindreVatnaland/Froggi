<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import { createEventDispatcher } from 'svelte';
	import SelectOption from '../../visibilityCategories/SelectVisibilityOption.svelte';

	const dispatch = createEventDispatcher();

	function select(customElement: CustomEvent<CustomElement>) {
		dispatch('select', customElement.detail);
	}
</script>

<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.CustomBox} description="A frame or a colored area" on:select={select}>Custom box</SelectOption>
	<SelectOption value={CustomElement.CustomImage} description="Your own picture or video" on:select={select}>Custom image</SelectOption>
	<SelectOption value={CustomElement.CustomString} description="Your own words" on:select={select}>Custom text</SelectOption>
	<SelectOption value={CustomElement.FlowText} description="Words a flow writes, also from another app" on:select={select}>Text from a flow</SelectOption>
	<SelectOption value={CustomElement.CustomBoxIframe} description="A page from an address" on:select={select}>Web page</SelectOption>
</div>
