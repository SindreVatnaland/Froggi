<script lang="ts">
	import { createEventDispatcher } from 'svelte';
	import SelectOption from './SelectVisibilityOption.svelte';
	import type { SelectedVisibilityCondition, VisibilityOption } from '$lib/models/types/animationOption';
	import { CONTROLLER_CHECKS } from '$lib/utils/controllerConditions';
	import { checkLabel } from '$lib/utils/optionLabel';

	export let selectedVisibilityOption: SelectedVisibilityCondition;
	const dispatch = createEventDispatcher();
	const select = (event: CustomEvent<VisibilityOption>) => dispatch('select', event.detail);

	const groups = [['Your controller', 'Current Player'], ["Player 1's controller", 'Player 1'], ["Player 2's controller", 'Player 2']].map(([title, who]) => ({
		title,
		options: Object.keys(CONTROLLER_CHECKS).map((check) => ({ check, value: `${who} Controller ${check}` as VisibilityOption })),
	}));
</script>

<div class="flex flex-col gap-2">
	{#each groups as { title, options } (title)}
		<p class="heading">{title}</p>
		{#each options as { check, value } (value)}
			<SelectOption {value} bind:selected={selectedVisibilityOption[value]} on:select={select}>{checkLabel(check)}</SelectOption>
		{/each}
	{/each}
</div>
