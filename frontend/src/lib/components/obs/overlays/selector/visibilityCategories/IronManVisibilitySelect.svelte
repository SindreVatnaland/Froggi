<script lang="ts">
	import { createEventDispatcher } from 'svelte';
	import SelectOption from './SelectVisibilityOption.svelte';
	import { VisibilityOption, type SelectedVisibilityCondition } from '$lib/models/types/animationOption';

	export let selectedVisibilityOption: SelectedVisibilityCondition;
	const dispatch = createEventDispatcher();
	const select = (event: CustomEvent<VisibilityOption>) => dispatch('select', event.detail);

	const options: [VisibilityOption, string?][] = [
		[VisibilityOption.IronManActive, 'Also after someone has won, until you stop it'],
		[VisibilityOption.IronManModeStandard],
		[VisibilityOption.IronManModeFullRoster],
		[VisibilityOption.IronManModeChallenge],
		[VisibilityOption.IronManPlayer1Won],
		[VisibilityOption.IronManPlayer2Won],
		[VisibilityOption.IronManCarryOverPending, 'The winner is losing stocks to start with what they had left'],
	];
</script>

<div class="flex flex-col gap-2">
	{#each options as [value, description] (value)}
		<SelectOption {description} {value} bind:selected={selectedVisibilityOption[value]} on:select={select} />
	{/each}
</div>
