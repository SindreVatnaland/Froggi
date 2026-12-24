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
	<SelectOption value={CustomElement.InGamePlayerRadar} description="The whole stage with a dot for each player, as in Ultimate" on:select={select}>Player radar, dots</SelectOption>
	<SelectOption value={CustomElement.InGamePlayerRadarAnimated} description="The whole stage with the characters as they move" on:select={select}>Player radar, characters</SelectOption>
	<SelectOption value={CustomElement.InGameStage} description="A picture of the stage being played" on:select={select}>Stage</SelectOption>
	<SelectOption value={CustomElement.InGameTimerMinutes} description="08:" on:select={select}>Timer, minutes</SelectOption>
	<SelectOption value={CustomElement.InGameTimerSeconds} description=":00." on:select={select}>Timer, seconds</SelectOption>
	<SelectOption value={CustomElement.InGameTimerMilliseconds3} description=".000" on:select={select}>Timer, 3 decimals</SelectOption>
	<SelectOption value={CustomElement.InGameTimerMilliseconds2} description=".00" on:select={select}>Timer, 2 decimals</SelectOption>
	<SelectOption value={CustomElement.InGameTimerMilliseconds1} description=".0" on:select={select}>Timer, 1 decimal</SelectOption>
	<SelectOption value={CustomElement.InGameTimerSecondsCountdown} description="From 480 down to 0" on:select={select}>Timer, seconds only</SelectOption>
</div>
