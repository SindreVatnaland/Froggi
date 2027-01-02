<script lang="ts">
	import { beforeNavigate, goto } from '$app/navigation';
	import { page } from '$lib/utils/pageStore';
	import { onMount, onDestroy } from 'svelte';
	import { Pencil } from 'lucide-svelte';
	import { isConnected, isElectron, strikeSeat, strikeSeconds, strikeState, electronEmitter, urls } from '$lib/utils/store.svelte';
	import { STAGE_DATA } from '$lib/models/constants/stageData';
	import PhoneLiveGame from '$lib/components/set/PhoneLiveGame.svelte';
	import CharPicker from '$lib/components/set/CharPicker.svelte';
	import StrikeTimeline from '$lib/components/set/StrikeTimeline.svelte';
	import { alsoCalled, forgetPlayer, sideOf } from '$lib/utils/ownPlayer';
	import { bansLeft, finalScore, setWinnerOf, stageStatus, timerText } from '$lib/utils/strikeStageStatus';
	import { watch } from '$lib/utils/watch.svelte';

	// The player's secret from their QR link (/set/p/N?t=…) — phones aren't authorised, so every
	// striking action carries it. Without it (host browser) actions go through the host password.
	const token = (): string | undefined => $page.url.searchParams.get('t') ?? undefined;

	// Players type their own name (tag); the host can still overwrite it from the dashboard.
	let editingName = $state(false);
	let nameDraft = $state('');
	const startEditName = () => {
		nameDraft = myName;
		editingName = true;
	};
	const saveName = () => {
		if (!editingName) return;
		editingName = false;
		if (!nameDraft.trim() || nameDraft.trim() === myName) return;
		if (station && sideOf([nameDraft], [myName, oppName]) === 2) return notMe(); // they had tapped the wrong name
		$electronEmitter.emit('StrikeSetName', playerNum, nameDraft, token());
		alsoCalled(nameDraft);
	};

	// Keep the phone screen on while striking. Wake Lock needs HTTPS (ngrok / Tailscale links);
	// on plain-HTTP LAN links it isn't available and the screen may still dim.
	let wakeLock: { release: () => Promise<void> } | null = null;
	const requestWakeLock = async () => {
		try {
			wakeLock = (await (navigator as any).wakeLock?.request('screen')) ?? null;
		} catch {
			wakeLock = null;
		}
	};
	// The lock is dropped whenever the page is hidden — take it again on return.
	const onVisibility = () => {
		if (document.visibilityState !== 'visible') return;
		requestWakeLock();
	};
	const connect = () => $electronEmitter.emit('StrikePlayerConnect', playerNum, token());
	const mine = token(); // the address is the next page's when this one goes
	onDestroy(() => $electronEmitter.emit('StrikePlayerLeave', playerNum, mine));

	// No app chrome here: the root layout marks /set/p/ as an overlay page by its path.
	onMount(() => {
		requestWakeLock();
		document.addEventListener('visibilitychange', onVisibility);
		return () => {
			document.removeEventListener('visibilitychange', onVisibility);
			wakeLock?.release().catch(() => undefined);
		};
	});

	const STAGE_NAMES: Record<number, string> = {
		2: 'Fountain of Dreams', 3: 'Pokémon Stadium', 6: 'Brinstar',
		7: 'Corneria', 8: "Yoshi's Story", 10: 'Mute City',
		11: 'Rainbow Cruise', 17: 'Green Greens', 22: 'Venom',
		28: 'Dream Land N64', 31: 'Battlefield', 32: 'Final Destination',
	};

	function stageName(id: number): string {
		return STAGE_DATA[id]?.name ?? STAGE_NAMES[id] ?? `Stage ${id}`;
	}

	function hideImgOnError(e: Event) {
		(e.currentTarget as HTMLImageElement).style.display = 'none';
	}

	// The link's side; after the host swaps sides (Edit set) the same link plays the other side.
	let linkNum = $derived(parseInt($page.params.num) as 1 | 2);
	let playerNum = $derived(($strikeState?.sidesSwapped ? (linkNum === 1 ? 2 : 1) : linkNum) as 1 | 2);
	let myKey = $derived(playerNum === 1 ? 'p1' : 'p2');
	let s = $derived($strikeState);
	let phase = $derived(s?.phase ?? 'lobby');
	let offline = $derived($isConnected === false);
	/** Nothing can be tapped. */
	let blocked = $derived(offline || (!!s?.paused && phase !== 'lobby'));

	// Another set begins, or this one was closed: does this link still play? Else back to the setup's code, where the next
	// players tap their names, if the phone came from there.
	// Also when the host made a new code in the middle of a set: nobody is connected then. Only at a change: every message is
	// answered with the whole state, so asking at each one never ends.
	let step = '';
	let listed = false;
	let over = $derived(!!token() && $strikeSeat?.asked === token() && !$strikeSeat?.seat);
	let station = $derived($page.url.searchParams.get('k'));
	/** To the names of this setup. This page is replaced, and what is below it stays known (station page). */
	const toNames = () => goto(`/set/station?k=${station}`, { replace: true, state: { below: history.state?.below } });
	const notMe = () => {
		forgetPlayer(); // or this phone sits down for them again
		toNames();
	};
	// The browser's back and the swipe mean the same, as long as "Not …?" is there.
	beforeNavigate(({ type }) => {
		if (type === 'popstate' && phase !== 'setComplete') forgetPlayer();
	});

	let myName = $derived(playerNum === 1 ? (s?.p1Name ?? 'Player 1') : (s?.p2Name ?? 'Player 2'));
	let oppName = $derived(playerNum === 1 ? (s?.p2Name ?? 'Player 2') : (s?.p1Name ?? 'Player 1'));
	let isMyTurn = $derived(s?.currentStriker === playerNum);
	let rpsWinner = $derived(s?.rps?.winner);
	let myRps = $derived(playerNum === 1 ? s?.rps?.p1 : s?.rps?.p2);
	let lastWinner = $derived(s?.lastWinner);
	let isWinner = $derived(lastWinner === playerNum);
	let isLoser = $derived(lastWinner !== null && lastWinner !== playerNum);
	let myChar = $derived(playerNum === 1 ? s?.characters?.p1 : s?.characters?.p2);
	let oppChar = $derived(playerNum === 1 ? s?.characters?.p2 : s?.characters?.p1);
	let strikesLeft = $derived(bansLeft(s) ?? 0);
	/** Both have picked: from here on each sees what the other one plays. */
	let met = $derived(myChar != null && oppChar != null);
	let myPartnerChar = $derived(playerNum === 1 ? s?.partnerCharacters?.p1 : s?.partnerCharacters?.p2);
	let oppPartnerChar = $derived(playerNum === 1 ? s?.partnerCharacters?.p2 : s?.partnerCharacters?.p1);
	let myMembers = $derived(s?.ruleset === 'doubles' ? (playerNum === 1 ? s?.teamMembers?.p1 : s?.teamMembers?.p2) ?? ['Player 1', 'Player 2'] : []);
	let characters = $derived(myMembers.length ? 'characters' : 'character');

	function rpsChoice(choice: 'rock' | 'paper' | 'scissors') {
		if (myRps !== null && myRps !== undefined) return;
		$electronEmitter.emit('RpsChoice', playerNum, choice, token());
	}

	const undo = () => $electronEmitter.emit('StrikeUndoAction', playerNum, token());


	function strikeOrder(first: 1 | 2) {
		$electronEmitter.emit('RpsWinnerOrder', first, token());
	}

	// Stages the picker may not choose (they already won there) — still shown so players can agree.
	// Pick phase: every legal stage (starters + counterpicks), in place, with its status.
	let pickStages = $derived([...new Set([...(s?.starters ?? []), ...(s?.counterpicks ?? [])])]);
	let myDsrStages = $derived((s?.dsrStages?.[playerNum === 1 ? 'p1' : 'p2'] ?? []).filter(
		(id) => !(s?.stages ?? []).includes(id) && !(s?.bans ?? []).includes(id),
	));

	let confirmAgreeStage: number | null = $state(null);

	// Get the opponent's attention when a request arrives (vibrate where supported).
	let lastAgreementKey = '';

	function requestAgreement(stageId: number) {
		$electronEmitter.emit('StrikeAgreeRequest', playerNum, stageId, token());
	}

	function answerAgreement(accept: boolean) {
		$electronEmitter.emit('StrikeAgreeResponse', playerNum, accept, token());
	}

	function strikeStage(stageId: number) {
		$electronEmitter.emit('StrikeStage', stageId, token());
	}

	function pickStage(stageId: number) {
		$electronEmitter.emit('PickStage', stageId, token());
	}

	// Doubles: the team picks for both its players at once (CharPicker), singles one character.
	function confirmChars(chars: number[]) {
		$electronEmitter.emit('SelectCharacter', playerNum, chars[0], token(), chars[1]);
	}

	const RPS_EMOJI: Record<string, string> = { rock: '✊', paper: '✋', scissors: '✌️' };

	// I'm here: as the page opens, and again whenever it got its connection back.
	watch(() => $isConnected || $isElectron, (on) => {
		if (on) connect();
	});
	watch(() => [s, playerNum] as const, () => {
		if (!s) return;
		const now = (s.connectedPlayers ?? []).includes(playerNum);
		if ((phase !== step && (phase === 'lobby' || phase === 'charSelect')) || (listed && !now)) connect();
		[step, listed] = [phase, now];
	});
	watch(() => over && !!station, (gone) => {
		if (gone) toNames();
	});
	watch(() => s?.agreement, (asked) => {
		const now = asked ? `${asked.requestedBy}-${asked.stageId}` : '';
		if (now && now !== lastAgreementKey && asked?.requestedBy !== playerNum) navigator.vibrate?.([120, 60, 120]);
		lastAgreementKey = now;
	});
