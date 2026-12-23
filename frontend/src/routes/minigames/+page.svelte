<script context="module" lang="ts">
	/** The friend whose next game I wait for. Kept while other pages are open. */
	let waitingFor = '';
</script>

<script lang="ts">
	import {
		bingoSession, bingoLobby, electronEmitter, currentPlayer,
		urls, remoteAccess, ngrokStatus, tailscaleStatus, bingoLeaderboard,
		ironManSession, ironManLobby, ironManLeaderboard, ironManCurrentChar,
		froggiSettings, twitchUsername, bingoVoteStates, pendingJoinCode,
	} from '$lib/utils/store.svelte';
	import { dev } from '$app/environment';
	import { groupBy, shuffle } from 'lodash';
	import { encryptUrl, decryptUrl, isEncryptedHash } from '$lib/utils/urlCrypto';
	import { fly } from 'svelte/transition';
	import { onDestroy, onMount } from 'svelte';
	import { generateBoard } from '$lib/utils/bingoGenerator';
	import { getWinState } from '$lib/utils/bingoWinCondition';
	import type { BingoSettings, BingoRole, BingoDifficulty, BingoWinCondition, BingoVoteActionType } from '$lib/models/types/bingo';
	import type { IronManSettings, IronManRoster, IronManCharSelection, IronManRandomSync, IronManSession } from '$lib/models/types/ironman';
	import { IRONMAN_CHARS, IRONMAN_CHAR_NAMES, IRONMAN_CHAR_FALLBACK } from '$lib/models/types/ironman';
	import { tooltip } from 'svooltip';
	import BingoBoardGrid from '$lib/components/bingo/BingoBoardGrid.svelte';
	import IronManRosterGrid from '$lib/components/ironman/IronManRosterGrid.svelte';
	import IronManPicker from '$lib/components/ironman/IronManPicker.svelte';
	import ScoreProgressBar from '$lib/components/ScoreProgressBar.svelte';
	import SlippiAd from '$lib/components/SlippiAd.svelte';
	import OverlayRow from '$lib/components/OverlayRow.svelte';
	import NgrokShareRow from '$lib/components/NgrokShareRow.svelte';
	import HostInviteRow from '$lib/components/HostInviteRow.svelte';
	import HostSetupModal from '$lib/components/HostSetupModal.svelte';
	import { hostSetup } from '$lib/utils/hostSetup';

	type Game = 'bingo' | 'ironman';

	let selectedGame: Game | null = null;

	// ── Alone, hosting, joined, or two players at this computer ──────────────
	let connMode: 'idle' | 'host' | 'guest' | 'local' = waitingFor ? 'guest' : 'idle';
	$: mode = (connMode === 'idle' ? 'solo' : connMode) as 'solo' | 'host' | 'guest' | 'local';
	$: open = $bingoSession ?? $bingoLobby ?? $ironManSession ?? $ironManLobby;

	// Opened again while hosting or playing: back to where it was, with the same rules.
	let restored = false;
	$: if (open && !restored) {
		restored = true;
		if (connMode === 'idle' && open.role !== 'solo') connMode = open.role;
		selectedGame = $bingoSession || $bingoLobby ? 'bingo' : 'ironman';
		settings = ($bingoSession ?? $bingoLobby)?.settings ?? settings;
		imSettings = ($ironManSession ?? $ironManLobby)?.settings ?? imSettings;
	}

	// ── Joining a friend ──────────────────────────────────────────────────────
	let guestPersistUrl = waitingFor;
	let showJoinView = false;
	let joinHash = '';
	let joinConnecting = false;
	let joinError = '';
	/** On the way to the host: until the game opens here, or ten seconds have passed. */
	let connecting = false;
	let connectTimer: ReturnType<typeof setTimeout> | undefined;
	let hostPollTimer: ReturnType<typeof setInterval> | null = null;

	function join(game: Game, url: string) {
		connecting = true;
		clearTimeout(connectTimer);
		connectTimer = setTimeout(() => (connecting = false), 10000);
		selectedGame = game;
		$electronEmitter.emit(game === 'bingo' ? 'BingoPeerConnect' : 'IronManPeerConnect', url);
	}

	async function openGameOf(url: string): Promise<Game | null> {
		const res = await fetch(url + '/lobby-info', { headers: { 'ngrok-skip-browser-warning': 'true' } });
		if (!res.ok) throw new Error(`lobby-info ${res.status}`);
		return (await res.json()).game;
	}

	/** The host has not chosen a game, or is between two: join when the next one opens. */
	function waitForGame(url: string) {
		if (hostPollTimer) return;
		const timer = setInterval(async () => {
			const game = await openGameOf(url).catch(() => null);
			if (!game || hostPollTimer !== timer) return;
			stopWaiting();
			join(game, url);
		}, 2000);
		hostPollTimer = timer;
	}

	function stopWaiting() {
		if (hostPollTimer) clearInterval(hostPollTimer);
		hostPollTimer = null;
	}

	$: if (open) {
		connecting = false;
		stopWaiting();
	}
	// A guest is where the host is.
	$: if (open && connMode === 'guest') selectedGame = $bingoSession || $bingoLobby ? 'bingo' : 'ironman';
	$: if (connMode === 'guest' && !open && !connecting && !joinConnecting) {
		selectedGame = null;
		if (guestPersistUrl) waitForGame(guestPersistUrl);
		else connMode = 'idle';
	}

	async function joinGame() {
		const raw = joinHash.trim();
		if (!raw) return;
		joinConnecting = true;
		joinError = '';
		try {
			const url = (isEncryptedHash(raw) ? decryptUrl(raw, $froggiSettings?.version ?? 'froggi') : raw).replace(/\/$/, '');
			const own = [$remoteAccess?.ngrok, $remoteAccess?.tailscale, $urls?.external, $urls?.local].map((u) => u?.replace(/\/$/, ''));
			if (own.includes(url)) {
				joinError = 'This is your own code. Send it to a friend, and they join you.';
			} else {
				const game = await openGameOf(url);
				connMode = 'guest';
				guestPersistUrl = waitingFor = url;
				showJoinView = false;
				if (game) join(game, url);
			}
		} catch (err) {
			console.warn('[Froggi] Join failed:', err);
			joinError = 'Could not connect. Check the code, and that you both have the same version of Froggi.';
		}
		joinConnecting = false;
	}

	function disconnectGuest() {
		stopWaiting();
		connecting = false;
		confirmingEnd = false;
		guestPersistUrl = waitingFor = '';
		connMode = 'idle';
		selectedGame = null;
		$electronEmitter.emit('StopBingo');
		$electronEmitter.emit('StopIronMan');
	}

	// A froggi://join/<code> link or Discord "Join" landed here.
	$: if ($pendingJoinCode) {
		joinHash = $pendingJoinCode;
		pendingJoinCode.set(null);
		showJoinView = true;
		void joinGame();
	}

	// ── Hosting ───────────────────────────────────────────────────────────────

	// Public-invite toggle state: owned here so it survives HostInviteRow's remount
	// when the host picks a game (host entry → per-game block).
	let invitePublic = false;
	// Game start clears the public invite backend-side; keep the host UI toggle in sync.
	$: if (isActive || imIsActive) invitePublic = false;

	function resetInvite() {
		if (!invitePublic) return;
		invitePublic = false;
		$electronEmitter.emit('SetLobbyPublic', false);
	}

	/** An installed, signed-in ngrok is started for the host. */
	function startNgrok() {
		const s = $ngrokStatus;
		if (s?.installed && s?.authenticated && !s?.running) $electronEmitter.emit('NgrokStart');
	}

	// The setup popup (HostSetupModal) shows while this is on and a step is missing.
	let hostSetupOpen = false;

	function enterHostMode() {
		connMode = 'host';
		showJoinView = false;
		if (setup.state !== 'ready') startNgrok();
		hostSetupOpen = true;
	}

	function enterLocalMode() {
		connMode = 'local';
		selectedGame = 'ironman';
	}

	function closeGame() {
		showingRestartSettings = false;
		confirmingEnd = false;
		if (inLobby || isActive) $electronEmitter.emit('StopBingo');
		if (imInLobby || imIsActive) $electronEmitter.emit('StopIronMan');
	}

	/** Back to choosing a game. A friend stays, and joins the next one. */
	function backToGames() {
		closeGame();
		resetInvite();
		selectedGame = null;
		if (connMode === 'local') connMode = 'idle';
	}

	function leaveHostMode() {
		backToGames();
		hostSetupOpen = false;
		connMode = 'idle';
	}

	function hostGame(game: Game) {
		closeGame();
		selectedGame = game;
		if (game === 'bingo') $electronEmitter.emit('BingoStartLobby');
		else $electronEmitter.emit('IronManStartLobby', imSettings);
	}

	// Where a friend reaches this host: ngrok first, else Tailscale with Funnel on.
	$: setup = hostSetup($ngrokStatus, $tailscaleStatus, $remoteAccess);
	$: shareUrl = setup.state === 'ready' ? setup.url : '';
	$: usesTailscale = setup.state === 'ready' && setup.via === 'tailscale';
	$: shareCode = shareUrl ? encryptUrl(shareUrl, $froggiSettings?.version ?? 'froggi') : '';
	$: overlayBase = ($remoteAccess?.tailscale ?? $urls?.external ?? $urls?.local ?? '').replace(/\/$/, '');
	$: overlayUrl = overlayBase && `${overlayBase}/obs/game-preview`;
	// Watch-opponent overlay (their live game streamed over the peer).
	$: opponentOverlayUrl = overlayBase && `${overlayBase}/obs/opponent`;

	// ── Bingo ─────────────────────────────────────────────────────────────────
	const difficulties: BingoDifficulty[] = ['easy', 'medium', 'hard'];
	const boardSizes: (3 | 4 | 5)[] = [3, 4, 5];
	const winConditions: { value: BingoWinCondition; label: string; tip: string }[] = [
		{ value: 1, label: '1', tip: 'First to complete 1 line (row, column, or diagonal)' },
		{ value: 2, label: '2', tip: 'First to complete 2 lines' },
		{ value: 3, label: '3', tip: 'First to complete 3 lines' },
		{ value: 4, label: '4', tip: 'First to complete 4 lines' },
		{ value: 5, label: '5', tip: 'First to complete 5 lines' },
		{ value: 'full', label: 'Full Board', tip: 'Complete every tile yourself' },
		{ value: 'lockout', label: 'Lockout', tip: 'The first to complete a tile keeps it.\nHold more than half of the board to win.' },
		{ value: 'rowcontrol', label: 'Row Control', tip: 'The first to complete a tile keeps it.\nHold most of the tiles in a row or column to control it.\nControl 3 to win.' },
	];

	const devVoteActions: { id: BingoVoteActionType; label: string }[] = [
		{ id: 'randomize_opponent_tile', label: 'Randomize' },
		{ id: 'freeze_tile', label: 'Freeze' },
		{ id: 'swap_tiles', label: 'Swap' },
		{ id: 'shuffle_untouched', label: 'Shuffle' },
	];

	let settings: BingoSettings = {
		mode: 'solo',
		boardSize: 5,
		difficulty: 'medium',
		winCondition: 3,
		lines: { rows: true, columns: true, diagonals: true },
		requireQueueAfterGame: false,
		timer: { enabled: false, durationMinutes: 60 },
		twitchEnabled: false,
		twitchChannel: '',
	};

	/** A new preview only when these change, not with the timer or Twitch. */
	const previewOf = (boardSize: BingoSettings['boardSize'], difficulty: BingoDifficulty, winCondition: BingoWinCondition) =>
		generateBoard({ ...settings, boardSize, difficulty, winCondition });
	$: ({ boardSize, difficulty, winCondition } = settings);
	$: previewBoard = previewOf(boardSize, difficulty, winCondition);

	// The host's rules go to the friend, who sees the same.
	$: if (inLobby && mode === 'host') $electronEmitter.emit('BingoUpdateLobbySettings', settings);
	$: if (mode === 'guest' && $bingoLobby?.settings) settings = $bingoLobby.settings;

	/** A new board. The service knows the names and the connection. */
	function startBingo(role: BingoRole) {
		showingRestartSettings = false;
		$electronEmitter.emit('StartBingo', {
			board: generateBoard(settings),
			settings: { ...settings, mode: role === 'solo' ? 'solo' : settings.mode },
			startedAt: Date.now(),
			localPlayerIndex: $currentPlayer?.playerIndex ?? null,
			role,
			opponentConnected: false,
			localName: $currentPlayer?.displayName || 'Player 1',
			opponentName: null,
		});
	}

	let confirmingEnd = false;
	let showingRestartSettings = false;

	/** Alone: back to the games. With a friend: back to the lobby, still together. */
	function endBingo() {
		confirmingEnd = false;
		if (role === 'solo') return backToGames();
		showingRestartSettings = false;
		$electronEmitter.emit('BingoEndToLobby');
	}

	$: inLobby = !!$bingoLobby && !$bingoSession;
	$: session = $bingoSession;
	$: board = session?.board ?? previewBoard;
	$: isActive = !!session;
	$: size = board.size;
	$: role = session?.role ?? 'solo';
	$: opponentConnected = session?.opponentConnected ?? false;
	$: completedCount = board.tiles.filter((b) => b.completed).length;
	$: activeWinCondition = session?.settings?.winCondition ?? settings.winCondition;
	$: win = getWinState(board, activeWinCondition, role === 'solo');
	$: hasWon = win.hasWon;
	$: localPlayerName = session?.localName ?? 'You';
	$: opponentPlayerName = session?.opponentName ?? 'Opponent';

	function winConditionLabel(wc: BingoWinCondition | string): string {
		if (wc === 'lockout') return 'Lockout';
		if (wc === 'full') return 'Full Board';
		if (wc === 'rowcontrol') return 'Row Control';
		return `${wc} line${Number(wc) > 1 ? 's' : ''}`;
	}

	// ── The clock of the game that runs ───────────────────────────────────────
	let now = Date.now();
	let clock: ReturnType<typeof setInterval> | undefined;
	$: running = session ? !session.endedAt : !!imSession && !imSession.endedAt;
	$: {
		clearInterval(clock);
		now = Date.now();
		if (running) clock = setInterval(() => (now = Date.now()), 1000);
	}
	const secondsOf = (game: { startedAt: number; endedAt?: number } | null, now: number) =>
		game ? Math.max(0, Math.floor(((game.endedAt ?? now) - game.startedAt) / 1000)) : 0;
	$: secondsLeft = session?.settings?.timer?.enabled
		? Math.max(0, session.settings.timer.durationMinutes * 60 - secondsOf(session, now))
		: null;

	function formatTime(s: number): string {
		const h = Math.floor(s / 3600);
		const rest = [Math.floor((s % 3600) / 60), s % 60].map((n) => String(n).padStart(2, '0')).join(':');
		return h > 0 ? `${h}:${rest}` : rest;
	}

	// Win ad (SlippiAd after 10s)
	let showWinAd = false;
	let winAdTimer: ReturnType<typeof setTimeout> | null = null;
	$: if (selectedGame === 'bingo' && hasWon && isActive && !showWinAd && !winAdTimer) {
		winAdTimer = setTimeout(() => { showWinAd = true; winAdTimer = null; }, 10000);
	} else if (!hasWon || !isActive) {
		if (winAdTimer) { clearTimeout(winAdTimer); winAdTimer = null; }
		showWinAd = false;
	}

	onMount(() => {
		startNgrok();
		$electronEmitter.emit('GetBingoLeaderboard');
		$electronEmitter.emit('GetIronManLeaderboard');
		$electronEmitter.emit('GetTwitchUsername');
	});

	onDestroy(() => {
		stopWaiting();
		clearTimeout(connectTimer);
		clearInterval(clock);
		if (winAdTimer) clearTimeout(winAdTimer);
		if (teaserTimer) clearTimeout(teaserTimer);
	});

	// ── Chat votes ────────────────────────────────────────────────────────────
	$: vote = role === 'guest' ? $bingoVoteStates?.guest : $bingoVoteStates?.host;
	$: theirVote = role === 'solo' ? null : role === 'guest' ? $bingoVoteStates?.host : $bingoVoteStates?.guest;
	let voteNow = Date.now();
	let voteClock: ReturnType<typeof setInterval> | undefined;
	$: {
		clearInterval(voteClock);
		voteNow = Date.now();
		if (vote?.active) voteClock = setInterval(() => (voteNow = Date.now()), 1000);
	}
	$: voteSecondsLeft = vote?.active ? Math.max(0, Math.ceil((vote.durationMs - (voteNow - vote.startedAt)) / 1000)) : 0;

	// Teaser: typewriter for opponent watching a vote
	const teaserWords = ['cooking', 'scheming', 'plotting', 'brewing', 'thinking', 'buzzing', 'at it', 'deciding'];
	let teaserWordIdx = 0;
	let teaserDisplayed = '';
	let teaserTyping = true;
	let teaserTimer: ReturnType<typeof setTimeout> | null = null;

	function teaserStep() {
		const target = teaserWords[teaserWordIdx];
		if (teaserTyping) {
			if (teaserDisplayed.length < target.length) {
				teaserDisplayed += target[teaserDisplayed.length];
				teaserTimer = setTimeout(teaserStep, 75);
			} else {
				teaserTimer = setTimeout(() => { teaserTyping = false; teaserStep(); }, 900);
			}
		} else {
			if (teaserDisplayed.length > 0) {
				teaserDisplayed = teaserDisplayed.slice(0, -1);
				teaserTimer = setTimeout(teaserStep, 45);
			} else {
				teaserWordIdx = (teaserWordIdx + 1) % teaserWords.length;
				teaserTyping = true;
				teaserTimer = setTimeout(teaserStep, 180);
			}
		}
	}

	$: if (theirVote?.active) {
		if (!teaserTimer) { teaserDisplayed = ''; teaserTyping = true; teaserStep(); }
	} else if (teaserTimer) {
		clearTimeout(teaserTimer);
		teaserTimer = null;
		teaserDisplayed = '';
	}

	// Keep settings in sync with saved Twitch username (only pre-fill, don't re-verify here)
	$: if ($twitchUsername && !settings.twitchChannel) {
		settings = { ...settings, twitchChannel: $twitchUsername };
		twitchChannelStatus = 'idle';
	}

	function saveTwitchChannel(channel: string) {
		$electronEmitter.emit('SaveTwitchUsername', channel);
	}

	let twitchChannelStatus: 'idle' | 'checking' | 'valid' | 'invalid' = 'idle';
	let _twitchVerifyTimer: ReturnType<typeof setTimeout> | null = null;

	function onTwitchChannelInput() {
		twitchChannelStatus = 'idle';
		if (_twitchVerifyTimer) clearTimeout(_twitchVerifyTimer);
		const val = settings.twitchChannel.trim();
		if (!val) return;
		_twitchVerifyTimer = setTimeout(() => verifyTwitchChannel(val), 600);
	}

	async function verifyTwitchChannel(channel: string) {
		if (!channel) { twitchChannelStatus = 'idle'; return; }
		twitchChannelStatus = 'checking';
		try {
			const res = await fetch('https://gql.twitch.tv/gql', {
				method: 'POST',
				headers: { 'Client-Id': 'kimne78kx3ncx6brgo4mv6wki5h1ko', 'Content-Type': 'application/json' },
				body: JSON.stringify([{ query: `{ user(login: "${channel}") { id } }` }]),
			});
			const data = await res.json();
			const exists = data?.[0]?.data?.user != null;
			twitchChannelStatus = exists ? 'valid' : 'invalid';
			if (exists) saveTwitchChannel(channel);
		} catch {
			twitchChannelStatus = 'idle';
		}
	}

	// ── Iron Man ──────────────────────────────────────────────────────────────

	const defaultIronManSettings: IronManSettings = {
		variant: 'standard',
		rosterSize: 7,
		hideOpponent: false,
		stocksPerChar: 4,
		charOrder: 'fixed',
		charSelection: 'pick',
		randomSync: 'shared',
		carryOver: false,
	};
	let imSettings = { ...defaultIronManSettings };
	const imVariants: { value: IronManSettings['variant']; label: string; tip: string }[] = [
		{ value: 'standard', label: 'Standard', tip: 'Crew battle: lose a game, and that character is out.\nThe last player with characters left wins.' },
		{ value: 'full_roster', label: 'Full Roster', tip: 'Win a game with every character.\nThe first to finish wins.' },
		{ value: 'challenge', label: 'Challenge', tip: 'Win with every character in a row.\nOne loss, and you start over.' },
	];
	$: imAvailableVariants = connMode === 'idle' ? imVariants.filter(v => v.value !== 'standard') :
		connMode === 'local' ? imVariants.filter(v => v.value !== 'challenge') :
		imVariants;
	$: if (connMode === 'idle' && imSettings.variant === 'standard') imSettings = { ...imSettings, variant: 'full_roster' };
	$: if (connMode === 'local' && imSettings.variant === 'challenge') imSettings = { ...imSettings, variant: 'standard' };
	const imOrderOptions: { value: IronManSettings['charOrder']; label: string; tip: string }[] = [
		{ value: 'free', label: 'Free', tip: 'Play any character that is left.' },
		{ value: 'fixed', label: 'Fixed', tip: 'Play them in the order you set.' },
		{ value: 'random', label: 'Random', tip: 'The order is drawn when you start.' },
	];
	const imCharSelections: { value: IronManCharSelection; label: string; tip: string }[] = [
		{ value: 'pick', label: 'Pick', tip: 'Choose your characters yourself' },
		{ value: 'random', label: 'Random', tip: 'Your characters are drawn when you start' },
	];
	const imRandomSyncOptions: { value: IronManRandomSync; label: string; tip: string }[] = [
		{ value: 'shared', label: 'Shared', tip: 'You both get the same characters' },
		{ value: 'independent', label: 'Independent', tip: 'You each get your own characters' },
	];
	const imRosterSizes = [5, 7, 11, 15, 25, 26] as const;

	let imSelectedChars: number[] = [];
	let imSelectedCharsP2: number[] = [];

	// The host's rules go to the friend, who sees the same. A running game keeps its own.
	$: if (imInLobby && mode === 'host') $electronEmitter.emit('IronManUpdateLobbySettings', imSettings);
	$: if (mode === 'guest' && $ironManLobby?.settings) imSettings = $ironManLobby.settings;
	$: if (imSession) imSettings = imSession.settings;

	$: imSession = $ironManSession;
	$: imIsActive = !!imSession;
	$: imInLobby = !!$ironManLobby && !imSession;
	$: imRole = imSession?.role ?? 'solo';
	$: imOnline = imRole === 'host' || imRole === 'guest';
	$: imWinner = imSession?.winner ?? null;
	$: imLocalName = imSession?.localName ?? 'You';
	$: imOpponentName = imSession?.opponentName ?? 'Opponent';
	$: imRandomChars = imSettings.charSelection === 'random';
	$: imIsSharedRandom = imRandomChars && imSettings.randomSync === 'shared';
	$: imCanStart = imRandomChars || (imSelectedChars.length === imSettings.rosterSize
		&& (connMode !== 'local' || imSelectedCharsP2.length === imSettings.rosterSize));

	$: imDone = (roster: IronManRoster | null) =>
		roster?.slots.filter((slot) => (imSettings.variant === 'standard' ? !slot.depleted : slot.completed)).length ?? 0;

	$: imLobbyText = ((lobby) => {
		const name = lobby?.opponentName ?? 'Your friend';
		if (!lobby?.opponentConnected) return 'Waiting for your friend to join.';
		if (mode === 'guest' && imIsSharedRandom) return `You both get the same characters when ${name} presses Start.`;
		const status = !lobby.opponentReady ? 'is here' : mode === 'host' ? 'is ready' : 'has started';
		return `${name} ${status}. ${imRandomChars ? 'Press' : 'Choose your characters and press'} ${mode === 'host' ? 'Start' : 'Ready'}.`;
	})($ironManLobby);

	function imBuildRoster(chosen: number[]): IronManRoster {
		const chars = imRandomChars ? shuffle(IRONMAN_CHARS).slice(0, imSettings.rosterSize) : chosen;
		return {
			slots: (imSettings.charOrder === 'random' ? shuffle(chars) : chars).map((characterId) => ({
				characterId, depleted: false, completed: false, stocksRemaining: imSettings.stocksPerChar,
			})),
			currentIndex: 0,
		};
	}

	function imStart(role: IronManSession['role']) {
		const local = role === 'local';
		$electronEmitter.emit('StartIronMan', {
			settings: imSettings,
			localRoster: imBuildRoster(imSelectedChars),
			opponentRoster: local ? imBuildRoster(imSelectedCharsP2) : null,
			role,
			localName: local ? 'P1' : ($currentPlayer?.displayName || 'Player'),
			opponentName: local ? 'P2' : ($ironManLobby?.opponentName ?? null),
			localPlayerIndex: local ? 0 : ($currentPlayer?.playerIndex ?? null),
			opponentConnected: local,
			startedAt: Date.now(),
			winner: null,
			pendingCarryStocks: null,
		});
	}

	/** Alone: back to the games. Two at one computer, or a host: ready for another run. */
	function endIronMan() {
		confirmingEnd = false;
		if (connMode === 'local') $electronEmitter.emit('StopIronMan');
		else if (connMode === 'host') hostGame('ironman');
		else backToGames();
	}

	const imVariantLabel = (variant: IronManSettings['variant']) => imVariants.find(({ value }) => value === variant)?.label;

	// ── Best times (solo) ─────────────────────────────────────────────────────
	interface Times {
		title: string;
		isCurrent: boolean;
		entries: { timeSeconds: number; completedAt: number; version: string }[];
	}
	let showTimes = false;

	$: bingoTimes = Object.entries($bingoLeaderboard.records).map(([key, entries]): Times => {
		const [boardSize, winCondition, difficulty] = key.split('_');
		return {
			title: `${boardSize}×${boardSize}, ${winConditionLabel(winCondition)}, ${difficulty}`,
			isCurrent: key === `${settings.boardSize}_${settings.winCondition}_${settings.difficulty}`,
			entries,
		};
	});
	$: ironManTimes = Object.entries(groupBy(imSettings.variant === 'challenge' ? $ironManLeaderboard.records : $ironManLeaderboard.fullRosterRecords, 'rosterSize'))
		.map(([rosterSize, entries]): Times => ({
			title: `${imVariantLabel(imSettings.variant)}, ${rosterSize} characters`,
			isCurrent: Number(rosterSize) === imSettings.rosterSize,
			entries,
		}));
	$: times = (selectedGame === 'ironman' ? ironManTimes : bingoTimes).sort((a, b) => Number(b.isCurrent) - Number(a.isCurrent));

	function formatDate(ts: number): string {
		return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: '2-digit' });
	}

	// ── Rules ─────────────────────────────────────────────────────────────────
	let showRules = false;
	const rules: Record<Game, { title: string; text?: string; list?: [string, string][] }[]> = {
		bingo: [
			{ title: 'Goal', text: 'Play your own games on Slippi and complete the challenges on the board. A friend plays the same board, and the first to reach the goal wins.' },
			{ title: 'Completing a tile', text: 'Froggi watches your games and checks the tiles off for you. Every one on one game counts. Quit a game, and what it gave you is taken back.' },
			{ title: 'Ways to win', list: [
				['1 to 5 lines', 'Complete that many rows, columns or diagonals.'],
				['Full Board', 'Complete every tile yourself.'],
				['Lockout', 'The first to complete a tile keeps it. Hold more than half of the board to win.'],
				['Row Control', 'The first to complete a tile keeps it. Hold most of the tiles in a row or column to control it. Control 3 to win.'],
			] },
			{ title: 'Chat votes', text: 'Turn on Twitch, and your chat votes every few minutes: freeze, swap, shuffle or change tiles.' },
		],
		ironman: [
			{ title: 'Goal', text: 'Play through a whole roster of characters. Froggi follows your games on Slippi and keeps score.' },
			{ title: 'Variants', list: [
				['Standard', 'Crew battle. Lose a game, and that character is out. The last player with characters left wins.'],
				['Full Roster', 'Win a game with every character. The first to finish wins.'],
				['Challenge', 'Win with every character in a row. One loss, and you start over.'],
			] },
			{ title: 'Order', list: [
				['Free', 'Play any character that is left.'],
				['Fixed', 'Play them in the order you set.'],
				['Random', 'The order is drawn when you start.'],
			] },
			{ title: 'Which games count', text: 'One on one games with a character that is next. Froggi tells you when a game does not count. With a friend, it starts when you have both chosen your characters.' },
			{ title: 'Carry-over', text: 'In Standard, the winner keeps the stocks they lost: they SD down to the stocks they had left when the next game starts.' },
		],
	};
