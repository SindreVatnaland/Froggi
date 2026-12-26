<script lang="ts">
	import { bingoSession, bingoLobby, ironManSession, ironManLobby, ironManCurrentChar, currentPlayer, bingoRevertMessage, bingoVoteStates } from '$lib/utils/store.svelte';
	import { scale, fly, fade } from 'svelte/transition';
	import { backOut } from 'svelte/easing';
	import { IRONMAN_CHAR_NAMES, IRONMAN_CHAR_FALLBACK } from '$lib/models/types/ironman';
	import { onMount } from 'svelte';
	import type { BingoSession } from '$lib/models/types/bingo';
	import BingoBoardGrid from '$lib/components/bingo/BingoBoardGrid.svelte';
	import IronManRosterGrid from '$lib/components/ironman/IronManRosterGrid.svelte';
	import ScoreProgressBar from '$lib/components/ScoreProgressBar.svelte';
	import SlippiAd from '$lib/components/SlippiAd.svelte';
	import QrCode from '$lib/components/QrCode.svelte';
	import { bingoWinner, LINE_STANDS } from '$lib/utils/minigame';
	import { watch } from '$lib/utils/watch.svelte';

	// One sheet of paper on a see-through page, so it reads over any game. In a window of its own the page is paper too.
	let isPopup = $state(false);
	onMount(() => {
		isPopup = new URLSearchParams(location.search).get('popup') === '1';
		const html = document.documentElement;
		html.classList.add('on-stream');
		if (isPopup) html.style.setProperty('--overlay-bg', 'var(--primary-color)');
		return () => {
			html.classList.remove('on-stream');
			html.style.removeProperty('--overlay-bg');
		};
	});
	const SITE = 'sindrevatnaland.github.io/Froggi';

	let displayBingoBoard: BingoSession['board'] | undefined = $state.raw();

	// Backend serializes result popups — just reflect the current state
	interface VoteResult { description: string; channelName: string }

	const cookingWords = ['cooking', 'vibing', 'plotting', 'scheming', 'rolling', 'heating up', 'stirring', 'brewing', 'deciding', 'gaming', 'locked in', 'calculating', 'big braining', 'in the lab', 'going ham', 'menacing', 'cooked', 'going wild', 'touched', 'activated', 'theory crafting', 'in shambles', 'speedrunning', 'doomscrolling', 'enlightened'];
	let cookingWordIdx = Math.floor(Math.random() * cookingWords.length);
	let cookingText = $state('');
	function startCookingTyper() {
		const word = cookingWords[cookingWordIdx];
		let i = 0;
		function type() {
			cookingText = word.slice(0, i);
			if (i < word.length) { i++; setTimeout(type, 65); }
			else setTimeout(eraseWord, 3000);
		}
		function eraseWord() {
			if (i > 0) { cookingText = word.slice(0, --i); setTimeout(eraseWord, 40); }
			else { cookingWordIdx = (cookingWordIdx + 1) % cookingWords.length; setTimeout(startCookingTyper, 150); }
		}
		type();
	}
	startCookingTyper();

	// Independent typer for opponent vote row — starts at a different random word
	let oppCookingWordIdx = (cookingWordIdx + Math.floor(cookingWords.length / 2) + Math.floor(Math.random() * 4)) % cookingWords.length;
	let oppCookingText = $state('');
	function startOppCookingTyper() {
		const word = cookingWords[oppCookingWordIdx];
		let i = 0;
		function type() {
			oppCookingText = word.slice(0, i);
			if (i < word.length) { i++; setTimeout(type, 65); }
			else setTimeout(eraseWord, 3000);
		}
		function eraseWord() {
			if (i > 0) { oppCookingText = word.slice(0, --i); setTimeout(eraseWord, 40); }
			else { oppCookingWordIdx = (oppCookingWordIdx + 1) % cookingWords.length; setTimeout(startOppCookingTyper, 150); }
		}
		type();
	}
	startOppCookingTyper();

	// ── Bingo timer ────────────────────────────────────────────────────────────
	let now = $state(Date.now());
	setInterval(() => (now = Date.now()), 1000);

	function formatTime(s: number): string {
		const h = Math.floor(s / 3600);
		const m = Math.floor((s % 3600) / 60);
		const sec = s % 60;
		if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
		return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
	}

	// ── Bingo win animation ────────────────────────────────────────────────────
	type AnimPhase = 'idle' | 'playing' | 'exit' | 'winner' | 'winner-ad';
	let animPhase: AnimPhase = $state('idle');
	let isLocalWinner = $state(false);
	let exitingBoxIndices = $state(new Set<number>());
	let winElapsedSeconds = $state(0);
	let winTriggered = false;
	let exitTimers: ReturnType<typeof setTimeout>[] = [];

	function clearExitTimers() {
		exitTimers.forEach(clearTimeout);
		exitTimers = [];
	}

	function triggerWinExit(count: number) {
		animPhase = 'exit';
		const order = shuffleIndices(count);
		order.forEach((idx, step) => {
			exitTimers.push(setTimeout(() => {
				exitingBoxIndices = new Set([...exitingBoxIndices, idx]);
			}, LINE_STANDS + Math.floor((step / count) * 900)));
		});
		exitTimers.push(setTimeout(() => { animPhase = 'winner'; }, LINE_STANDS + 1300));
		exitTimers.push(setTimeout(() => { animPhase = 'winner-ad'; }, LINE_STANDS + 11300));
		exitTimers.push(setTimeout(() => { animPhase = 'playing'; }, LINE_STANDS + 181300));
	}

	function shuffleIndices(n: number): number[] {
		const arr = Array.from({ length: n }, (_, i) => i);
		for (let i = n - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[arr[i], arr[j]] = [arr[j], arr[i]];
		}
		return arr;
	}

	// ── Bingo state ───────────────────────────────────────────────────────────
	let bingoBoard = $derived($bingoSession?.board);
	// ── Active game detection ──────────────────────────────────────────────────
	// displayBingoBoard persists after session clears so the overlay stays visible
	let activeGame = $derived($ironManSession ? 'ironman' : ($bingoSession || displayBingoBoard) ? 'bingo' : null);
	let bingoSize = $derived(displayBingoBoard?.size ?? 5);
	let bingoRole = $derived($bingoSession?.role ?? 'solo');
	let localName = $derived($currentPlayer?.displayName || 'You');
	let opponentName = $derived($bingoSession?.opponentName ?? null);
	let winState = $derived($bingoSession?.winState ?? null);
	let localWinTiles = $derived(new Set<number>(winState?.localWinTileIndices ?? []));
	let oppWinTiles = $derived(new Set<number>(winState?.oppWinTileIndices ?? []));
	let localControlledLines = $derived(winState?.localControlledLines ?? []);
	let oppControlledLines = $derived(winState?.oppControlledLines ?? []);
	let bingoHasWon = $derived(winState?.hasWon ?? false);
	let localScore = $derived(winState?.localScore ?? 0);
	let oppScore = $derived(winState?.oppScore ?? null);
	let scoreTarget = $derived(winState?.scoreTarget ?? 3);
	let localWinner = $derived(winState?.localWinner ?? false);
	let oppWinner = $derived(winState?.oppWinner ?? false);
	// Local vote = the vote whose forRole matches local player's role (or 'all')
	let localVote = $derived((() => {
		if (!$bingoVoteStates) return null;
		const byRole = $bingoVoteStates[bingoRole as 'host' | 'guest'] ?? null;
		if (byRole) return byRole;
		// solo mode: host slot with forRole 'all'
		const host = $bingoVoteStates.host;
		if (host?.forRole === 'all') return host;
		return null;
	})());
	let oppVote = $derived((() => {
		if (!$bingoVoteStates || bingoRole === 'solo') return null;
		const oppRole = bingoRole === 'host' ? 'guest' : 'host';
		return $bingoVoteStates[oppRole] ?? null;
	})());
	let localVoteActive = $derived(localVote?.active ?? false);
	let oppVoteActive = $derived(oppVote?.active ?? false);
	let voteTimeLeft = $derived((() => {
		if (!localVote?.active) return null;
		return Math.max(0, Math.floor((localVote.startedAt + localVote.durationMs - now) / 1000));
	})());
	let voteTotalVotes = $derived(localVote?.options.reduce((s, o) => s + o.votes, 0) ?? 0);
	let currentVoteResult = $derived((() => {
		if (!$bingoVoteStates) return null as VoteResult | null;
		const h = $bingoVoteStates.host;
		const g = $bingoVoteStates.guest;
		const r = (h && !h.active && h.result) ? h.result : (g && !g.active && g.result) ? g.result : null;
		if (!r) return null as VoteResult | null;
		return { description: r.description, channelName: r.channelName ?? 'Chat' };
	})());
	let timerEnabled = $derived($bingoSession?.settings?.timer?.enabled ?? false);
	let timerSecondsLeft = $derived((() => {
		if (!timerEnabled || !$bingoSession) return null;
		const end = $bingoSession.startedAt + $bingoSession.settings.timer.durationMinutes * 60 * 1000;
		return Math.max(0, Math.floor((end - now) / 1000));
	})());
	// ── Iron Man state ─────────────────────────────────────────────────────────
	let imSession = $derived($ironManSession);
	let imLocalRoster = $derived(imSession?.localRoster ?? null);
	let imOpponentRoster = $derived(imSession?.opponentRoster ?? null);
	let imRole = $derived(imSession?.role ?? 'solo');
	let imLocalName = $derived(imSession?.localName ?? 'You');
	let imOpponentName = $derived(imSession?.opponentName ?? 'Opponent');
	let imWinner = $derived(imSession?.winner ?? null);
	let imSettings = $derived(imSession?.settings);
	let imVariant = $derived(imSettings?.variant ?? 'standard');
	let imCharOrder = $derived(imSettings?.charOrder ?? 'fixed');
	let imActiveCharId = $derived($ironManCurrentChar.localCharId);
	let imDisplaySlot = $derived((() => {
		if (!imLocalRoster || imWinner) return null;
		const active = imLocalRoster.slots.find(s => s.characterId === imActiveCharId);
		if (active) return active;
		if (imCharOrder === 'free') return null;
		if (imVariant === 'full_roster' || imVariant === 'challenge') {
			if (imLocalRoster.currentIndex >= imLocalRoster.slots.length) return null;
			return imLocalRoster.slots[imLocalRoster.currentIndex];
		}
		return imLocalRoster.slots.find(s => !s.depleted) ?? null;
	})());
	let imSelectingChar = $derived(!!imLocalRoster && !imWinner && imCharOrder === 'free' && imActiveCharId == null);
	let imDisplaySlotLabel = $derived(imActiveCharId != null ? 'Playing' : 'Next');
	let imLocalProgress = $derived(imLocalRoster
		? (imVariant !== 'standard' ? imLocalRoster.slots.filter(s => s.completed).length : imLocalRoster.slots.filter(s => s.depleted).length)
		: 0);
	let imLocalTotal = $derived(imLocalRoster?.slots.length ?? 0);
	let imOppProgress = $derived(imOpponentRoster
		? (imVariant !== 'standard' ? imOpponentRoster.slots.filter(s => s.completed).length : imOpponentRoster.slots.filter(s => s.depleted).length)
		: 0);
	let imOppTotal = $derived(imOpponentRoster?.slots.length ?? 0);

	watch(() => bingoBoard, (board) => {
		if (board) displayBingoBoard = board;
	});
	watch(() => bingoBoard?.id, (boardId) => {
		clearExitTimers();
		winTriggered = false;
		exitingBoxIndices = new Set();
		animPhase = boardId ? 'playing' : 'idle';
	});
	watch(() => [animPhase, bingoBoard, bingoHasWon] as const, ([phase, board, hasWon]) => {
		if (phase !== 'playing' || !board || winTriggered || !hasWon) return;
		winTriggered = true;
		winElapsedSeconds = $bingoSession ? Math.floor((now - $bingoSession.startedAt) / 1000) : 0;
		isLocalWinner = winState?.localWinner ?? false;
		triggerWinExit(board.tiles.length);
	});
