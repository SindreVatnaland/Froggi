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
	value={AnimationTrigger.InGamePlayer2Percent}
	bind:selected={selectedOption[AnimationTrigger.InGamePlayer2Percent]}
	on:select={select}
/>

<SelectAnimationTriggerOption
	value={AnimationTrigger.InGamePlayer2StockLost}
	bind:selected={selectedOption[AnimationTrigger.InGamePlayer2StockLost]}
	on:select={select}
/>

<SelectAnimationTriggerOption
	description="Zelda and Sheik, for example"
	value={AnimationTrigger.InGamePlayer2CharacterChange}
	bind:selected={selectedOption[AnimationTrigger.InGamePlayer2CharacterChange]}
	on:select={select}
/>

<SelectAnimationTriggerOption
	value={AnimationTrigger.InGamePlayer2StateChange}
	bind:selected={selectedOption[AnimationTrigger.InGamePlayer2StateChange]}
	on:select={select}
/>

<SelectAnimationTriggerOption
	description="A wavedash or a tech, for example"
	value={AnimationTrigger.InGamePlayer2TechniqueChange}
	bind:selected={selectedOption[AnimationTrigger.InGamePlayer2TechniqueChange]}
	on:select={select}
/>
