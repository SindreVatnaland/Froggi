<script lang="ts">
	import { findSettingsPlayer } from '$lib/utils/gamePredicates';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import Modal from '$lib/components/modal/Modal.svelte';
	import type { GameStats, Player } from '$lib/models/types/slippiData';
	import { currentPlayers, electronEmitter, recentGames, recentReplays } from '$lib/utils/store.svelte';
	import AddGameModal from './AddGameModal.svelte';
	import GameStage from './GameStage.svelte';
	import { STAGE_DATA } from '$lib/models/constants/stageData';
	import { flip } from 'svelte/animate';
	import { ArrowDown, ArrowUp, Pencil, Trash2 } from 'lucide-svelte';

	export let open: boolean;
	let addGameModalOpen = false;
	let deleteGameModalOpen = false;
	let selectedGameIndex = 0;

	let games: GameStats[] = $recentGames;
	const updateGames = (g: GameStats[]) => { games = g; };
	$: updateGames($recentGames);

	$: p1Idx = $currentPlayers?.at(0)?.playerIndex ?? 0;
	$: p2Idx = $currentPlayers?.at(1)?.playerIndex ?? 1;

	const getName = (idx: number) => {
		const name = $currentPlayers?.at(idx === p1Idx ? 0 : 1)?.displayName;
		return name?.length ? name : `Player ${idx + 1}`;
	};

	const addGame = (i: number) => { selectedGameIndex = i; addGameModalOpen = true; };
	const deleteGame = (i: number) => { selectedGameIndex = i; deleteGameModalOpen = true; };
	const handleDelete = () => $electronEmitter.emit('RecentGamesDelete', selectedGameIndex);
	const moveUp = (i: number) => $electronEmitter.emit('RecentGamesReorder', i, i - 1);
	const moveDown = (i: number) => $electronEmitter.emit('RecentGamesReorder', i, i + 1);

	// Change winner: an override with a note (forfeit, DQ, misclick…) — the score and striking follow it.
	let overrideIndex: number | null = null;
	let overrideWinner: '0' | '1' | 'none' = '0';
	let overrideNote = '';
	const openOverride = (i: number) => {
		const current = games[i]?.resultOverride;
		overrideIndex = i;
		overrideWinner = current ? (current.winnerSlot === null ? 'none' : (String(current.winnerSlot) as '0' | '1')) : '0';
		overrideNote = current?.note ?? '';
	};
	const saveOverride = () => {
		if (overrideIndex === null || !overrideNote.trim()) return;
		const winnerSlot = overrideWinner === 'none' ? null : (Number(overrideWinner) as 0 | 1);
		$electronEmitter.emit('RecentGamesSetResult', overrideIndex, { winnerSlot, note: overrideNote.trim() });
		overrideIndex = null;
	};
	const clearOverride = (i: number) => $electronEmitter.emit('RecentGamesSetResult', i, null);

	// + From replay: one of the 10 newest replays in the Slippi folder joins the set's games.
	let showReplays = false;
	const listReplays = () => {
		showReplays = !showReplays;
		if (showReplays) $electronEmitter.emit('RecentReplaysRequest');
	};
	const addReplay = (path: string) => {
		$electronEmitter.emit('AddSetGameFromReplay', path);
		showReplays = false;
	};
	const time = (iso: string | null) => (iso ? new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '');
</script>

