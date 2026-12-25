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
	value={AnimationTrigger.InGamePlayer1Percent}
	selected={selectedOption[AnimationTrigger.InGamePlayer1Percent]}
	{onselect}
/>

<SelectAnimationTriggerOption
	value={AnimationTrigger.InGamePlayer1StockLost}
	selected={selectedOption[AnimationTrigger.InGamePlayer1StockLost]}
	{onselect}
/>

<SelectAnimationTriggerOption
	description="Zelda and Sheik, for example"
	value={AnimationTrigger.InGamePlayer1CharacterChange}
	selected={selectedOption[AnimationTrigger.InGamePlayer1CharacterChange]}
	{onselect}
/>

<SelectAnimationTriggerOption
	value={AnimationTrigger.InGamePlayer1StateChange}
	selected={selectedOption[AnimationTrigger.InGamePlayer1StateChange]}
	{onselect}
/>

<SelectAnimationTriggerOption
	description="A wavedash or a tech, for example"
	value={AnimationTrigger.InGamePlayer1TechniqueChange}
	selected={selectedOption[AnimationTrigger.InGamePlayer1TechniqueChange]}
	{onselect}
/>
