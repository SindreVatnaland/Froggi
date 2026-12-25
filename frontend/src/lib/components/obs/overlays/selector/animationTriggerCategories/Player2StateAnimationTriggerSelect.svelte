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
	value={AnimationTrigger.InGamePlayer2Percent}
	selected={selectedOption[AnimationTrigger.InGamePlayer2Percent]}
	{onselect}
/>

<SelectAnimationTriggerOption
	value={AnimationTrigger.InGamePlayer2StockLost}
	selected={selectedOption[AnimationTrigger.InGamePlayer2StockLost]}
	{onselect}
/>

<SelectAnimationTriggerOption
	description="Zelda and Sheik, for example"
	value={AnimationTrigger.InGamePlayer2CharacterChange}
	selected={selectedOption[AnimationTrigger.InGamePlayer2CharacterChange]}
	{onselect}
/>

<SelectAnimationTriggerOption
	value={AnimationTrigger.InGamePlayer2StateChange}
	selected={selectedOption[AnimationTrigger.InGamePlayer2StateChange]}
	{onselect}
/>

<SelectAnimationTriggerOption
	description="A wavedash or a tech, for example"
	value={AnimationTrigger.InGamePlayer2TechniqueChange}
	selected={selectedOption[AnimationTrigger.InGamePlayer2TechniqueChange]}
	{onselect}
/>
