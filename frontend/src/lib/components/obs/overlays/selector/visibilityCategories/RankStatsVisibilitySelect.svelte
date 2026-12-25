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
	description="About 4 seconds after a ranked match"
	value={VisibilityOption.RankStatsBeforeRankUpdated}
	selected={selectedVisibilityOption[VisibilityOption.RankStatsBeforeRankUpdated]}
	{onselect}
/>
<SelectOption
	description="The last 5 seconds or so"
	value={VisibilityOption.RankStatsAfterRankUpdated}
	selected={selectedVisibilityOption[VisibilityOption.RankStatsAfterRankUpdated]}
	{onselect}
/>
<SelectOption
	value={VisibilityOption.RankStatsMatchWon}
	selected={selectedVisibilityOption[VisibilityOption.RankStatsMatchWon]}
	{onselect}
/>
