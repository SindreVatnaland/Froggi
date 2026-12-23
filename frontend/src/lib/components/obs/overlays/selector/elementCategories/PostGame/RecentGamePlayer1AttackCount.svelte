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
	<SelectOption value={CustomElement.PostGamePlayer1AttackCountDash} on:select={select}>Dash attack</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1AttackCountJab} on:select={select}>Jab 1</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1AttackCountJab2} on:select={select}>Jab 2</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1AttackCountJab3} on:select={select}>Jab 3</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1AttackCountJabMulti} on:select={select}>Multi jab</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1AttackCountBair} on:select={select}>Back air</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1AttackCountDair} on:select={select}>Down air</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1AttackCountFair} on:select={select}>Forward air</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1AttackCountUair} on:select={select}>Up air</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1AttackCountNair} on:select={select}>Neutral air</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1AttackCountDsmash} on:select={select}>Down smash</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1AttackCountFsmash} on:select={select}>Forward smash</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1AttackCountUsmash} on:select={select}>Up smash</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1AttackCountDtilt} on:select={select}>Down tilt</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1AttackCountFtilt} on:select={select}>Forward tilt</SelectOption>

	<SelectOption value={CustomElement.PostGamePlayer1AttackCountUtilt} on:select={select}>Up tilt</SelectOption>
</div>
