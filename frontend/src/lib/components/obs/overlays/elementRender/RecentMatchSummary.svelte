<script lang="ts">
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import type { GameStats } from '$lib/models/types/slippiData';
	import Game1 from './RecentMatchSummary/Game1.svelte';
	import Game2 from './RecentMatchSummary/Game2.svelte';
	import Game3 from './RecentMatchSummary/Game3.svelte';
	import Game4 from './RecentMatchSummary/Game4.svelte';
	import Game5 from './RecentMatchSummary/Game5.svelte';
	import RecentGame from './RecentMatchSummary/RecentGame.svelte';

	interface Props {
		dataItem: GridContentItem;
		defaultPreview: boolean;
		style: GridContentItemStyle;
		recentGames: GameStats[];
	}

	let {
		dataItem,
		defaultPreview,
		style,
		recentGames
	}: Props = $props();
</script>

<RecentGame {dataItem} {defaultPreview} {style} game={recentGames.at(-1)} />
<Game1 {dataItem} {defaultPreview} {style} {recentGames} />
<Game2 {dataItem} {defaultPreview} {style} {recentGames} />
<Game3 {dataItem} {defaultPreview} {style} {recentGames} />
<Game4 {dataItem} {defaultPreview} {style} {recentGames} />
<Game5 {dataItem} {defaultPreview} {style} {recentGames} />
