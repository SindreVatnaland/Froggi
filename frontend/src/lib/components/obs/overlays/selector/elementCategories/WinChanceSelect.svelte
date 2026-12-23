<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import { createEventDispatcher } from 'svelte';
	import SelectOption from '../visibilityCategories/SelectVisibilityOption.svelte';

	const dispatch = createEventDispatcher();
	const select = (e: CustomEvent<CustomElement>) => dispatch('select', e.detail);

	const items = [
		{ value: CustomElement.WinChanceGamePlayer1, label: 'Player 1 or team 1, this game' },
		{ value: CustomElement.WinChanceGamePlayer2, label: 'Player 2 or team 2, this game' },
		{ value: CustomElement.WinChanceSetPlayer1, label: 'Player 1 or team 1, the set' },
		{ value: CustomElement.WinChanceSetPlayer2, label: 'Player 2 or team 2, the set' },
	];
</script>

<div class="flex flex-col gap-2">
	{#each items as item (item.value)}
		<SelectOption value={item.value} on:select={select}>{item.label}</SelectOption>
	{/each}
</div>
