<script lang="ts">
	import { sidesOf } from '$lib/utils/sides';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import Modal from '$lib/components/modal/Modal.svelte';
	import type { GameStats } from '$lib/models/types/slippiData';
	import { currentPlayers, electronEmitter, recentGames, recentReplays, strikeState } from '$lib/utils/store.svelte';
	import AddGameModal from './AddGameModal.svelte';
	import GameStage from './GameStage.svelte';
	import { gameKind, gameWinnerSlot } from '$lib/utils/gamePredicates';
	import { stageNameByExternalId } from '$lib/models/constants/ids';
	import { flip } from 'svelte/animate';
	import { ArrowDown, ArrowUp } from 'lucide-svelte';
	import { places, slide } from '$lib/utils/places.svelte';
	import { canSwap, isLabel } from '$lib/utils/strikeSides';

	interface Props {
		open: boolean;
		/** Player/Team 1 and 2 as the dashboard shows them. */
		names: string[];
		/** Those of the set while it runs: a game added here is for the set, also when another match is on stream. */
		addNames?: string[];
		/** Dialogs of their own: the names, and what is seldom needed (who is who in doubles, a new QR code, earlier games). */
		onnames: () => void;
		onmore: () => void;
	}

	let { open = $bindable(), names, addNames = names, onnames, onmore }: Props = $props();
	let addGameModalOpen = $state(false);
	let deleteGameModalOpen = $state(false);
	let selectedGameIndex = $state(0);

	let games: GameStats[] = $derived($recentGames);
	let score = $derived(games.at(-1)?.score ?? [0, 0]);
	// Who plays what, beside the names: without names it is all that shows who sits where.
	let picked = $derived($strikeState && $strikeState.phase !== 'lobby' && !$strikeState.elsewhere ? [$strikeState.characters.p1, $strikeState.characters.p2, $strikeState.partnerCharacters?.p1, $strikeState.partnerCharacters?.p2] : []);
	let played = $derived([0, 1].map((side) => [side, side + 2].flatMap((i) => { // in doubles each team has a second one
		const player = $currentPlayers?.[i], id = picked[i] ?? player?.characterId;
		return id == null ? [] : [`${id}/${id === player?.characterId ? (player.characterColor ?? 0) : 0}`];
	})));
	const sides = places(() => names.map((name, side) => (isLabel(name) ? played[side].join() : name)));
	const points = places(() => [score[0] ?? 0, score[1] ?? 0], sides.justNow); // else a game got another winner
	const winnerOf = (i: number) => { const side = gameWinnerSlot(games, i); return side === undefined ? null : names[side]; };
	/** One dialog at a time: a press in the next one would close this one anyway. */
	const goTo = (dialog: () => void) => { open = false; dialog(); };
	const stageOf = (game: GameStats) => stageNameByExternalId[game.settings?.stageId ?? -1] ?? 'Unknown stage';

	const addGame = (i: number) => { selectedGameIndex = i; addGameModalOpen = true; };
	const deleteGame = (i: number) => { selectedGameIndex = i; deleteGameModalOpen = true; };
	const handleDelete = () => $electronEmitter.emit('RecentGamesDelete', selectedGameIndex);
	const move = (i: number, to: number) => { $electronEmitter.emit('RecentGamesReorder', i, to); overrideIndex = to; };

	// Change winner: an override with a note (forfeit, DQ, misclick…) — the score and striking follow it.
	let overrideIndex: number | null = $state(null);
	let overrideWinner: '0' | '1' | 'none' = $state('0');
	let overrideNote = $state('');
	const openOverride = (i: number) => {
		overrideWinner = String(gameWinnerSlot(games, i) ?? 'none') as '0' | '1' | 'none'; // as it is now
		overrideNote = games[i]?.resultOverride?.note ?? '';
		overrideIndex = overrideIndex === i ? null : i;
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
		<p class="dialog-title">Edit set</p>

		<div class="frame">
			<div class="row sides">
				{#each sides.keys as key, side (key)}
					<b class:second={side === 1} animate:flip={slide}>{#each played[side] as skin}<img src="/image/characters/{skin}/stock.png" alt="" />{/each}<span>{names[side]}</span></b>
				{/each}
				{#each points.keys as key, side (key)}
					<span class="score" class:second={side === 1} animate:flip={slide}>{score[side] ?? 0}</span>
				{/each}
				<span class="score dash">–</span>
			</div>
			<div class="row wrap">
				<button class="btn" onclick={() => goTo(onnames)}>Change names</button>
				<button class="btn" disabled={!canSwap(names, $currentPlayers, games, picked)} onclick={() => $electronEmitter.emit('SwapSides', 'sides')}>Swap sides</button>
			</div>
			{#each games as game, i (game.timestamp?.toString() ?? i)}
				{@const side = gameWinnerSlot(games, i)}
				{@const kind = gameKind(games, i)}
				{@const player = side === undefined ? undefined : sidesOf(game)[side]?.[0]}
				<div class="game" animate:flip={slide}>
					<div class="line">
						<GameStage stageId={game.settings?.stageId} class="stage-img" objectFit="cover" />
						<span class="grow">
							<b>{#if player}<img src="/image/characters/{player.characterId ?? 0}/{player.characterColor ?? 0}/stock.png" alt="" />{/if}{side !== undefined ? `${names[side]} won` : kind === 'tie' ? 'Tie' : game.resultOverride?.ask ? 'No winner yet' : "Doesn't count"}</b>
							<span class="note">Game {i + 1}{kind === 'tiebreaker' ? ', tiebreaker' : ''}, {stageOf(game)}{game.isMock ? ', added by hand' : ''}{game.resultOverride?.quit ? `, ${names[game.resultOverride.winnerSlot === 0 ? 1 : 0]} left` : ''}</span>
						</span>
						<span class="actions">
							<button class="btn" aria-expanded={overrideIndex === i} onclick={() => openOverride(i)}>Edit</button>
							<button class="btn" onclick={() => deleteGame(i)}>Delete</button>
						</span>
					</div>
					{#if game.resultOverride && !game.resultOverride.ask && !game.resultOverride.quit}
						<p class="note">
							Changed: {game.resultOverride.note}
							<button class="underline" onclick={() => clearOverride(i)}>{game.resultOverride.was ? 'Take it back' : "Use the game's result"}</button>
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
							<span class="move">
								<button class="btn btn-icon" disabled={i === 0} onclick={() => move(i, i - 1)} title="Move up" aria-label="Move up"><ArrowUp size={16} /></button>
								<button class="btn btn-icon" disabled={i === games.length - 1} onclick={() => move(i, i + 1)} title="Move down" aria-label="Move down"><ArrowDown size={16} /></button>
							</span>
							<button class="btn" onclick={() => (overrideIndex = null)}>Cancel</button>
							<button class="btn btn-main" disabled={!overrideNote.trim()} onclick={saveOverride}>Save</button>
						</div>
					{/if}
				</div>
			{:else}
				<p class="row note">No games yet</p>
			{/each}
			<div class="row wrap">
				<button class="btn" onclick={() => addGame(games.length)}>Add game</button>
				<button class="btn" aria-expanded={showReplays} onclick={listReplays}>Add from replay</button>
			</div>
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

		<div class="dialog-actions">
			<button class="btn more" onclick={() => goTo(onmore)}>More for this set</button>
			<button class="btn btn-main" onclick={() => (open = false)}>Done</button>
		</div>
	</div>

	<ConfirmModal bind:open={deleteGameModalOpen} yes="Delete" onconfirm={handleDelete}>Delete game {selectedGameIndex + 1}{winnerOf(selectedGameIndex) ? `, won by ${winnerOf(selectedGameIndex)}` : ''}?</ConfirmModal>
	<AddGameModal bind:open={addGameModalOpen} {selectedGameIndex} names={addNames} />
</Modal>

<style>
	/* Each name and number is as wide as its text, so that it only moves when the two change places. */
	.sides { display: grid; grid-template-columns: minmax(0, 1fr) auto auto auto minmax(0, 1fr); gap: 0.375rem; }
	.sides > * { grid-row: 1; }
	.sides b { grid-column: 1; justify-self: start; display: flex; align-items: center; gap: 0.375rem; max-width: 100%; }
	.sides b.second { grid-column: 5; justify-self: end; flex-direction: row-reverse; }
	.sides b span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.sides img { flex: none; width: 1.25rem; height: 1.25rem; object-fit: contain; }
	.score { grid-column: 2; font-size: 1.5rem; font-weight: 700; line-height: 1; font-variant-numeric: tabular-nums; }
	.score.second { grid-column: 4; }
	.dash { grid-column: 3; color: var(--line-color); }
	.game { display: flex; flex-direction: column; gap: 0.5rem; padding: 0.625rem 0.875rem; border-top: 1px solid var(--line-color); }
	.game + .row { border-top: 1px solid var(--line-color); }
	.line { display: flex; align-items: center; gap: 0.75rem; }
	.line .grow { display: flex; flex: 1; flex-direction: column; min-width: 0; }
	.line b { display: flex; align-items: center; gap: 0.375rem; }
	.line b img { width: 1.25rem; height: 1.25rem; object-fit: contain; }
	.line :global(.stage-img) { flex: none; width: 3.5rem; height: auto; border-radius: 0.25rem; }
	.actions, .move { display: flex; gap: 0.5rem; }
	.move, .more { margin-right: auto; }
	/* For a finger the two buttons get a line of their own and are 44 px high. */
	@media (max-width: 640px), (pointer: coarse) {
		.line { flex-wrap: wrap; }
		.actions { flex-basis: 100%; }
		.actions button { flex: 1; min-height: 2.75rem; }
	}
</style>
