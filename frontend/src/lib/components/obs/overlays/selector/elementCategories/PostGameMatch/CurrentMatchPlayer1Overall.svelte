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
	<SelectOption value={CustomElement.PostGameMatchPlayer1OverallBeneficialTradeCount} on:select={select}>Beneficial trades</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1OverallBeneficialTradeRatio} on:select={select}>Beneficial trade ratio</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1OverallCounterHitCount} on:select={select}>Counter hits</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1OverallCounterHitRatio} on:select={select}>Counter hit ratio</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1OverallDamageTotal} on:select={select}>Damage dealt</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1OverallOpeningsTotal} on:select={select}>Openings</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1OverallDamagePerOpening} on:select={select}>Damage per opening</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1OverallOpeningsPerKill} on:select={select}>Openings per kill</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1OverallDigitalInputsTotal} on:select={select}>Digital inputs</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1OverallDigitalInputsPerMinute} on:select={select}>Digital inputs per minute</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1OverallDigitalInputsPerSecond} on:select={select}>Digital inputs per second</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1OverallInputsTotal} on:select={select}>Inputs</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1OverallInputsPerMinute} on:select={select}>Inputs per minute</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1OverallInputsPerSecond} on:select={select}>Inputs per second</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1OverallNeutralWinsCount} on:select={select}>Neutral wins</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1OverallNeutralWinsRatio} on:select={select}>Neutral win ratio</SelectOption>
</div>
