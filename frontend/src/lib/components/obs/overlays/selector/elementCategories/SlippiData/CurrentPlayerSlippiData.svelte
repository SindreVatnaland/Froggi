<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import { createEventDispatcher } from 'svelte';
	import SelectOption from '../../visibilityCategories/SelectVisibilityOption.svelte';

	const dispatch = createEventDispatcher();

	function select(customElement: CustomEvent<CustomElement>) {
		dispatch('select', customElement.detail);
	}
</script>

<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerTag} on:select={select}>Tag</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerConnectCode} on:select={select}>Connect code</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerRankIcon} on:select={select}>Rank icon</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerRankText} on:select={select}>Rank name</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerRating} on:select={select}>Rating</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerContinent} on:select={select}>Continent</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerContinentInitials} on:select={select}>Continent, short</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerDailyGlobalPlacement} on:select={select}>Global placement</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerDailyRegionalPlacement} on:select={select}>Regional placement</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerWins} on:select={select}>Ranked wins</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerWinsPercent} on:select={select}>Ranked wins, %</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerLosses} on:select={select}>Ranked losses</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerLossesPercent} on:select={select}>Ranked losses, %</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerCharacter1} on:select={select}>Most played character, name</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerCharacter1Percent} on:select={select}>Most played character, %</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerCharacter1Icon} on:select={select}>Most played character, icon</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerCharacter2} on:select={select}>2nd most played character, name</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerCharacter2Percent} on:select={select}>2nd most played character, %</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerCharacter2Icon} on:select={select}>2nd most played character, icon</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerCharacter3} on:select={select}>3rd most played character, name</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerCharacter3Percent} on:select={select}>3rd most played character, %</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerCharacter3Icon} on:select={select}>3rd most played character, icon</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerRatingGraph} description="A line across all seasons" on:select={select}>Rating history</SelectOption>
</div>
