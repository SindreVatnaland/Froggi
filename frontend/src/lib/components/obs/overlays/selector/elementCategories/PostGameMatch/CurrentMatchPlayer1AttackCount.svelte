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
	<SelectOption value={CustomElement.PostGameMatchPlayer1AttackCountDash} on:select={select}>Dash attack</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1AttackCountJab} on:select={select}>Jab 1</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1AttackCountJab2} on:select={select}>Jab 2</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1AttackCountJab3} on:select={select}>Jab 3</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1AttackCountJabMulti} on:select={select}>Multi jab</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1AttackCountBair} on:select={select}>Back air</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1AttackCountDair} on:select={select}>Down air</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1AttackCountFair} on:select={select}>Forward air</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1AttackCountUair} on:select={select}>Up air</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1AttackCountNair} on:select={select}>Neutral air</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1AttackCountDsmash} on:select={select}>Down smash</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1AttackCountFsmash} on:select={select}>Forward smash</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1AttackCountUsmash} on:select={select}>Up smash</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1AttackCountDtilt} on:select={select}>Down tilt</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1AttackCountFtilt} on:select={select}>Forward tilt</SelectOption>

	<SelectOption value={CustomElement.PostGameMatchPlayer1AttackCountUtilt} on:select={select}>Up tilt</SelectOption>
</div>
