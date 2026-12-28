<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import SelectOption from '../../visibilityCategories/SelectVisibilityOption.svelte';

	let { onselect }: { onselect: (value: CustomElement) => void } = $props();
</script>

<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.MatchPlayer1Tag} {onselect}>Tag</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1ConnectCode} {onselect}>Connect code</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1RankIcon} {onselect}>Rank icon</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1RankText} {onselect}>Rank name</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1Rating} {onselect}>Rating</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1Continent} {onselect}>Continent</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1ContinentInitials} {onselect}>Continent, short</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1DailyGlobalPlacement} {onselect}>Global placement</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1DailyRegionalPlacement} {onselect}>Regional placement</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1Wins} {onselect}>Ranked wins</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1WinsPercent} {onselect}>Ranked wins, %</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1Losses} {onselect}>Ranked losses</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1LossesPercent} {onselect}>Ranked losses, %</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1Character1} {onselect}>Most played character, name</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1Character1Percent} {onselect}>Most played character, %</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1Character1Picture} description="Stock icon, portrait or render: Pictures, under Content" {onselect}>Most played character, picture</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1Character2} {onselect}>2nd most played character, name</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1Character2Percent} {onselect}>2nd most played character, %</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1Character2Picture} description="Stock icon, portrait or render: Pictures, under Content" {onselect}>2nd most played character, picture</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1Character3} {onselect}>3rd most played character, name</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1Character3Percent} {onselect}>3rd most played character, %</SelectOption>
	<SelectOption value={CustomElement.SlippiRankPlayer1Character3Picture} description="Stock icon, portrait or render: Pictures, under Content" {onselect}>3rd most played character, picture</SelectOption>
</div>
