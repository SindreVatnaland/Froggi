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
	<SelectOption value={CustomElement.MatchPlayer1Tag} on:select={select}>Tag</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1ConnectCode} on:select={select}>Connect code</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1RankIcon} on:select={select}>Rank icon</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1RankText} on:select={select}>Rank name</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1Rating} on:select={select}>Rating</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1Continent} on:select={select}>Continent</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1ContinentInitials} on:select={select}>Continent, short</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1DailyGlobalPlacement} on:select={select}>Global placement</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1DailyRegionalPlacement} on:select={select}>Regional placement</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1Wins} on:select={select}>Ranked wins</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1WinsPercent} on:select={select}>Ranked wins, %</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1Losses} on:select={select}>Ranked losses</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1LossesPercent} on:select={select}>Ranked losses, %</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1Character1} on:select={select}>Most played character, name</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1Character1Percent} on:select={select}>Most played character, %</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1Character1Icon} on:select={select}>Most played character, icon</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1Character2} on:select={select}>2nd most played character, name</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1Character2Percent} on:select={select}>2nd most played character, %</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1Character2Icon} on:select={select}>2nd most played character, icon</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1Character3} on:select={select}>3rd most played character, name</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1Character3Percent} on:select={select}>3rd most played character, %</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1Character3Icon} on:select={select}>3rd most played character, icon</SelectOption>
</div>
