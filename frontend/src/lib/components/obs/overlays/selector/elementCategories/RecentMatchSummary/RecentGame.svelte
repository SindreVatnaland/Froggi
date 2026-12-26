<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import SelectOption from '../../visibilityCategories/SelectVisibilityOption.svelte';

	let { onselect }: { onselect: (value: CustomElement) => void } = $props();
</script>

<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.CurrentSetGameRecentStage} description="The stage of the most recent game, as a picture" {onselect}>Stage</SelectOption>
	<SelectOption value={CustomElement.CurrentSetGameRecentPlayer1Score} description="Games won in the set, also those you added by hand" {onselect}>Player 1 score</SelectOption>
	<SelectOption value={CustomElement.CurrentSetGameRecentPlayer2Score} description="Games won in the set, also those you added by hand" {onselect}>Player 2 score</SelectOption>
	<SelectOption value={CustomElement.CurrentSetGameRecentPlayer1CharacterIcon} {onselect}>Player 1 character, icon</SelectOption>
	<SelectOption value={CustomElement.CurrentSetGameRecentPlayer2CharacterIcon} {onselect}>Player 2 character, icon</SelectOption>
	<SelectOption value={CustomElement.CurrentSetGameRecentPlayer1CharacterRenderLeft} {onselect}>Player 1 character, for the left side</SelectOption>
	<SelectOption value={CustomElement.CurrentSetGameRecentPlayer1CharacterRenderRight} {onselect}>Player 1 character, for the right side</SelectOption>
	<SelectOption value={CustomElement.CurrentSetGameRecentPlayer2CharacterRenderLeft} {onselect}>Player 2 character, for the left side</SelectOption>
	<SelectOption value={CustomElement.CurrentSetGameRecentPlayer2CharacterRenderRight} {onselect}>Player 2 character, for the right side</SelectOption>
	<SelectOption value={CustomElement.CurrentSetGameRecentPlayer1StocksRemaining} {onselect}>Player 1 stocks left</SelectOption>
	<SelectOption value={CustomElement.CurrentSetGameRecentPlayer2StocksRemaining} {onselect}>Player 2 stocks left</SelectOption>
</div>
