<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import SelectOption from '../../visibilityCategories/SelectVisibilityOption.svelte';

	let { onselect }: { onselect: (value: CustomElement) => void } = $props();
</script>

<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.PostGamePlayer1OverallBeneficialTradeCount} {onselect}>Beneficial trades</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1OverallBeneficialTradeRatio} {onselect}>Beneficial trade ratio</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1OverallCounterHitCount} {onselect}>Counter hits</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1OverallCounterHitRatio} {onselect}>Counter hit ratio</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1OverallDamageTotal} {onselect}>Damage dealt</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1OverallOpeningsTotal} {onselect}>Openings</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1OverallDamagePerOpening} {onselect}>Damage per opening</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1OverallOpeningsPerKill} {onselect}>Openings per kill</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1OverallDigitalInputsTotal} {onselect}>Digital inputs</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1OverallDigitalInputsPerMinute} {onselect}>Digital inputs per minute</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1OverallDigitalInputsPerSecond} {onselect}>Digital inputs per second</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1OverallInputsTotal} {onselect}>Inputs</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1OverallInputsPerMinute} {onselect}>Inputs per minute</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1OverallInputsPerSecond} {onselect}>Inputs per second</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1OverallNeutralWinsCount} {onselect}>Neutral wins</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1OverallNeutralWinsRatio} {onselect}>Neutral win ratio</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1OverallStocksRemaining} {onselect}>Stocks left at the end</SelectOption>
</div>
