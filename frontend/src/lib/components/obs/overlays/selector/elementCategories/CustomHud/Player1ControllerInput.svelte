<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import SelectOption from '../../visibilityCategories/SelectVisibilityOption.svelte';

	let { onselect }: { onselect: (value: CustomElement) => void } = $props();
</script>

<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.InGamePlayer1ControllerButtonA} {onselect}>A button</SelectOption>
</div>
<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.InGamePlayer1ControllerButtonB} {onselect}>B button</SelectOption>
</div>
<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.InGamePlayer1ControllerButtonX} {onselect}>X button</SelectOption>
</div>
<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.InGamePlayer1ControllerButtonY} {onselect}>Y button</SelectOption>
</div>
<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.InGamePlayer1ControllerButtonZ} {onselect}>Z button</SelectOption>
</div>
<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.InGamePlayer1ControllerDPad} {onselect}>D-pad</SelectOption>
</div>
<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.InGamePlayer1ControllerButtonL} description="Lights up when L is pressed all the way and clicks" {onselect}>L click</SelectOption>
</div>
<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.InGamePlayer1ControllerButtonR} description="Lights up when R is pressed all the way and clicks" {onselect}>R click</SelectOption>
</div>
<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.InGamePlayer1ControllerAnalogL} description="How far it is pressed" {onselect}>L trigger</SelectOption>
</div>
<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.InGamePlayer1ControllerAnalogR} description="How far it is pressed" {onselect}>R trigger</SelectOption>
</div>
<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.InGamePlayer1ControllerAnalogStickL} {onselect}>Control stick</SelectOption>
</div>
<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.InGamePlayer1ControllerAnalogStickR} {onselect}>C-stick</SelectOption>
</div>
