<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import SelectOption from '../../visibilityCategories/SelectVisibilityOption.svelte';

	let { onselect }: { onselect: (value: CustomElement) => void } = $props();
</script>

<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.CurrentSetGame3Stage} description="The stage of one of the recent games, as a picture" {onselect}>Stage</SelectOption>
	<SelectOption value={CustomElement.CurrentSetGame3Player1Score} {onselect}>Player 1 score</SelectOption>
	<SelectOption value={CustomElement.CurrentSetGame3Player2Score} {onselect}>Player 2 score</SelectOption>
	<SelectOption value={CustomElement.CurrentSetGame3Player1CharacterIcon} {onselect}>Player 1 character, icon</SelectOption>
	<SelectOption value={CustomElement.CurrentSetGame3Player2CharacterIcon} {onselect}>Player 2 character, icon</SelectOption>
	<SelectOption value={CustomElement.CurrentSetGame3Player1CharacterRenderLeft} {onselect}>Player 1 character, for the left side</SelectOption>
	<SelectOption value={CustomElement.CurrentSetGame3Player1CharacterRenderRight} {onselect}>Player 1 character, for the right side</SelectOption>
	<SelectOption value={CustomElement.CurrentSetGame3Player2CharacterRenderLeft} {onselect}>Player 2 character, for the left side</SelectOption>
	<SelectOption value={CustomElement.CurrentSetGame3Player2CharacterRenderRight} {onselect}>Player 2 character, for the right side</SelectOption>
	<SelectOption value={CustomElement.CurrentSetGame3Player1StocksRemaining} {onselect}>Player 1 stocks left</SelectOption>
	<SelectOption value={CustomElement.CurrentSetGame3Player2StocksRemaining} {onselect}>Player 2 stocks left</SelectOption>
</div>
