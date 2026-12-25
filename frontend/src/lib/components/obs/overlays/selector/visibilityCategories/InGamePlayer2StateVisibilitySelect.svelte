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
	value={VisibilityOption.InGamePlayer2Alive}
	selected={selectedVisibilityOption[VisibilityOption.InGamePlayer2Alive]}
	{onselect}
/>
<SelectOption
	description="On the platform after losing a stock"
	value={VisibilityOption.InGamePlayer2EnteringHalo}
	selected={selectedVisibilityOption[VisibilityOption.InGamePlayer2EnteringHalo]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.InGamePlayer2OffStage}
	selected={selectedVisibilityOption[VisibilityOption.InGamePlayer2OffStage]}
	{onselect}
/>
<SelectOption
	description="Left of the middle of the stage"
	value={VisibilityOption.InGamePlayer2LeftSide}
	selected={selectedVisibilityOption[VisibilityOption.InGamePlayer2LeftSide]}
	{onselect}
/>
<SelectOption
	description="Right of the middle of the stage"
	value={VisibilityOption.InGamePlayer2RightSide}
	selected={selectedVisibilityOption[VisibilityOption.InGamePlayer2RightSide]}
	{onselect}
/>
<SelectOption
	description="For a radar in the left corner, for example"
	value={VisibilityOption.InGamePlayer2OffStageLeft}
	selected={selectedVisibilityOption[VisibilityOption.InGamePlayer2OffStageLeft]}
	{onselect}
/>
<SelectOption
	description="For a radar in the right corner, for example"
	value={VisibilityOption.InGamePlayer2OffStageRight}
	selected={selectedVisibilityOption[VisibilityOption.InGamePlayer2OffStageRight]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.InGamePlayer2Stock1}
	selected={selectedVisibilityOption[VisibilityOption.InGamePlayer2Stock1]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.InGamePlayer2Stock2}
	selected={selectedVisibilityOption[VisibilityOption.InGamePlayer2Stock2]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.InGamePlayer2Stock3}
	selected={selectedVisibilityOption[VisibilityOption.InGamePlayer2Stock3]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.InGamePlayer2Stock4}
	selected={selectedVisibilityOption[VisibilityOption.InGamePlayer2Stock4]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.InGamePlayer2Combo}
	selected={selectedVisibilityOption[VisibilityOption.InGamePlayer2Combo]}
	{onselect}
/>
