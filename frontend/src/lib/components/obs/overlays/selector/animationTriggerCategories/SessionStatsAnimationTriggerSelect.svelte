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
	value={AnimationTrigger.SessionWins}
	bind:selected={selectedOption[AnimationTrigger.SessionWins]}
	on:select={select}
/>
<SelectAnimationTriggerOption
	value={AnimationTrigger.SessionLosses}
	bind:selected={selectedOption[AnimationTrigger.SessionLosses]}
	on:select={select}
/>
<SelectAnimationTriggerOption
	value={AnimationTrigger.SessionGames}
	bind:selected={selectedOption[AnimationTrigger.SessionGames]}
	on:select={select}
/>
<SelectAnimationTriggerOption
	value={AnimationTrigger.SessionRating}
	bind:selected={selectedOption[AnimationTrigger.SessionRating]}
	on:select={select}
/>
