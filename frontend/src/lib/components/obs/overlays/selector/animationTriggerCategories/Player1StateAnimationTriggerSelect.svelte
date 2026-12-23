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
	value={AnimationTrigger.InGamePlayer1Percent}
	bind:selected={selectedOption[AnimationTrigger.InGamePlayer1Percent]}
	on:select={select}
/>

<SelectAnimationTriggerOption
	value={AnimationTrigger.InGamePlayer1StockLost}
	bind:selected={selectedOption[AnimationTrigger.InGamePlayer1StockLost]}
	on:select={select}
/>

<SelectAnimationTriggerOption
	description="Zelda and Sheik, for example"
	value={AnimationTrigger.InGamePlayer1CharacterChange}
	bind:selected={selectedOption[AnimationTrigger.InGamePlayer1CharacterChange]}
	on:select={select}
/>

<SelectAnimationTriggerOption
	value={AnimationTrigger.InGamePlayer1StateChange}
	bind:selected={selectedOption[AnimationTrigger.InGamePlayer1StateChange]}
	on:select={select}
/>

<SelectAnimationTriggerOption
	description="A wavedash or a tech, for example"
	value={AnimationTrigger.InGamePlayer1TechniqueChange}
	bind:selected={selectedOption[AnimationTrigger.InGamePlayer1TechniqueChange]}
	on:select={select}
/>
