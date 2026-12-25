<script lang="ts">
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import type { GameStartTypeExtended, Player } from '$lib/models/types/slippiData';
	import CurrentMatch from './Match/CurrentMatch.svelte';

	interface Props {
		dataItem: GridContentItem;
		defaultPreview: boolean;
		style: GridContentItemStyle;
		currentPlayers: Player[];
		gameScore: number[];
		gameSettings: GameStartTypeExtended;
	}

	let {
		dataItem,
		defaultPreview,
		style,
		currentPlayers,
		gameScore,
		gameSettings
	}: Props = $props();
</script>

<CurrentMatch {dataItem} {defaultPreview} {style} {currentPlayers} {gameSettings} {gameScore} />
