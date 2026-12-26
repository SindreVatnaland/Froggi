<script lang="ts">
	import { sidesOf } from '$lib/utils/sides';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import Modal from '$lib/components/modal/Modal.svelte';
	import type { GameStats } from '$lib/models/types/slippiData';
	import { electronEmitter, recentGames, recentReplays } from '$lib/utils/store.svelte';
	import AddGameModal from './AddGameModal.svelte';
	import GameStage from './GameStage.svelte';
	import { stageNameByExternalId } from '$lib/models/constants/ids';
	import { flip } from 'svelte/animate';
	import { ArrowDown, ArrowUp, Pencil, Trash2 } from 'lucide-svelte';

	interface Props {
		open: boolean;
		/** Player/Team 1 and 2 as the dashboard shows them. */
		names: string[];
		/** Those of the set while it runs: a game added here is for the set, also when another match is on stream. */
		addNames?: any;
	}

	let { open = $bindable(), names, addNames = names }: Props = $props();
	let addGameModalOpen = $state(false);
	let deleteGameModalOpen = $state(false);
	let selectedGameIndex = $state(0);

	let games: GameStats[] = $derived($recentGames);

	const addGame = (i: number) => { selectedGameIndex = i; addGameModalOpen = true; };
	const deleteGame = (i: number) => { selectedGameIndex = i; deleteGameModalOpen = true; };
	const handleDelete = () => $electronEmitter.emit('RecentGamesDelete', selectedGameIndex);
	const moveUp = (i: number) => $electronEmitter.emit('RecentGamesReorder', i, i - 1);
	const moveDown = (i: number) => $electronEmitter.emit('RecentGamesReorder', i, i + 1);

	// Change winner: an override with a note (forfeit, DQ, misclick…) — the score and striking follow it.
	let overrideIndex: number | null = $state(null);
	let overrideWinner: '0' | '1' | 'none' = $state('0');
	let overrideNote = $state('');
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
	let showReplays = $state(false);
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

<Modal {open} onclose={() => (open = false)}>
	<div class="dialog" style="width: min(90cqw, 34rem); overflow-y: auto;">
		<p class="dialog-title">Games</p>

		<div class="frame">
			<div class="row names">
				<b>{names[0]}</b>
				<span class="note">vs</span>
				<b>{names[1]}</b>
			</div>
			{#each games as game, i (game.timestamp?.toString() ?? i)}
				{@const [p1, p2] = sidesOf(game).map(([player]) => player)}
				{@const p1stocks = game.lastFrame?.players?.[p1?.playerIndex]?.post.stocksRemaining ?? 0}
				{@const p2stocks = game.lastFrame?.players?.[p2?.playerIndex]?.post.stocksRemaining ?? 0}
				{@const stageName = stageNameByExternalId[game.settings?.stageId ?? -1] ?? 'Unknown stage'}
				<div class="game" animate:flip={{ duration: 220 }}>
					<div class="line">
						<span class="note">{i + 1}</span>
						<span class="stocks">
							{#each [3, 2, 1, 0] as s}
								<img class:dead={p1stocks <= s} src="/image/characters/{p1?.characterId ?? 0}/{p1?.characterColor ?? 0}/stock.png" alt="" />
							{/each}
						</span>
						<span class="stage">
							<GameStage stageId={game.settings?.stageId} class="stage-img" objectFit="cover" />
							<span class="note">{stageName}</span>
						</span>
						<span class="stocks right">
							{#each [0, 1, 2, 3] as s}
								<img class:dead={p2stocks <= s} src="/image/characters/{p2?.characterId ?? 0}/{p2?.characterColor ?? 0}/stock.png" alt="" />
							{/each}
						</span>
						<span class="actions">
							<button class="btn-quiet" disabled={i === 0} onclick={() => moveUp(i)} title="Move up" aria-label="Move up"><ArrowUp size={16} /></button>
							<button class="btn-quiet" disabled={i === games.length - 1} onclick={() => moveDown(i)} title="Move down" aria-label="Move down"><ArrowDown size={16} /></button>
							<button class="btn-quiet" onclick={() => openOverride(i)} title="Change the winner" aria-label="Change the winner"><Pencil size={16} /></button>
							<button class="btn-quiet" onclick={() => deleteGame(i)} title="Delete" aria-label="Delete"><Trash2 size={16} /></button>
						</span>
					</div>
					{#if game.isMock}<p class="note">Added by hand</p>{/if}
					{#if game.resultOverride}
						<p class="note">
							{game.resultOverride.winnerSlot === null ? "Doesn't count" : `${names[game.resultOverride.winnerSlot]} won`}: {game.resultOverride.note}
							<button class="underline" onclick={() => clearOverride(i)}>Use the game's result</button>
						</p>
					{/if}
					{#if overrideIndex === i}
						<div class="choices">
							<button class="choice" aria-pressed={overrideWinner === '0'} onclick={() => (overrideWinner = '0')}>{names[0]} won</button>
							<button class="choice" aria-pressed={overrideWinner === '1'} onclick={() => (overrideWinner = '1')}>{names[1]} won</button>
							<button class="choice" aria-pressed={overrideWinner === 'none'} onclick={() => (overrideWinner = 'none')}>Doesn't count</button>
						</div>
						<input class="field" aria-label="Why" placeholder="Why? For example: quit by mistake" bind:value={overrideNote} />
						<div class="dialog-actions">
							<button class="btn" onclick={() => (overrideIndex = null)}>Cancel</button>
							<button class="btn btn-main" disabled={!overrideNote.trim()} onclick={saveOverride}>Save</button>
						</div>
					{/if}
				</div>
			{:else}
				<p class="row note">No games yet</p>
			{/each}
		</div>

		<div class="dialog-actions">
			<button class="btn" onclick={() => addGame(games.length)}>Add game</button>
			<button class="btn" aria-expanded={showReplays} onclick={listReplays}>From replay</button>
		</div>
		{#if showReplays}
			<div class="frame">
				{#each $recentReplays as r (r.path)}
					<button class="row" onclick={() => addReplay(r.path)}>
						<span class="note">{time(r.startAt)}</span>
						<span class="grow">
							<b>{stageNameByExternalId[r.stageId ?? -1] ?? 'Stage'}</b>
							<span class="note">{r.players.map((p) => `${p.tag}${p.won ? ' (won)' : ''}`).join(' vs ')}</span>
						</span>
					</button>
				{:else}
					<p class="row note">No replays found. Check the replay folder in the Slippi Launcher.</p>
				{/each}
			</div>
		{/if}
	</div>

	<ConfirmModal bind:open={deleteGameModalOpen} onconfirm={handleDelete}>Delete this game?</ConfirmModal>
	<AddGameModal bind:open={addGameModalOpen} {selectedGameIndex} names={addNames} />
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
	/* For a finger the buttons get a line of their own and 44 px each: over the row's own margins, so the list stays short. */
	@media (max-width: 640px), (pointer: coarse) {
		.line { grid-template-columns: 1rem 1fr 5rem 1fr; }
		.actions { grid-column: 1 / -1; gap: 0; margin: -0.5rem -0.875rem -0.625rem 0; }
		.actions button { display: grid; place-items: center; width: 2.75rem; height: 2.75rem; }
	}
</style>
