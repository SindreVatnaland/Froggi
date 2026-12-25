<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import SelectOption from '../../visibilityCategories/SelectVisibilityOption.svelte';

	let { onselect }: { onselect: (value: CustomElement) => void } = $props();
</script>

<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.InGameLiveCamera} description="The live game with a camera that follows the players. Empty when no game is running." {onselect}>Live camera</SelectOption>
	<SelectOption value={CustomElement.InGamePlayerRadarAnimated} description="The whole stage with the characters as they move" {onselect}>Player radar, characters</SelectOption>
	<SelectOption value={CustomElement.InGamePlayerRadar} description="The whole stage with a dot for each player, as in Ultimate" {onselect}>Player radar, dots</SelectOption>
</div>
