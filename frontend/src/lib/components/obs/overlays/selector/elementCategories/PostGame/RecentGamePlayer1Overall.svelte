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
	<SelectOption value={CustomElement.PostGamePlayer1OverallBeneficialTradeCount} on:select={select}>Beneficial trades</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1OverallBeneficialTradeRatio} on:select={select}>Beneficial trade ratio</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1OverallCounterHitCount} on:select={select}>Counter hits</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1OverallCounterHitRatio} on:select={select}>Counter hit ratio</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1OverallDamageTotal} on:select={select}>Damage dealt</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1OverallOpeningsTotal} on:select={select}>Openings</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1OverallDamagePerOpening} on:select={select}>Damage per opening</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1OverallOpeningsPerKill} on:select={select}>Openings per kill</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1OverallDigitalInputsTotal} on:select={select}>Digital inputs</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1OverallDigitalInputsPerMinute} on:select={select}>Digital inputs per minute</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1OverallDigitalInputsPerSecond} on:select={select}>Digital inputs per second</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1OverallInputsTotal} on:select={select}>Inputs</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1OverallInputsPerMinute} on:select={select}>Inputs per minute</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1OverallInputsPerSecond} on:select={select}>Inputs per second</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1OverallNeutralWinsCount} on:select={select}>Neutral wins</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1OverallNeutralWinsRatio} on:select={select}>Neutral win ratio</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1OverallStocksRemaining} on:select={select}>Stocks left at the end</SelectOption>
</div>