</script>

<div class="stage" class:stage--popup={isPopup}>
	<div class="view">
		{#if !activeGame}
			<div class="sheet sheet--middle" in:fade|global={{ duration: 350, delay: 200 }} out:fade|global={{ duration: 200 }}>
				<p class="brand"><img src="/icon.png" alt="" /> Froggi</p>
				<p class="big">
					{$bingoLobby?.opponentConnected || $ironManLobby?.opponentConnected ? 'Ready to start'
						: $bingoLobby || $ironManLobby ? 'Waiting for a friend'
						: 'No game is open'}
				</p>
				<div class="code"><QrCode value="https://{SITE}/" /></div>
				<p class="small">{SITE}</p>
			</div>

		{:else if activeGame === 'ironman' && imSession && imLocalRoster}
			{#if imWinner}
				<div class="sheet sheet--win" out:fade|global={{ duration: 200 }}>
					<div class="stamp" class:stamp--mine={imWinner === 'local'} in:scale|global={{ duration: 450, start: 1.6, easing: backOut }}>
						<p class="won">Iron Man!</p>
						<p class="big">{imWinner !== 'local' ? `${imOpponentName} wins` : imLocalName === 'You' ? 'You win' : `${imLocalName} wins`}</p>
					</div>
				</div>
			{:else}
				<div class="sheet" out:fade|global={{ duration: 200 }}>
					<IronManRosterGrid
						roster={imLocalRoster}
						settings={imSession.settings}
						isLocal={true}
						variant={imVariant}
						activeGameCharId={$ironManCurrentChar.localCharId}
						iconSizeOverride="11cqmin"
						cols={8}
						showActiveMarker={imCharOrder !== 'free'}
					/>
					<ScoreProgressBar localName={imLocalName} localScore={imLocalProgress} target={imLocalTotal} />
					{#if imRole !== 'solo' && imOpponentRoster}
						<hr />
						<IronManRosterGrid
							roster={imOpponentRoster}
							settings={imSession.settings}
							isLocal={false}
							obscured={imSession.settings.hideOpponent}
							variant={imVariant}
							activeGameCharId={$ironManCurrentChar.oppCharId}
							iconSizeOverride="11cqmin"
							cols={8}
							showActiveMarker={imCharOrder !== 'free'}
						/>
						<ScoreProgressBar localName={imOpponentName} localScore={imOppProgress} target={imOppTotal} mine={false} />
					{/if}
					{#if imDisplaySlot}
						<p class="next" in:fly|global={{ y: 8, duration: 200 }}>
							<img src="/image/characters/css/{IRONMAN_CHAR_FALLBACK[imDisplaySlot.characterId] ?? imDisplaySlot.characterId}.png" alt="" />
							{imDisplaySlotLabel}: {IRONMAN_CHAR_NAMES[imDisplaySlot.characterId]}
						</p>
					{:else if imSelectingChar}
						<p class="next" in:fly|global={{ y: 8, duration: 200 }}>Choosing a character</p>
					{/if}
				</div>
			{/if}

		{:else if animPhase === 'winner'}
			<div class="sheet sheet--win" out:fade|global={{ duration: 220 }}>
				<div class="stamp" class:stamp--mine={isLocalWinner} class:stamp--both={localWinner && oppWinner} in:scale|global={{ duration: 400, start: 1.6, easing: backOut }}>
					<p class="won">Bingo!</p>
					<p class="big">{$bingoSession && bingoWinner($bingoSession)}</p>
					<p>in {formatTime(winElapsedSeconds)}</p>
				</div>
			</div>
		{:else if animPhase === 'winner-ad'}
			<div class="sheet sheet--middle" in:scale|global={{ duration: 500, start: 0.82, easing: backOut }} out:fade|global={{ duration: 220 }}>
				<p class="brand"><img src="/icon.png" alt="" /> Froggi</p>
				<SlippiAd />
				<div class="code"><QrCode value="https://{SITE}/" /></div>
				<p class="small">{SITE}</p>
			</div>

		{:else}
			<div class="sheet" out:fade|global={{ duration: 220 }}>
				{#if timerSecondsLeft !== null && animPhase !== 'exit'}
					<p class="time" class:time--short={timerSecondsLeft <= 300}>{timerSecondsLeft === 0 ? "Time's up!" : formatTime(timerSecondsLeft)}</p>
				{/if}
				<div class="board">
					{#if animPhase === 'exit'}<p class="won behind" in:fade|global={{ duration: 300 }}>Bingo!</p>{/if}
					<BingoBoardGrid
						tiles={displayBingoBoard?.tiles ?? []}
						size={bingoSize}
						role={bingoRole}
						{localWinTiles}
						{oppWinTiles}
						{exitingBoxIndices}
						{isLocalWinner}
						{localControlledLines}
						{oppControlledLines}
						animateEntry={true}
					/>
				</div>
				{#if animPhase !== 'exit' && winState}
					<ScoreProgressBar
						{localScore}
						localName={$bingoSession?.localName || localName}
						localNote={localVoteActive ? `chat is ${cookingText}` : ''}
						{oppScore}
						oppName={opponentName ?? 'Opponent'}
						oppNote={oppVoteActive ? `chat is ${oppCookingText}` : ''}
						target={scoreTarget}
						{localWinner}
						{oppWinner}
					/>
				{/if}
				{#if localVoteActive && localVote && animPhase !== 'exit'}
					<div class="vote" in:fly|global={{ y: 8, duration: 300 }} out:fade|global={{ duration: 180 }}>
						<p class="vote-title"><b>{localVote.question ?? 'Chat votes'}</b>{#if voteTimeLeft !== null}<b>{voteTimeLeft}s</b>{/if}</p>
						<div class="options">
							{#each localVote.options as option, i}
								{@const share = voteTotalVotes > 0 ? Math.round((option.votes / voteTotalVotes) * 100) : 0}
								<div>
									<p class="option"><span class="key">{i + 1}</span><span>{option.label}</span><span>{share}%</span></p>
									<div class="track"><div class="bar" style="width:{share}%"></div></div>
								</div>
							{/each}
						</div>
					</div>
				{/if}
			</div>
			{#if currentVoteResult && animPhase !== 'exit'}
				<div class="news" in:fly|global={{ y: -16, duration: 380, delay: 400, easing: backOut }} out:fade|global={{ duration: 200 }}>
					<p>{currentVoteResult.channelName}'s chat voted</p>
					<p class="big">{currentVoteResult.description}</p>
				</div>
			{:else if $bingoRevertMessage}
				<div class="news" in:scale|global={{ start: 0.9, duration: 300, easing: backOut }} out:fade|global={{ duration: 200 }}>
					<p class="big">{$bingoRevertMessage.split(' — ')[0]}</p>
					<p>{$bingoRevertMessage.split(' — ')[1] ?? ''}</p>
				</div>
			{/if}
		{/if}
	</div>
</div>

<style>
	/* Only while this page is open: its style stays loaded when the app goes on to another one. */
	:global(html.on-stream), :global(html.on-stream body) {
		background: var(--overlay-bg, transparent) !important;
		margin: 0 !important;
		padding: 0 !important;
		overflow: hidden !important;
		width: 100%;
		height: 100%;
	}

	.stage { position: fixed; inset: 0; overflow: hidden; }
	/* 1cqmin = a hundredth of its width: 8 px in OBS at 800 x 1100. */
	.view { position: relative; width: 100%; height: 100%; container-type: size; }
	.stage--popup { display: flex; justify-content: center; }
	.stage--popup .view { width: auto; max-width: 100%; aspect-ratio: 8 / 11; }

	.sheet {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		display: flex;
		flex-direction: column;
		gap: 1.2cqmin;
		padding: 1cqmin;
		border: 1px solid var(--secondary-color);
		border-radius: 0.375rem;
		background: var(--primary-color);
		color: var(--secondary-color);
		font-size: 2.8cqmin;
		line-height: 1.35;
	}
	.sheet--middle { top: 50%; left: 50%; right: auto; align-items: center; padding: 4cqmin 6cqmin; transform: translate(-50%, -50%); }
	.sheet--win { height: 100cqmin; align-items: center; justify-content: center; }
	.stage--popup .sheet { border-color: transparent; }

	.big { font-size: 4.5cqmin; font-weight: 700; }
	.small { font-size: 2cqmin; color: var(--muted-color); }
	.brand { display: flex; align-items: center; gap: 1.5cqmin; font-size: 5.5cqmin; font-weight: 700; }
	.brand img { width: 9cqmin; height: 9cqmin; image-rendering: pixelated; }

	/* The win: the same round stamp as on the board, over the whole sheet. */
	.stamp {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		width: 86cqmin;
		height: 86cqmin;
		border-radius: 50%;
		background: var(--line-color);
		text-align: center;
	}
	.stamp--mine { background: var(--accent-color); }
	.stamp--both { background: linear-gradient(90deg, var(--accent-color) 50%, var(--line-color) 50%); }
	.won { font-size: 16cqmin; font-weight: 800; line-height: 1.1; }

	.time { font-size: 4cqmin; font-weight: 700; line-height: 1.2; text-align: center; font-variant-numeric: tabular-nums; }
	/* The last five minutes: turned around. */
	.time--short { border-radius: 0.25rem; background: var(--secondary-color); color: var(--primary-color); }

	.board {
		position: relative;
		width: 100%;
		aspect-ratio: 1;
	}
	.behind { position: absolute; inset: 0; display: grid; place-items: center; }

	hr { border-top: 1px solid var(--line-color); }
	.next { display: flex; align-items: center; gap: 1.5cqmin; font-size: 3.4cqmin; font-weight: 600; }
	.next img { width: 8cqmin; height: 8cqmin; object-fit: contain; }

	.vote { padding-top: 1cqmin; border-top: 1px solid var(--line-color); }
	.vote-title { display: flex; justify-content: space-between; gap: 2cqmin; font-size: 3.4cqmin; }
	.options { display: grid; grid-template-columns: 1fr 1fr; gap: 1cqmin 2.5cqmin; }
	.option { display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 1.2cqmin; font-weight: 600; }
	.key { display: grid; place-items: center; width: 1.6em; height: 1.6em; border: 1px solid var(--secondary-color); border-radius: 0.25rem; }
	.track { height: 1.2cqmin; margin-top: 0.4cqmin; overflow: hidden; border: 1px solid var(--secondary-color); border-radius: 1cqmin; }
	.bar { height: 100%; background: var(--accent-color); transition: width 0.4s ease-out; }

	/* What the chat did, or a tile that was taken back: over the board. */
	.news {
		position: absolute;
		top: 40cqmin;
		left: 8cqmin;
		right: 8cqmin;
		padding: 3cqmin;
		border: 2px solid var(--secondary-color);
		border-radius: 0.375rem;
		background: var(--accent-color);
		color: var(--secondary-color);
		font-size: 2.8cqmin;
		text-align: center;
	}
	.code { width: 140px; height: 140px; }
</style>
