<script lang="ts">
	import { createEventDispatcher } from 'svelte';
	import {
		AnimationTrigger,
		type SelectedAnimationTriggerCondition,
	} from '$lib/models/types/animationOption';
	import SelectAnimationTriggerOption from './SelectAnimationTriggerOption.svelte';

	export let selectedOption: SelectedAnimationTriggerCondition;
	const dispatch = createEventDispatcher();

	function select(event: CustomEvent<AnimationTrigger>) {
		dispatch('select', event.detail);
	}
</script>

<SelectAnimationTriggerOption
	value={AnimationTrigger.InGameCurrentPlayerPercent}
	bind:selected={selectedOption[AnimationTrigger.InGameCurrentPlayerPercent]}
	on:select={select}
/>

<SelectAnimationTriggerOption
	value={AnimationTrigger.InGameCurrentPlayerStockLost}
	bind:selected={selectedOption[AnimationTrigger.InGameCurrentPlayerStockLost]}
	on:select={select}
/>

<SelectAnimationTriggerOption
	description="Zelda and Sheik, for example"
	value={AnimationTrigger.InGameCurrentPlayerCharacterChange}
	bind:selected={selectedOption[AnimationTrigger.InGameCurrentPlayerCharacterChange]}
	on:select={select}
/>

<SelectAnimationTriggerOption
	value={AnimationTrigger.InGameCurrentPlayerStateChange}
	bind:selected={selectedOption[AnimationTrigger.InGameCurrentPlayerStateChange]}
	on:select={select}
/>

<SelectAnimationTriggerOption
	description="A wavedash or a tech, for example"
	value={AnimationTrigger.InGameCurrentPlayerTechniqueChange}
	bind:selected={selectedOption[AnimationTrigger.InGameCurrentPlayerTechniqueChange]}
	on:select={select}
/>
