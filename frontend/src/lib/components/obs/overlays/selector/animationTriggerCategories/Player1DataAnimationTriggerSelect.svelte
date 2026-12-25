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
	value={AnimationTrigger.SlippiRankPlayer1ConnectCodeChange}
	selected={selectedOption[AnimationTrigger.SlippiRankPlayer1ConnectCodeChange]}
	{onselect}
/>

<SelectAnimationTriggerOption
	value={AnimationTrigger.SlippiRankPlayer1RatingChange}
	selected={selectedOption[AnimationTrigger.SlippiRankPlayer1RatingChange]}
	{onselect}
/>

<SelectAnimationTriggerOption
	value={AnimationTrigger.SlippiRankPlayer1RankChange}
	selected={selectedOption[AnimationTrigger.SlippiRankPlayer1RankChange]}
	{onselect}
/>
