<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import { electronEmitter, startgg, strikeSeconds, strikeState } from '$lib/utils/store.svelte';
	import { STRIKE_STAGES, setWinnerOf, stageStatus, strikeTurn, strikeWaits, timerText } from '$lib/utils/strikeStageStatus';
	import { STRIKE_TIMERS, type StageStatus, type StrikeState } from '$lib/models/types/stageStriking';
	import StrikeTimeline from '$lib/components/set/StrikeTimeline.svelte';
	import AddGameModal from './Modals/AddGameModal.svelte';
	import { currentPlayers, gameFrame, recentGames } from '$lib/utils/store.svelte';
	import { waitingRow } from '$lib/utils/waitingRow';
	import { watch } from '$lib/utils/watch.svelte';

	// The host's stage-striking control panel (everything the old Set page did): follow the set, act for
	// whoever's turn it is, report results, undo / restart / pause, end the match.
	let s = $derived($strikeState);
	let active = $derived(!!s && s.phase !== 'lobby');
	let turn = $derived(strikeTurn(s));
	const waits = waitingRow();
	let waiting = $derived(strikeWaits(s, $strikeSeconds));
	let nameOf = $derived((p: 1 | 2 | null | undefined) => (p === 1 ? s?.p1Name : p === 2 ? s?.p2Name : '') || '');
	let connected = $derived(s?.connectedPlayers ?? []);
	let firstGame = $derived((s?.gameNum ?? 1) === 1 && !s?.lastWinner);

	/** With the games only when the winner has more of them: somebody may have given up early. */
	const setResult = (set: StrikeState) => {
		const [won, lost] = setWinnerOf(set) === 1 ? [set.score.p1, set.score.p2] : [set.score.p2, set.score.p1];
		return `${nameOf(setWinnerOf(set))} wins${won > lost ? ` ${won}–${lost}` : ''}`;
	};

	const PHASE_TEXT: Record<string, string> = {
		charSelect: 'Picking characters (double blind)',
		rps: 'Rock, paper, scissors',
		rpsResult: 'The winner chooses who strikes first',
		striking: 'Striking stages: 1, then 2, then 1',
		stageBan: 'Winner bans a stage',
		stagePick: 'Loser picks the stage',
		charLock: 'Winner picks a character',
		charPick: 'Loser picks a character',
		playing: 'Game in progress',
		setComplete: 'Set complete',
	};
	const ACTION_TEXT: Record<string, string> = {
		pickCharacter: 'pick a character',
		chooseStrikeOrder: 'choose to strike first or second',
		strike: 'strike a stage',
		ban: 'ban a stage',
		pick: 'pick the stage',
		answerAgreement: 'answer the stage request',
	};
	let turnText = $derived(turn.player ? `${nameOf(turn.player)} to ${ACTION_TEXT[turn.action] ?? turn.action}` : '');

	const TIMER_TEXT: Record<number, string> = { 0: 'Off', 30: '30 s', 60: '60 s', 120: '2 min' };

	const RPS: Record<string, string> = { rock: '✊', paper: '✋', scissors: '✌️' };
	let rpsShown = $derived((c: string | null | undefined) => (!c ? '…' : s?.rps?.p1 && s?.rps?.p2 ? RPS[c] : '✓'));

	let canClick = $derived(s?.phase === 'striking' || s?.phase === 'stageBan' || s?.phase === 'stagePick');
	const clickStage = (id: number, status: StageStatus) => {
		if (!canClick || status !== 'available') return;
		$electronEmitter.emit(s?.phase === 'stagePick' ? 'PickStage' : 'StrikeStage', id);
	};
	/** Label on a stage that can't be chosen: why. */
	const lockedLabel = (stageId: number, status: StageStatus) => {
		if (status === 'dsr') return 'DSR';
		if (status === 'picked') return 'Played';
		if (status !== 'locked') return '';
		return firstGame && s?.counterpicks?.includes(stageId) ? 'Counterpick' : 'Not legal';
	};

	const other = (p: 1 | 2): 1 | 2 => (p === 1 ? 2 : 1);
	// Characters are picked on the devices; show "picking…" only while that's happening.
	let picking = $derived(s?.phase === 'charSelect' || s?.phase === 'charLock' || s?.phase === 'charPick');

	// Results: the set's games list is the one source (Edit Games). "Report result…" adds a game there,
	// prefilled with this game's characters, stage and the live stocks.
	let reportOpen = $state(false);
	let reportIndex = $state(0);
	const liveStocks = (i: number) => $gameFrame?.players?.[$currentPlayers?.[i]?.playerIndex ?? -1]?.post?.stocksRemaining ?? 0;
	let reportPreset = $state<ComponentProps<typeof AddGameModal>['preset']>();
	const openReport = () => {
		if (s) reportPreset = { chars: [s.characters.p1, s.characters.p2], stageId: s.finalStageId, stocks: [liveStocks(0), liveStocks(1)] };
		reportIndex = $recentGames.length;
		reportOpen = true;
	};

	let endOpen = $state(false);
	const endMatch = (winner: 1 | 2 | null) => {
		endOpen = false;
		$electronEmitter.emit('StrikeEndMatch', winner);
	};

	watch(() => (waiting ? 3 : 0), waits.set);
