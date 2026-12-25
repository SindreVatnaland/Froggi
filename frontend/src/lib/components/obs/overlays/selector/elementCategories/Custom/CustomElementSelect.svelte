<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import SelectOption from '../../visibilityCategories/SelectVisibilityOption.svelte';

	let { onselect }: { onselect: (value: CustomElement) => void } = $props();
</script>

<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.CustomBox} description="A frame or a colored area" {onselect}>Custom box</SelectOption>
	<SelectOption value={CustomElement.CustomImage} description="Your own picture or video" {onselect}>Custom image</SelectOption>
	<SelectOption value={CustomElement.CustomString} description="Your own words" {onselect}>Custom text</SelectOption>
	<SelectOption value={CustomElement.FlowText} description="Words a flow writes, also from another app" {onselect}>Text from a flow</SelectOption>
	<SelectOption value={CustomElement.CustomBoxIframe} description="A page from an address" {onselect}>Web page</SelectOption>
</div>
