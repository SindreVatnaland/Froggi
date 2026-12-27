<script lang="ts">
	import SelectOption from './SelectVisibilityOption.svelte';
	import {
		VisibilityOption,
		type SelectedVisibilityCondition,
	} from '$lib/models/types/animationOption';

	interface Props {
		selectedVisibilityOption: SelectedVisibilityCondition;
		onselect: (value: VisibilityOption) => void;
	}

	let { selectedVisibilityOption = $bindable(), onselect }: Props = $props();
</script>

<SelectOption
	description="For the box and the words beside it"
	value={VisibilityOption.RankPredictionKnown}
	selected={selectedVisibilityOption[VisibilityOption.RankPredictionKnown]}
	{onselect}
/>

<SelectOption
	value={VisibilityOption.RankPredictionIsPromotionGame}
	selected={selectedVisibilityOption[VisibilityOption.RankPredictionIsPromotionGame]}
	{onselect}
/>

<SelectOption
	value={VisibilityOption.RankPredictionIsDemotionGame}
	selected={selectedVisibilityOption[VisibilityOption.RankPredictionIsDemotionGame]}
	{onselect}
/>
