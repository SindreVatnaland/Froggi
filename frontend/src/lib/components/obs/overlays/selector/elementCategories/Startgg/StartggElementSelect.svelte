<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import { createEventDispatcher } from 'svelte';
	import SelectOption from '../../visibilityCategories/SelectVisibilityOption.svelte';

	const dispatch = createEventDispatcher();
	const select = (event: CustomEvent<CustomElement>) => dispatch('select', event.detail);
</script>

<div class="flex flex-col gap-2">
	<p class="heading">Top players</p>
	<SelectOption value={CustomElement.TournamentStandingsName} description="One line. Its settings make a top 8 or 16 of it" on:select={select}>Name</SelectOption>
	<SelectOption value={CustomElement.TournamentStandingsPlace} description="In the standings" on:select={select}>Place</SelectOption>
	<SelectOption value={CustomElement.TournamentStandingsRecord} description="For example: 7-1" on:select={select}>Sets won and lost</SelectOption>
	<SelectOption value={CustomElement.TournamentStandingsSeed} on:select={select}>Their seed</SelectOption>

	<p class="heading">The set in Froggi</p>
	<SelectOption value={CustomElement.TournamentPlayer1HeadToHead} description="Sets won against each other, before this set" on:select={select}>Head to head</SelectOption>
	<SelectOption value={CustomElement.TournamentPlayer1Seed} on:select={select}>Seed</SelectOption>

	<p class="heading">Their earlier sets</p>
	<SelectOption value={CustomElement.TournamentEarlierSetScore} description="Row 1 is the latest, for example: 3-1" on:select={select}>Score</SelectOption>
	<SelectOption value={CustomElement.TournamentEarlierSetTournament} on:select={select}>Tournament</SelectOption>
	<SelectOption value={CustomElement.TournamentEarlierSetRound} on:select={select}>Round</SelectOption>

	<p class="heading">The tournament</p>
	<SelectOption value={CustomElement.TournamentName} on:select={select}>Name of the tournament</SelectOption>
	<SelectOption value={CustomElement.TournamentEvent} description="For example: Melee Singles" on:select={select}>Event</SelectOption>
	<SelectOption value={CustomElement.TournamentEntrants} on:select={select}>Number of entrants</SelectOption>
</div>
