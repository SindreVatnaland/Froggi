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
	value={VisibilityOption.InGameIsGame1}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGameIsGame1]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.InGameIsGame2}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGameIsGame2]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.InGameIsGame3}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGameIsGame3]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.InGameIsGame4}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGameIsGame4]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.InGameIsGame5}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGameIsGame5]}
	on:select={select}
/>
