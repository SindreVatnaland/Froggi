<script lang="ts">
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import type { CurrentPlayer, Player, MatchStats } from '$lib/models/types/slippiData';
	import { portIn } from '$lib/utils/gamePredicates';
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

	// The totals go by the ports of the set's last game: in the one that runs, people can sit on others.
	const portOf = (player: Player | undefined) => portIn(matchStats?.players, player);
	let currentPlayerIndex = $derived(portOf(currentPlayer) ?? (defaultPreview ? 0 : -1));
	let player1Index = $derived(portOf(currentPlayers[0]) ?? 0);
	let player2Index = $derived(portOf(currentPlayers[1]) ?? 1);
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

<Player1AttackCount {dataItem} {defaultPreview} {style} playerIndex={player1Index} stats={matchStats} />
<Player1ActionCount {dataItem} {defaultPreview} {style} playerIndex={player1Index} stats={matchStats} />
<Player1OverallStats {dataItem} {defaultPreview} {style} playerIndex={player1Index} stats={matchStats} />

<Player2AttackCount {dataItem} {defaultPreview} {style} playerIndex={player2Index} stats={matchStats} />
<Player2ActionCount {dataItem} {defaultPreview} {style} playerIndex={player2Index} stats={matchStats} />
<Player2OverallStats {dataItem} {defaultPreview} {style} playerIndex={player2Index} stats={matchStats} />
