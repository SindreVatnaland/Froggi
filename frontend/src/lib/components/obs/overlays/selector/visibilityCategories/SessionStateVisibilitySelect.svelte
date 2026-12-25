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
	value={VisibilityOption.SessionPositiveWinRate}
	selected={selectedVisibilityOption[VisibilityOption.SessionPositiveWinRate]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.SessionPositiveNetRating}
	selected={selectedVisibilityOption[VisibilityOption.SessionPositiveNetRating]}
	{onselect}
/>
