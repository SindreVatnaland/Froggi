<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import SelectOption from '../../visibilityCategories/SelectVisibilityOption.svelte';

	let { onselect }: { onselect: (value: CustomElement) => void } = $props();
</script>

<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.InGamePlayer1Character} description="Stock icons to start with. Under Content you can choose portraits, renders or your own asset pack." {onselect}>Character</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1StocksRemaining} {onselect}>Stocks left</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1CharacterSeriesSymbol} description="As in 64 and Melee" {onselect}>Series symbol, Melee</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1CharacterSeriesSymbolUltimate} description="As in Brawl, Smash 4 and Ultimate" {onselect}>Series symbol, Ultimate</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1Percent} description="24%" {onselect}>Percent</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1PercentDecimal} description="24.6%" {onselect}>Percent with decimals</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1PercentRaw} description="24, for a Count animation for example" {onselect}>Percent as a number</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1PercentCustom} description="24%, and it shakes when it changes" {onselect}>Percent that shakes</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1PercentDecimalCustom} description="24.6%, and it shakes when it changes" {onselect}>Percent with decimals that shakes</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1ComboCounter} {onselect}>Combo counter</SelectOption>
</div>
