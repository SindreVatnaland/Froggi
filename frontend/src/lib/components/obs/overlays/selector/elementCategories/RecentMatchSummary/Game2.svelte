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
	<SelectOption value={CustomElement.CurrentSetGame2Stage} description="A picture of the stage that was played" on:select={select}>Stage</SelectOption>
	<SelectOption value={CustomElement.CurrentSetGame2Player1Score} on:select={select}>Player 1 score</SelectOption>
	<SelectOption value={CustomElement.CurrentSetGame2Player2Score} on:select={select}>Player 2 score</SelectOption>
	<SelectOption value={CustomElement.CurrentSetGame2Player1CharacterIcon} on:select={select}>Player 1 character, icon</SelectOption>
	<SelectOption value={CustomElement.CurrentSetGame2Player2CharacterIcon} on:select={select}>Player 2 character, icon</SelectOption>
	<SelectOption value={CustomElement.CurrentSetGame2Player1CharacterRenderLeft} on:select={select}>Player 1 character, for the left side</SelectOption>
	<SelectOption value={CustomElement.CurrentSetGame2Player1CharacterRenderRight} on:select={select}>Player 1 character, for the right side</SelectOption>
	<SelectOption value={CustomElement.CurrentSetGame2Player2CharacterRenderLeft} on:select={select}>Player 2 character, for the left side</SelectOption>
	<SelectOption value={CustomElement.CurrentSetGame2Player2CharacterRenderRight} on:select={select}>Player 2 character, for the right side</SelectOption>
	<SelectOption value={CustomElement.CurrentSetGame2Player1StocksRemaining} on:select={select}>Player 1 stocks left</SelectOption>
	<SelectOption value={CustomElement.CurrentSetGame2Player2StocksRemaining} on:select={select}>Player 2 stocks left</SelectOption>
</div>
