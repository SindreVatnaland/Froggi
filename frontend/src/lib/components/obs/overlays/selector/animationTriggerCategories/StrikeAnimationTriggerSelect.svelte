<script lang="ts">
	import SelectAnimationTriggerOption from './SelectAnimationTriggerOption.svelte';

	import { AnimationTrigger, type SelectedAnimationTriggerCondition } from '$lib/models/types/animationOption';

	interface Props {
		selectedOption: SelectedAnimationTriggerCondition;
		onselect: (value: AnimationTrigger) => void;
	}

	let { selectedOption = $bindable(), onselect }: Props = $props();
</script>

<div class="flex flex-col gap-2">
	<p class="heading">Striker</p>
	<SelectAnimationTriggerOption
		value={AnimationTrigger.StrikeCurrentStrikerChange}
		selected={selectedOption[AnimationTrigger.StrikeCurrentStrikerChange]}
		{onselect}
	/>

	<p class="heading">Struck stages</p>
	<SelectAnimationTriggerOption
		value={AnimationTrigger.StrikeAnyStageStruck}
		selected={selectedOption[AnimationTrigger.StrikeAnyStageStruck]}
		{onselect}
	/>
	<SelectAnimationTriggerOption
		value={AnimationTrigger.StrikeFoDStruck}
		selected={selectedOption[AnimationTrigger.StrikeFoDStruck]}
		{onselect}
	/>
	<SelectAnimationTriggerOption
		value={AnimationTrigger.StrikeBFStruck}
		selected={selectedOption[AnimationTrigger.StrikeBFStruck]}
		{onselect}
	/>
	<SelectAnimationTriggerOption
		value={AnimationTrigger.StrikeFDStruck}
		selected={selectedOption[AnimationTrigger.StrikeFDStruck]}
		{onselect}
	/>
	<SelectAnimationTriggerOption
		value={AnimationTrigger.StrikeDLStruck}
		selected={selectedOption[AnimationTrigger.StrikeDLStruck]}
		{onselect}
	/>
	<SelectAnimationTriggerOption
		value={AnimationTrigger.StrikeYSStruck}
		selected={selectedOption[AnimationTrigger.StrikeYSStruck]}
		{onselect}
	/>
	<SelectAnimationTriggerOption
		value={AnimationTrigger.StrikePSStruck}
		selected={selectedOption[AnimationTrigger.StrikePSStruck]}
		{onselect}
	/>

	<p class="heading">Rock paper scissors</p>
	<SelectAnimationTriggerOption
		value={AnimationTrigger.StrikePlayer1RpsSelected}
		selected={selectedOption[AnimationTrigger.StrikePlayer1RpsSelected]}
		{onselect}
	/>
	<SelectAnimationTriggerOption
		value={AnimationTrigger.StrikePlayer2RpsSelected}
		selected={selectedOption[AnimationTrigger.StrikePlayer2RpsSelected]}
		{onselect}
	/>
	<SelectAnimationTriggerOption
		value={AnimationTrigger.StrikeEitherRpsSelected}
		selected={selectedOption[AnimationTrigger.StrikeEitherRpsSelected]}
		{onselect}
	/>

	<p class="heading">Character</p>
	<SelectAnimationTriggerOption
		value={AnimationTrigger.StrikePlayer1CharChange}
		selected={selectedOption[AnimationTrigger.StrikePlayer1CharChange]}
		{onselect}
	/>
	<SelectAnimationTriggerOption
		value={AnimationTrigger.StrikePlayer2CharChange}
		selected={selectedOption[AnimationTrigger.StrikePlayer2CharChange]}
		{onselect}
	/>
</div>
