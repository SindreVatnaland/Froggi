<script lang="ts" module>
	import type { BingoTile } from '$lib/models/types/bingo';

	// What the editor and previews show while no game runs: one tile away from a line.
	const LABELS = [
		'3 Fair stocks', 'Win 2 in a row', 'Screen KO', '2 wall techs', 'Win: no grabs',
		'Zero-death', 'Win a game in <90s', '3 star KOs', '60%+ combo in one game', '2 Up-Smash stocks',
		'Falcon Punch kill', 'Win: no shield', 'Finish with a spike', '4-stock opponent', '2 Nair stocks',
		'Win 3 games', '3 stocks off left side', 'Win: aerials only', 'Deal 300% in one game', '2 Side-B stocks',
		'Take a stock with a throw', '80% L-cancel rate ×2', '3 Dair stocks', 'Win: no smash attacks', 'All 4 blast zones in 1 game',
	];
	const DONE = [1, 6, 10, 11, 13, 14, 17, 21];
	const SAMPLE = LABELS.map((label, i): BingoTile => {
		const mine = DONE.includes(i);
		return { instanceId: `sample-${i}`, challengeId: 'kill_nair', label, description: '', params: { difficulty: 'medium', target: 1 }, progress: +mine, target: 1, completed: mine, completedBy: mine ? 'local' : null, hasProgress: false };
	});
</script>

<script lang="ts">
	import { onDestroy } from 'svelte';
	import { scale } from 'svelte/transition';
	import { backOut } from 'svelte/easing';
	import { shuffle } from 'lodash';
	import type { GridContentItemStyle } from '$lib/models/types/overlay';
	import type { BingoSession } from '$lib/models/types/bingo';
	import BingoBoardGrid from '$lib/components/bingo/BingoBoardGrid.svelte';
	import { bingoWinner, LINE_STANDS } from '$lib/utils/minigame';
	import { watch } from '$lib/utils/watch.svelte';

	/** The board of the game that runs. Without one it shows nothing, in the editor and previews a sample. */
	interface Props {
		preview: boolean;
		style: GridContentItemStyle;
		session: BingoSession | null;
	}

	let { preview, style, session }: Props = $props();

	// A win: the full line stands a moment, so everybody sees why it is Bingo. Then the tiles leave one by one, and the winner stands in their place until the next game.
	let leaving = $state(new Set<number>());
	let over = $state(false);
	let boardId: string | undefined;
	let timers: ReturnType<typeof setTimeout>[] = [];
	const reset = (id: string | undefined) => {
		boardId = id;
		timers.forEach(clearTimeout);
		timers = [];
		leaving = new Set();
		over = false;
	};
	const sweep = (count: number) => {
		timers = shuffle([...Array(count).keys()]).map((tile, step) => setTimeout(() => (leaving = new Set([...leaving, tile])), LINE_STANDS + (step / count) * 900));
		timers.push(setTimeout(() => (over = true), LINE_STANDS + 1300));
	};
	onDestroy(() => timers.forEach(clearTimeout));

	let width = $state(0);
	let height = $state(0);
	let win = $derived(session?.winState);

	watch(() => session?.board.id, (id) => { if (id !== boardId) reset(id); });
	watch(() => session, () => { if (win?.hasWon && !preview && !timers.length) sweep(session?.board.tiles.length ?? 0); });
</script>

{#if session || preview}
	<div class="wrap" style={style.cssValue}>
		<div class="paper" bind:clientWidth={width} bind:clientHeight={height}>
			{#if over && session}
				<div class="stamp" class:mine={win?.localWinner} class:both={win?.localWinner && win.oppWinner} style="--stamp:{Math.min(width, height) * 0.86}px" in:scale|global={{ duration: 400, start: 1.6, easing: backOut }}>
					<b>Bingo!</b>
					<span>{bingoWinner(session)}</span>
				</div>
			{:else if session}
				<BingoBoardGrid
					tiles={session.board.tiles}
					size={session.board.size}
					role={session.role}
					localWinTiles={new Set(win?.localWinTileIndices ?? [])}
					oppWinTiles={new Set(win?.oppWinTileIndices ?? [])}
					localControlledLines={win?.localControlledLines ?? []}
					oppControlledLines={win?.oppControlledLines ?? []}
					exitingBoxIndices={leaving}
					isLocalWinner={win?.localWinner}
				/>
			{:else}
				<BingoBoardGrid tiles={SAMPLE} size={5} />
			{/if}
		</div>
	</div>
{/if}

<style>
	.wrap, .paper { width: 100%; height: 100%; }
	.paper { display: grid; place-items: center; border-radius: 0.375rem; background: var(--primary-color); color: var(--secondary-color); -webkit-text-stroke: 0; } /* on paper, no outline */
	.stamp {
		display: flex; flex-direction: column; align-items: center; justify-content: center;
		width: var(--stamp); height: var(--stamp); padding: 0 8%; border-radius: 50%; background: var(--line-color);
		font-size: calc(var(--stamp) * 0.09); line-height: 1.15; text-align: center; overflow-wrap: anywhere;
	}
	.stamp.mine { background: var(--accent-color); }
	.stamp.both { background: linear-gradient(90deg, var(--accent-color) 50%, var(--line-color) 50%); } /* as on a tile that both have */
	b { font-size: 2em; font-weight: 800; }
</style>
