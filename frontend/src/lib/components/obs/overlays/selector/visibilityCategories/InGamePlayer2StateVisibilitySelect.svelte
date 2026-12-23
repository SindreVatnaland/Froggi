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
	value={VisibilityOption.InGamePlayer2Alive}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGamePlayer2Alive]}
	on:select={select}
/>
<SelectOption
	description="On the platform after losing a stock"
	value={VisibilityOption.InGamePlayer2EnteringHalo}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGamePlayer2EnteringHalo]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.InGamePlayer2OffStage}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGamePlayer2OffStage]}
	on:select={select}
/>
<SelectOption
	description="Left of the middle of the stage"
	value={VisibilityOption.InGamePlayer2LeftSide}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGamePlayer2LeftSide]}
	on:select={select}
/>
<SelectOption
	description="Right of the middle of the stage"
	value={VisibilityOption.InGamePlayer2RightSide}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGamePlayer2RightSide]}
	on:select={select}
/>
<SelectOption
	description="For a radar in the left corner, for example"
	value={VisibilityOption.InGamePlayer2OffStageLeft}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGamePlayer2OffStageLeft]}
	on:select={select}
/>
<SelectOption
	description="For a radar in the right corner, for example"
	value={VisibilityOption.InGamePlayer2OffStageRight}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGamePlayer2OffStageRight]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.InGamePlayer2Stock1}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGamePlayer2Stock1]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.InGamePlayer2Stock2}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGamePlayer2Stock2]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.InGamePlayer2Stock3}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGamePlayer2Stock3]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.InGamePlayer2Stock4}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGamePlayer2Stock4]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.InGamePlayer2Combo}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGamePlayer2Combo]}
	on:select={select}
/>
