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
	value={VisibilityOption.InGameRunning}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGameRunning]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.InGamePaused}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGamePaused]}
	on:select={select}
/>
<SelectOption
	description="The first fighter off stage went out on the left. On until everyone is back, as in Ultimate. Never on together with the right one."
	value={VisibilityOption.InGameRadarLeft}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGameRadarLeft]}
	on:select={select}
/>
<SelectOption
	description="The first fighter off stage went out on the right. On until everyone is back, as in Ultimate. Never on together with the left one."
	value={VisibilityOption.InGameRadarRight}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGameRadarRight]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.InGameReady}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGameReady]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.InGameGo}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGameGo]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.InGameCountdown}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGameCountdown]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.InGameEnd}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGameEnd]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.InGameTime}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGameTime]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.InGameTie}
	bind:selected={selectedVisibilityOption[VisibilityOption.InGameTie]}
	on:select={select}
/>
