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
	value={VisibilityOption.MatchStatsPlayer1Score1}
	selected={selectedVisibilityOption[VisibilityOption.MatchStatsPlayer1Score1]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.MatchStatsPlayer1Score2}
	selected={selectedVisibilityOption[VisibilityOption.MatchStatsPlayer1Score2]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.MatchStatsPlayer1Score3}
	selected={selectedVisibilityOption[VisibilityOption.MatchStatsPlayer1Score3]}
	{onselect}
/>

<SelectOption
	value={VisibilityOption.MatchStatsPlayer2Score1}
	selected={selectedVisibilityOption[VisibilityOption.MatchStatsPlayer2Score1]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.MatchStatsPlayer2Score2}
	selected={selectedVisibilityOption[VisibilityOption.MatchStatsPlayer2Score2]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.MatchStatsPlayer2Score3}
	selected={selectedVisibilityOption[VisibilityOption.MatchStatsPlayer2Score3]}
	{onselect}
/>

<SelectOption
	value={VisibilityOption.MatchPlayer1WonSet}
	selected={selectedVisibilityOption[VisibilityOption.MatchPlayer1WonSet]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.MatchPlayer2WonSet}
	selected={selectedVisibilityOption[VisibilityOption.MatchPlayer2WonSet]}
	{onselect}
/>