<Modal bind:open on:close={() => (open = false)}>
	<div class="dialog" style="width: min(90cqw, 34rem); overflow-y: auto;">
		<p class="dialog-title">Games</p>

		<div class="frame">
			<div class="row names">
				<b>{getName(p1Idx)}</b>
				<span class="note">vs</span>
				<b>{getName(p2Idx)}</b>
			</div>
			{#each games as game, i (game.timestamp?.toString() ?? i)}
				{@const p1c = findSettingsPlayer(game.settings?.players, p1Idx)?.characterId ?? 0}
				{@const p1col = findSettingsPlayer(game.settings?.players, p1Idx)?.characterColor ?? 0}
				{@const p2c = findSettingsPlayer(game.settings?.players, p2Idx)?.characterId ?? 0}
				{@const p2col = findSettingsPlayer(game.settings?.players, p2Idx)?.characterColor ?? 0}
				{@const p1stocks = game.lastFrame?.players?.[p1Idx]?.post.stocksRemaining ?? 0}
				{@const p2stocks = game.lastFrame?.players?.[p2Idx]?.post.stocksRemaining ?? 0}
				{@const stageName = STAGE_DATA[game.settings?.stageId ?? -1]?.name ?? 'Unknown stage'}
				<div class="game" animate:flip={{ duration: 220 }}>
					<div class="line">
						<span class="note">{i + 1}</span>
						<span class="stocks">
							{#each [3, 2, 1, 0] as s}
								<img class:dead={p1stocks <= s} src="/image/characters/{p1c}/{p1col}/stock.png" alt="" />
							{/each}
						</span>
						<span class="stage">
							<GameStage stageId={game.settings?.stageId} class="stage-img" objectFit="cover" />
							<span class="note">{stageName}</span>
						</span>
						<span class="stocks right">
							{#each [0, 1, 2, 3] as s}
								<img class:dead={p2stocks <= s} src="/image/characters/{p2c}/{p2col}/stock.png" alt="" />
							{/each}
						</span>
						<span class="actions">
							<button class="btn-quiet" disabled={i === 0} on:click={() => moveUp(i)} title="Move up" aria-label="Move up"><ArrowUp size={16} /></button>
							<button class="btn-quiet" disabled={i === games.length - 1} on:click={() => moveDown(i)} title="Move down" aria-label="Move down"><ArrowDown size={16} /></button>
							<button class="btn-quiet" on:click={() => openOverride(i)} title="Change the winner" aria-label="Change the winner"><Pencil size={16} /></button>
							<button class="btn-quiet" on:click={() => deleteGame(i)} title="Delete" aria-label="Delete"><Trash2 size={16} /></button>
						</span>
					</div>
					{#if game.isMock}<p class="note">Added by hand</p>{/if}
					{#if game.resultOverride}
						<p class="note">
							{game.resultOverride.winnerSlot === null ? "Doesn't count" : `${getName(game.resultOverride.winnerSlot === 0 ? p1Idx : p2Idx)} won`}: {game.resultOverride.note}
							<button class="underline" on:click={() => clearOverride(i)}>Use the game's result</button>
						</p>
					{/if}
					{#if overrideIndex === i}
						<div class="choices">
							<button class="choice" aria-pressed={overrideWinner === '0'} on:click={() => (overrideWinner = '0')}>{getName(p1Idx)} won</button>
							<button class="choice" aria-pressed={overrideWinner === '1'} on:click={() => (overrideWinner = '1')}>{getName(p2Idx)} won</button>
							<button class="choice" aria-pressed={overrideWinner === 'none'} on:click={() => (overrideWinner = 'none')}>Doesn't count</button>
						</div>
						<input class="field" aria-label="Why" placeholder="Why? For example: quit by mistake" bind:value={overrideNote} />
						<div class="dialog-actions">
							<button class="btn" on:click={() => (overrideIndex = null)}>Cancel</button>
							<button class="btn btn-main" disabled={!overrideNote.trim()} on:click={saveOverride}>Save</button>
						</div>
					{/if}
				</div>
			{:else}
				<p class="row note">No games yet</p>
			{/each}
		</div>

		<div class="dialog-actions">
			<button class="btn" on:click={() => addGame(games.length)}>Add game</button>
			<button class="btn" aria-expanded={showReplays} on:click={listReplays}>From replay</button>
		</div>
		{#if showReplays}
			<div class="frame">
				{#each $recentReplays as r (r.path)}
					<button class="row" on:click={() => addReplay(r.path)}>
						<span class="note">{time(r.startAt)}</span>
						<span class="grow">
							<b>{STAGE_DATA[r.stageId ?? -1]?.name ?? 'Stage'}</b>
							<span class="note">{r.players.map((p) => `${p.tag}${p.won ? ' (won)' : ''}`).join(' vs ')}</span>
						</span>
					</button>
				{:else}
					<p class="row note">No replays found. Check the replay folder in the Slippi Launcher.</p>
				{/each}
			</div>
		{/if}
	</div>

	<ConfirmModal bind:open={deleteGameModalOpen} on:confirm={handleDelete}>Delete this game?</ConfirmModal>
	<AddGameModal bind:open={addGameModalOpen} bind:selectedGameIndex />
</Modal>

<style>
	.names { justify-content: space-between; }
	.game { display: flex; flex-direction: column; gap: 0.5rem; padding: 0.625rem 0.875rem; border-top: 1px solid var(--line-color); }
	.line { display: grid; grid-template-columns: 1rem 1fr 7rem 1fr auto; align-items: center; gap: 0.5rem; }
	.stocks { display: flex; gap: 0.125rem; }
	.stocks img { width: 1rem; height: 1rem; object-fit: contain; }
	.right { justify-content: flex-end; }
	.dead { opacity: 0.15; }
	.stage { display: flex; flex-direction: column; align-items: center; gap: 0.25rem; text-align: center; }
	.stage :global(.stage-img) { width: 3.5rem; height: auto; border-radius: 0.25rem; }
	.actions { display: flex; justify-content: flex-end; gap: 0.5rem; }
	/* On a phone the buttons get a line of their own. */
	@media (max-width: 640px) {
		.line { grid-template-columns: 1rem 1fr 5rem 1fr; }
		.actions { grid-column: 1 / -1; gap: 1.25rem; }
	}
</style>