</script>

{#if active && s}
	<h2 class="heading">Stage striking</h2>
	<div class="frame strike">
		<div class="head" class:row-waits={$waits && (waiting === 'paused' || waiting === 'time')}>
			<span class="grow">
				<b>{PHASE_TEXT[s.phase] ?? s.phase}</b>
				{#if turnText}<span class="note">{turnText}</span>{/if}
			</span>
			{#if $strikeSeconds}<b class="clock">{timerText($strikeSeconds)}</b>{:else if $strikeSeconds === 0}<span class="tag">Time is up</span>{/if}
			{#if s.phase !== 'setComplete'}<span class="tag">Game {s.gameNum}</span>{/if}
			{#if s.paused}
				<span class="tag">Paused</span>
				<button class="btn" class:btn-main={$waits} onclick={() => $electronEmitter.emit('StrikePause', false)}>Resume striking</button>
			{/if}
		</div>

		{#if s.agreement}
			<div class="ask" class:row-waits={$waits && waiting === 'agreement'}>
				<span>{nameOf(s.agreement.requestedBy)} asks to play a stage they already won on (DSR).</span>
				<button class="btn" onclick={() => s?.agreement && $electronEmitter.emit('StrikeAgreeResponse', other(s.agreement.requestedBy), false)}>Decline</button>
				<button class="btn btn-main" onclick={() => s?.agreement && $electronEmitter.emit('StrikeAgreeResponse', other(s.agreement.requestedBy), true)}>Allow</button>
			</div>
		{/if}

		{#if s.phase === 'rpsResult' && s.rps.winner}
			<div class="ask" class:row-waits={$waits && waiting === 'order'}>
				<span>{nameOf(s.rps.winner)} won. They strike</span>
				<button class="btn" class:btn-main={$waits && waiting === 'order'} onclick={() => s?.rps.winner && $electronEmitter.emit('RpsWinnerOrder', s.rps.winner)}>First</button>
				<button class="btn" class:btn-main={$waits && waiting === 'order'} onclick={() => s?.rps.winner && $electronEmitter.emit('RpsWinnerOrder', other(s.rps.winner))}>Second</button>
			</div>
		{/if}

		<StrikeTimeline state={s} accent="var(--secondary-color)" />

		<div class="stages">
			{#each STRIKE_STAGES as stage (stage.stageId)}
				{@const status = stageStatus(s, stage.stageId)}
				{@const label = lockedLabel(stage.stageId, status)}
				<button
					class="stage stage--{status}"
					class:stage--clickable={canClick && status === 'available'}
					title={canClick && status === 'available' ? `${s.phase === 'stagePick' ? 'Pick' : 'Strike'} for ${nameOf(s.currentStriker)}` : stage.name}
					onclick={() => clickStage(stage.stageId, status)}
				>
					<img src="/image/stages/{stage.stageId}.png" alt="" />
					{#if label}<span class="why">{label}</span>{/if}
					<span>{stage.name}</span>
				</button>
			{/each}
		</div>
		{#if canClick}<p class="note">Click a stage to act for {nameOf(s.currentStriker)}.</p>{/if}

		<div class="players">
			{#each [1, 2] as n}
				{@const p = n === 1 ? 1 : 2}
				{@const key = n === 1 ? 'p1' : 'p2'}
				<span class="player" class:player--right={n === 2}>
					<span class="dot" class:dot-ok={connected.includes(p)} class:dot-danger={!connected.includes(p)}></span>
					<span>{nameOf(p)}<span class="note">{connected.includes(p) ? ' is connected' : ' is not connected'}</span></span>
					{#each [s.characters[key], s.partnerCharacters?.[key]] as c, i}
						{#if c != null}<img class="char" src="/image/characters/css/{c}.png" alt="" />{:else if i === 0 && picking}<span class="note">picking…</span>{/if}
					{/each}
					{#if s.phase === 'rps' || s.phase === 'rpsResult'}<span>{rpsShown(s.rps[key])}</span>{/if}
				</span>
			{/each}
		</div>

		{#if s.phase === 'playing'}
			<div class="ask">
				<span class="note">Results come in by themselves</span>
				<button class="btn" onclick={() => $electronEmitter.emit('MarkWarmup')}>Cancel game</button>
				<button class="btn" onclick={openReport}>Report result…</button>
			</div>
		{/if}

		{#if s.phase === 'setComplete'}
			<div class="ask">
				<b>{setResult(s)}</b>
				{#if $startgg?.link && !$startgg.link.done && !$startgg.link.sending}
					<button class="btn" onclick={() => $electronEmitter.emit('ResetSet')}>Close without sending</button>
				{:else}
					<button class="btn btn-main" onclick={() => $electronEmitter.emit('ResetSet')}>Close set</button>
				{/if}
			</div>
		{/if}

		{#if endOpen}
			<div class="ask">
				<span>End the match. Who won?</span>
				<button class="btn" onclick={() => (endOpen = false)}>Cancel</button>
				<button class="btn" onclick={() => endMatch(null)}>No result</button>
				<button class="btn" onclick={() => endMatch(1)}>{s.p1Name}</button>
				<button class="btn" onclick={() => endMatch(2)}>{s.p2Name}</button>
			</div>
		{/if}

		{#if s.phase !== 'setComplete'}
			<div class="timer">
				<span class="note">Timer</span>
				<div class="choices">
					{#each STRIKE_TIMERS as seconds}
						<button class="choice" aria-pressed={s.timer === seconds} onclick={() => $electronEmitter.emit('StrikeTimer', seconds)}>{TIMER_TEXT[seconds]}</button>
					{/each}
				</div>
			</div>
		{/if}

		<div class="controls">
			<button class="btn" disabled={!s.canUndo} onclick={() => $electronEmitter.emit('StrikeUndoAction')}>Undo</button>
			<button class="btn" onclick={() => $electronEmitter.emit('StrikeRestartStep')}>Restart step</button>
			{#if !s.paused}<button class="btn" onclick={() => $electronEmitter.emit('StrikePause', true)}>Pause striking</button>{/if}
			{#if s.phase !== 'setComplete'}<button class="btn end" onclick={() => (endOpen = true)}>End match</button>{/if}
		</div>
	</div>
{/if}

<AddGameModal bind:open={reportOpen} selectedGameIndex={reportIndex} names={[s?.p1Name ?? '', s?.p2Name ?? '']} preset={reportPreset} />

<style>
	.strike { display: flex; flex-direction: column; gap: 0.75rem; padding: 0.875rem; }
	.head { display: flex; flex-wrap: wrap; align-items: flex-start; gap: 0.5rem; }
	.head.row-waits { padding: 0.5rem 0.625rem 0.5rem 0.875rem; border-radius: 0.25rem; }
	.head .grow { flex: 1 1 10rem; }
	.head b { display: block; }
	.ask { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; padding: 0.5rem 0.625rem; border-radius: 0.25rem; }
	.ask:not(.row-waits) { background: var(--tint-color); }
	.ask.row-waits { padding-left: 0.875rem; }
	.ask > :first-child { margin-right: auto; }
	.stages { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 0.5rem; }
	.stage { position: relative; display: flex; flex-direction: column; gap: 0.25rem; font-size: 0.75rem; line-height: 1.25; text-align: center; }
	.stage img { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; border: 2px solid transparent; border-radius: 0.25rem; }
	.stage--locked img, .stage--struck img, .stage--dsr img { filter: grayscale(1) brightness(0.55); }
	.stage--struck::after {
		content: '✕'; position: absolute; left: 0; right: 0; top: 0; aspect-ratio: 16 / 9;
		display: flex; align-items: center; justify-content: center;
		font-size: 1.375rem; font-weight: 700; color: #fff;
	}
	/* Why a stage can't be chosen (Counterpick in game 1, DSR, Not legal, Played). */
	.why { position: absolute; left: 0; right: 0; top: 0; aspect-ratio: 16 / 9; display: flex; align-items: center; justify-content: center; font-weight: 700; color: #fff; text-shadow: 0 1px 3px #000; }
	.stage--picked img { border-color: var(--success-color); }
	.stage--picked .why { display: none; }
	.stage--clickable { cursor: pointer; }
	.stage--clickable:hover img { border-color: var(--secondary-color); }
	.players { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.5rem; }
	.player { display: flex; align-items: center; gap: 0.5rem; }
	.player--right { flex-direction: row-reverse; }
	.char { width: 1.75rem; height: 1.75rem; object-fit: contain; }
	.timer { display: flex; align-items: center; gap: 0.5rem; }
	.head .clock { font-variant-numeric: tabular-nums; }
	.controls { display: flex; flex-wrap: wrap; gap: 0.5rem; }
	.end { margin-left: auto; }
	@media (max-width: 640px) {
		.stages { grid-template-columns: repeat(3, minmax(0, 1fr)); }
		.player--right { flex-direction: row; }
	}
</style>
