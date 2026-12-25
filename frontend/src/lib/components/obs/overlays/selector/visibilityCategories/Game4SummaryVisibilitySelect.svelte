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
	value={VisibilityOption.PostGame4SummaryCompleted}
	selected={selectedVisibilityOption[VisibilityOption.PostGame4SummaryCompleted]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.PostGame4SummaryCurrentPlayerWin}
	selected={selectedVisibilityOption[VisibilityOption.PostGame4SummaryCurrentPlayerWin]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.PostGame4SummaryPlayer1Win}
	selected={selectedVisibilityOption[VisibilityOption.PostGame4SummaryPlayer1Win]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.PostGame4SummaryPlayer2Win}
	selected={selectedVisibilityOption[VisibilityOption.PostGame4SummaryPlayer2Win]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.PostGame4SummaryPlayer1Stock1}
	selected={selectedVisibilityOption[VisibilityOption.PostGame4SummaryPlayer1Stock1]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.PostGame4SummaryPlayer1Stock2}
	selected={selectedVisibilityOption[VisibilityOption.PostGame4SummaryPlayer1Stock2]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.PostGame4SummaryPlayer1Stock3}
	selected={selectedVisibilityOption[VisibilityOption.PostGame4SummaryPlayer1Stock3]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.PostGame4SummaryPlayer1Stock4}
	selected={selectedVisibilityOption[VisibilityOption.PostGame4SummaryPlayer1Stock4]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.PostGame4SummaryPlayer2Stock1}
	selected={selectedVisibilityOption[VisibilityOption.PostGame4SummaryPlayer2Stock1]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.PostGame4SummaryPlayer2Stock2}
	selected={selectedVisibilityOption[VisibilityOption.PostGame4SummaryPlayer2Stock2]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.PostGame4SummaryPlayer2Stock3}
	selected={selectedVisibilityOption[VisibilityOption.PostGame4SummaryPlayer2Stock3]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.PostGame4SummaryPlayer2Stock4}
	selected={selectedVisibilityOption[VisibilityOption.PostGame4SummaryPlayer2Stock4]}
	{onselect}
/>
