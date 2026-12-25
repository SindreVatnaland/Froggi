<script lang="ts">
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import GameCustomHud from './InGame/GameCustomHud.svelte';
	import CurrentPlayerCustomHud from './InGame/CurrentPlayerCustomHud.svelte';
	import Player1Hud from './InGame/Player1Hud.svelte';
	import Player2Hud from './InGame/Player2Hud.svelte';
	import CurrentPlayerController from './InGame/CurrentPlayerController.svelte';
	import Player1Controller from './InGame/Player1Controller.svelte';
	import Player2Controller from './InGame/Player2Controller.svelte';
	import type { FrameEntryType } from '../../../../models/types/slippiTypes';
	import type { CurrentPlayer, GameStartTypeExtended, Player } from '$lib/models/types/slippiData';

	interface Props {
		dataItem: GridContentItem;
		defaultPreview: boolean;
		style: GridContentItemStyle;
		gameFrame: FrameEntryType | null | undefined;
		currentPlayer: CurrentPlayer;
		currentPlayers: Player[];
		gameSettings: GameStartTypeExtended;
	}

	let {
		dataItem,
		defaultPreview,
		style,
		gameFrame,
		currentPlayer,
		currentPlayers,
		gameSettings
	}: Props = $props();

	let player1 = $derived(currentPlayers.at(0));
	let player2 = $derived(currentPlayers.at(1));
</script>

<GameCustomHud {dataItem} {defaultPreview} {style} {gameFrame} {gameSettings} />
<CurrentPlayerCustomHud {dataItem} {defaultPreview} {style} player={currentPlayer} {gameFrame} />
<Player1Hud {dataItem} {defaultPreview} {style} player={player1} {gameFrame} />
<Player2Hud {dataItem} {defaultPreview} {style} player={player2} {gameFrame} />
<CurrentPlayerController
	{dataItem}
	{style}
	playerIndex={currentPlayer?.playerIndex ?? 0}
	{gameFrame}
/>
<Player1Controller {dataItem} {style} playerIndex={player1?.playerIndex ?? 0} {gameFrame} />
<Player2Controller {dataItem} {style} playerIndex={player2?.playerIndex ?? 1} {gameFrame} />
