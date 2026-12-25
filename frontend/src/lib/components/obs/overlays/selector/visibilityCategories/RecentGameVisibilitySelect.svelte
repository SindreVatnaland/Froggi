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
	value={VisibilityOption.PostGameCurrentPlayerWin}
	selected={selectedVisibilityOption[VisibilityOption.PostGameCurrentPlayerWin]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.PostGamePlayer1Win}
	selected={selectedVisibilityOption[VisibilityOption.PostGamePlayer1Win]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.PostGamePlayer2Win}
	selected={selectedVisibilityOption[VisibilityOption.PostGamePlayer2Win]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.PostGamePlayer1Stock1}
	selected={selectedVisibilityOption[VisibilityOption.PostGamePlayer1Stock1]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.PostGamePlayer1Stock2}
	selected={selectedVisibilityOption[VisibilityOption.PostGamePlayer1Stock2]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.PostGamePlayer1Stock3}
	selected={selectedVisibilityOption[VisibilityOption.PostGamePlayer1Stock3]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.PostGamePlayer1Stock4}
	selected={selectedVisibilityOption[VisibilityOption.PostGamePlayer1Stock4]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.PostGamePlayer2Stock1}
	selected={selectedVisibilityOption[VisibilityOption.PostGamePlayer2Stock1]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.PostGamePlayer2Stock2}
	selected={selectedVisibilityOption[VisibilityOption.PostGamePlayer2Stock2]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.PostGamePlayer2Stock3}
	selected={selectedVisibilityOption[VisibilityOption.PostGamePlayer2Stock3]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.PostGamePlayer2Stock4}
	selected={selectedVisibilityOption[VisibilityOption.PostGamePlayer2Stock4]}
	{onselect}
/>
