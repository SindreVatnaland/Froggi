<script lang="ts">
	import { createEventDispatcher } from 'svelte';
	import SelectOption from './SelectVisibilityOption.svelte';
	import {
		VisibilityOption,
		type SelectedVisibilityCondition,
	} from '$lib/models/types/animationOption';

	export let selectedVisibilityOption: SelectedVisibilityCondition;
	const dispatch = createEventDispatcher();

	function select(event: CustomEvent<VisibilityOption>) {
		dispatch('select', event.detail);
	}
</script>

<SelectOption
	description="About 4 seconds after a ranked match"
	value={VisibilityOption.RankStatsBeforeRankUpdated}
	bind:selected={selectedVisibilityOption[VisibilityOption.RankStatsBeforeRankUpdated]}
	on:select={select}
/>
<SelectOption
	description="The last 5 seconds or so"
	value={VisibilityOption.RankStatsAfterRankUpdated}
	bind:selected={selectedVisibilityOption[VisibilityOption.RankStatsAfterRankUpdated]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.RankStatsMatchWon}
	bind:selected={selectedVisibilityOption[VisibilityOption.RankStatsMatchWon]}
	on:select={select}
/>
