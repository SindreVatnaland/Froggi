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
	value={VisibilityOption.MatchStatsPlayer1Score1}
	bind:selected={selectedVisibilityOption[VisibilityOption.MatchStatsPlayer1Score1]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.MatchStatsPlayer1Score2}
	bind:selected={selectedVisibilityOption[VisibilityOption.MatchStatsPlayer1Score2]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.MatchStatsPlayer1Score3}
	bind:selected={selectedVisibilityOption[VisibilityOption.MatchStatsPlayer1Score3]}
	on:select={select}
/>

<SelectOption
	value={VisibilityOption.MatchStatsPlayer2Score1}
	bind:selected={selectedVisibilityOption[VisibilityOption.MatchStatsPlayer2Score1]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.MatchStatsPlayer2Score2}
	bind:selected={selectedVisibilityOption[VisibilityOption.MatchStatsPlayer2Score2]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.MatchStatsPlayer2Score3}
	bind:selected={selectedVisibilityOption[VisibilityOption.MatchStatsPlayer2Score3]}
	on:select={select}
/>

<SelectOption
	value={VisibilityOption.MatchPlayer1WonSet}
	bind:selected={selectedVisibilityOption[VisibilityOption.MatchPlayer1WonSet]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.MatchPlayer2WonSet}
	bind:selected={selectedVisibilityOption[VisibilityOption.MatchPlayer2WonSet]}
	on:select={select}
/>
