<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import SelectOption from '../../visibilityCategories/SelectVisibilityOption.svelte';

	let { onselect }: { onselect: (value: CustomElement) => void } = $props();
</script>

<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.PostGameMatchPlayer1OverallBeneficialTradeCount} {onselect}>Beneficial trades</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1OverallBeneficialTradeRatio} {onselect}>Beneficial trade ratio</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1OverallCounterHitCount} {onselect}>Counter hits</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1OverallCounterHitRatio} {onselect}>Counter hit ratio</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1OverallDamageTotal} {onselect}>Damage dealt</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1OverallOpeningsTotal} {onselect}>Openings</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1OverallDamagePerOpening} {onselect}>Damage per opening</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1OverallOpeningsPerKill} {onselect}>Openings per kill</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1OverallDigitalInputsTotal} {onselect}>Digital inputs</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1OverallDigitalInputsPerMinute} {onselect}>Digital inputs per minute</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1OverallDigitalInputsPerSecond} {onselect}>Digital inputs per second</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1OverallInputsTotal} {onselect}>Inputs</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1OverallInputsPerMinute} {onselect}>Inputs per minute</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1OverallInputsPerSecond} {onselect}>Inputs per second</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1OverallNeutralWinsCount} {onselect}>Neutral wins</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1OverallNeutralWinsRatio} {onselect}>Neutral win ratio</SelectOption>
</div>
