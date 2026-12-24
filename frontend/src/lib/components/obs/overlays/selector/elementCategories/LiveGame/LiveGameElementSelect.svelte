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
	<SelectOption value={CustomElement.InGameLiveCamera} description="The live game with a camera that follows the players. Empty when no game is running." on:select={select}>Live camera</SelectOption>
	<SelectOption value={CustomElement.InGamePlayerRadarAnimated} description="The whole stage with the characters as they move" on:select={select}>Player radar, characters</SelectOption>
	<SelectOption value={CustomElement.InGamePlayerRadar} description="The whole stage with a dot for each player, as in Ultimate" on:select={select}>Player radar, dots</SelectOption>
</div>
