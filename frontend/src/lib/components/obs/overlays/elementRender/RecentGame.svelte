<script lang="ts">
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import { portIn } from '$lib/utils/gamePredicates';
	import PlayerActionCount from './RecentGame/RecentGameCurrentPlayerActionCount.svelte';
	import PlayerAttackCount from './RecentGame/RecentGameCurrentPlayerAttackCount.svelte';
	import PlayerOverallStats from './RecentGame/RecentGameCurrentPlayerOverallStats.svelte';
	// Player 1/2 elements have their own renderers (the Current Player ones only answer Current Player ids).
	import Player1ActionCount from './RecentGame/RecentGamePlayer1ActionCount.svelte';
	import Player1AttackCount from './RecentGame/RecentGamePlayer1AttackCount.svelte';
	import Player1OverallStats from './RecentGame/RecentGamePlayer1OverallStats.svelte';
	import Player2ActionCount from './RecentGame/RecentGamePlayer2ActionCount.svelte';
	import Player2AttackCount from './RecentGame/RecentGamePlayer2AttackCount.svelte';
	import Player2OverallStats from './RecentGame/RecentGamePlayer2OverallStats.svelte';
	import type { CurrentPlayer, Player, GameStats } from '$lib/models/types/slippiData';

	interface Props {
		dataItem: GridContentItem;
		defaultPreview: boolean;
		style: GridContentItemStyle;
		postGame: GameStats | undefined;
		currentPlayer: CurrentPlayer;
		// Element's player list (slot-aware): Player 1/2 stats follow the chosen doubles slot.
		currentPlayers?: Player[];
	}

	let {
		dataItem,
		defaultPreview,
		style,
		postGame,
		currentPlayer,
		currentPlayers = []
	}: Props = $props();

	// They go by the ports of the game that is over: in the one that runs, people can sit on others.
	const portOf = (player: Player | undefined) => portIn(postGame?.settings?.players, player);
	let currentPlayerIndex = $derived(portOf(currentPlayer) ?? 0);
	let player1Index = $derived(portOf(currentPlayers[0]) ?? 0);
	let player2Index = $derived(portOf(currentPlayers[1]) ?? 1);
</script>

<PlayerAttackCount
	{dataItem}
	{defaultPreview}
	{style}
	playerIndex={currentPlayerIndex}
	stats={postGame?.postGameStats}
/>
<PlayerActionCount
	{dataItem}
	{defaultPreview}
	{style}
	playerIndex={currentPlayerIndex}
	stats={postGame?.postGameStats}
/>
<PlayerOverallStats
	{dataItem}
	{defaultPreview}
	{style}
	playerIndex={currentPlayerIndex}
	stats={postGame?.postGameStats}
/>

<Player1AttackCount
	{dataItem}
	{defaultPreview}
	{style}
	playerIndex={player1Index}
	stats={postGame?.postGameStats}
/>
<Player1ActionCount
	{dataItem}
	{defaultPreview}
	{style}
	playerIndex={player1Index}
	stats={postGame?.postGameStats}
/>
<Player1OverallStats
	{dataItem}
	{defaultPreview}
	{style}
	playerIndex={player1Index}
	stats={postGame?.postGameStats}
/>

<Player2AttackCount
	{dataItem}
	{defaultPreview}
	{style}
	playerIndex={player2Index}
	stats={postGame?.postGameStats}
/>
<Player2ActionCount
	{dataItem}
	{defaultPreview}
	{style}
	playerIndex={player2Index}
	stats={postGame?.postGameStats}
/>
<Player2OverallStats
	{dataItem}
	{defaultPreview}
	{style}
	playerIndex={player2Index}
	stats={postGame?.postGameStats}
/>
