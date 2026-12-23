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
	<SelectOption value={CustomElement.InGamePlayer1ControllerButtonA} on:select={select}>A button</SelectOption>
</div>
<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.InGamePlayer1ControllerButtonB} on:select={select}>B button</SelectOption>
</div>
<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.InGamePlayer1ControllerButtonX} on:select={select}>X button</SelectOption>
</div>
<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.InGamePlayer1ControllerButtonY} on:select={select}>Y button</SelectOption>
</div>
<!-- <div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.InGamePlayer1ControllerButtonL} on:select={select}>L button</SelectOption>
</div>
<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.InGamePlayer1ControllerButtonR} on:select={select}>R button</SelectOption>
</div> -->
<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.InGamePlayer1ControllerButtonZ} on:select={select}>Z button</SelectOption>
</div>
<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.InGamePlayer1ControllerDPad} on:select={select}>D-pad</SelectOption>
</div>
<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.InGamePlayer1ControllerAnalogL} description="How far it is pressed" on:select={select}>L trigger</SelectOption>
</div>
<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.InGamePlayer1ControllerAnalogR} description="How far it is pressed" on:select={select}>R trigger</SelectOption>
</div>
<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.InGamePlayer1ControllerAnalogStickL} on:select={select}>Control stick</SelectOption>
</div>
<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.InGamePlayer1ControllerAnalogStickR} on:select={select}>C-stick</SelectOption>
</div>
