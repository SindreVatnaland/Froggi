<script lang="ts">
	import {
		AnimationTrigger,
		type SelectedAnimationTriggerCondition,
	} from '$lib/models/types/animationOption';
	import SelectAnimationTriggerOption from './SelectAnimationTriggerOption.svelte';

	interface Props {
		selectedOption: SelectedAnimationTriggerCondition;
		onselect: (value: AnimationTrigger) => void;
	}

	let { selectedOption = $bindable(), onselect }: Props = $props();
</script>

<SelectAnimationTriggerOption
	value={AnimationTrigger.InGameCurrentPlayerPercent}
	selected={selectedOption[AnimationTrigger.InGameCurrentPlayerPercent]}
	{onselect}
/>

<SelectAnimationTriggerOption
	value={AnimationTrigger.InGameCurrentPlayerStockLost}
	selected={selectedOption[AnimationTrigger.InGameCurrentPlayerStockLost]}
	{onselect}
/>

<SelectAnimationTriggerOption
	description="Zelda and Sheik, for example"
	value={AnimationTrigger.InGameCurrentPlayerCharacterChange}
	selected={selectedOption[AnimationTrigger.InGameCurrentPlayerCharacterChange]}
	{onselect}
/>

<SelectAnimationTriggerOption
	value={AnimationTrigger.InGameCurrentPlayerStateChange}
	selected={selectedOption[AnimationTrigger.InGameCurrentPlayerStateChange]}
	{onselect}
/>

<SelectAnimationTriggerOption
	description="A wavedash or a tech, for example"
	value={AnimationTrigger.InGameCurrentPlayerTechniqueChange}
	selected={selectedOption[AnimationTrigger.InGameCurrentPlayerTechniqueChange]}
	{onselect}
/>
