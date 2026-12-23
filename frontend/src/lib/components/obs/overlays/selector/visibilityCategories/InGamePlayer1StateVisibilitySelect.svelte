<script lang="ts">
	import { createEventDispatcher } from 'svelte';
	import SelectOption from './SelectVisibilityOption.svelte';
	import {
		VisibilityOption,
		type SelectedVisibilityCondition,
	} from '$lib/models/types/animationOption';

	export let selectedVisibilityOption: SelectedVisibilityCondition;
	const dispatch = createEventDispatcher();

	function select(event: CustomEvent<VisibilityOption>) {
		dispatch('select', event.detail);
	}
</script>

<SelectOption
	value={VisibilityOption.InGamePlayer1Alive}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGamePlayer1Alive]}
	on:select={select}
/>
<SelectOption
	description="On the platform after losing a stock"
	value={VisibilityOption.InGamePlayer1EnteringHalo}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGamePlayer1EnteringHalo]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.InGamePlayer1OffStage}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGamePlayer1OffStage]}
	on:select={select}
/>
<SelectOption
	description="Left of the middle of the stage"
	value={VisibilityOption.InGamePlayer1LeftSide}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGamePlayer1LeftSide]}
	on:select={select}
/>
<SelectOption
	description="Right of the middle of the stage"
	value={VisibilityOption.InGamePlayer1RightSide}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGamePlayer1RightSide]}
	on:select={select}
/>
<SelectOption
	description="For a radar in the left corner, for example"
	value={VisibilityOption.InGamePlayer1OffStageLeft}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGamePlayer1OffStageLeft]}
	on:select={select}
/>
<SelectOption
	description="For a radar in the right corner, for example"
	value={VisibilityOption.InGamePlayer1OffStageRight}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGamePlayer1OffStageRight]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.InGamePlayer1Stock1}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGamePlayer1Stock1]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.InGamePlayer1Stock2}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGamePlayer1Stock2]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.InGamePlayer1Stock3}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGamePlayer1Stock3]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.InGamePlayer1Stock4}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGamePlayer1Stock4]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.InGamePlayer1Combo}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGamePlayer1Combo]}
	on:select={select}
/>
