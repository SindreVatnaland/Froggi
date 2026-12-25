<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import SelectOption from '../../visibilityCategories/SelectVisibilityOption.svelte';

	let { onselect }: { onselect: (value: CustomElement) => void } = $props();
</script>

<!-- The old combined Iron Man Roster (9010) still renders in existing overlays but is no longer offered. -->
<div class="flex flex-col gap-2">
	<!-- Names reuse the Match tag elements (same element, offered here too). -->
	<SelectOption value={CustomElement.MatchPlayer1Tag} description="The name from the game" {onselect}>Player 1 name</SelectOption>
	<SelectOption value={CustomElement.MatchPlayer2Tag} description="The name from the game" {onselect}>Player 2 name</SelectOption>
	<SelectOption value={CustomElement.IronManPlayer1Roster} description="Your characters and which are out. The icons fit the box." {onselect}>Player 1 roster</SelectOption>
	<SelectOption value={CustomElement.IronManPlayer2Roster} description="The opponent's characters. Empty when you play alone." {onselect}>Player 2 roster</SelectOption>
	<SelectOption value={CustomElement.IronManPlayer1ProgressBar} description="Characters done: out in Standard, completed in Full roster and Challenge" {onselect}>Player 1 progress bar</SelectOption>
	<SelectOption value={CustomElement.IronManPlayer2ProgressBar} {onselect}>Player 2 progress bar</SelectOption>
	<SelectOption value={CustomElement.IronManPlayer1CharacterTotal} description="How many are in the roster" {onselect}>Player 1 characters, all</SelectOption>
	<SelectOption value={CustomElement.IronManPlayer2CharacterTotal} description="How many are in the roster" {onselect}>Player 2 characters, all</SelectOption>
	<SelectOption value={CustomElement.IronManPlayer1CharactersRemaining} description="How many are still to go" {onselect}>Player 1 characters left</SelectOption>
	<SelectOption value={CustomElement.IronManPlayer2CharactersRemaining} description="How many are still to go" {onselect}>Player 2 characters left</SelectOption>
</div>
