<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import SelectOption from '../../visibilityCategories/SelectVisibilityOption.svelte';

	let { onselect }: { onselect: (value: CustomElement) => void } = $props();
</script>

<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.InGamePlayerRadar} description="The whole stage with a dot for each player, as in Ultimate" {onselect}>Player radar, dots</SelectOption>
	<SelectOption value={CustomElement.InGamePlayerRadarAnimated} description="The whole stage with the characters as they move" {onselect}>Player radar, characters</SelectOption>
	<SelectOption value={CustomElement.InGameStage} description="A picture of the stage being played" {onselect}>Stage</SelectOption>
	<SelectOption value={CustomElement.InGameTimerMinutes} description="08:" {onselect}>Timer, minutes</SelectOption>
	<SelectOption value={CustomElement.InGameTimerSeconds} description=":00." {onselect}>Timer, seconds</SelectOption>
	<SelectOption value={CustomElement.InGameTimerMilliseconds3} description=".000" {onselect}>Timer, 3 decimals</SelectOption>
	<SelectOption value={CustomElement.InGameTimerMilliseconds2} description=".00" {onselect}>Timer, 2 decimals</SelectOption>
	<SelectOption value={CustomElement.InGameTimerMilliseconds1} description=".0" {onselect}>Timer, 1 decimal</SelectOption>
	<SelectOption value={CustomElement.InGameTimerSecondsCountdown} description="From 480 down to 0" {onselect}>Timer, seconds only</SelectOption>
</div>
