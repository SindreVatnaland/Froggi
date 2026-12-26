<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import SelectOption from '../../visibilityCategories/SelectVisibilityOption.svelte';

	let { onselect }: { onselect: (value: CustomElement) => void } = $props();
</script>

<!-- The old combined roster (9010) and Iron Man's own progress bars (9013, 9014) still render in existing overlays but are no
     longer offered: the bars that are the same for both games are in MinigameElementSelect. -->
<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.IronManPlayer1Roster} description="Your characters and which are out. The icons fit the box." {onselect}>Player 1 roster</SelectOption>
	<SelectOption value={CustomElement.IronManPlayer2Roster} description="Your friend's characters. Empty when you play alone." {onselect}>Player 2 roster</SelectOption>
	<SelectOption value={CustomElement.IronManPlayer1CharacterTotal} description="How many are in the roster" {onselect}>Player 1 characters, all</SelectOption>
	<SelectOption value={CustomElement.IronManPlayer2CharacterTotal} description="How many are in the roster" {onselect}>Player 2 characters, all</SelectOption>
	<SelectOption value={CustomElement.IronManPlayer1CharactersRemaining} description="How many are still to go" {onselect}>Player 1 characters left</SelectOption>
	<SelectOption value={CustomElement.IronManPlayer2CharactersRemaining} description="How many are still to go" {onselect}>Player 2 characters left</SelectOption>
</div>
