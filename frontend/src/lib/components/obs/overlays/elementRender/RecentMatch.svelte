<script lang="ts">
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import type { CurrentPlayer, Player, MatchStats } from '$lib/models/types/slippiData';
	import CurrentPlayerActionCount from './RecentMatch/RecentMatchCurrentPlayerActionCount.svelte';
	import CurrentPlayerAttackCount from './RecentMatch/RecentMatchCurrentPlayerAttackCount.svelte';
	import CurrentPlayerOverallStats from './RecentMatch/RecentMatchCurrentPlayerOverallStats.svelte';
	import Player1ActionCount from './RecentMatch/RecentMatchPlayer1ActionCount.svelte';
	import Player1AttackCount from './RecentMatch/RecentMatchPlayer1AttackCount.svelte';
	import Player1OverallStats from './RecentMatch/RecentMatchPlayer1OverallStats.svelte';
	import Player2ActionCount from './RecentMatch/RecentMatchPlayer2ActionCount.svelte';
	import Player2AttackCount from './RecentMatch/RecentMatchPlayer2AttackCount.svelte';
	import Player2OverallStats from './RecentMatch/RecentMatchPlayer2OverallStats.svelte';

	interface Props {
		dataItem: GridContentItem;
		defaultPreview: boolean;
		style: GridContentItemStyle;
		matchStats: MatchStats;
		currentPlayer: CurrentPlayer;
		// Element's player list (slot-aware): Player 1/2 stats follow the chosen doubles slot.
		currentPlayers?: Player[];
	}

	let {
		dataItem,
		defaultPreview,
		style,
		matchStats,
		currentPlayer,
		currentPlayers = []
	}: Props = $props();

	let currentPlayerIndex = $derived(currentPlayer?.playerIndex);
</script>

<CurrentPlayerAttackCount
	{dataItem}
	{defaultPreview}
	{style}
	playerIndex={currentPlayerIndex}
	stats={matchStats}
/>
<CurrentPlayerActionCount
	{dataItem}
	{defaultPreview}
	{style}
	playerIndex={currentPlayerIndex}
	stats={matchStats}
/>
<CurrentPlayerOverallStats
	{dataItem}
	{defaultPreview}
	{style}
	playerIndex={currentPlayerIndex}
	stats={matchStats}
/>

<Player1AttackCount {dataItem} {defaultPreview} {style} playerIndex={currentPlayers[0]?.playerIndex ?? 0} stats={matchStats} />
<Player1ActionCount {dataItem} {defaultPreview} {style} playerIndex={currentPlayers[0]?.playerIndex ?? 0} stats={matchStats} />
<Player1OverallStats {dataItem} {defaultPreview} {style} playerIndex={currentPlayers[0]?.playerIndex ?? 0} stats={matchStats} />

<Player2AttackCount {dataItem} {defaultPreview} {style} playerIndex={currentPlayers[1]?.playerIndex ?? 1} stats={matchStats} />
<Player2ActionCount {dataItem} {defaultPreview} {style} playerIndex={currentPlayers[1]?.playerIndex ?? 1} stats={matchStats} />
<Player2OverallStats {dataItem} {defaultPreview} {style} playerIndex={currentPlayers[1]?.playerIndex ?? 1} stats={matchStats} />
