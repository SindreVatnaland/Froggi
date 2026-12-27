<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import type { CurrentPlayer, Player } from '$lib/models/types/slippiData';
	import { getPlayerRank } from '$lib/utils/playerRankHelper';
	import { ratingChange, youInGame } from '$lib/utils/ratingAtStake';
	import PlayerRankIcon from '../../element/PlayerRankIcon.svelte';
	import TextElement from '../../element/TextElement.svelte';

	/** What a win or a loss brings, for you, Player 1 and Player 2. Nothing while it isn't known. */
	interface Props {
		dataItem: GridContentItem;
		defaultPreview: boolean;
		style: GridContentItemStyle;
		currentPlayer: CurrentPlayer | null | undefined;
		currentPlayers: Player[];
	}

	let { dataItem, defaultPreview, style, currentPlayer, currentPlayers }: Props = $props();

	const parts = $derived(/(CurrentPlayer|Player1|Player2).*Predicted(Win|Loss)(\w+)$/.exec(CustomElement[dataItem?.elementId] ?? ''));
	const who = $derived(parts?.[1]);
	const isWin = $derived(parts?.[2] === 'Win');
	const what = $derived(parts?.[3]);

	const rank = $derived((who === 'CurrentPlayer' ? youInGame(currentPlayer, currentPlayers) : currentPlayers[who === 'Player1' ? 0 : 1])?.rank);
	const rating = $derived((isWin ? rank?.predictedRating?.win : rank?.predictedRating?.loss)?.ordinal);
	const rankName = $derived(rating === undefined ? '' : getPlayerRank(rating, rank?.current?.dailyRegionalPlacement, rank?.current?.dailyGlobalPlacement, (rank?.current?.totalSets ?? 0) + 1));

	const sample = $derived.by(() => {
		if (what === 'RatingDifference') return isWin ? '+132.4' : '-70.4';
		if (who === 'Player2') return what === 'Rating' ? '1416.3' : 'SILVER 2';
		if (what === 'Rating') return isWin ? '1702.5' : '1650.2';
		return isWin ? 'GOLD 3' : 'GOLD 1';
	});
	const text = $derived.by(() => {
		if (defaultPreview) return sample;
		if (what === 'RatingDifference') return ratingChange(rank?.current?.rating, rating);
		return what === 'Rating' ? rating?.toFixed(1) : rankName;
	});
</script>

{#if what === 'RankIcon'}
	<PlayerRankIcon {dataItem} {style} rank={rankName} preview={defaultPreview} fallbackIcon={sample} />
{:else if what && text}
	<TextElement {style} {dataItem}>{text}</TextElement>
{/if}
