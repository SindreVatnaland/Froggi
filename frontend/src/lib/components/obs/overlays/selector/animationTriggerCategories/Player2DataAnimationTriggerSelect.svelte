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
	value={AnimationTrigger.SlippiRankPlayer2ConnectCodeChange}
	selected={selectedOption[AnimationTrigger.SlippiRankPlayer2ConnectCodeChange]}
	{onselect}
/>

<SelectAnimationTriggerOption
	value={AnimationTrigger.SlippiRankPlayer2RatingChange}
	selected={selectedOption[AnimationTrigger.SlippiRankPlayer2RatingChange]}
	{onselect}
/>

<SelectAnimationTriggerOption
	value={AnimationTrigger.SlippiRankPlayer2RankChange}
	selected={selectedOption[AnimationTrigger.SlippiRankPlayer2RankChange]}
	{onselect}
/>
