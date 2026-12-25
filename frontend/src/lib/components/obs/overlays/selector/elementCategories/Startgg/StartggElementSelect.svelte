<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import SelectOption from '../../visibilityCategories/SelectVisibilityOption.svelte';

	let { onselect }: { onselect: (value: CustomElement) => void } = $props();
</script>

<div class="flex flex-col gap-2">
	<p class="heading">Top players</p>
	<SelectOption value={CustomElement.TournamentStandingsName} description="One line. Its settings make a top 8 or 16 of it" {onselect}>Name</SelectOption>
	<SelectOption value={CustomElement.TournamentStandingsPlace} description="In the standings" {onselect}>Place</SelectOption>
	<SelectOption value={CustomElement.TournamentStandingsRecord} description="For example: 7-1" {onselect}>Sets won and lost</SelectOption>
	<SelectOption value={CustomElement.TournamentStandingsSeed} {onselect}>Their seed</SelectOption>

	<p class="heading">The set in Froggi</p>
	<SelectOption value={CustomElement.TournamentPlayer1HeadToHead} description="Sets won against each other, before this set" {onselect}>Head to head</SelectOption>
	<SelectOption value={CustomElement.TournamentPlayer1Seed} {onselect}>Seed</SelectOption>

	<p class="heading">Their earlier sets</p>
	<SelectOption value={CustomElement.TournamentEarlierSetScore} description="Row 1 is the latest, for example: 3-1" {onselect}>Score</SelectOption>
	<SelectOption value={CustomElement.TournamentEarlierSetTournament} {onselect}>Tournament</SelectOption>
	<SelectOption value={CustomElement.TournamentEarlierSetRound} {onselect}>Round</SelectOption>

	<p class="heading">The tournament</p>
	<SelectOption value={CustomElement.TournamentName} {onselect}>Name of the tournament</SelectOption>
	<SelectOption value={CustomElement.TournamentEvent} description="For example: Melee Singles" {onselect}>Event</SelectOption>
	<SelectOption value={CustomElement.TournamentEntrants} {onselect}>Number of entrants</SelectOption>
</div>
