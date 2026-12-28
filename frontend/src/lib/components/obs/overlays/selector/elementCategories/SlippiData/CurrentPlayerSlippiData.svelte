<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import SelectOption from '../../visibilityCategories/SelectVisibilityOption.svelte';

	let { onselect }: { onselect: (value: CustomElement) => void } = $props();
</script>

<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerTag} {onselect}>Tag</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerConnectCode} {onselect}>Connect code</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerRankIcon} {onselect}>Rank icon</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerRankText} {onselect}>Rank name</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerRating} {onselect}>Rating</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerContinent} {onselect}>Continent</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerContinentInitials} {onselect}>Continent, short</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerDailyGlobalPlacement} {onselect}>Global placement</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerDailyRegionalPlacement} {onselect}>Regional placement</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerWins} {onselect}>Ranked wins</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerWinsPercent} {onselect}>Ranked wins, %</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerLosses} {onselect}>Ranked losses</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerLossesPercent} {onselect}>Ranked losses, %</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerCharacter1} {onselect}>Most played character, name</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerCharacter1Percent} {onselect}>Most played character, %</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerCharacter1Picture} description="Stock icon, portrait or render: Pictures, under Content" {onselect}>Most played character, picture</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerCharacter2} {onselect}>2nd most played character, name</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerCharacter2Percent} {onselect}>2nd most played character, %</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerCharacter2Picture} description="Stock icon, portrait or render: Pictures, under Content" {onselect}>2nd most played character, picture</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerCharacter3} {onselect}>3rd most played character, name</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerCharacter3Percent} {onselect}>3rd most played character, %</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerCharacter3Picture} description="Stock icon, portrait or render: Pictures, under Content" {onselect}>3rd most played character, picture</SelectOption>
	<SelectOption value={CustomElement.SlippiRankCurrentPlayerRatingGraph} description="A line across all seasons" {onselect}>Rating history</SelectOption>
</div>
