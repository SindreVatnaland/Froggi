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
	<SelectOption value={CustomElement.InGamePlayer1Character} description="Stock icons to start with. Under Content you can choose portraits, renders or your own asset pack." on:select={select}>Character</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1StocksRemaining} on:select={select}>Stocks left</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1CharacterSeriesSymbol} description="As in 64 and Melee" on:select={select}>Series symbol, Melee</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1CharacterSeriesSymbolUltimate} description="As in Brawl, Smash 4 and Ultimate" on:select={select}>Series symbol, Ultimate</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1Percent} description="24%" on:select={select}>Percent</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1PercentDecimal} description="24.6%" on:select={select}>Percent with decimals</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1PercentRaw} description="24, for a Count animation for example" on:select={select}>Percent as a number</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1PercentCustom} description="24%, and it shakes when it changes" on:select={select}>Percent that shakes</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1PercentDecimalCustom} description="24.6%, and it shakes when it changes" on:select={select}>Percent with decimals that shakes</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1ComboCounter} on:select={select}>Combo counter</SelectOption>
</div>