</script>

<HostSetupModal bind:open={hostSetupOpen} {setup} />

<main class="background-primary-color text-secondary-color flex justify-center">
	<div class="w-full max-w-2xl flex flex-col gap-5">

		<!-- Header -->
		<div class="flex items-start justify-between gap-4 flex-wrap">
			<div>
				<div class="flex items-center gap-2">
					{#if !isActive && !imIsActive && (selectedGame || connMode !== 'idle')}
						<button class="back-btn" on:click={connMode === 'guest' ? disconnectGuest : selectedGame ? backToGames : leaveHostMode}>
							← {connMode === 'guest' ? 'Leave' : 'Back'}
						</button>
					{/if}
					<h1 class="font-bold text-3xl">
						{#if selectedGame === 'bingo'}Bingo{:else if selectedGame === 'ironman'}Iron Man{:else if connMode === 'host'}Hosting{:else if connMode === 'guest'}Joined{:else}Minigames{/if}
					</h1>
				</div>
				<p class="text-sm opacity-50 mt-1">
					{#if selectedGame === 'bingo' && isActive}
						{completedCount} of {board.tiles.length} tiles, {winConditionLabel(activeWinCondition)}, {board.difficulty}
					{:else if selectedGame === 'ironman' && imSession}
						{imVariantLabel(imSettings.variant)}, {imSession.localRoster.slots.length} characters, {formatTime(secondsOf(imSession, now))}
					{:else if selectedGame === 'bingo'}
						Complete challenges while you play
					{:else if selectedGame === 'ironman'}
						Win with a whole roster of characters
					{:else if connMode === 'host'}
						Share the code with a friend, then choose a game
					{:else if connMode === 'guest'}
						Your friend chooses the game
					{:else}
						Choose a minigame to play
					{/if}
				</p>
				{#if (isActive && role !== 'solo') || (imIsActive && imOnline)}
					{@const isHere = isActive ? opponentConnected : imSession?.opponentConnected}
					<p class="text-sm mt-1" class:text-green-400={isHere} class:opacity-50={!isHere}>
						{isHere ? '●' : '○'} {isActive ? opponentPlayerName : imOpponentName} {isHere ? 'is connected' : 'lost the connection. Froggi keeps trying.'}
					</p>
				{/if}
			</div>

			{#if selectedGame}
				<div class="flex gap-2 items-center">
					{#if confirmingEnd}
						<span class="text-sm opacity-60">{connMode === 'guest' ? 'Leave' : 'End'} the game?</span>
						<button class="btn text-sm h-9 px-4 border-secondary rounded opacity-50" on:click={() => (confirmingEnd = false)}>Cancel</button>
						<button class="btn text-sm h-9 px-4 border-secondary rounded" on:click={connMode === 'guest' ? disconnectGuest : selectedGame === 'bingo' ? endBingo : endIronMan}>
							{connMode === 'guest' ? 'Leave' : 'End'}
						</button>
					{:else if showingRestartSettings}
						<button class="btn text-sm h-9 px-4 border-secondary rounded opacity-50" on:click={() => (showingRestartSettings = false)}>Cancel</button>
						<button class="btn text-sm h-9 px-4 border-secondary rounded" on:click={() => startBingo(role)}>Restart</button>
					{:else}
						<button class="btn text-sm h-9 px-4 border-secondary rounded opacity-60" on:click={() => (showRules = true)}>Rules</button>
						{#if connMode === 'idle'}
							<button class="btn text-sm h-9 px-4 border-secondary rounded opacity-60" on:click={() => (showTimes = true)}>Best Times</button>
						{/if}
						{#if isActive || imIsActive}
							{#if isActive && connMode !== 'guest'}
								<button class="btn text-sm h-9 px-4 border-secondary rounded opacity-60" on:click={() => (showingRestartSettings = true)}>New Game</button>
							{/if}
							<button class="btn text-sm h-9 px-4 border-secondary rounded opacity-60" on:click={() => (confirmingEnd = true)}>{connMode === 'guest' ? 'Leave' : 'End'}</button>
						{:else if selectedGame === 'bingo' && connMode !== 'guest'}
							<button class="btn text-sm h-9 px-4 border-secondary rounded disabled:opacity-40"
								disabled={connMode === 'host' && !$bingoLobby?.opponentConnected}
								on:click={() => startBingo(connMode === 'host' ? 'host' : 'solo')}>Start</button>
						{:else if selectedGame === 'ironman' && !(connMode === 'guest' && imIsSharedRandom)}
							<button class="btn text-sm h-9 px-4 border-secondary rounded disabled:opacity-40"
								disabled={!imCanStart || ((connMode === 'host' || connMode === 'guest') && !$ironManLobby?.opponentConnected)}
								on:click={() => imStart(mode)}>{connMode === 'guest' ? 'Ready' : 'Start'}</button>
						{/if}
					{/if}
				</div>
			{/if}
		</div>

		<!-- Host: the code for a friend, until the game runs -->
		{#if connMode === 'host' && !isActive && !imIsActive}
			<NgrokShareRow shareUrl={shareCode} label="Share Code" copyLabel="Copy Code" ngrok={setup.state === 'ready' && setup.via === 'ngrok'} onSetup={() => (hostSetupOpen = true)} />
			<HostInviteRow code={shareCode} bind:isPublic={invitePublic} canPublish={!usesTailscale} />
		{/if}

		<!-- Choosing a game -->
		{#if !selectedGame && connMode === 'guest'}
			<div class="note border-secondary">Joined. Waiting for your friend to choose a game.</div>
		{:else if !selectedGame}
			<div class="game-grid">
				<button class="game-card border-secondary" on:click={() => (connMode === 'host' ? hostGame('bingo') : (selectedGame = 'bingo'))}>
					<span class="game-card-title">Bingo</span>
					<span class="game-card-desc">Complete challenges in your own games. The first to get a bingo wins.</span>
				</button>
				<div class="game-card game-card--soon border-secondary">
					<span class="game-card-title">Races</span>
					<span class="game-card-badge">Coming soon</span>
				</div>
				<button class="game-card border-secondary" on:click={() => (connMode === 'host' ? hostGame('ironman') : (selectedGame = 'ironman'))}>
					<span class="game-card-title">Iron Man</span>
					<span class="game-card-desc">Play through a roster of characters. A crew battle, or a race to finish them all.</span>
				</button>
			</div>
			{#if connMode === 'idle'}
				<div class="conn-separator"><span class="conn-separator-label">play with a friend</span></div>
				{#if showJoinView}
					<div class="join-section border-secondary">
						<div class="flex items-center gap-3">
							<button class="back-btn" on:click={() => (showJoinView = false)}>← Back</button>
							<p class="dash-label">Join a game</p>
						</div>
						<div class="join-row">
							<input
								class="url-input border-secondary background-primary-color text-secondary-color join-input"
								data-secret
								placeholder="Paste the code from your friend"
								bind:value={joinHash}
								on:keydown={(e) => e.key === 'Enter' && joinGame()}
							/>
							<button class="btn text-sm h-9 px-4 border-secondary rounded" disabled={joinConnecting || !joinHash.trim()} on:click={joinGame}>
								{joinConnecting ? 'Joining…' : 'Join'}
							</button>
						</div>
						{#if joinError}
							<p class="join-error">{joinError}</p>
						{/if}
					</div>
				{:else}
					<div class="game-grid">
						<button class="game-card border-secondary" on:click={enterLocalMode}>
							<span class="game-card-title">Local VS</span>
							<span class="game-card-desc">Play Iron Man against a friend at the same computer.</span>
						</button>
						<button class="game-card border-secondary" on:click={enterHostMode}>
							<span class="game-card-title">Host</span>
							<span class="game-card-desc">Get a code and invite a friend.</span>
						</button>
						<button class="game-card border-secondary" on:click={() => (showJoinView = true)}>
							<span class="game-card-title">Join</span>
							<span class="game-card-desc">Paste the code from your friend.</span>
						</button>
					</div>
				{/if}
			{/if}
		{:else if connMode === 'guest' && !open}
			<div class="note border-secondary">Connecting…</div>
		{/if}

		<!-- Bingo: rules of the game (the host's, for a guest) -->
		{#if selectedGame === 'bingo' && (showingRestartSettings || (!isActive && (mode !== 'guest' || inLobby)))}
			<div class="settings-row border-secondary" class:settings-row--readonly={mode === 'guest'}>
					<div class="settings-group">
					<span class="settings-label">Size</span>
					<div class="pill-group">
						{#each boardSizes as s}
							<button class="pill" class:pill--active={settings.boardSize === s}
								on:click={() => (settings = { ...settings, boardSize: s })}>{s}×{s}</button>
						{/each}
					</div>
				</div>
				<div class="settings-group">
					<span class="settings-label">Win</span>
					<div class="pill-group">
						{#each winConditions as wc}
							<button
								class="pill"
								class:pill--active={settings.winCondition === wc.value}
								on:click={() => (settings = { ...settings, winCondition: wc.value })}
								use:tooltip={{ content: wc.tip, placement: 'bottom', delay: [400, 0] }}
							>{wc.label}</button>
						{/each}
					</div>
				</div>
				<div class="settings-group">
					<span class="settings-label">Difficulty</span>
					<div class="pill-group">
						{#each difficulties as d}
							<button class="pill" class:pill--active={settings.difficulty === d}
								on:click={() => (settings = { ...settings, difficulty: d })}>{d}</button>
						{/each}
					</div>
				</div>
				{#if mode !== 'guest'}
				<div class="settings-group">
					<span class="settings-label">Timer</span>
					<div class="pill-group">
						<button class="pill" class:pill--active={!settings.timer.enabled}
							on:click={() => (settings = { ...settings, timer: { ...settings.timer, enabled: false } })}>Off</button>
						<button class="pill" class:pill--active={settings.timer.enabled}
							on:click={() => (settings = { ...settings, timer: { ...settings.timer, enabled: true } })}>On</button>
					</div>
					{#if settings.timer.enabled}
						<div class="flex items-center gap-1">
							<input
								class="timer-input border-secondary background-primary-color text-secondary-color"
								type="number" min="1" max="480"
								bind:value={settings.timer.durationMinutes}
							/>
							<span class="settings-label">min</span>
						</div>
					{/if}
				</div>
				{/if}
				{#if mode !== 'guest'}
				<div class="settings-group twitch-group">
					<span class="settings-label">Twitch</span>
					<div class="pill-group">
						<button class="pill" class:pill--active={!settings.twitchEnabled}
							on:click={() => { settings = { ...settings, twitchEnabled: false }; twitchChannelStatus = 'idle'; }}>Off</button>
						<button class="pill" class:pill--active={settings.twitchEnabled}
							use:tooltip={{ content: 'Your Twitch chat votes every few minutes: freeze, swap, shuffle or change tiles.', placement: 'bottom', delay: [400, 0] }}
							on:click={() => { settings = { ...settings, twitchEnabled: true }; if (settings.twitchChannel) verifyTwitchChannel(settings.twitchChannel); }}>On</button>
					</div>
					{#if settings.twitchEnabled}
						<input
							class="twitch-input border-secondary background-primary-color text-secondary-color"
							class:twitch-input--valid={twitchChannelStatus === 'valid'}
							class:twitch-input--invalid={twitchChannelStatus === 'invalid'}
							placeholder="channel name"
							bind:value={settings.twitchChannel}
							on:input={onTwitchChannelInput}
						/>
						{#if twitchChannelStatus === 'checking'}
							<span class="twitch-verify-icon twitch-verify--spin">⟳</span>
						{:else if twitchChannelStatus === 'valid'}
							<span class="twitch-verify-icon twitch-verify--ok">✓</span>
						{:else if twitchChannelStatus === 'invalid'}
							<span class="twitch-verify-icon twitch-verify--err">✗</span>
						{/if}
					{/if}
				</div>
				{/if}
			</div>
		{/if}

		<!-- Bingo: lobby -->
		{#if selectedGame === 'bingo' && inLobby}
			<div class="note border-secondary flex-col">
				<div class="flex items-center gap-3">
					{#if $bingoLobby?.opponentConnected}
						<span class="text-green-400 font-semibold">● {$bingoLobby.opponentName ?? 'Your friend'} is here</span>
						<span class="opacity-50">{mode === 'host' ? 'Press Start when you are ready.' : 'The game starts when they press Start.'}</span>
					{:else}
						<span class="opacity-50">○ Waiting for your friend to join.</span>
						{#if dev && mode === 'host'}
							<button class="btn text-xs h-6 px-2 border-secondary rounded opacity-40" on:click={() => $electronEmitter.emit('BingoDevSimulateOpponent')}>
								Simulate opponent
							</button>
						{/if}
					{/if}
				</div>
				{#if settings.twitchEnabled && $bingoLobby?.opponentConnected}
					<div class="twitch-status-row">
						<span class="settings-label">Twitch</span>
						<span class="twitch-status-pill" class:twitch-status-pill--ok={!!$bingoLobby.localTwitchUsername}>
							You: {$bingoLobby.localTwitchUsername || 'no name yet'}
						</span>
						<span class="twitch-status-pill" class:twitch-status-pill--ok={!!$bingoLobby.opponentTwitchUsername}>
							{$bingoLobby.opponentName ?? 'Your friend'}: {$bingoLobby.opponentTwitchUsername || 'no name yet'}
						</span>
						{#if !$bingoLobby.localTwitchUsername || !$bingoLobby.opponentTwitchUsername}
							<span class="text-xs opacity-50">Chat votes start when you both have a Twitch name in Froggi.</span>
						{/if}
					</div>
				{/if}
			</div>
		{/if}

		<!-- Iron Man: rules of the run (the host's, for a guest) -->
		{#if selectedGame === 'ironman' && !imIsActive && (mode !== 'guest' || imInLobby)}
			<div class="settings-row border-secondary" class:settings-row--readonly={mode === 'guest'}>
					<div class="settings-group">
						<span class="settings-label">Variant</span>
						<div class="pill-group">
							{#each imAvailableVariants as { value, label, tip }}
								<button
									class="pill"
									class:pill--active={imSettings.variant === value}
									on:click={() => imSettings = { ...imSettings, variant: value }}
									use:tooltip={{ content: tip, placement: 'bottom', delay: [400, 0] }}
								>{label}</button>
							{/each}
						</div>
					</div>
					<div class="settings-group">
						<span class="settings-label">Size</span>
						<div class="pill-group">
							{#each imRosterSizes as size}
								<button
									class="pill"
									class:pill--active={imSettings.rosterSize === size}
									on:click={() => {
										imSettings = { ...imSettings, rosterSize: size };
									}}
								>{size === 26 ? 'All' : size}</button>
							{/each}
						</div>
					</div>
					<div class="settings-group">
						<span class="settings-label">Order</span>
						<div class="pill-group">
							{#each imOrderOptions as { value, label, tip }}
								<button
									class="pill"
									class:pill--active={imSettings.charOrder === value}
									on:click={() => imSettings = { ...imSettings, charOrder: value }}
									use:tooltip={{ content: tip, placement: 'bottom', delay: [400, 0] }}
								>{label}</button>
							{/each}
						</div>
					</div>
					<div class="settings-group">
						<span class="settings-label">Characters</span>
						<div class="pill-group">
							{#each imCharSelections as { value, label, tip }}
								<button
									class="pill"
									class:pill--active={imSettings.charSelection === value}
									on:click={() => imSettings = { ...imSettings, charSelection: value }}
									use:tooltip={{ content: tip, placement: 'bottom', delay: [400, 0] }}
								>{label}</button>
							{/each}
						</div>
					</div>
					{#if imRandomChars && (mode === 'host' || mode === 'guest')}
						<div class="settings-group">
							<span class="settings-label">Sync</span>
							<div class="pill-group">
								{#each imRandomSyncOptions as { value, label, tip }}
									<button
										class="pill"
										class:pill--active={imSettings.randomSync === value}
										on:click={() => imSettings = { ...imSettings, randomSync: value }}
										use:tooltip={{ content: tip, placement: 'bottom', delay: [400, 0] }}
									>{label}</button>
								{/each}
							</div>
						</div>
					{/if}
					{#if mode === 'host' || mode === 'guest'}
						<div class="settings-group">
							<span class="settings-label">Hide characters</span>
							<div class="pill-group">
								<button class="pill" class:pill--active={!imSettings.hideOpponent}
									on:click={() => imSettings = { ...imSettings, hideOpponent: false }}
									use:tooltip={{ content: "Opponent's characters are always visible", placement: 'bottom', delay: [400, 0] }}>Off</button>
								<button class="pill" class:pill--active={imSettings.hideOpponent}
									on:click={() => imSettings = { ...imSettings, hideOpponent: true }}
									use:tooltip={{ content: "Opponent's characters are hidden until a game starts", placement: 'bottom', delay: [400, 0] }}>On</button>
							</div>
						</div>
					{/if}
					{#if imSettings.variant === 'standard'}
						<div class="settings-group">
							<span class="settings-label">Carry-over</span>
							<div class="pill-group">
								<button class="pill" class:pill--active={!imSettings.carryOver}
									on:click={() => imSettings = { ...imSettings, carryOver: false }}
									use:tooltip={{ content: 'Every character starts with full stocks', placement: 'bottom', delay: [400, 0] }}>Off</button>
								<button class="pill" class:pill--active={!!imSettings.carryOver}
									on:click={() => imSettings = { ...imSettings, carryOver: true }}
									use:tooltip={{ content: 'The winner keeps the stocks they lost:\nnext game they SD down to the stocks they kept', placement: 'bottom', delay: [400, 0] }}>On</button>
							</div>
						</div>
					{/if}
			</div>
		{/if}

		{#if selectedGame === 'ironman' && imInLobby}
			<div class="note border-secondary" class:note--ready={$ironManLobby?.opponentReady}>{imLobbyText}</div>
		{/if}

		<!-- The overlay of the game, and the friend's live game -->
		{#if selectedGame && overlayUrl}
			<OverlayRow url={overlayUrl} qrUrl={overlayUrl} title="Game Preview" obsWidth={800} obsHeight={1100} popupWidth={800} popupHeight={1100} active={isActive || imIsActive} />
		{/if}
		{#if selectedGame === 'bingo' && opponentOverlayUrl && ($bingoLobby?.opponentConnected || (isActive && opponentConnected))}
			<OverlayRow url={opponentOverlayUrl} qrUrl={opponentOverlayUrl} title="Watch opponent" obsWidth={730} obsHeight={600} popupWidth={730} popupHeight={600} active={isActive} />
		{/if}

		<!-- Bingo: timer -->
		{#if selectedGame === 'bingo' && isActive}
			<div class="timer-bar border-secondary" class:timer-bar--urgent={secondsLeft !== null && secondsLeft <= 300}>
				{secondsLeft === 0 ? "Time's up!" : formatTime(secondsLeft ?? secondsOf(session, now))}
			</div>
		{/if}

		<!-- Bingo: win banner -->
		{#if selectedGame === 'bingo' && isActive && hasWon}
			<div class="win-banner border-secondary">
				<span>{win.localWinner && win.oppWinner ? 'Bingo for both!' : win.localWinner ? 'Bingo!' : `Bingo for ${opponentPlayerName}!`}</span>
				<span class="win-score">
					{#if role === 'solo'}
						{formatTime(secondsOf(session, now))}
					{:else}
						{localPlayerName} {win.localScore} – {win.oppScore} {opponentPlayerName}
					{/if}
				</span>
			</div>
			{#if showWinAd}
				<div class="dash-card border-secondary" in:fly={{ y: 16, duration: 400 }}>
					<SlippiAd compact />
				</div>
			{/if}
		{/if}

		<!-- Bingo: my chat votes, and a hint that the friend's chat does -->
		{#if selectedGame === 'bingo' && isActive}
			{#if vote?.active}
				{@const total = vote.options.reduce((sum, option) => sum + option.votes, 0)}
				<div class="vote-banner border-secondary" in:fly={{ y: -20, duration: 280 }} out:fly={{ y: -16, duration: 200 }}>
					<div class="vote-header">
						<span class="vote-title">Your chat votes</span>
						<span class="vote-timer">{voteSecondsLeft}s</span>
					</div>
					<div class="vote-options">
						{#each vote.options as option, i}
							<div class="vote-option">
								<span class="vote-key">{i + 1}</span>
								<span class="vote-label">{option.label}</span>
								<div class="vote-bar-wrap">
									<div class="vote-bar" style="width:{total ? Math.round((option.votes / total) * 100) : 0}%"></div>
								</div>
								<span class="vote-pct">{option.votes}</span>
							</div>
						{/each}
					</div>
				</div>
			{/if}
			{#if theirVote?.active}
				<div class="vote-teaser border-secondary" in:fly={{ y: 10, duration: 300 }} out:fly={{ y: -10, duration: 220 }}>
					<span class="vote-teaser-text"><span class="vote-teaser-channel">{opponentPlayerName}'s</span> chat is <span class="vote-teaser-word">{teaserDisplayed}</span><span class="vote-teaser-cursor">|</span></span>
				</div>
			{/if}
		{/if}

		<!-- Bingo: board -->
		{#if selectedGame === 'bingo' && !inLobby && (isActive || mode !== 'guest')}
			<div style="aspect-ratio:1/1; width:100%;">
				<BingoBoardGrid
					tiles={board.tiles}
					{size}
					{role}
					localWinTiles={new Set(win.localWinTileIndices)}
					oppWinTiles={new Set(win.oppWinTileIndices)}
					localControlledLines={win.localControlledLines ?? []}
					oppControlledLines={win.oppControlledLines ?? []}
					devMode={dev && isActive}
					on:devsimulate={(e) => $electronEmitter.emit('BingoDevSimulate', e.detail.instanceId, e.detail.player)}
				/>
			</div>
			{#if isActive}
				<ScoreProgressBar
					localScore={win.localScore}
					localName={localPlayerName}
					oppScore={win.oppScore}
					oppName={opponentPlayerName}
					target={win.scoreTarget}
					unit={win.scoreUnit}
					localWinner={win.localWinner}
					oppWinner={win.oppWinner}
				/>
				{#if dev && settings.twitchEnabled}
					<div class="flex justify-center flex-wrap gap-2">
						<button class="btn text-xs h-7 px-3 border-secondary rounded opacity-50" on:click={() => $electronEmitter.emit('BingoDevStartVote')}>Start Vote</button>
						{#each devVoteActions as action}
							<button class="btn text-xs h-7 px-3 border-secondary rounded opacity-50" on:click={() => $electronEmitter.emit('BingoDevResolveVote', action.id)}>{action.label}</button>
						{/each}
					</div>
				{/if}
			{/if}
		{/if}

		<!-- Iron Man: choosing characters -->
		{#if selectedGame === 'ironman' && !imIsActive && (mode !== 'guest' || imInLobby)}
			{@const ordered = imSettings.charOrder === 'fixed'}
			{#if imRandomChars}
				<div class="note border-secondary">
					{imSettings.rosterSize} random characters, drawn at the start{imInLobby || mode === 'local' ? (imIsSharedRandom && mode !== 'local' ? ': the same for you both' : ' for each of you') : ''}.
				</div>
			{:else if mode === 'local'}
				<div class="local-pickers-row">
					<div class="dash-card border-secondary flex-1 min-w-0">
						<IronManPicker bind:chars={imSelectedChars} size={imSettings.rosterSize} {ordered} title="P1" />
					</div>
					<div class="dash-card border-secondary flex-1 min-w-0">
						<IronManPicker bind:chars={imSelectedCharsP2} size={imSettings.rosterSize} {ordered} title="P2" />
					</div>
				</div>
			{:else}
				<div class="dash-card border-secondary">
					<IronManPicker bind:chars={imSelectedChars} size={imSettings.rosterSize} {ordered} />
				</div>
			{/if}
		{/if}

		<!-- Iron Man: the run -->
		{#if selectedGame === 'ironman' && imSession}
			{@const { localRoster, opponentRoster } = imSession}
			{#if imSession.pendingCarryStocks}
				<div class="carry-banner border-secondary" in:fly={{ y: -8, duration: 200 }}>
					Carry-over: the last winner SDs down to the stocks they had left.
				</div>
			{/if}

			{#if imWinner}
				<div class="win-banner border-secondary" in:fly={{ y: -16, duration: 300 }}>
					{#if imRole === 'solo'}
						Iron Man complete!
						<span class="win-score">{formatTime(secondsOf(imSession, now))}</span>
					{:else}
						{imRole === 'local' ? `${imWinner === 'local' ? imLocalName : imOpponentName} wins!` : imWinner === 'local' ? 'You win!' : `${imOpponentName} wins!`}
					{/if}
				</div>
			{:else if imOnline && !opponentRoster}
				<div class="note border-secondary">Waiting for {imOpponentName} to choose their characters. Games count once they are ready.</div>
			{/if}

			<div class="rosters-row">
				<div class="roster-col">
					<IronManRosterGrid
						roster={localRoster}
						settings={imSettings}
						isLocal={true}
						label={imLocalName}
						variant={imSettings.variant}
						activeGameCharId={$ironManCurrentChar.localCharId}
						showActiveMarker={imSettings.charOrder !== 'free'}
					/>
				</div>
				{#if opponentRoster && imRole !== 'solo'}
					<div class="roster-divider">VS</div>
					<div class="roster-col">
						<IronManRosterGrid
							roster={opponentRoster}
							settings={imSettings}
							isLocal={false}
							label={imOpponentName}
							obscured={imSettings.hideOpponent && imOnline}
							variant={imSettings.variant}
							activeGameCharId={$ironManCurrentChar.oppCharId}
							showActiveMarker={imSettings.charOrder !== 'free'}
						/>
					</div>
				{/if}
			</div>

			{#if !imWinner && imSettings.charOrder !== 'free' && localRoster.slots[localRoster.currentIndex]}
				{@const next = localRoster.slots[localRoster.currentIndex].characterId}
				<div class="active-char border-secondary" in:fly={{ y: 8, duration: 200 }}>
					<img src="/image/characters/css/{IRONMAN_CHAR_FALLBACK[next] ?? next}.png" alt="" class="active-char-icon" />
					<div>
						<p class="active-char-label">{imRole === 'local' ? 'P1 plays next' : 'Play next'}</p>
						<p class="active-char-name">{IRONMAN_CHAR_NAMES[next]}</p>
					</div>
				</div>
			{/if}

			<ScoreProgressBar
				localScore={imDone(localRoster)}
				localName={imLocalName}
				oppScore={opponentRoster && imRole !== 'solo' ? imDone(opponentRoster) : null}
				oppName={imOpponentName}
				target={localRoster.slots.length}
				unit={imSettings.variant === 'standard' ? 'left' : 'done'}
				localWinner={imWinner === 'local'}
				oppWinner={imWinner === 'opponent'}
			/>
		{/if}
	</div>
</main>

<svelte:window on:keydown={(e) => { if (e.key === 'Escape') showTimes = showRules = false; }} />

{#if selectedGame && (showTimes || showRules)}
	<!-- svelte-ignore a11y-click-events-have-key-events a11y-no-static-element-interactions -->
	<div class="selector-backdrop" on:click|self={() => (showTimes = showRules = false)}>
		<div class="leaderboard-modal background-primary-color border-secondary" role="dialog" aria-modal="true" in:fly={{ y: 20, duration: 180 }}>
			<div class="leaderboard-header">
				<p class="selector-title">{selectedGame === 'bingo' ? 'Bingo' : 'Iron Man'}: {showRules ? 'how to play' : 'best times alone'}</p>
				<button class="btn text-xs h-7 px-3 border-secondary rounded" aria-label="Close" on:click={() => (showTimes = showRules = false)}>✕</button>
			</div>
			{#if showRules}
				<div class="leaderboard-body rules-body">
					{#each rules[selectedGame] as { title, text, list }}
						<div class="rules-section">
							<p class="rules-heading">{title}</p>
							{#if text}<p class="rules-text">{text}</p>{/if}
							{#each list ?? [] as [key, value]}
								<div class="rules-entry"><span class="rules-key">{key}</span><span class="rules-val">{value}</span></div>
							{/each}
						</div>
					{/each}
				</div>
			{:else if !times.length}
				<p class="text-sm opacity-40 text-center py-6">Finish a game alone to set a time.</p>
			{:else}
				{@const version = selectedGame === 'bingo' ? $bingoLeaderboard.currentVersion : $ironManLeaderboard.currentVersion}
				<div class="leaderboard-body">
					{#each times as { title, isCurrent, entries }}
						<div class="lb-section" class:lb-section--current={isCurrent}>
							<p class="lb-ruleset">{title}{#if isCurrent} <span class="lb-current-badge">chosen now</span>{/if}</p>
							<table class="lb-table">
								<thead>
									<tr><th>#</th><th>Time</th><th>Date</th><th>Froggi</th></tr>
								</thead>
								<tbody>
									{#each entries as entry, i}
										<tr class:lb-row--old={entry.version !== version}>
											<td class="lb-rank">{i + 1}</td>
											<td class="lb-time">{formatTime(entry.timeSeconds)}</td>
											<td class="lb-date">{formatDate(entry.completedAt)}</td>
											<td class="lb-ver">{entry.version}</td>
										</tr>
									{/each}
								</tbody>
							</table>
						</div>
					{/each}
				</div>
			{/if}
		</div>
	</div>
{/if}

<style>
	main {
		min-height: 100vh;
		padding: 2rem 1.5rem;
	}

	.back-btn {
		background: transparent;
		border: 1px solid var(--secondary-color);
		border-radius: 0.375rem;
		color: var(--secondary-color);
		opacity: 0.45;
		cursor: pointer;
		font-size: 0.78rem;
		padding: 0.2rem 0.7rem;
		transition: opacity 0.1s;
		line-height: 1.5;
	}
	.back-btn:hover { opacity: 0.85; }

	.selector-backdrop {
		position: fixed;
		inset: 0;
		background: rgba(0, 0, 0, 0.6);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 100;
		padding: 1rem;
	}

	.twitch-input {
		padding: 0.2rem 0.55rem;
		border-radius: 0.375rem;
		font-size: 0.78rem;
		outline: none;
		width: 9rem;
		transition: border-color 0.15s;
	}
	.twitch-input--valid { border-color: rgba(74, 222, 128, 0.7) !important; }
	.twitch-input--invalid { border-color: rgba(248, 113, 113, 0.7) !important; }

	.twitch-verify-icon {
		font-size: 0.85rem;
		line-height: 1;
	}
	.twitch-verify--spin { opacity: 0.5; animation: spin 1s linear infinite; }
	.twitch-verify--ok { color: #4ade80; }
	.twitch-verify--err { color: #f87171; }
	@keyframes spin { from { display: inline-block; transform: rotate(0deg); } to { transform: rotate(360deg); } }

	.twitch-group { flex-wrap: wrap; }

	.twitch-status-row {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		flex-wrap: wrap;
	}
	.twitch-status-pill {
		font-size: 0.75rem;
		padding: 0.15rem 0.5rem;
		border-radius: 1rem;
		border: 1px solid var(--secondary-color);
		opacity: 0.4;
	}
	.twitch-status-pill--ok { opacity: 0.85; }

	.leaderboard-modal {
		width: 100%;
		max-width: 560px;
		border-radius: 0.6rem;
		display: flex;
		flex-direction: column;
		max-height: 80vh;
		overflow: hidden;
	}

	.rules-body { gap: 1.4rem; }

	.rules-section {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}

	.rules-heading {
		font-size: 0.68rem;
		text-transform: uppercase;
		letter-spacing: 0.07em;
		opacity: 0.45;
		margin: 0;
	}

	.rules-text {
		font-size: 0.82rem;
		opacity: 0.75;
		line-height: 1.55;
		margin: 0;
	}

	.rules-entry {
		display: flex;
		gap: 0.6rem;
		font-size: 0.82rem;
		line-height: 1.4;
	}

	.rules-key {
		font-weight: 600;
		flex-shrink: 0;
		width: 6.5rem;
		opacity: 0.9;
	}

	.rules-val { opacity: 0.65; }

	.leaderboard-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0.9rem 1.1rem 0.7rem;
		border-bottom: 1px solid var(--secondary-color);
		flex-shrink: 0;
	}

	.leaderboard-body {
		overflow-y: auto;
		padding: 0.8rem 1.1rem;
		display: flex;
		flex-direction: column;
		gap: 1.2rem;
	}

	.lb-section {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.lb-section--current .lb-ruleset {
		opacity: 1;
	}

	.lb-ruleset {
		font-size: 0.68rem;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		opacity: 0.5;
		font-weight: 600;
		display: flex;
		align-items: center;
		gap: 0.4em;
	}

	.lb-current-badge {
		font-size: 0.6rem;
		background: color-mix(in srgb, var(--secondary-color) 15%, transparent);
		border: 1px solid var(--secondary-color);
		border-radius: 0.25rem;
		padding: 0 0.35em;
		text-transform: lowercase;
		opacity: 0.8;
		letter-spacing: 0;
	}

	.lb-table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.8rem;
	}

	.lb-table th {
		font-size: 0.62rem;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		opacity: 0.35;
		font-weight: 600;
		text-align: left;
		padding: 0 0.5rem 0.3rem 0;
	}

	.lb-table td {
		padding: 0.25rem 0.5rem 0.25rem 0;
		border-top: 1px solid rgba(128, 128, 128, 0.1);
	}

	.lb-rank { width: 2rem; }
	.lb-time { font-variant-numeric: tabular-nums; font-weight: 600; }
	.lb-date { opacity: 0.5; }
	.lb-ver { opacity: 0.4; font-size: 0.72em; }

	.lb-row--old td {
		opacity: 0.45;
	}

	.selector-title {
		font-size: 0.7rem;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		opacity: 0.45;
	}

	.game-grid {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 0.75rem;
	}

	.game-card {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
		padding: 1rem 0.9rem;
		border-radius: 0.4rem;
		cursor: pointer;
		background: transparent;
		color: var(--secondary-color);
		text-align: left;
		transition: background 0.12s;
	}

	.game-card:not(.game-card--soon):hover {
		background: color-mix(in srgb, var(--secondary-color) 8%, transparent);
	}

	.game-card--soon {
		cursor: default;
		opacity: 0.35;
	}

	.game-card-title {
		font-size: 0.95rem;
		font-weight: 700;
	}

	.game-card-desc {
		font-size: 0.75rem;
		opacity: 0.6;
		line-height: 1.4;
	}

	.game-card-badge {
		font-size: 0.62rem;
		text-transform: uppercase;
		letter-spacing: 0.07em;
		opacity: 0.7;
	}

	.local-pickers-row {
		display: flex;
		gap: 1rem;
		align-items: flex-start;
	}

	.conn-separator {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}

	.conn-separator::before,
	.conn-separator::after {
		content: '';
		flex: 1;
		height: 1px;
		background: color-mix(in srgb, var(--secondary-color) 20%, transparent);
	}

	.conn-separator-label {
		font-size: 0.62rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		opacity: 0.35;
		white-space: nowrap;
	}

	.note {
		display: flex;
		gap: 0.5rem;
		padding: 0.75rem 1.1rem;
		border-radius: 0.375rem;
		font-size: 0.875rem;
	}

	.note--ready { font-weight: 600; }

	.join-section {
		padding: 0.9rem 1.1rem;
		border-radius: 0.375rem;
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
	}

	.join-row {
		display: flex;
		gap: 0.5rem;
		align-items: center;
	}

	.join-input {
		flex: 1;
		min-width: 0;
	}

	.join-error {
		font-size: 0.75rem;
		opacity: 0.7;
		color: #f87171;
		margin: 0;
	}

	/* ── Vote banner (local player — my chat) ── */
	.vote-banner {
		border-radius: 0.375rem;
		padding: 0.65rem 0.9rem;
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
	}	.vote-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	.vote-title {
		font-size: 0.68rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		opacity: 0.6;
	}	.vote-timer {
		font-size: 0.78rem;
		font-variant-numeric: tabular-nums;
		font-weight: 700;
		opacity: 0.7;
	}
	.vote-options { display: flex; flex-direction: column; gap: 0.3rem; }
	.vote-option {
		display: grid;
		grid-template-columns: 1.2rem 1fr auto auto;
		align-items: center;
		gap: 0.45rem;
	}
	.vote-key {
		font-size: 0.7rem;
		font-weight: 700;
		opacity: 0.5;
	}
	.vote-label { font-size: 0.8rem; }
	.vote-bar-wrap {
		height: 4px;
		background: rgba(255,255,255,0.12);
		border-radius: 2px;
		overflow: hidden;
	}
	.vote-bar {
		height: 100%;
		background: var(--secondary-color);
		border-radius: 2px;
		transition: width 0.4s ease;
	}	.vote-pct {
		font-size: 0.7rem;
		opacity: 0.55;
		font-variant-numeric: tabular-nums;
		min-width: 1.8rem;
		text-align: right;
	}

	/* ── Vote teaser (opponent watching) ── */
	.vote-teaser {
		border-radius: 0.375rem;
		padding: 0.55rem 0.9rem;
		font-size: 0.88rem;
		display: flex;
		align-items: center;
		gap: 0.2em;
	}
	.vote-teaser-channel { font-weight: 700; }
	.vote-teaser-text { opacity: 0.7; }
	.vote-teaser-word { font-style: italic; }
	.vote-teaser-cursor {
		display: inline-block;
		animation: blink-cursor 0.7s step-end infinite;
		opacity: 0.6;
	}
	@keyframes blink-cursor {
		0%, 100% { opacity: 0.6; }
		50%       { opacity: 0; }
	}

	.settings-row {
		display: flex;
		gap: 1.5rem;
		flex-wrap: wrap;
		padding: 0.9rem 1.1rem;
		border-radius: 0.375rem;
		align-items: center;
	}

	.settings-row--readonly {
		pointer-events: none;
		opacity: 0.6;
	}

	.dash-card {
		padding: 1.25rem 1.5rem;
		border-radius: 0.5rem;
	}

	.settings-group {
		display: flex;
		align-items: center;
		gap: 0.6rem;
	}

	.settings-label {
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		opacity: 0.45;
		white-space: nowrap;
	}

	.pill-group {
		display: flex;
		gap: 0.3rem;
		flex-wrap: wrap;
	}

	.pill {
		padding: 0.2rem 0.65rem;
		border-radius: 1rem;
		font-size: 0.78rem;
		border: 1px solid var(--secondary-color);
		background: transparent;
		color: var(--secondary-color);
		opacity: 0.4;
		cursor: pointer;
		transition: opacity 0.12s;
	}

	.pill--active,
	.pill:hover {
		opacity: 1;
		background: color-mix(in srgb, var(--secondary-color) 12%, transparent);
	}

	.url-input {
		width: 100%;
		padding: 0.5rem 0.75rem;
		border-radius: 0.375rem;
		font-size: 0.85rem;
		outline: none;
	}

	.timer-input {
		width: 4rem;
		padding: 0.2rem 0.4rem;
		border-radius: 0.25rem;
		font-size: 0.82rem;
		text-align: center;
		outline: none;
	}

	.timer-bar {
		text-align: center;
		font-size: 1.4rem;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		padding: 0.4rem;
		border-radius: 0.375rem;
		letter-spacing: 0.05em;
	}

	.timer-bar--urgent {
		color: #f87171;
		animation: pulse 1.2s ease-in-out infinite;
	}

	.win-banner {
		text-align: center;
		font-size: 1.6rem;
		font-weight: 700;
		letter-spacing: 0.12em;
		padding: 0.6rem;
		border-radius: 0.375rem;
		animation: pulse 1.2s ease-in-out infinite;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.15rem;
	}

	.win-score {
		font-size: 0.85rem;
		font-weight: 500;
		letter-spacing: 0.04em;
		opacity: 0.75;
	}

	@keyframes pulse {
		0%, 100% { opacity: 1; }
		50% { opacity: 0.55; }
	}

	/* Iron Man */
	/* ── Iron Man order strip ── */
	.rosters-row {
		display: flex;
		gap: 1.5rem;
		align-items: flex-start;
		justify-content: center;
		flex-wrap: wrap;
	}

	.roster-col {
		flex: 1;
		min-width: 0;
	}

	.roster-divider {
		font-size: 0.8rem;
		opacity: 0.3;
		padding-top: 1.5rem;
		font-weight: 600;
	}

	.carry-banner {
		text-align: center;
		font-size: 0.88rem;
		padding: 0.5rem 0.75rem;
		border-radius: 0.375rem;
		animation: pulse 1.4s ease-in-out infinite;
	}

	.active-char {
		display: flex;
		align-items: center;
		gap: 1rem;
		padding: 0.75rem 1rem;
		border-radius: 0.375rem;
	}

	.active-char-icon {
		width: 56px;
		height: 56px;
		object-fit: contain;
	}

	.active-char-label {
		font-size: 0.65rem;
		opacity: 0.4;
		text-transform: uppercase;
		letter-spacing: 0.07em;
	}

	.active-char-name {
		font-size: 1.1rem;
		font-weight: 600;
	}

</style>
