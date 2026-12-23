<script lang="ts">
	import { createEventDispatcher } from 'svelte';
	import SelectOption from './SelectVisibilityOption.svelte';
	import type { SelectedVisibilityCondition, VisibilityOption } from '$lib/models/types/animationOption';
	import { DOUBLES_CONDITION_GROUPS } from '$lib/utils/doublesConditions';

	// The conditions of "Player 1" and "Player 2" are the first player of team 1 and team 2.
	export let selectedVisibilityOption: SelectedVisibilityCondition;
	const dispatch = createEventDispatcher();
	const select = (event: CustomEvent<VisibilityOption>) => dispatch('select', event.detail);
</script>

<div class="flex flex-col gap-2">
	{#each DOUBLES_CONDITION_GROUPS as { title, options } (title)}
		<p class="heading">{title}</p>
		{#each options as value (value)}
			<SelectOption {value} bind:selected={selectedVisibilityOption[value]} on:select={select} />
		{/each}
	{/each}
</div>
