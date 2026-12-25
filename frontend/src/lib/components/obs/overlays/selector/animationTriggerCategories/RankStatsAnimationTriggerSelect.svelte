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
	value={AnimationTrigger.SlippiRankStatsWinsChange}
	selected={selectedOption[AnimationTrigger.SlippiRankStatsWinsChange]}
	{onselect}
/>
<SelectAnimationTriggerOption
	value={AnimationTrigger.SlippiRankStatsLossesChange}
	selected={selectedOption[AnimationTrigger.SlippiRankStatsLossesChange]}
	{onselect}
/>
<SelectAnimationTriggerOption
	value={AnimationTrigger.SlippiRankStatsRankChange}
	selected={selectedOption[AnimationTrigger.SlippiRankStatsRankChange]}
	{onselect}
/>
<SelectAnimationTriggerOption
	value={AnimationTrigger.SlippiRankStatsRatingChange}
	selected={selectedOption[AnimationTrigger.SlippiRankStatsRatingChange]}
	{onselect}
/>

<SelectAnimationTriggerOption
	value={AnimationTrigger.SlippiRankStatsRatingDifferenceChange}
	selected={selectedOption[AnimationTrigger.SlippiRankStatsRatingDifferenceChange]}
	{onselect}
/>
