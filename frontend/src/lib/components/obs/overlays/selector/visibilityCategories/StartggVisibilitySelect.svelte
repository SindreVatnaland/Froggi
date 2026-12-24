<script lang="ts">
	import { createEventDispatcher } from 'svelte';
	import SelectOption from './SelectVisibilityOption.svelte';
	import { VisibilityOption, type SelectedVisibilityCondition } from '$lib/models/types/animationOption';

	export let selectedVisibilityOption: SelectedVisibilityCondition;
	const dispatch = createEventDispatcher();
	const select = (event: CustomEvent<VisibilityOption>) => dispatch('select', event.detail);

	const options: [VisibilityOption, string?][] = [
		[VisibilityOption.StartggUpset, 'The lower seed won the set'],
		[VisibilityOption.StartggLowerSeedLeads, 'During the set'],
		[VisibilityOption.StartggPlayedBefore],
		[VisibilityOption.StartggSet, 'From "Start" until you close it'],
		[VisibilityOption.StartggStandings, 'For the box behind them all'],
		[VisibilityOption.StartggRowFilled, 'For the box behind one of them. Set its row under Content'],
		[VisibilityOption.StartggWinner, 'First place is decided'],
	];
</script>

<div class="flex flex-col gap-2">
	{#each options as [value, description] (value)}
		<SelectOption {description} {value} bind:selected={selectedVisibilityOption[value]} on:select={select} />
	{/each}
</div>
