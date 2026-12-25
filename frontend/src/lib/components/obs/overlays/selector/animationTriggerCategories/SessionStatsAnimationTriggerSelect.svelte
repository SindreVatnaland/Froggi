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
	value={AnimationTrigger.SessionWins}
	selected={selectedOption[AnimationTrigger.SessionWins]}
	{onselect}
/>
<SelectAnimationTriggerOption
	value={AnimationTrigger.SessionLosses}
	selected={selectedOption[AnimationTrigger.SessionLosses]}
	{onselect}
/>
<SelectAnimationTriggerOption
	value={AnimationTrigger.SessionGames}
	selected={selectedOption[AnimationTrigger.SessionGames]}
	{onselect}
/>
<SelectAnimationTriggerOption
	value={AnimationTrigger.SessionRating}
	selected={selectedOption[AnimationTrigger.SessionRating]}
	{onselect}
/>
