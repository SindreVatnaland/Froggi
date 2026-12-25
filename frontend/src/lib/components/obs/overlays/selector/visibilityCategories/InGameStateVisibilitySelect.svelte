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
	value={VisibilityOption.InGameRunning}
	selected={selectedVisibilityOption[VisibilityOption.InGameRunning]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.InGamePaused}
	selected={selectedVisibilityOption[VisibilityOption.InGamePaused]}
	{onselect}
/>
<SelectOption
	description="The first fighter off stage went out on the left. On until everyone is back, as in Ultimate. Never on together with the right one."
	value={VisibilityOption.InGameRadarLeft}
	selected={selectedVisibilityOption[VisibilityOption.InGameRadarLeft]}
	{onselect}
/>
<SelectOption
	description="The first fighter off stage went out on the right. On until everyone is back, as in Ultimate. Never on together with the left one."
	value={VisibilityOption.InGameRadarRight}
	selected={selectedVisibilityOption[VisibilityOption.InGameRadarRight]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.InGameReady}
	selected={selectedVisibilityOption[VisibilityOption.InGameReady]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.InGameGo}
	selected={selectedVisibilityOption[VisibilityOption.InGameGo]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.InGameCountdown}
	selected={selectedVisibilityOption[VisibilityOption.InGameCountdown]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.InGameEnd}
	selected={selectedVisibilityOption[VisibilityOption.InGameEnd]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.InGameTime}
	selected={selectedVisibilityOption[VisibilityOption.InGameTime]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.InGameTie}
	selected={selectedVisibilityOption[VisibilityOption.InGameTie]}
	{onselect}
/>
