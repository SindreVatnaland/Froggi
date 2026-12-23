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
	value={VisibilityOption.SessionPositiveWinRate}
	bind:selected={selectedVisibilityOption[VisibilityOption.SessionPositiveWinRate]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.SessionPositiveNetRating}
	bind:selected={selectedVisibilityOption[VisibilityOption.SessionPositiveNetRating]}
	on:select={select}
/>
