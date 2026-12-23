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
	value={AnimationTrigger.SlippiRankStatsWinsChange}
	bind:selected={selectedOption[AnimationTrigger.SlippiRankStatsWinsChange]}
	on:select={select}
/>
<SelectAnimationTriggerOption
	value={AnimationTrigger.SlippiRankStatsLossesChange}
	bind:selected={selectedOption[AnimationTrigger.SlippiRankStatsLossesChange]}
	on:select={select}
/>
<SelectAnimationTriggerOption
	value={AnimationTrigger.SlippiRankStatsRankChange}
	bind:selected={selectedOption[AnimationTrigger.SlippiRankStatsRankChange]}
	on:select={select}
/>
<SelectAnimationTriggerOption
	value={AnimationTrigger.SlippiRankStatsRatingChange}
	bind:selected={selectedOption[AnimationTrigger.SlippiRankStatsRatingChange]}
	on:select={select}
/>

<SelectAnimationTriggerOption
	value={AnimationTrigger.SlippiRankStatsRatingDifferenceChange}
	bind:selected={selectedOption[AnimationTrigger.SlippiRankStatsRatingDifferenceChange]}
	on:select={select}
/>
