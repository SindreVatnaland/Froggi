<script lang="ts">
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import Player1SlippiRank from './Slippi/Player1SlippiRank.svelte';
	import Player2SlippiRank from './Slippi/Player2SlippiRank.svelte';
	import CurrentPlayerSlippiRank from './Slippi/CurrentPlayerSlippiRank.svelte';
	import RatingDifference from './Slippi/RatingDifference.svelte';
	import type { CurrentPlayer, Player } from '$lib/models/types/slippiData';
	import PredictedSlippiRank from './Slippi/PredictedSlippiRank.svelte';

	interface Props {
		dataItem: GridContentItem;
		defaultPreview: boolean;
		style: GridContentItemStyle;
		currentPlayer: CurrentPlayer;
		currentPlayers: Player[];
	}

	let {
		dataItem,
		defaultPreview,
		style,
		currentPlayer,
		currentPlayers
	}: Props = $props();
</script>

<CurrentPlayerSlippiRank {dataItem} {defaultPreview} {style} player={currentPlayer} />
<Player1SlippiRank {dataItem} {defaultPreview} {style} player={currentPlayers.at(0)} />
<Player2SlippiRank {dataItem} {defaultPreview} {style} player={currentPlayers.at(1)} />

<PredictedSlippiRank {dataItem} {defaultPreview} {style} {currentPlayer} {currentPlayers} />
<RatingDifference {dataItem} {defaultPreview} {style} {currentPlayer} />
