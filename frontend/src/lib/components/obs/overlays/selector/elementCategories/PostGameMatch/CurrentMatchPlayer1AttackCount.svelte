<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import SelectOption from '../../visibilityCategories/SelectVisibilityOption.svelte';

	let { onselect }: { onselect: (value: CustomElement) => void } = $props();
</script>

<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.PostGameMatchPlayer1AttackCountDash} {onselect}>Dash attack</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1AttackCountJab} {onselect}>Jab 1</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1AttackCountJab2} {onselect}>Jab 2</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1AttackCountJab3} {onselect}>Jab 3</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1AttackCountJabMulti} {onselect}>Multi jab</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1AttackCountBair} {onselect}>Back air</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1AttackCountDair} {onselect}>Down air</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1AttackCountFair} {onselect}>Forward air</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1AttackCountUair} {onselect}>Up air</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1AttackCountNair} {onselect}>Neutral air</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1AttackCountDsmash} {onselect}>Down smash</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1AttackCountFsmash} {onselect}>Forward smash</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1AttackCountUsmash} {onselect}>Up smash</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1AttackCountDtilt} {onselect}>Down tilt</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1AttackCountFtilt} {onselect}>Forward tilt</SelectOption>

	<SelectOption value={CustomElement.PostGameMatchPlayer1AttackCountUtilt} {onselect}>Up tilt</SelectOption>
</div>