</script>

{#snippet stage()}
	{#if s?.finalStageId !== null}
	<div class="stage-display">
		<img src="/image/stages/{s?.finalStageId}.png" alt="" class="stage-display-img" />
		<span>{stageName(s?.finalStageId ?? -1)}</span>
	</div>
	{/if}
{/snippet}

{#snippet versus()}
	<div class="char-vs">
		{#each [[myName, myChar, myPartnerChar], [oppName, oppChar, oppPartnerChar]] as [name, char, partner], i}
			{#if i}<span class="vs-label">vs</span>{/if}
			{#if char != null}
			<div class="char-vs-side">
				<div class="char-vs-imgs">{#each [char, partner].filter((id) => id != null) as id}<img src="/image/characters/css/{id}.png" alt="" class="char-vs-img" />{/each}</div>
				<span>{name}</span>
			</div>
			{/if}
		{/each}
	</div>
{/snippet}

<!-- Who plays what, small beside the names: from the moment both are known. -->
{#snippet icons(char: number | null | undefined, partner: number | null | undefined)}
	{#if met}{#each [char, partner].filter((id) => id != null) as id}<img src="/image/characters/{id}/0/stock.png" alt="" class="top-char" />{/each}{/if}
{/snippet}

<div class="player-root">

	{#if over}
	<div class="waiting-screen">
		{#if station}
			<!-- On the way to the names of the next set. -->
			<p class="waiting-hint">Connecting to Froggi…</p>
		{:else}
			<p class="app-name">This link is old</p>
			<p class="waiting-hint">Ask for the new one.</p>
		{/if}
	</div>
	{:else}
	{#if offline}
	<div class="paused-bar">No connection, trying again…</div>
	{:else if s?.paused && phase !== 'lobby'}
	<div class="paused-bar">Paused by the TO, wait a moment</div>
	{/if}
	<!-- Always-visible score bar -->
	{#if s && phase !== 'lobby'}
	<div class="top-bar">
		<div class="top-score" class:top-score--me={true}>
			{#if editingName}
				<!-- svelte-ignore a11y_autofocus -->
				<input class="name-input" maxlength="30" bind:value={nameDraft} onkeydown={(e) => e.key === 'Enter' && saveName()} onblur={saveName} autofocus />
			{:else}
				<button class="top-name top-name--edit" title="Change your name" disabled={offline || phase === 'setComplete'} onclick={startEditName}>{myName}{#if phase !== 'setComplete'}{' '}<Pencil size={13} class="inline" />{/if}</button>
			{/if}
			{@render icons(myChar, myPartnerChar)}
			<span class="top-pts pts-active">{(playerNum === 1 ? s?.score?.p1 : s?.score?.p2) ?? 0}</span>
		</div>
		<span class="top-sep">-</span>
		<div class="top-score top-score--opp">
			<span class="top-pts">{(playerNum === 1 ? s?.score?.p2 : s?.score?.p1) ?? 0}</span>
			{@render icons(oppChar, oppPartnerChar)}
			<span class="top-name">{oppName}</span>
		</div>
	</div>
	{/if}

	<fieldset disabled={blocked}>
	<div class="player-body">
		{#if ['striking', 'stageBan', 'stagePick', 'charLock', 'charPick', 'playing'].includes(phase)}
			<div class="timeline-wrap"><StrikeTimeline state={s} /></div>
		{/if}
		{#if $strikeSeconds !== null && !offline}
			<p class="clock" class:clock--urgent={$strikeSeconds <= 5}>
				{#if $strikeSeconds}{timerText($strikeSeconds)}{:else}<span class="tag">Time is up</span>{/if}
			</p>
		{/if}

		<!-- LOBBY / CONNECTING -->
		{#if phase === 'lobby'}
		{@const oppNum = playerNum === 1 ? 2 : 1}
		{@const connected = s?.connectedPlayers ?? []}
		{@const iAmConnected = $urls && !offline}
		{@const oppConnected = connected.includes(oppNum)}
		<div class="waiting-screen">
			<p class="app-name">Froggi</p>
			<p class="waiting-role">Stage striking, {s?.ruleset === 'doubles' ? 'team' : 'player'} {playerNum}</p>
			<div class="conn-status-list">
				<div class="conn-status-row">
					<span class="dot" class:dot-ok={iAmConnected} class:dot-warning={!iAmConnected}></span>
					<span class="conn-label">You</span>
					<span class="conn-state">{iAmConnected ? 'Connected' : 'Connecting…'}</span>
				</div>
				<div class="conn-status-row">
					<span class="dot" class:dot-ok={oppConnected} class:dot-warning={!oppConnected}></span>
					<span class="conn-label">Opponent</span>
					<span class="conn-state">{oppConnected ? 'Connected' : 'Not connected'}</span>
				</div>
			</div>
			<p class="waiting-hint">{s ? 'Waiting for the TO to start the set.' : 'Connecting to Froggi…'}</p>
		</div>

		<!-- RPS -->
		{:else if phase === 'rps'}
		{@const draws = myRps ? 0 : (s?.rps?.draws?.length ?? 0)}
		<div class="phase-section">
			{#if met}{@render versus()}{/if}
			<!-- Other words each time: whoever picked last sees the same buttons again. -->
			<div class="turn" class:row-waits={!blocked && !myRps}><p class="phase-title">{draws > 1 ? `${draws} draws in a row, pick again` : draws ? "It's a draw, pick again" : 'Rock, paper, scissors'}</p></div>
			{#if myRps}
			<p class="phase-sub">You picked {RPS_EMOJI[myRps]}. Waiting for {oppName}…</p>
			{:else}
			<div class="rps-btns">
				<button class="rps-btn" onclick={() => rpsChoice('rock')}>✊<span>Rock</span></button>
				<button class="rps-btn" onclick={() => rpsChoice('paper')}>✋<span>Paper</span></button>
				<button class="rps-btn" onclick={() => rpsChoice('scissors')}>✌️<span>Scissors</span></button>
			</div>
			{/if}
		</div>

		<!-- RPS RESULT: winner chooses strike order -->
		{:else if phase === 'rpsResult'}
		<div class="phase-section">
			{#if met}{@render versus()}{/if}
			{#if rpsWinner === playerNum}
			<div class="turn" class:row-waits={!blocked}>
				<p class="phase-title">You won RPS</p>
				<p class="phase-sub">Strike first or second?</p>
			</div>
			<div class="rps-btns">
				<button class="rps-btn" onclick={() => strikeOrder(playerNum)}>1st<span>Strike first</span></button>
				<button class="rps-btn" onclick={() => strikeOrder(playerNum === 1 ? 2 : 1)}>2nd<span>Strike second</span></button>
			</div>
			{:else}
			<p class="phase-title">{oppName} won RPS</p>
			<p class="phase-sub">Waiting for them to choose the strike order…</p>
			{/if}
		</div>

		<!-- STRIKING (G1) -->
		{:else if phase === 'striking'}
		<div class="phase-section">
			{#if isMyTurn}
			<div class="turn" class:row-waits={!blocked}>
				<p class="phase-title">Your turn, strike {strikesLeft} {strikesLeft === 1 ? 'stage' : 'stages'}</p>
				<p class="phase-sub">Tap a stage to strike it</p>
			</div>
			<div class="stage-grid-p">
				{#each s?.starters ?? [] as stageId}
				{#if !s?.strikes?.includes(stageId)}
				<button class="stage-btn" onclick={() => strikeStage(stageId)}>
					<img src="/image/stages/{stageId}.png" alt={stageName(stageId)} class="stage-btn-img" />
					<span>{stageName(stageId)}</span>
				</button>
				{:else}
				<div class="stage-btn stage-btn--struck">
					<img src="/image/stages/{stageId}.png" alt={stageName(stageId)} class="stage-btn-img" />
					<span>{stageName(stageId)}</span>
					<span class="strike-x">✕</span>
				</div>
				{/if}
				{/each}
			</div>
			{:else}
			<p class="phase-title">{oppName} is striking…</p>
			<p class="phase-sub">{strikesLeft} {strikesLeft === 1 ? 'stage' : 'stages'} to go</p>
			<div class="stage-grid-p stage-grid-p--passive">
				{#each s?.starters ?? [] as stageId}
				<div class="stage-btn" class:stage-btn--struck={s?.strikes?.includes(stageId)}>
					<img src="/image/stages/{stageId}.png" alt={stageName(stageId)} class="stage-btn-img" />
					<span>{stageName(stageId)}</span>
					{#if s?.strikes?.includes(stageId)}<span class="strike-x">✕</span>{/if}
				</div>
				{/each}
			</div>
			{/if}
		</div>

		<!-- STAGE BAN -->
		{:else if phase === 'stageBan'}
		<div class="phase-section">
			{#if isMyTurn}
			<div class="turn" class:row-waits={!blocked}>
				<p class="phase-title">Ban a stage</p>
			</div>
			<div class="stage-grid-p">
				{#each s?.stages ?? [] as stageId}
				{#if !s?.strikes?.includes(stageId)}
				<button class="stage-btn" onclick={() => strikeStage(stageId)}>
					<img src="/image/stages/{stageId}.png" alt={stageName(stageId)} class="stage-btn-img" />
					<span>{stageName(stageId)}</span>
				</button>
				{:else}
				<div class="stage-btn stage-btn--struck">
					<img src="/image/stages/{stageId}.png" alt="" class="stage-btn-img" />
					<span>{stageName(stageId)}</span>
					<span class="strike-x">✕</span>
				</div>
				{/if}
				{/each}
			</div>
			{:else}
			<p class="phase-title">{oppName} is banning a stage…</p>
			<div class="stage-grid-p stage-grid-p--passive">
				{#each s?.stages ?? [] as stageId}
				<div class="stage-btn" class:stage-btn--struck={s?.strikes?.includes(stageId)}>
					<img src="/image/stages/{stageId}.png" alt={stageName(stageId)} class="stage-btn-img" />
					<span>{stageName(stageId)}</span>
					{#if s?.strikes?.includes(stageId)}<span class="strike-x">✕</span>{/if}
				</div>
				{/each}
			</div>
			{/if}
		</div>

		<!-- STAGE PICK -->
		{:else if phase === 'stagePick'}
		<div class="phase-section">
			{#if s?.agreement}
				{#if s.agreement.requestedBy === playerNum}
				<p class="phase-title">Waiting for {oppName}…</p>
				<p class="phase-sub">You asked to play {stageName(s.agreement.stageId)}</p>
				<button class="undo-like btn" onclick={() => answerAgreement(false)}>Cancel request</button>
				{:else}
				<div class="turn" class:row-waits={!blocked}>
					<p class="phase-title">{oppName} wants to play {stageName(s.agreement.stageId)}</p>
					<p class="phase-sub">They already won a game there, so it is up to you</p>
				</div>
				<img src="/image/stages/{s.agreement.stageId}.png" alt="" class="stage-display-img" />
				<div class="rps-btns">
					<button class="rps-btn" onclick={() => answerAgreement(true)}>✓<span>Agree</span></button>
					<button class="rps-btn" onclick={() => answerAgreement(false)}>✕<span>Decline</span></button>
				</div>
				{/if}
			{:else if isMyTurn}
			<div class="turn" class:row-waits={!blocked}>
				<p class="phase-title">Pick a stage</p>
			</div>
			<!-- Every legal stage stays in place: banned ones greyed, DSR ones red. -->
			<div class="stage-grid-p">
				{#each pickStages as stageId}
				{@const status = stageStatus(s, stageId)}
				{#if status === 'dsr'}
				<button class="stage-btn stage-btn--dsr" disabled={!s?.allowAgreement} onclick={() => (confirmAgreeStage = stageId)}>
					<img src="/image/stages/{stageId}.png" alt={stageName(stageId)} class="stage-btn-img" />
					<span>{stageName(stageId)}</span>
					<span class="dsr-tag">{s?.allowAgreement ? 'You won here, ask' : 'You already won here'}</span>
				</button>
				{:else if status === 'struck'}
				<div class="stage-btn stage-btn--struck">
					<img src="/image/stages/{stageId}.png" alt="" class="stage-btn-img" />
					<span>{stageName(stageId)}</span>
					<span class="strike-x">✕</span>
				</div>
				{:else}
				<button class="stage-btn" onclick={() => pickStage(stageId)}>
					<img src="/image/stages/{stageId}.png" alt={stageName(stageId)} class="stage-btn-img" />
					<span>{stageName(stageId)}</span>
				</button>
				{/if}
				{/each}
			</div>
			{#if confirmAgreeStage !== null}
			<div class="frame row ask">
				<span class="grow">Ask {oppName} to play {stageName(confirmAgreeStage)}?</span>
				<button class="btn" onclick={() => (confirmAgreeStage = null)}>Cancel</button>
				<button class="btn btn-main" onclick={() => { requestAgreement(confirmAgreeStage ?? 0); confirmAgreeStage = null; }}>Ask</button>
			</div>
			{/if}
			{:else}
			<p class="phase-title">{oppName} is picking a stage…</p>
			<div class="stage-grid-p stage-grid-p--passive">
				{#each pickStages as stageId}
				{@const status = stageStatus(s, stageId)}
				<div class="stage-btn" class:stage-btn--struck={status === 'struck' || status === 'dsr'}>
					<img src="/image/stages/{stageId}.png" alt={stageName(stageId)} class="stage-btn-img" />
					<span>{stageName(stageId)}{status === 'dsr' ? ', DSR' : ''}</span>
					{#if status === 'struck'}<span class="strike-x">✕</span>{/if}
				</div>
				{/each}
			</div>
			{/if}
		</div>

		<!-- CHAR SELECT (double blind) -->
		{:else if phase === 'charSelect'}
		<div class="phase-section">
			{#if myChar !== null && myChar !== undefined}
			<div class="char-picked">
				<div class="char-picked-imgs"><img src="/image/characters/css/{myChar}.png" alt="" class="char-picked-img" />{#if myPartnerChar != null}<img src="/image/characters/css/{myPartnerChar}.png" alt="" class="char-picked-img" />{/if}</div>
				<p class="phase-sub">Locked in. Waiting for {oppName}…</p>
			</div>
			{:else}
			<div class="turn" class:row-waits={!blocked}>
				<p class="phase-title">{myName}, pick your {characters}</p>
				<p class="phase-sub">Double blind: don't show your screen</p>
			</div>
			<CharPicker members={myMembers} onconfirm={confirmChars} />
			{/if}
		</div>

		<!-- CHAR LOCK (winner locks) -->
		{:else if phase === 'charLock'}
		<div class="phase-section">
			{#if isWinner}
			{#if myChar !== null && myChar !== undefined}
			<div class="char-picked">
				<div class="char-picked-imgs"><img src="/image/characters/css/{myChar}.png" alt="" class="char-picked-img" />{#if myPartnerChar != null}<img src="/image/characters/css/{myPartnerChar}.png" alt="" class="char-picked-img" />{/if}</div>
				<p class="phase-sub">Locked in. {oppName} is picking…</p>
			</div>
			{:else}
			<div class="turn" class:row-waits={!blocked}>
				<p class="phase-title">Lock your {characters}</p>
				<p class="phase-sub">Visible to {oppName}</p>
			</div>
			<CharPicker members={myMembers} onconfirm={confirmChars} />
			{/if}
			{:else}
			<p class="phase-title">{oppName} is locking their {characters}…</p>
			{@render stage()}
			{/if}
		</div>

		<!-- CHAR PICK (loser picks seeing winner's char) -->
		{:else if phase === 'charPick'}
		<div class="phase-section">
			{#if isLoser}
			{#if myChar !== null && myChar !== undefined}
			<div class="char-picked">
				<div class="char-picked-imgs"><img src="/image/characters/css/{myChar}.png" alt="" class="char-picked-img" />{#if myPartnerChar != null}<img src="/image/characters/css/{myPartnerChar}.png" alt="" class="char-picked-img" />{/if}</div>
				<p class="phase-sub">Locked in</p>
			</div>
			{:else}
			<div class="turn" class:row-waits={!blocked}>
				<p class="phase-title">Pick your {characters}</p>
				{#if oppChar !== null && oppChar !== undefined}
				<div class="opp-locked">
					<span class="phase-sub">{oppName} locked:</span>
					<img src="/image/characters/css/{oppChar}.png" alt="" class="char-sm" />{#if oppPartnerChar != null}<img src="/image/characters/css/{oppPartnerChar}.png" alt="" class="char-sm" />{/if}
				</div>
				{/if}
			</div>
			<CharPicker members={myMembers} onconfirm={confirmChars} />
			{/if}
			{:else}
			<p class="phase-title">{oppName} is picking their {characters}…</p>
			{#if myChar !== null && myChar !== undefined}
			<div class="char-picked">
				<div class="char-picked-imgs"><img src="/image/characters/css/{myChar}.png" alt="" class="char-picked-img" />{#if myPartnerChar != null}<img src="/image/characters/css/{myPartnerChar}.png" alt="" class="char-picked-img" />{/if}</div>
			</div>
			{/if}
			{/if}
		</div>

		<!-- PLAYING -->
		{:else if phase === 'playing'}
		<div class="phase-section playing-view">
			<p class="phase-title">Game {s?.gameNum}</p>
			{@render stage()}
			{@render versus()}
			{#if !s?.elsewhere}<PhoneLiveGame p1Name={s?.p1Name ?? 'Player 1'} p2Name={s?.p2Name ?? 'Player 2'} />{/if}
		</div>

		<!-- SET COMPLETE -->
		{:else if phase === 'setComplete'}
		{@const score = s && finalScore(s)}
		<div class="phase-section set-complete-view">
			<p class="complete-label">
				{s && setWinnerOf(s) === playerNum ? '🏆 You win the set!' : `${oppName} wins the set`}
			</p>
			{#if score}<p class="complete-score">{score.join(' - ')}</p>{/if}
		</div>
		{/if}

		<!-- Game history -->
		{#if phase !== 'lobby' && (s?.games?.filter(g => !g.warmup)?.length ?? 0) > 0}
		{@const countedGames = (s?.games ?? []).filter(g => !g.warmup)}
		<div class="game-history">
			<p class="history-label">Games</p>
			{#each countedGames as game, i}
			{@const myCharId = (playerNum === 1 ? game.p1Char : game.p2Char) ?? 0}
			{@const oppCharId = (playerNum === 1 ? game.p2Char : game.p1Char) ?? 0}
			{@const iWon = game.winner === playerNum}
			<div class="history-row">
				<span class="h-gnum">G{i + 1}</span>
				<img class="h-char" class:h-win={iWon} class:h-lose={!iWon}
					src="/image/characters/{myCharId}/0/stock.png" alt="" />
				<img class="h-stage" src="/image/stages/{game.stageId}.png" alt=""
					onerror={hideImgOnError} />
				<img class="h-char" class:h-win={!iWon} class:h-lose={iWon}
					src="/image/characters/{oppCharId}/0/stock.png" alt="" />
				<span class="h-result" class:h-result--w={iWon} class:h-result--l={!iWon}>
					{iWon ? 'W' : 'L'}
				</span>
			</div>
			{/each}
		</div>
		{/if}

	</div>
	</fieldset>
	{#if phase !== 'lobby' && phase !== 'setComplete' && (station || s?.mayUndo === playerNum)}
	<div class="foot">
		{#if station}<button class="btn-quiet not-me" disabled={offline} onclick={notMe}>Not {myName}?</button>{/if}
		{#if s?.mayUndo === playerNum}<button class="btn" disabled={offline} onclick={undo}>Undo</button>{/if}
	</div>
	{/if}
	{/if}
</div>

<!-- Here and not in the styles below: those stay after the page is left, and Home could not scroll any more. -->
<svelte:head><style>body { overflow: hidden; }</style></svelte:head>

<style>
	.player-root {
		position: fixed; inset: 0;
		display: flex; flex-direction: column;
		background: var(--primary-color);
		color: var(--secondary-color);
		font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
		overflow-wrap: anywhere; /* a name can be 30 letters without a space */
	}

	/* A long name gets what the other one leaves. */
	.top-bar {
		display: grid; grid-template-columns: minmax(0, auto) auto minmax(0, auto); align-items: center; justify-content: center;
		gap: 0.75rem; padding: 0.6rem 1rem;
		background: var(--tint-color);
		border-bottom: 1px solid var(--line-color);
		flex-shrink: 0;
	}
	.top-score { display: flex; align-items: center; gap: 0.5rem; }
	.timeline-wrap { margin-bottom: 0.9rem; }
	.top-name { font-size: 0.8125rem; font-weight: 600; }
	.top-char { width: 1.25rem; height: 1.25rem; object-fit: contain; flex-shrink: 0; }
	.top-name--edit { background: none; border: none; color: inherit; padding: 0; cursor: pointer; text-align: right; }
	.name-input { width: 9rem; min-width: 0; font-size: 0.8125rem; font-weight: 600; padding: 0.15rem 0.4rem; border-radius: 0.25rem; border: 1px solid var(--secondary-color); background: var(--tint-color); color: var(--secondary-color); }
	.top-sep { font-size: 1rem; color: var(--line-color); }
	.top-pts { font-size: 1rem; font-weight: 700; color: var(--muted-color); }
	.pts-active { color: var(--secondary-color); }

	fieldset { flex: 1; min-height: 0; min-width: 0; display: flex; flex-direction: column; }
	fieldset:disabled .player-body { opacity: 0.45; }

	/* One screen, no scrolling: the phase fills what's left and the stages stretch into it. On a small phone they keep a size that
	   shows them and the page scrolls: the phase never gets smaller than what is in it, or the games below would lie over it. */
	.player-body {
		flex: 1; min-height: 0; overflow-y: auto;
		display: flex; flex-direction: column;
		padding: 0.75rem 1rem;
	}
	/* In the middle of a wide window. */
	.player-body > * { width: 100%; max-width: 56rem; margin-inline: auto; }

	.waiting-screen {
		flex: 1; display: flex; flex-direction: column; align-items: center;
		justify-content: center; gap: 0.6rem; text-align: center; padding: 1.5rem;
	}
	.app-name {
		font-size: 1.375rem; font-weight: 700; color: var(--secondary-color);
		margin-bottom: 0.1rem;
	}
	.waiting-role {
		font-size: 0.8125rem; color: var(--muted-color); margin-bottom: 0.5rem;
	}
	.conn-status-list {
		display: flex; flex-direction: column; gap: 0.4rem;
		background: var(--tint-color); border-radius: 0.375rem;
		padding: 0.6rem 1rem; min-width: 180px; margin-bottom: 0.25rem;
	}
	.conn-status-row {
		display: flex; align-items: center; gap: 0.6rem;
	}
	.conn-status-row .dot-warning { animation: blink 1.2s ease-in-out infinite; }
	.conn-label {
		font-size: 0.8125rem; font-weight: 600; color: var(--muted-color);
		min-width: 5rem; text-align: left;
	}
	.conn-state {
		font-size: 0.8125rem; color: var(--muted-color);
	}
	@keyframes blink {
		0%, 100% { opacity: 1; } 50% { opacity: 0.2; }
	}
	.waiting-hint {
		font-size: 0.75rem; color: var(--muted-color); max-width: 260px; line-height: 1.5;
	}

	.phase-section { flex: 1 0 auto; display: flex; flex-direction: column; gap: 0.6rem; }
	/* My turn: yellow. */
	.turn { display: flex; flex-direction: column; gap: 0.25rem; }
	.turn.row-waits { padding: 0.5rem 0.75rem 0.5rem 0.875rem; border-radius: 0.25rem; }
	.phase-title { font-size: 1rem; font-weight: 700; margin: 0; text-align: center; }
	.phase-sub { font-size: 0.8125rem; color: var(--muted-color); margin: 0; text-align: center; }

	.clock {
		flex-shrink: 0; display: flex; align-items: center; justify-content: center;
		height: 2.25rem; margin-bottom: 0.5rem;
		font-size: 1.75rem; font-weight: 700; font-variant-numeric: tabular-nums;
	}
	.clock--urgent { color: var(--danger-color); }

	.foot {
		flex-shrink: 0; display: flex; align-items: center; min-height: 3rem; gap: 0.75rem;
		padding: 0.375rem max(1rem, 50% - 28rem) calc(0.375rem + env(safe-area-inset-bottom)); border-top: 1px solid var(--line-color);
	}
	.foot .btn { margin-left: auto; height: 2.25rem; padding: 0 1.25rem; }
	.not-me { flex: 0 1 auto; min-width: 0; height: 2.25rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

	.rps-btns { display: flex; gap: 0.75rem; flex-wrap: wrap; }
	.rps-btn {
		flex: 1; min-width: 80px; padding: 1.2rem 0.5rem;
		display: flex; flex-direction: column; align-items: center; gap: 0.4rem;
		font-size: 2rem; background: var(--tint-color);
		border: 1px solid var(--line-color); border-radius: 0.375rem;
		color: var(--secondary-color); cursor: pointer;
	}
	.rps-btn span { font-size: 0.8125rem; }
	.rps-btn:active { background: var(--line-color); }

	.stage-grid-p {
		flex: 1 1 0px; min-height: 13rem; max-height: 34rem;
		display: grid; gap: 0.5rem;
		grid-template-columns: repeat(4, minmax(0, 1fr)); grid-auto-rows: minmax(0, 1fr);
	}
	/* Each is two columns wide, so that a last row that isn't full stands in the middle: 2 beside each other, 3 in a wide window. */
	.stage-grid-p > * { grid-column-end: span 2; }
	@media (orientation: portrait) { .stage-grid-p > :last-child:nth-child(odd) { grid-column-start: 2; } }
	@media (orientation: landscape) {
		.stage-grid-p { min-height: 8.5rem; grid-template-columns: repeat(6, minmax(0, 1fr)); }
		.stage-grid-p > :nth-last-child(2):nth-child(3n + 1) { grid-column-start: 2; }
		.stage-grid-p > :last-child:nth-child(3n + 1) { grid-column-start: 3; }
	}
	/* Dim the images, not the labels — opacity washes out to white in light mode. */
	.stage-grid-p--passive { pointer-events: none; }
	.stage-grid-p--passive .stage-btn-img { filter: saturate(0.6) brightness(0.7); }

	.stage-btn {
		position: relative; min-width: 0; min-height: 0;
		display: flex; flex-direction: column; align-items: center;
		background: var(--tint-color); border: 1px solid var(--line-color);
		border-radius: 0.375rem; overflow: hidden; cursor: pointer;
		font-size: 0.75rem; text-align: center; color: var(--secondary-color);
	}
	.stage-btn:active { border-color: var(--secondary-color); }
	.stage-btn--struck { opacity: 0.55; pointer-events: none; }
	.stage-btn--struck .stage-btn-img { filter: grayscale(1) brightness(0.55); }
	.stage-btn-img { width: 100%; flex: 1; min-height: 0; object-fit: cover; display: block; }
	.strike-x {
		position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
		font-size: 1.8rem; color: var(--danger-color); font-weight: 700;
	}

	.char-picked-imgs { display: flex; gap: 0.5rem; }
	.char-picked { display: flex; flex-direction: column; align-items: center; gap: 0.5rem; padding: 1rem 0; }
	.char-picked-img { width: 96px; height: 96px; object-fit: contain; }

	.opp-locked { display: flex; align-items: center; justify-content: center; gap: 0.5rem; }
	.char-sm { width: 48px; height: 48px; object-fit: contain; }

	.playing-view { align-items: center; padding-top: 1rem; }
	.stage-display { display: flex; flex-direction: column; align-items: center; gap: 0.3rem; font-size: 0.8125rem; }
	.stage-display-img { width: 180px; height: 100px; object-fit: cover; border-radius: 0.375rem; }
	.char-vs { display: flex; align-items: center; justify-content: center; gap: 1rem; margin-top: 0.5rem; }
	.char-vs-side { display: flex; flex-direction: column; align-items: center; gap: 0.25rem; font-size: 0.8125rem; }
	.char-vs-imgs { display: flex; gap: 0.25rem; }
	.char-vs-img { width: 72px; height: 72px; object-fit: contain; }
	.char-vs-imgs > :not(:only-child) { width: 56px; height: 56px; }
	.vs-label { font-size: 0.75rem; color: var(--muted-color); }

	.set-complete-view { align-items: center; padding-top: 2rem; gap: 0.5rem; }
	.complete-label { font-size: 1.375rem; font-weight: 700; }
	.complete-score { font-size: 2.5rem; font-weight: 700; color: var(--secondary-color); }

	/* One compact line of game chips — never pushes the stages off screen. */
	.game-history {
		flex-shrink: 0;
		margin-top: 0.6rem;
		padding-top: 0.5rem;
		border-top: 1px solid var(--line-color);
		display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 0.35rem;
	}
	.history-label {
		font-size: 0.75rem; font-weight: 700; color: var(--muted-color); margin-right: 0.2rem;
	}
	.history-row {
		display: flex; align-items: center; gap: 0.3rem;
		padding: 0.15rem 0.4rem; border-radius: 0.25rem; background: var(--tint-color);
	}
	.h-gnum { font-size: 0.75rem; font-weight: 600; color: var(--muted-color); }
	.h-char { width: 1.1rem; height: 1.1rem; object-fit: contain; }
	.h-win { opacity: 1; }
	.h-lose { opacity: 0.35; }
	.h-stage { width: 2.2rem; height: 1.25rem; object-fit: cover; border-radius: 0.25rem; opacity: 0.75; }
	.h-result { font-size: 0.75rem; font-weight: 700; }
	.h-result--w { color: var(--secondary-color); }
	.h-result--l { color: var(--muted-color); }
	.stage-btn--dsr {
		position: relative;
		outline: 2px solid var(--danger-color);
		opacity: 0.85;
	}
	.stage-btn--dsr:disabled {
		opacity: 0.4;
	}
	.dsr-tag {
		font-size: 0.75rem;
		font-weight: 700;
	}
	.undo-like { align-self: center; }
	.ask { position: sticky; bottom: -0.75rem; background: var(--primary-color); } /* in sight, as "Confirm" for a character */
	.paused-bar { background: var(--secondary-color); color: var(--primary-color); text-align: center; font-size: 0.8125rem; font-weight: 700; padding: 0.4rem; }
</style>
