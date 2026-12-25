<script lang="ts">
	import { CHARACTERS } from '$lib/models/constants/characterData';
	import { CustomElement } from '$lib/models/constants/customElement';
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import type { CurrentPlayer } from '$lib/models/types/slippiData';
	import { currentPlayer } from '$lib/utils/store.svelte';
	import PlayerRankIcon from '../../element/PlayerRankIcon.svelte';
	import RankedCharacterIcon from '../../element/RankedCharacterIcon.svelte';
	import TextElement from '../../element/TextElement.svelte';
	import RankGraph from '../../element/RankGraph.svelte';

	interface Props {
		dataItem: GridContentItem;
		defaultPreview: boolean;
		style: GridContentItemStyle;
		player: CurrentPlayer;
	}

	let {
		dataItem,
		defaultPreview,
		style,
		player
	}: Props = $props();
</script>

{#if dataItem?.elementId === CustomElement.SlippiRankCurrentPlayerTag}
	<TextElement {style} {dataItem}>
		{defaultPreview
			? `Current Player`
			: $currentPlayer?.rank?.current?.displayName
			? $currentPlayer?.rank?.current?.displayName
			: 'Current Player'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.SlippiRankCurrentPlayerConnectCode}
	<TextElement {style} {dataItem}>
		{defaultPreview
			? `ABCDEF#0`
			: $currentPlayer?.rank?.current?.connectCode
			? $currentPlayer?.rank?.current?.connectCode
			: ''}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.SlippiRankCurrentPlayerRankIcon}
	<PlayerRankIcon
		{dataItem}
		{style}
		rank={$currentPlayer?.rank?.current?.rank?.toUpperCase()}
		preview={defaultPreview}
		fallbackIcon="GOLD 2"
	/>
{:else if dataItem?.elementId === CustomElement.SlippiRankCurrentPlayerRankText}
	<TextElement {style} {dataItem}>
		{defaultPreview
			? `GOLD 2`
			: player.rank?.current?.rank
			? player.rank?.current?.rank
			: 'Unranked'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.SlippiRankCurrentPlayerRating}
	<TextElement {style} {dataItem}>
		{defaultPreview
			? `1429.3`
			: player.rank?.current?.rating.toFixed(1)
			? player.rank?.current?.rating.toFixed(1)
			: '-'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.SlippiRankCurrentPlayerContinent}
	<TextElement {style} {dataItem}>
		{defaultPreview
			? `North America`
			: $currentPlayer?.rank?.current?.continent
			? $currentPlayer?.rank?.current?.continent
			: 'N/A'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.SlippiRankCurrentPlayerContinentInitials}
	<TextElement {style} {dataItem}>
		{defaultPreview
			? `NA`
			: $currentPlayer?.rank?.current?.continentInitials
			? $currentPlayer?.rank?.current?.continentInitials
			: 'N/A'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.SlippiRankCurrentPlayerDailyGlobalPlacement}
	<TextElement {style} {dataItem}>
		{defaultPreview
			? `270`
			: $currentPlayer?.rank?.current?.dailyGlobalPlacement
			? $currentPlayer?.rank?.current?.dailyGlobalPlacement
			: 'N/A'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.SlippiRankCurrentPlayerDailyRegionalPlacement}
	<TextElement {style} {dataItem}>
		{defaultPreview
			? `138`
			: $currentPlayer?.rank?.current?.dailyRegionalPlacement
			? $currentPlayer?.rank?.current?.dailyRegionalPlacement
			: 'N/A'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.SlippiRankCurrentPlayerWins}
	<TextElement {style} {dataItem}>
		{defaultPreview ? `50` : player.rank?.current?.wins ? player.rank?.current?.wins : 0}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.SlippiRankCurrentPlayerWinsPercent}
	<TextElement {style} {dataItem}>
		{defaultPreview
			? `66.7%`
			: player?.rank?.current?.winsPercent
			? `${player?.rank?.current?.winsPercent}%`
			: ''}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.SlippiRankCurrentPlayerLosses}
	<TextElement {style} {dataItem}>
		{defaultPreview ? `25` : player?.rank?.current?.losses ? player?.rank?.current?.losses : 0}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.SlippiRankCurrentPlayerLossesPercent}
	<TextElement {style} {dataItem}>
		{defaultPreview
			? `33.3%`
			: player?.rank?.current?.lossesPercent
			? `${player?.rank?.current?.lossesPercent}%`
			: ''}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.SlippiRankCurrentPlayerCharacter1}
	<TextElement {style} {dataItem}>
		{defaultPreview
			? `Fox`
			: $currentPlayer?.rank?.current?.characters.at(0)?.characterName ?? ''}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.SlippiRankCurrentPlayerCharacter1Percent}
	<TextElement {style} {dataItem}>
		{defaultPreview
			? `74.3%`
			: $currentPlayer?.rank?.current?.characters.at(0)?.gameCountPercent
			? `${$currentPlayer?.rank?.current?.characters.at(0)?.gameCountPercent}%`
			: ''}%
	</TextElement>
{:else if dataItem?.elementId === CustomElement.SlippiRankCurrentPlayerCharacter1Icon}
	<RankedCharacterIcon
		{dataItem}
		{style}
		player={$currentPlayer}
		preview={defaultPreview}
		characterNumber={0}
		defaultPreviewId={Number(CHARACTERS['fox'])}
	/>
{:else if dataItem?.elementId === CustomElement.SlippiRankCurrentPlayerCharacter2}
	<TextElement {style} {dataItem}>
		{defaultPreview
			? `Ganondorf`
			: $currentPlayer?.rank?.current?.characters.at(1)?.characterName ?? ''}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.SlippiRankCurrentPlayerCharacter2Percent}
	<TextElement {style} {dataItem}>
		{defaultPreview
			? `18.3%`
			: $currentPlayer?.rank?.current?.characters.at(1)?.gameCountPercent
			? `${$currentPlayer?.rank?.current?.characters.at(1)?.gameCountPercent}%`
			: ''}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.SlippiRankCurrentPlayerCharacter2Icon}
	<RankedCharacterIcon
		{dataItem}
		{style}
		player={$currentPlayer}
		preview={defaultPreview}
		characterNumber={1}
		defaultPreviewId={Number(CHARACTERS['ganondorf'])}
	/>
{:else if dataItem?.elementId === CustomElement.SlippiRankCurrentPlayerCharacter3}
	<TextElement {style} {dataItem}>
		{defaultPreview
			? `Falco`
			: $currentPlayer?.rank?.current?.characters.at(2)?.characterName ?? ''}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.SlippiRankCurrentPlayerCharacter3Percent}
	<TextElement {style} {dataItem}>
		{defaultPreview
			? `7.4%`
			: $currentPlayer?.rank?.current?.characters.at(2)?.gameCountPercent
			? `${$currentPlayer?.rank?.current?.characters.at(2)?.gameCountPercent}%`
			: ''}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.SlippiRankCurrentPlayerCharacter3Icon}
	<RankedCharacterIcon
		{dataItem}
		{style}
		player={$currentPlayer}
		preview={defaultPreview}
		characterNumber={2}
		defaultPreviewId={Number(CHARACTERS['falco'])}
	/>
{:else if dataItem?.elementId === CustomElement.SlippiRankCurrentPlayerRatingGraph}
	{@const seasons = $currentPlayer?.rank?.current?.seasons ?? []}
	{@const pts = seasons.map(s => s.ratingOrdinal).filter(r => r > 0)}
	{@const hasGames = ($currentPlayer?.rank?.current?.wins ?? 0) + ($currentPlayer?.rank?.current?.losses ?? 0) > 0}
	{@const allPts = hasGames && $currentPlayer?.rank?.current?.rating ? [...pts, $currentPlayer.rank.current.rating] : pts}
	<div class="w-full h-full {style.classValue}" style="{style.cssValue}; {dataItem?.data.advancedStyling ? dataItem?.data.css.customBox : ''}">
		<RankGraph
			points={allPts}
			preview={defaultPreview || allPts.length < 2}
		/>
	</div>
{/if}
