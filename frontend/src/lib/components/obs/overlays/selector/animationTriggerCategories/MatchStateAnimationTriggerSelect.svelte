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
	value={AnimationTrigger.MatchBestOfChange}
	selected={selectedOption[AnimationTrigger.MatchBestOfChange]}
	{onselect}
/>
<SelectAnimationTriggerOption
	value={AnimationTrigger.MatchGameModeChange}
	selected={selectedOption[AnimationTrigger.MatchGameModeChange]}
	{onselect}
/>
<SelectAnimationTriggerOption
	value={AnimationTrigger.MatchPlayer1TagChange}
	selected={selectedOption[AnimationTrigger.MatchPlayer1TagChange]}
	{onselect}
/>

<SelectAnimationTriggerOption
	value={AnimationTrigger.MatchPlayer2TagChange}
	selected={selectedOption[AnimationTrigger.MatchPlayer2TagChange]}
	{onselect}
/>
<SelectAnimationTriggerOption
	value={AnimationTrigger.SlippiRankPlayer1ConnectCodeChange}
	selected={selectedOption[AnimationTrigger.SlippiRankPlayer1ConnectCodeChange]}
	{onselect}
/>

<SelectAnimationTriggerOption
	value={AnimationTrigger.SlippiRankPlayer2ConnectCodeChange}
	selected={selectedOption[AnimationTrigger.SlippiRankPlayer2ConnectCodeChange]}
	{onselect}
/>
<SelectAnimationTriggerOption
	value={AnimationTrigger.MatchPlayer1ScoreChange}
	selected={selectedOption[AnimationTrigger.MatchPlayer1ScoreChange]}
	{onselect}
/>

<SelectAnimationTriggerOption
	value={AnimationTrigger.MatchPlayer2ScoreChange}
	selected={selectedOption[AnimationTrigger.MatchPlayer2ScoreChange]}
	{onselect}
/>
