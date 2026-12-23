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
	value={AnimationTrigger.MatchBestOfChange}
	bind:selected={selectedOption[AnimationTrigger.MatchBestOfChange]}
	on:select={select}
/>
<SelectAnimationTriggerOption
	value={AnimationTrigger.MatchGameModeChange}
	bind:selected={selectedOption[AnimationTrigger.MatchGameModeChange]}
	on:select={select}
/>
<SelectAnimationTriggerOption
	value={AnimationTrigger.MatchPlayer1TagChange}
	bind:selected={selectedOption[AnimationTrigger.MatchPlayer1TagChange]}
	on:select={select}
/>

<SelectAnimationTriggerOption
	value={AnimationTrigger.MatchPlayer2TagChange}
	bind:selected={selectedOption[AnimationTrigger.MatchPlayer2TagChange]}
	on:select={select}
/>
<SelectAnimationTriggerOption
	value={AnimationTrigger.SlippiRankPlayer1ConnectCodeChange}
	bind:selected={selectedOption[AnimationTrigger.SlippiRankPlayer1ConnectCodeChange]}
	on:select={select}
/>

<SelectAnimationTriggerOption
	value={AnimationTrigger.SlippiRankPlayer2ConnectCodeChange}
	bind:selected={selectedOption[AnimationTrigger.SlippiRankPlayer2ConnectCodeChange]}
	on:select={select}
/>
<SelectAnimationTriggerOption
	value={AnimationTrigger.MatchPlayer1ScoreChange}
	bind:selected={selectedOption[AnimationTrigger.MatchPlayer1ScoreChange]}
	on:select={select}
/>

<SelectAnimationTriggerOption
	value={AnimationTrigger.MatchPlayer2ScoreChange}
	bind:selected={selectedOption[AnimationTrigger.MatchPlayer2ScoreChange]}
	on:select={select}
/>
