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
	value={VisibilityOption.InGamePlayer1Alive}
	selected={selectedVisibilityOption[VisibilityOption.InGamePlayer1Alive]}
	{onselect}
/>
<SelectOption
	description="On the platform after losing a stock"
	value={VisibilityOption.InGamePlayer1EnteringHalo}
	selected={selectedVisibilityOption[VisibilityOption.InGamePlayer1EnteringHalo]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.InGamePlayer1OffStage}
	selected={selectedVisibilityOption[VisibilityOption.InGamePlayer1OffStage]}
	{onselect}
/>
<SelectOption
	description="Left of the middle of the stage"
	value={VisibilityOption.InGamePlayer1LeftSide}
	selected={selectedVisibilityOption[VisibilityOption.InGamePlayer1LeftSide]}
	{onselect}
/>
<SelectOption
	description="Right of the middle of the stage"
	value={VisibilityOption.InGamePlayer1RightSide}
	selected={selectedVisibilityOption[VisibilityOption.InGamePlayer1RightSide]}
	{onselect}
/>
<SelectOption
	description="For a radar in the left corner, for example"
	value={VisibilityOption.InGamePlayer1OffStageLeft}
	selected={selectedVisibilityOption[VisibilityOption.InGamePlayer1OffStageLeft]}
	{onselect}
/>
<SelectOption
	description="For a radar in the right corner, for example"
	value={VisibilityOption.InGamePlayer1OffStageRight}
	selected={selectedVisibilityOption[VisibilityOption.InGamePlayer1OffStageRight]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.InGamePlayer1Stock1}
	selected={selectedVisibilityOption[VisibilityOption.InGamePlayer1Stock1]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.InGamePlayer1Stock2}
	selected={selectedVisibilityOption[VisibilityOption.InGamePlayer1Stock2]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.InGamePlayer1Stock3}
	selected={selectedVisibilityOption[VisibilityOption.InGamePlayer1Stock3]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.InGamePlayer1Stock4}
	selected={selectedVisibilityOption[VisibilityOption.InGamePlayer1Stock4]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.InGamePlayer1Combo}
	selected={selectedVisibilityOption[VisibilityOption.InGamePlayer1Combo]}
	{onselect}
/>
