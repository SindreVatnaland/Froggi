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
	value={VisibilityOption.InGameIsGame1}
	selected={selectedVisibilityOption[VisibilityOption.InGameIsGame1]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.InGameIsGame2}
	selected={selectedVisibilityOption[VisibilityOption.InGameIsGame2]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.InGameIsGame3}
	selected={selectedVisibilityOption[VisibilityOption.InGameIsGame3]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.InGameIsGame4}
	selected={selectedVisibilityOption[VisibilityOption.InGameIsGame4]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.InGameIsGame5}
	selected={selectedVisibilityOption[VisibilityOption.InGameIsGame5]}
	{onselect}
/>
