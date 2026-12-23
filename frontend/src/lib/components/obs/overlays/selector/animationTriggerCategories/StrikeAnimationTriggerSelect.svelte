<script lang="ts">
	import { createEventDispatcher } from 'svelte';
	import SelectAnimationTriggerOption from './SelectAnimationTriggerOption.svelte';

	import { AnimationTrigger, type SelectedAnimationTriggerCondition } from '$lib/models/types/animationOption';

	export let selectedOption: SelectedAnimationTriggerCondition;
	const dispatch = createEventDispatcher();

	function select(event: CustomEvent<AnimationTrigger>) {
		dispatch('select', event.detail);
	}
</script>

<div class="flex flex-col gap-2">
	<p class="heading">Striker</p>
	<SelectAnimationTriggerOption
		value={AnimationTrigger.StrikeCurrentStrikerChange}
		bind:selected={selectedOption[AnimationTrigger.StrikeCurrentStrikerChange]}
		on:select={select}
	/>

	<p class="heading">Struck stages</p>
	<SelectAnimationTriggerOption
		value={AnimationTrigger.StrikeAnyStageStruck}
		bind:selected={selectedOption[AnimationTrigger.StrikeAnyStageStruck]}
		on:select={select}
	/>
	<SelectAnimationTriggerOption
		value={AnimationTrigger.StrikeFoDStruck}
		bind:selected={selectedOption[AnimationTrigger.StrikeFoDStruck]}
		on:select={select}
	/>
	<SelectAnimationTriggerOption
		value={AnimationTrigger.StrikeBFStruck}
		bind:selected={selectedOption[AnimationTrigger.StrikeBFStruck]}
		on:select={select}
	/>
	<SelectAnimationTriggerOption
		value={AnimationTrigger.StrikeFDStruck}
		bind:selected={selectedOption[AnimationTrigger.StrikeFDStruck]}
		on:select={select}
	/>
	<SelectAnimationTriggerOption
		value={AnimationTrigger.StrikeDLStruck}
		bind:selected={selectedOption[AnimationTrigger.StrikeDLStruck]}
		on:select={select}
	/>
	<SelectAnimationTriggerOption
		value={AnimationTrigger.StrikeYSStruck}
		bind:selected={selectedOption[AnimationTrigger.StrikeYSStruck]}
		on:select={select}
	/>
	<SelectAnimationTriggerOption
		value={AnimationTrigger.StrikePSStruck}
		bind:selected={selectedOption[AnimationTrigger.StrikePSStruck]}
		on:select={select}
	/>

	<p class="heading">Rock paper scissors</p>
	<SelectAnimationTriggerOption
		value={AnimationTrigger.StrikePlayer1RpsSelected}
		bind:selected={selectedOption[AnimationTrigger.StrikePlayer1RpsSelected]}
		on:select={select}
	/>
	<SelectAnimationTriggerOption
		value={AnimationTrigger.StrikePlayer2RpsSelected}
		bind:selected={selectedOption[AnimationTrigger.StrikePlayer2RpsSelected]}
		on:select={select}
	/>
	<SelectAnimationTriggerOption
		value={AnimationTrigger.StrikeEitherRpsSelected}
		bind:selected={selectedOption[AnimationTrigger.StrikeEitherRpsSelected]}
		on:select={select}
	/>

	<p class="heading">Character</p>
	<SelectAnimationTriggerOption
		value={AnimationTrigger.StrikePlayer1CharChange}
		bind:selected={selectedOption[AnimationTrigger.StrikePlayer1CharChange]}
		on:select={select}
	/>
	<SelectAnimationTriggerOption
		value={AnimationTrigger.StrikePlayer2CharChange}
		bind:selected={selectedOption[AnimationTrigger.StrikePlayer2CharChange]}
		on:select={select}
	/>
</div>
