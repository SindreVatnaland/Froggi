<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import { createEventDispatcher } from 'svelte';
	import SelectOption from '../../visibilityCategories/SelectVisibilityOption.svelte';

	const dispatch = createEventDispatcher();

	function select(customElement: CustomEvent<CustomElement>) {
		dispatch('select', customElement.detail);
	}
</script>

<!-- The old combined Iron Man Roster (9010) still renders in existing overlays but is no longer offered. -->
<div class="flex flex-col gap-2">
	<!-- Names reuse the Match tag elements (same element, offered here too). -->
	<SelectOption value={CustomElement.MatchPlayer1Tag} description="The name from the game" on:select={select}>Player 1 name</SelectOption>
	<SelectOption value={CustomElement.MatchPlayer2Tag} description="The name from the game" on:select={select}>Player 2 name</SelectOption>
	<SelectOption value={CustomElement.IronManPlayer1Roster} description="Your characters and which are out. The icons fit the box." on:select={select}>Player 1 roster</SelectOption>
	<SelectOption value={CustomElement.IronManPlayer2Roster} description="The opponent's characters. Empty when you play alone." on:select={select}>Player 2 roster</SelectOption>
	<SelectOption value={CustomElement.IronManPlayer1ProgressBar} description="Characters done: out in Standard, completed in Full roster and Challenge" on:select={select}>Player 1 progress bar</SelectOption>
	<SelectOption value={CustomElement.IronManPlayer2ProgressBar} on:select={select}>Player 2 progress bar</SelectOption>
	<SelectOption value={CustomElement.IronManPlayer1CharacterTotal} description="How many are in the roster" on:select={select}>Player 1 characters, all</SelectOption>
	<SelectOption value={CustomElement.IronManPlayer2CharacterTotal} description="How many are in the roster" on:select={select}>Player 2 characters, all</SelectOption>
	<SelectOption value={CustomElement.IronManPlayer1CharactersRemaining} description="How many are still to go" on:select={select}>Player 1 characters left</SelectOption>
	<SelectOption value={CustomElement.IronManPlayer2CharactersRemaining} description="How many are still to go" on:select={select}>Player 2 characters left</SelectOption>
</div>
