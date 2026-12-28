<script module lang="ts">
	/** The friend whose next game I wait for: a web address, or DIRECT. Kept while other pages are open. */
	let waitingFor = '';
</script>

<script lang="ts">
	import { canDrawInGame } from '$lib/utils/inGame';
	import { prevent } from '$lib/utils/prevent';
	import {
		bingoSession, bingoLobby, electronEmitter, currentPlayer,
		urls, remoteAccess, ngrokStatus, tailscaleStatus, bingoLeaderboard,
		ironManSession, ironManLobby, ironManLeaderboard, ironManCurrentChar, minigame, gameState, gameSettings,
		froggiSettings, isElectron, twitchUsername, bingoVoteStates, pendingJoinCode, directState,
	} from '$lib/utils/store.svelte';
	import { dev } from '$app/env';
	import { groupBy, shuffle } from 'lodash';
	import { decryptUrl, isEncryptedHash } from '$lib/utils/urlCrypto';
	import { DIRECT, shortCode } from '$lib/utils/shortCode';
	import { onDestroy, onMount, tick, untrack } from 'svelte';
	import { ChevronRight } from 'lucide-svelte';
	import { generateBoard } from '$lib/utils/bingoGenerator';
	import { getWinState } from '$lib/utils/bingoWinCondition';
	import { countsForMinigame, MATCH_LENGTHS, roundNumber } from '$lib/utils/minigame';
	import { InGameState } from '$lib/models/enum';
	import type { BingoSettings, BingoRole, BingoDifficulty, BingoWinCondition, BingoVoteActionType } from '$lib/models/types/bingo';
	import type { DirectState } from '$lib/models/types/direct';
	import type { IronManSettings, IronManRoster, IronManCharSelection, IronManRandomSync, IronManSession } from '$lib/models/types/ironman';
	import { IRONMAN_CHARS, IRONMAN_CHAR_NAMES, IRONMAN_CHAR_FALLBACK } from '$lib/models/types/ironman';
	import BingoBoardGrid from '$lib/components/bingo/BingoBoardGrid.svelte';
	import IronManRosterGrid from '$lib/components/ironman/IronManRosterGrid.svelte';
	import IronManPicker from '$lib/components/ironman/IronManPicker.svelte';
	import ScoreProgressBar from '$lib/components/ScoreProgressBar.svelte';
	import SlippiAd from '$lib/components/SlippiAd.svelte';
	import OverlayRow from '$lib/components/OverlayRow.svelte';
	import Page from '$lib/components/Page.svelte';
	import BackButton from '$lib/components/navigation/BackButton.svelte';
	import Modal from '$lib/components/modal/Modal.svelte';
	import HostCode from '$lib/components/HostCode.svelte';
	import HostSetupModal from '$lib/components/HostSetupModal.svelte';
	import { askChat } from '$lib/components/chat/ChatPanel.svelte';
	import ChatIcon from '$lib/components/chat/ChatIcon.svelte';
	import { hostSetup } from '$lib/utils/hostSetup';
	import { waitingRow } from '$lib/utils/waitingRow';
	import { watch } from '$lib/utils/watch.svelte';

	type Game = 'bingo' | 'ironman';

	let selectedGame: Game | null = $state(null);

	// ── Alone, hosting, joined, or two players at this computer ──────────────
	let connMode = $state<'idle' | 'host' | 'guest' | 'local'>(waitingFor ? 'guest' : 'idle');
	function restoreDirect(state: DirectState | null) {
		if (!state || connMode !== 'idle') return;
		connMode = state.role;
		if (state.role === 'guest') guestPersistUrl = waitingFor = DIRECT;
	}

	// Opened again while hosting or playing: back to where it was, with the same rules.
	let restored = false;

	// ── Joining a friend ──────────────────────────────────────────────────────
	let guestPersistUrl = $state(waitingFor);
	let joinHash = $state('');
	let joinConnecting = $state(false);
	let joinError = $state('');
	/** On the way to the host: until the game opens here, or ten seconds have passed. */
	let connecting = $state(false);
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
		if (url === DIRECT) return $directState?.status === 'connected' ? $directState.game : null;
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

	function joined(url: string) {
		closeGame(); // also my own
		connMode = 'guest';
		guestPersistUrl = waitingFor = url;
	}

	async function joinGame() {
		const raw = joinHash.trim();
		if (!raw) return;
		await tick(); // from a link this runs in the middle of an update, which would not notice the change of connMode
		joinError = '';
		const code = shortCode(raw);
		const ownCode = 'This is your own code. Send it to a friend, and they join you.';
		if (code) {
			if ($directState?.code === code) {
				if ($directState.role === 'host') return void (joinError = ownCode);
				if ($directState.status === 'connected') return; // the link again: I am in
			}
			joined(DIRECT);
			$electronEmitter.emit('DirectJoin', code);
			return;
		}
		joinConnecting = true;
		try {
			const url = (isEncryptedHash(raw) ? decryptUrl(raw, $froggiSettings?.version ?? 'froggi') : raw).replace(/\/$/, '');
			const own = [$remoteAccess?.ngrok, $remoteAccess?.tailscale, $urls?.external, $urls?.local].map((u) => u?.replace(/\/$/, ''));
			if (own.includes(url)) {
				joinError = ownCode;
			} else {
				const game = await openGameOf(url);
				joined(url);
				if (game) join(game, url);
			}
		} catch (err) {
			console.warn('[Froggi] Join failed:', err);
			joinError = 'No connection. Check the code, and that you both have the same version of Froggi.';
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
		$electronEmitter.emit('DirectLeave');
	}

	// ── Hosting ───────────────────────────────────────────────────────────────

	// The popup that sets up ngrok or Tailscale, for a friend who can't come by the short code.
	let hostSetupOpen = $state(false);

	function enterHostMode() {
		connMode = 'host';
		$electronEmitter.emit('DirectHost');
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
		selectedGame = null;
		if (connMode === 'local') connMode = 'idle';
	}

	function leaveHostMode() {
		backToGames();
		hostSetupOpen = false;
		connMode = 'idle';
		$electronEmitter.emit('DirectLeave');
	}

	function choose(game: Game) {
		if (connMode === 'host') hostGame(game);
		else selectedGame = game;
	}

	function hostGame(game: Game) {
		closeGame();
		selectedGame = game;
		if (game === 'bingo') $electronEmitter.emit('BingoStartLobby');
		else $electronEmitter.emit('IronManStartLobby', imSettings);
	}

	// ── Bingo ─────────────────────────────────────────────────────────────────
	const difficulties: BingoDifficulty[] = ['easy', 'medium', 'hard'];
	const boardSizes: (3 | 4 | 5)[] = [3, 4, 5];
	/** `rule` is shown while it is chosen. */
	const winConditions: { value: BingoWinCondition; label: string; rule?: string }[] = [
		{ value: 1, label: '1' },
		{ value: 2, label: '2' },
		{ value: 3, label: '3' },
		{ value: 4, label: '4' },
		{ value: 5, label: '5' },
		{ value: 'full', label: 'Full board', rule: 'Complete every tile yourself' },
		{ value: 'lockout', label: 'Lockout', rule: 'The first to complete a tile keeps it. More than half wins' },
		{ value: 'rowcontrol', label: 'Row control', rule: 'Hold most of a row or column to control it. Control 3 to win' },
	];

	const devVoteActions: { id: BingoVoteActionType; label: string }[] = [
		{ id: 'randomize_opponent_tile', label: 'Randomize' },
		{ id: 'freeze_tile', label: 'Freeze' },
		{ id: 'swap_tiles', label: 'Swap' },
		{ id: 'shuffle_untouched', label: 'Shuffle' },
	];

	let settings: BingoSettings = $state({
		mode: 'solo',
		boardSize: 5,
		difficulty: 'medium',
		winCondition: 3,
		bestOf: 1,
		lines: { rows: true, columns: true, diagonals: true },
		requireQueueAfterGame: false,
		timer: { enabled: false, durationMinutes: 60 },
		twitchEnabled: false,
		twitchChannel: '',
	});

	/** A new preview only when these change, not with the timer or Twitch. */
	const previewOf = (boardSize: BingoSettings['boardSize'], difficulty: BingoDifficulty, winCondition: BingoWinCondition) =>
		untrack(() => generateBoard({ ...settings, boardSize, difficulty, winCondition }));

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

	let confirmingEnd = $state(false);
	let showingRestartSettings = $state(false);

	/** Alone: back to the games. With a friend: back to the lobby, still together. */
	function endBingo() {
		confirmingEnd = false;
		if (role === 'solo') return backToGames();
		showingRestartSettings = false;
		$electronEmitter.emit('BingoEndToLobby');
	}

	function winConditionLabel(wc: BingoWinCondition | string): string {
		if (wc === 'lockout') return 'Lockout';
		if (wc === 'full') return 'Full board';
		if (wc === 'rowcontrol') return 'Row control';
		return `${wc} line${Number(wc) > 1 ? 's' : ''}`;
	}

	// ── The clock of the game that runs ───────────────────────────────────────
	let now = $state(Date.now());
	const secondsOf = (game: { startedAt: number; endedAt?: number } | null, now: number) =>
		game ? Math.max(0, Math.floor(((game.endedAt ?? now) - game.startedAt) / 1000)) : 0;

	function formatTime(s: number): string {
		const h = Math.floor(s / 3600);
		const rest = [Math.floor((s % 3600) / 60), s % 60].map((n) => String(n).padStart(2, '0')).join(':');
		return h > 0 ? `${h}:${rest}` : rest;
	}

	// Win ad (SlippiAd after 10s)
	let showWinAd = $state(false);

	onMount(() => {
		$electronEmitter.emit('GetBingoLeaderboard');
		$electronEmitter.emit('GetIronManLeaderboard');
		$electronEmitter.emit('GetTwitchUsername');
	});

	onDestroy(() => {
		stopWaiting();
		clearTimeout(connectTimer);
	});

	let voteNow = $state(Date.now());

	// Teaser: typewriter for opponent watching a vote
	const teaserWords = ['cooking', 'scheming', 'plotting', 'brewing', 'thinking', 'buzzing', 'at it', 'deciding'];
	let teaserWordIdx = 0;
	let teaserDisplayed = $state('');
	let teaserTyping = true;
	let teaserTimer: ReturnType<typeof setTimeout> | undefined;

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

	function saveTwitchChannel(channel: string) {
		$electronEmitter.emit('SaveTwitchUsername', channel);
	}

	let twitchChannelStatus: 'idle' | 'checking' | 'valid' | 'invalid' = $state('idle');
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
		variant: 'full_roster',
		rosterSize: 7,
		hideOpponent: false,
		stocksPerChar: 4,
		charOrder: 'fixed',
		charSelection: 'pick',
		randomSync: 'shared',
		carryOver: false,
		bestOf: 1,
	};
	let imSettings = $state({ ...defaultIronManSettings });
	const imVariants: { value: IronManSettings['variant']; label: string; rule: string }[] = [
		{ value: 'standard', label: 'Standard', rule: 'Lose a game, and that character is out' },
		{ value: 'full_roster', label: 'Full roster', rule: 'Win a game with every character' },
		{ value: 'challenge', label: 'Challenge', rule: 'Win with every character in a row. One loss, and you start over' },
	];
	const imTimeoutOptions = [{ value: false, label: 'Stocks, then percent' }, { value: true, label: 'Rematch' }];
	const imOrderOptions: { value: IronManSettings['charOrder']; label: string }[] = [
		{ value: 'free', label: 'Free' },
		{ value: 'fixed', label: 'Fixed' },
		{ value: 'random', label: 'Random' },
	];
	const imCharSelections: { value: IronManCharSelection; label: string }[] = [
		{ value: 'pick', label: 'You' },
		{ value: 'random', label: 'Chance' },
	];
	const imRandomSyncOptions: { value: IronManRandomSync; label: string }[] = [
		{ value: 'shared', label: 'The same' },
		{ value: 'independent', label: 'Your own' },
	];
	const imRosterSizes = [5, 7, 11, 15, 25, 26] as const;

	let imSelectedChars: number[] = $state([]);
	let imSelectedCharsP2: number[] = $state([]);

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
			localName: local ? 'P1' : ($currentPlayer?.displayName || 'Player 1'),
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

	// ── The friend, in one line ───────────────────────────────────────────────
	const guestTexts: Record<DirectState['status'], string> = {
		waiting: "Looking for your friend's game…",
		nobody: 'No game with this code right now. Froggi keeps looking.',
		connected: 'You are in. Your friend chooses the game.',
		blocked: 'Your networks allow no direct connection. Ask your friend for the long code.',
		full: 'Somebody else is in this game already. Froggi keeps trying.',
		offline: 'No connection. Check your internet.',
	};

	const waits = waitingRow();

	const imVariantLabel = (variant: IronManSettings['variant']) => imVariants.find(({ value }) => value === variant)?.label;

	// ── Best times (solo) ─────────────────────────────────────────────────────
	interface Times {
		title: string;
		isCurrent: boolean;
		entries: { timeSeconds: number; completedAt: number; version: string }[];
	}
	let showTimes = $state(false);

	function formatDate(ts: number): string {
		return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: '2-digit' });
	}

	// ── Rules ─────────────────────────────────────────────────────────────────
	let showRules = $state(false);
	const rules: Record<Game, { title: string; text?: string; list?: [string, string][] }[]> = {
		bingo: [
			{ title: 'Goal', text: 'Play your own games on Slippi and complete the challenges on the board. A friend plays the same board, and the first to reach the goal wins.' },
			{ title: 'Completing a tile', text: 'Froggi watches your games and checks the tiles off for you. Every unranked game counts. Quit a game, and what it gave you is taken back.' },
			{ title: 'Ways to win', list: [
				['1 to 5 lines', 'Complete that many rows, columns or diagonals.'],
				['Full board', 'Complete every tile yourself.'],
				['Lockout', 'The first to complete a tile keeps it. Hold more than half of the board to win.'],
				['Row control', 'The first to complete a tile keeps it. Hold most of the tiles in a row or column to control it. Control 3 to win.'],
			] },
			{ title: 'Best of', text: 'With a friend, a whole board is one round. Play one, or a best of 3 or 5 on a new board each time.' },
			{ title: 'Chat votes', text: 'Turn on Twitch, and your chat votes every few minutes: freeze, swap, shuffle or change tiles.' },
		],
		ironman: [
			{ title: 'Goal', text: 'Play through a whole roster of characters. Froggi follows your games on Slippi and keeps score.' },
			{ title: 'Variants', list: [
				['Standard', 'A crew battle for two at this computer. Lose a game, and that character is out. The last player with characters left wins.'],
				['Full roster', 'Win a game with every character. The first to finish wins.'],
				['Challenge', 'Win with every character in a row. One loss, and you start over.'],
			] },
			{ title: 'Order', list: [
				['Free', 'Play any character that is left.'],
				['Fixed', 'Play them in the order you set.'],
				['Random', 'The order is drawn when you start.'],
			] },
			{ title: 'Which games count', text: 'Unranked games with a character that is next. For two at this computer it is the offline games. Quitting a game is a loss. Froggi tells you when a game does not count. With a friend, it starts when you have both chosen your characters.' },
			{ title: 'Best of', text: 'With a friend, a whole roster is one round. Play one, or a best of 3 or 5 with the same characters.' },
			{ title: 'Carry-over', text: 'In Standard, the winner keeps the stocks they lost: they SD down to the stocks they had left when the next game starts.' },
		],
	};
	let open = $derived($bingoSession ?? $bingoLobby ?? $ironManSession ?? $ironManLobby);
	let mode = $derived((connMode === 'idle' ? 'solo' : connMode) as 'solo' | 'host' | 'guest' | 'local');
	let setup = $derived(hostSetup($ngrokStatus, $tailscaleStatus, $remoteAccess));
	let { boardSize, difficulty, winCondition } = $derived(settings);
	let previewBoard = $derived(previewOf(boardSize, difficulty, winCondition));
	let inLobby = $derived(!!$bingoLobby && !$bingoSession);
	let session = $derived($bingoSession);
	let board = $derived(session?.board ?? previewBoard);
	let isActive = $derived(!!session);
	let size = $derived(board.size);
	let role = $derived(session?.role ?? 'solo');
	let completedCount = $derived(board.tiles.filter((b) => b.completed).length);
	let activeWinCondition = $derived(session?.settings?.winCondition ?? settings.winCondition);
	let win = $derived(getWinState(board, activeWinCondition, role === 'solo'));
	let hasWon = $derived(win.hasWon);
	let myName = $derived($minigame?.names[0] ?? 'You');
	let theirName = $derived($minigame?.names[1] ?? 'Opponent');
	let imSession = $derived($ironManSession);
	let running = $derived(session ? !session.endedAt : !!imSession && !imSession.endedAt);
	let secondsLeft = $derived(session?.settings?.timer?.enabled
		? Math.max(0, session.settings.timer.durationMinutes * 60 - secondsOf(session, now))
		: null);
	// ── Chat votes ────────────────────────────────────────────────────────────
	let vote = $derived(role === 'guest' ? $bingoVoteStates?.guest : $bingoVoteStates?.host);
	let theirVote = $derived(role === 'solo' ? null : role === 'guest' ? $bingoVoteStates?.host : $bingoVoteStates?.guest);
	let voteSecondsLeft = $derived(vote?.active ? Math.max(0, Math.ceil((vote.durationMs - (voteNow - vote.startedAt)) / 1000)) : 0);
	/** Standard is a crew battle, so only for two who play each other. Online each plays others, and who doesn't play would win. */
	let imAvailableVariants = $derived(imVariants.filter(({ value }) => value !== (connMode === 'local' ? 'challenge' : 'standard')));
	let imInLobby = $derived(!!$ironManLobby && !imSession);
	let imIsActive = $derived(!!imSession);
	let imRole = $derived(imSession?.role ?? 'solo');
	let imOnline = $derived(imRole === 'host' || imRole === 'guest');
	let imWinner = $derived(imSession?.winner ?? null);
	let imRandomChars = $derived(imSettings.charSelection === 'random');
	let imIsSharedRandom = $derived(imRandomChars && imSettings.randomSync === 'shared');
	let imCanStart = $derived(imRandomChars || (imSelectedChars.length === imSettings.rosterSize
		&& (connMode !== 'local' || imSelectedCharsP2.length === imSettings.rosterSize)));
	let imLobbyText = $derived(((lobby) => {
		const name = lobby?.opponentName ?? 'Your friend';
		if (!lobby?.opponentConnected) return 'Waiting for your friend to join.';
		if (mode === 'guest' && imIsSharedRandom) return `You both get the same characters when ${name} presses Start.`;
		const status = !lobby.opponentReady ? 'is here' : mode === 'host' ? 'is ready' : 'has started';
		return `${name} ${status}. ${imRandomChars ? 'Press' : 'Choose your characters and press'} ${mode === 'host' ? 'Start' : 'Ready'}.`;
	})($ironManLobby));
	/** With a friend. The host decides who won a round, so both see the same. */
	let match = $derived($minigame?.match ?? null);
	let roundWinner = $derived(match ? match.roundWinner : hasWon && role === 'solo' ? 'local' : imWinner);
	let result = $derived(((): string => {
		if (!roundWinner) return '';
		const isBingo = selectedGame === 'bingo', isMine = roundWinner === 'local';
		if (roundWinner === 'draw') return 'Bingo for you both!';
		const wins = isMine && imRole !== 'local' ? 'You win' : `${isMine ? myName : theirName} wins`;
		if (match && match.bestOf > 1) return match.winner ? `${wins} the match!` : `${wins} round ${roundNumber(match)}!`;
		if (isBingo) return isMine ? 'Bingo!' : `Bingo for ${theirName}!`;
		return imRole === 'solo' ? 'Iron Man complete!' : `${wins}!`;
	})());
	/** Why the game on Slippi right now counts for nothing. */
	let doesNotCount = $derived.by((): string => {
		if (!running || ($gameState !== InGameState.Running && $gameState !== InGameState.Paused)) return '';
		const isLocal = imRole === 'local', { gameBefore } = (session ?? imSession)!;
		if (!countsForMinigame($gameSettings, isLocal)) return `Only ${isLocal ? 'offline' : 'unranked'} games count. This one does not.`;
		return gameBefore && $gameSettings?.gameStartId === gameBefore ? 'This game was already running. The next one counts.' : '';
	});
	let friend = $derived(((session ?? imSession)?.opponentName ?? ($bingoLobby ?? $ironManLobby)?.opponentName) || 'Your friend');
	/** `waits`: the friend is here, and only I can go on. */
	let status = $derived(((): { dot: string; text: string; waits?: boolean } | null => {
		const game = session ?? imSession, online = connMode === 'host' || connMode === 'guest';
		if (online && game && !game.opponentConnected) return match?.winner ? { dot: '', text: `${friend} is not connected any more.` } : { dot: 'dot-danger', text: `${friend} lost the connection. Froggi keeps trying.` };
		if (doesNotCount) return { dot: 'dot-warning', text: doesNotCount };
		if (!online) return null;
		if (imSession && !imSession.opponentRoster) return { dot: 'dot-ok', text: `${friend} chooses their characters. Games count once they are ready.` };
		if (game) return { dot: 'dot-ok', text: `${friend} is connected.` };
		if (connecting || joinConnecting) return { dot: '', text: 'Connecting…' };
		if (imInLobby) return { dot: $ironManLobby?.opponentConnected ? 'dot-ok' : '', text: imLobbyText, waits: !!$ironManLobby?.opponentConnected && !(mode === 'guest' && imIsSharedRandom) };
		if (inLobby && $bingoLobby?.opponentConnected) return { dot: 'dot-ok', text: `${friend} is here. ${mode === 'host' ? 'Press Start when you are ready.' : 'The game starts when they press Start.'}`, waits: mode === 'host' };
		const direct = $directState?.status ?? 'connected'; // joined by a long code
		if (connMode === 'guest') return { dot: direct === 'connected' ? 'dot-ok' : direct === 'blocked' || direct === 'offline' ? 'dot-danger' : '', text: guestTexts[direct] };
		if ($directState?.status === 'connected') return { dot: 'dot-ok', text: 'Your friend is here. Choose a game.', waits: true };
		if ($directState?.status === 'blocked') return { dot: 'dot-danger', text: 'Your networks allow no direct connection. Send your friend the long code.' };
		if ($directState?.status === 'offline') return { dot: 'dot-danger', text: 'Your code is not online. Check your internet, or use the long code.' };
		return { dot: '', text: 'Waiting for your friend to join.' };
	})());
	/** The button that starts the chosen game: beside the title, or in the row that says that the friend waits. */
	let begin = $derived(selectedGame === 'bingo' && connMode !== 'guest' ? { says: 'Start', can: connMode !== 'host' || !!$bingoLobby?.opponentConnected, go: () => startBingo(connMode === 'host' ? 'host' : 'solo') }
		: selectedGame === 'ironman' && !(connMode === 'guest' && imIsSharedRandom) ? { says: connMode === 'guest' ? 'Ready' : 'Start', can: imCanStart && ((connMode !== 'host' && connMode !== 'guest') || !!$ironManLobby?.opponentConnected), go: () => imStart(mode) }
		: null);
	let title = $derived(selectedGame === 'bingo' ? 'Bingo' : selectedGame === 'ironman' ? 'Iron Man'
		: connMode === 'host' ? 'Host a game' : connMode === 'guest' ? "Your friend's game" : 'Minigames');
	let lead = $derived(selectedGame === 'bingo' && isActive ? `${completedCount} of ${board.tiles.length} tiles, ${winConditionLabel(activeWinCondition)}, ${board.difficulty}`
		: selectedGame === 'ironman' && imSession ? `${imVariantLabel(imSettings.variant)}, ${imSession.localRoster.slots.length} characters, ${formatTime(secondsOf(imSession, now))}`
		: '');
	/** What the chosen way to play means, under the choices. */
	let rule = $derived(selectedGame === 'bingo' ? winConditions.find(({ value }) => value === settings.winCondition)?.rule
		: imVariants.find(({ value }) => value === imSettings.variant)?.rule);
	let bingoTimes = $derived(Object.entries($bingoLeaderboard.records).map(([key, entries]): Times => {
		const [boardSize, winCondition, difficulty] = key.split('_');
		return {
			title: `${boardSize}×${boardSize}, ${winConditionLabel(winCondition)}, ${difficulty}`,
			isCurrent: key === `${settings.boardSize}_${settings.winCondition}_${settings.difficulty}`,
			entries,
		};
	}));
	let ironManTimes = $derived(Object.entries(groupBy(imSettings.variant === 'challenge' ? $ironManLeaderboard.records : $ironManLeaderboard.fullRosterRecords, 'rosterSize'))
		.map(([rosterSize, entries]): Times => ({
			title: `${imVariantLabel(imSettings.variant)}, ${rosterSize} characters`,
			isCurrent: Number(rosterSize) === imSettings.rosterSize,
			entries,
		})));
	let times = $derived((selectedGame === 'ironman' ? ironManTimes : bingoTimes).sort((a, b) => Number(b.isCurrent) - Number(a.isCurrent)));

	// This page was loaded again while a code is open. Not when I just left: only the state decides when this runs.
	watch(() => $directState, restoreDirect);
	watch(() => open, (game) => {
		if (!game) return;
		if (!restored) {
			restored = true;
			if (connMode === 'idle' && game.role !== 'solo') connMode = game.role;
			selectedGame = $bingoSession || $bingoLobby ? 'bingo' : 'ironman';
			settings = ($bingoSession ?? $bingoLobby)?.settings ?? settings;
			imSettings = ($ironManSession ?? $ironManLobby)?.settings ?? imSettings;
		}
		connecting = false;
		stopWaiting();
	});
	watch(() => [connMode, open, connecting, joinConnecting, guestPersistUrl] as const, () => {
		if (connMode !== 'guest') return;
		if (open) selectedGame = $bingoSession || $bingoLobby ? 'bingo' : 'ironman';
		else if (!connecting && !joinConnecting) {
			selectedGame = null;
			if (guestPersistUrl) waitForGame(guestPersistUrl);
			else connMode = 'idle';
		}
	});
	// A guest is where the host is.
	// A froggi://join/<code> link or Discord "Join" landed here.
	watch(() => $pendingJoinCode, (code) => {
		if (!code) return;
		joinHash = code;
		pendingJoinCode.set(null);
		void joinGame();
	});
	watch(() => [mode, $bingoLobby] as const, ([how, lobby]) => {
		if (how === 'guest' && lobby?.settings) settings = lobby.settings;
	});
	// Keep settings in sync with saved Twitch username (only pre-fill, don't re-verify here)
	watch(() => [$twitchUsername, settings.twitchChannel] as const, ([name, channel]) => {
		if (!name || channel) return;
		settings.twitchChannel = name;
		twitchChannelStatus = 'idle';
	});
	// The host's rules go to the friend, who sees the same.
	watch(() => inLobby && mode === 'host' && $state.snapshot(settings), (now) => {
		if (now) $electronEmitter.emit('BingoUpdateLobbySettings', now);
	});
	watch(() => running, (on) => {
		now = Date.now();
		if (!on) return;
		const clock = setInterval(() => (now = Date.now()), 1000);
		return () => clearInterval(clock);
	});
	watch(() => isActive && (match ? !!match.winner : hasWon), (won) => {
		showWinAd = false;
		if (!won) return;
		const timer = setTimeout(() => (showWinAd = true), 10000);
		return () => clearTimeout(timer);
	});
	watch(() => vote, (now) => {
		voteNow = Date.now();
		if (!now?.active) return;
		const clock = setInterval(() => (voteNow = Date.now()), 1000);
		return () => clearInterval(clock);
	});
	watch(() => !!theirVote?.active, (active) => {
		teaserDisplayed = '';
		if (!active) return;
		teaserTyping = true;
		teaserStep();
		return () => clearTimeout(teaserTimer);
	});
	// One that this way to play doesn't have.
	watch(() => imAvailableVariants.some(({ value }) => value === imSettings.variant), (isThere) => {
		if (!isThere) imSettings.variant = 'full_roster';
	});
	watch(() => [mode, $ironManLobby] as const, ([how, lobby]) => {
		if (how === 'guest' && lobby?.settings) imSettings = lobby.settings;
	});
	watch(() => imSession, (game) => {
		if (game) imSettings = game.settings;
	});
	// The host's rules go to the friend, who sees the same. A running game keeps its own.
	watch(() => imInLobby && mode === 'host' && $state.snapshot(imSettings), (now) => {
		if (now) $electronEmitter.emit('IronManUpdateLobbySettings', now);
	});
	watch(() => (status?.waits ? 3 : 0), waits.set);
</script>

<HostSetupModal bind:open={hostSetupOpen} {setup} />

<Page {title} {lead}>
	{#snippet back()}
	
			{#if isActive || imIsActive}<BackButton />
			{:else if connMode === 'guest'}<BackButton label="Leave" action={disconnectGuest} />
			{:else if selectedGame}<BackButton label={connMode === 'host' ? 'Choose another game' : 'Minigames'} action={backToGames} />
			{:else if connMode === 'host'}<BackButton label="Stop hosting" action={leaveHostMode} />
			{:else}<BackButton />{/if}
		
	{/snippet}

	{#snippet actions()}
	
			{#if selectedGame && confirmingEnd}
				<span class="note">{connMode === 'guest' ? 'Leave' : 'End'} the game?</span>
				<button class="btn" onclick={() => (confirmingEnd = false)}>Cancel</button>
				<button class="btn btn-main" onclick={connMode === 'guest' ? disconnectGuest : selectedGame === 'bingo' ? endBingo : endIronMan}>
					{connMode === 'guest' ? 'Leave' : 'End'}
				</button>
			{:else if selectedGame && showingRestartSettings}
				<button class="btn" onclick={() => (showingRestartSettings = false)}>Cancel</button>
				<button class="btn btn-main" onclick={() => startBingo(role)}>Restart</button>
			{:else if selectedGame}
				<button class="btn" onclick={() => (showRules = true)}>Rules</button>
				{#if connMode === 'idle'}<button class="btn" onclick={() => (showTimes = true)}>Best times</button>{/if}
				{#if isActive || imIsActive}
					{#if isActive && connMode !== 'guest'}<button class="btn" onclick={() => (showingRestartSettings = true)}>New game</button>{/if}
					<button class="btn" onclick={() => (confirmingEnd = true)}>{connMode === 'guest' ? 'Leave' : 'End'}</button>
				{:else if begin && !status?.waits}
					<button class="btn btn-main" disabled={!begin.can} onclick={begin.go}>{begin.says}</button>
				{/if}
			{/if}
		
	{/snippet}

	<div class="parts">
		{#if status?.waits}
			<div class="frame row wrap" class:row-waits={$waits} role="status">
				<span class="grow">{status.text}</span>
				{#if begin}<button class="btn btn-main" disabled={!begin.can} onclick={begin.go}>{begin.says}</button>{/if}
			</div>
		{:else if status}
			<p class="status" role="status">
				<span class="dot {status.dot}"></span> <span class="says">{status.text}</span>
				{#if dev && inLobby && mode === 'host' && !$bingoLobby?.opponentConnected}
					<button class="btn-quiet" onclick={() => $electronEmitter.emit('BingoDevSimulateOpponent')}>Simulate a friend</button>
				{/if}
			</p>
		{/if}

		{#if connMode === 'host' && !isActive && !imIsActive}
			<HostCode {setup} onSetup={() => (hostSetupOpen = true)} />
		{/if}

		<!-- Choosing a game -->
		{#if !selectedGame && connMode !== 'guest'}
			<div class="frame">
				<button class="row" onclick={() => choose('bingo')}>
					<span class="grow"><b>Bingo</b><span class="note">Complete challenges in your own games</span></span>
					<ChevronRight size={16} />
				</button>
				<button class="row" onclick={() => choose('ironman')}>
					<span class="grow"><b>Iron Man</b><span class="note">Win with a whole roster of characters</span></span>
					<ChevronRight size={16} />
				</button>
				<div class="row">
					<span class="grow"><b>Races</b></span>
					<span class="tag">Coming soon</span>
				</div>
			</div>
			{#if connMode === 'idle'}
				<section>
					<h2 class="heading">With a friend</h2>
					<div class="frame">
						<button class="row" onclick={enterHostMode}>
							<b class="grow">Host a game</b>
							<ChevronRight size={16} />
						</button>
						<form class="row" onsubmit={prevent(joinGame)}>
							<label class="grow" for="join-code"><b>Join a game</b></label>
							<input id="join-code" class="field join" data-secret placeholder="Your friend's code" autocomplete="off" spellcheck="false" bind:value={joinHash} />
							<button class="btn" disabled={joinConnecting || !joinHash.trim()}>{joinConnecting ? 'Joining…' : 'Join'}</button>
						</form>
						{#if joinError}<p class="row"><span class="dot dot-danger"></span> {joinError}</p>{/if}
						<button class="row" onclick={enterLocalMode}>
							<b class="grow">Two at this computer</b> <span class="tag">Iron Man</span>
							<ChevronRight size={16} />
						</button>
					</div>
				</section>
			{/if}
		{/if}

		{#snippet matchLength(chosen: number | undefined, choose: (bestOf: 1 | 3 | 5) => void)}
			{#if mode !== 'solo'}
				<div class="option">
					<span>Match</span>
					<div class="choices">
						{#each MATCH_LENGTHS as bestOf}
							<button class="choice" aria-pressed={(chosen ?? 1) === bestOf} onclick={() => choose(bestOf)}>Best of {bestOf}</button>
						{/each}
					</div>
				</div>
			{/if}
		{/snippet}

		<!-- Bingo: rules of the game (the host's, for a guest) -->
		{#if selectedGame === 'bingo' && (showingRestartSettings || (!isActive && (mode !== 'guest' || inLobby)))}
			<fieldset class="frame options" disabled={mode === 'guest'}>
				<div class="option">
					<span>Size</span>
					<div class="choices">
						{#each boardSizes as s}
							<button class="choice" aria-pressed={settings.boardSize === s}
								onclick={() => (settings = { ...settings, boardSize: s })}>{s}×{s}</button>
						{/each}
					</div>
				</div>
				<div class="option">
					<span>Difficulty</span>
					<div class="choices">
						{#each difficulties as d}
							<button class="choice" aria-pressed={settings.difficulty === d}
								onclick={() => (settings = { ...settings, difficulty: d })}>{d[0].toUpperCase() + d.slice(1)}</button>
						{/each}
					</div>
				</div>
				<div class="option">
					<span>Lines to win</span>
					<div class="choices">
						{#each winConditions as wc}
							<button
								class="choice"
								aria-pressed={settings.winCondition === wc.value}
								onclick={() => (settings = { ...settings, winCondition: wc.value })}
							>{wc.label}</button>
						{/each}
					</div>
				</div>
				{@render matchLength(settings.bestOf, (bestOf) => (settings = { ...settings, bestOf }))}
				{#if mode !== 'guest'}
					<div class="option">
						<label for="bingo-timer">Timer</label>
						<input id="bingo-timer" type="checkbox" class="switch" checked={settings.timer.enabled}
							onchange={(e) => (settings = { ...settings, timer: { ...settings.timer, enabled: e.currentTarget.checked } })} />
						{#if settings.timer.enabled}
							<input class="field minutes" type="number" min="1" max="480" aria-label="Minutes" bind:value={settings.timer.durationMinutes} />
							<span class="note">minutes</span>
						{/if}
					</div>
					<div class="option">
						<label for="bingo-twitch">Twitch chat votes</label>
						<input id="bingo-twitch" type="checkbox" class="switch" checked={settings.twitchEnabled}
							onchange={(e) => {
								settings = { ...settings, twitchEnabled: e.currentTarget.checked };
								twitchChannelStatus = 'idle';
								if (settings.twitchEnabled && settings.twitchChannel) verifyTwitchChannel(settings.twitchChannel);
							}} />
						{#if settings.twitchEnabled}
							<input class="field channel" placeholder="Channel" bind:value={settings.twitchChannel} oninput={onTwitchChannelInput} />
							<span class="dot" class:dot-ok={twitchChannelStatus === 'valid'} class:dot-danger={twitchChannelStatus === 'invalid'}></span>
							{#if twitchChannelStatus === 'invalid'}<span class="note">No channel with this name</span>{/if}
						{/if}
					</div>
				{/if}
				{#if rule}<p class="note rule">{rule}</p>{/if}
			</fieldset>
		{/if}

		{#if selectedGame === 'bingo' && inLobby && settings.twitchEnabled && $bingoLobby?.opponentConnected}
			<p class="status">
				<span class="dot" class:dot-ok={!!$bingoLobby.localTwitchUsername}></span> You: {$bingoLobby.localTwitchUsername || 'no Twitch name yet'}
				<span class="dot" class:dot-ok={!!$bingoLobby.opponentTwitchUsername}></span> {friend}: {$bingoLobby.opponentTwitchUsername || 'no Twitch name yet'}
				{#if !$bingoLobby.localTwitchUsername || !$bingoLobby.opponentTwitchUsername}
					<span class="note">Chat votes start when you both have a Twitch name in Froggi.</span>
				{/if}
			</p>
		{/if}

		<!-- Iron Man: rules of the run (the host's, for a guest) -->
		{#if selectedGame === 'ironman' && !imIsActive && (mode !== 'guest' || imInLobby)}
			<fieldset class="frame options" disabled={mode === 'guest'}>
				<div class="option">
					<span>Variant</span>
					<div class="choices">
						{#each imAvailableVariants as { value, label }}
							<button class="choice" aria-pressed={imSettings.variant === value}
								onclick={() => (imSettings = { ...imSettings, variant: value })}>{label}</button>
						{/each}
					</div>
				</div>
				<div class="option">
					<span>Characters</span>
					<div class="choices">
						{#each imRosterSizes as size}
							<button class="choice" aria-pressed={imSettings.rosterSize === size}
								onclick={() => (imSettings = { ...imSettings, rosterSize: size })}>{size === 26 ? 'All' : size}</button>
						{/each}
					</div>
				</div>
				<div class="option">
					<span>Chosen by</span>
					<div class="choices">
						{#each imCharSelections as { value, label }}
							<button class="choice" aria-pressed={imSettings.charSelection === value}
								onclick={() => (imSettings = { ...imSettings, charSelection: value })}>{label}</button>
						{/each}
					</div>
				</div>
				<div class="option">
					<span>Order</span>
					<div class="choices">
						{#each imOrderOptions as { value, label }}
							<button class="choice" aria-pressed={imSettings.charOrder === value}
								onclick={() => (imSettings = { ...imSettings, charOrder: value })}>{label}</button>
						{/each}
					</div>
				</div>
				{@render matchLength(imSettings.bestOf, (bestOf) => (imSettings = { ...imSettings, bestOf }))}
				<div class="option">
					<span>When time runs out</span>
					<div class="choices">
						{#each imTimeoutOptions as { value, label } (label)}
							<button class="choice" aria-pressed={!!imSettings.timeoutRematch === value}
								onclick={() => (imSettings = { ...imSettings, timeoutRematch: value })}>{label}</button>
						{/each}
					</div>
					{#if !imSettings.timeoutRematch}<span class="note">Both the same is a rematch</span>{/if}
				</div>
				{#if imRandomChars && (mode === 'host' || mode === 'guest')}
					<div class="option">
						<span>You both get</span>
						<div class="choices">
							{#each imRandomSyncOptions as { value, label }}
								<button class="choice" aria-pressed={imSettings.randomSync === value}
									onclick={() => (imSettings = { ...imSettings, randomSync: value })}>{label}</button>
							{/each}
						</div>
					</div>
				{/if}
				{#if mode === 'host' || mode === 'guest'}
					<div class="option">
						<label for="im-hide">Hide each other's characters</label>
						<input id="im-hide" type="checkbox" class="switch" checked={imSettings.hideOpponent}
							onchange={(e) => (imSettings = { ...imSettings, hideOpponent: e.currentTarget.checked })} />
					</div>
				{/if}
				{#if imSettings.variant === 'standard'}
					<div class="option">
						<label for="im-carry">Carry stocks over</label>
						<input id="im-carry" type="checkbox" class="switch" checked={!!imSettings.carryOver}
							onchange={(e) => (imSettings = { ...imSettings, carryOver: e.currentTarget.checked })} />
						{#if imSettings.carryOver}<span class="note">The winner SDs down to the stocks they had left</span>{/if}
					</div>
				{/if}
				{#if rule}<p class="note rule">{rule}</p>{/if}
			</fieldset>
		{/if}

		<!-- Iron Man: choosing characters -->
		{#if selectedGame === 'ironman' && !imIsActive && (mode !== 'guest' || imInLobby)}
			{@const ordered = imSettings.charOrder === 'fixed'}
			{#if imRandomChars}
				<!-- Drawn at the start: nothing to choose. -->
			{:else if mode === 'local'}
				<div class="frame pick"><IronManPicker bind:chars={imSelectedChars} size={imSettings.rosterSize} {ordered} title="Player 1" /></div>
				<div class="frame pick"><IronManPicker bind:chars={imSelectedCharsP2} size={imSettings.rosterSize} {ordered} title="Player 2" /></div>
			{:else}
				<div class="frame pick"><IronManPicker bind:chars={imSelectedChars} size={imSettings.rosterSize} {ordered} /></div>
			{/if}
		{/if}

		<!-- With a friend: the rounds so far, and how this one ended -->
		{#if match && match.bestOf > 1}
			<div class="frame match">
				<b>{myName}</b>
				<span class="rounds">{match.score[0]}</span>
				<span class="note">Best of {match.bestOf}</span>
				<span class="rounds">{match.score[1]}</span>
				<b>{theirName}</b>
			</div>
		{/if}
		{#if result}
			<div class="frame result" class:result--mine={roundWinner === 'local'}>
				<b>{result}</b>
				{#if session || imRole === 'solo'}
					<span>{#if match?.bestOf === 1}{myName} {win.localScore}, {theirName} {win.oppScore},{' '}{/if}{formatTime(secondsOf(session ?? imSession, now))}</span>
				{/if}
				{#if match && !match.winner}
					{#if mode === 'guest'}<span>{friend} starts the next round.</span>
					{:else}<button class="btn btn-main" onclick={() => $electronEmitter.emit('MinigameNextRound')}>{roundWinner === 'draw' ? 'Play it again' : 'Next round'}</button>{/if}
				{/if}
			</div>
			{#if showWinAd}<div class="frame ad"><SlippiAd /></div>{/if}
		{/if}

		<!-- Bingo: the game -->
		{#if selectedGame === 'bingo' && !inLobby && (isActive || mode !== 'guest')}
			{#if isActive && !result}
				<p class="time" class:time--short={secondsLeft !== null && secondsLeft <= 300}>
					{secondsLeft === 0 ? "Time's up!" : formatTime(secondsLeft ?? secondsOf(session, now))}
				</p>
			{/if}
			{#if isActive && vote?.active}
				{@const total = vote.options.reduce((sum, option) => sum + option.votes, 0)}
				<div class="frame vote">
					<p><b>Your chat votes</b> <span class="note">{voteSecondsLeft}s left</span></p>
					{#each vote.options as option, i}
						<div class="vote-option">
							<span class="tag">{i + 1}</span>
							<span>{option.label}</span>
							<div class="vote-track"><div class="vote-bar" style="width:{total ? Math.round((option.votes / total) * 100) : 0}%"></div></div>
							<span>{option.votes}</span>
						</div>
					{/each}
				</div>
			{/if}
			{#if isActive && theirVote?.active}
				<p class="note">{theirName}'s chat is {teaserDisplayed}</p>
			{/if}
			<div class="board">
				<BingoBoardGrid
					tiles={board.tiles}
					{size}
					{role}
					localWinTiles={new Set(win.localWinTileIndices)}
					oppWinTiles={new Set(win.oppWinTileIndices)}
					localControlledLines={win.localControlledLines ?? []}
					oppControlledLines={win.oppControlledLines ?? []}
					devMode={dev && isActive}
					ondevsimulate={(instanceId, player) => $electronEmitter.emit('BingoDevSimulate', instanceId, player)}
				/>
			</div>
			{#if isActive}
				<ScoreProgressBar
					localScore={win.localScore}
					localName={myName}
					oppScore={win.oppScore}
					oppName={theirName}
					target={win.scoreTarget}
					localWinner={win.localWinner}
					oppWinner={win.oppWinner}
				/>
				{#if dev && settings.twitchEnabled}
					<div class="flex flex-wrap gap-2">
						<button class="btn" onclick={() => $electronEmitter.emit('BingoDevStartVote')}>Start vote</button>
						{#each devVoteActions as action}
							<button class="btn" onclick={() => $electronEmitter.emit('BingoDevResolveVote', action.id)}>{action.label}</button>
						{/each}
					</div>
				{/if}
			{/if}
		{/if}

		<!-- Iron Man: the run -->
		{#if selectedGame === 'ironman' && imSession}
			{@const { localRoster, opponentRoster } = imSession}
			{@const next = !imWinner && imSettings.charOrder !== 'free' ? localRoster.slots[localRoster.currentIndex]?.characterId : undefined}
			{#if imSession.pendingCarryStocks}
				<p class="note">The last winner loses {imSession.pendingCarryStocks} {imSession.pendingCarryStocks === 1 ? 'stock' : 'stocks'} first, by SD</p>
			{/if}
			<div class="frame rosters">
				<div class="roster">
					<p><b>{myName}</b></p>
					<IronManRosterGrid
						roster={localRoster}
						settings={imSettings}
						isLocal={true}
						variant={imSettings.variant}
						activeGameCharId={$ironManCurrentChar.localCharId}
						showActiveMarker={imSettings.charOrder !== 'free'}
					/>
				</div>
				{#if opponentRoster && imRole !== 'solo'}
					<div class="roster">
						<p><b>{theirName}</b></p>
						<IronManRosterGrid
							roster={opponentRoster}
							settings={imSettings}
							isLocal={false}
							obscured={imSettings.hideOpponent && imOnline}
							variant={imSettings.variant}
							activeGameCharId={$ironManCurrentChar.oppCharId}
							showActiveMarker={imSettings.charOrder !== 'free'}
						/>
					</div>
				{/if}
			</div>
			{#if next !== undefined}
				<p class="next">
					<img src="/image/characters/css/{IRONMAN_CHAR_FALLBACK[next] ?? next}.png" alt="" />
					{imRole === 'local' ? 'Player 1 plays' : 'Play'} <b>{IRONMAN_CHAR_NAMES[next]}</b> next
				</p>
			{/if}
			<ScoreProgressBar
				localScore={$minigame?.progress.mine ?? 0}
				localName={myName}
				oppScore={$minigame?.progress.theirs ?? null}
				oppName={theirName}
				target={localRoster.slots.length}
				localWinner={imWinner === 'local'}
				oppWinner={imWinner === 'opponent'}
			/>
		{/if}

		<!-- The game on stream, and the friend's live game -->
		{#if selectedGame}
			<section>
				<h2 class="heading">Show it</h2>
				<div class="frame">
					<OverlayRow path="/obs/game-preview" title="Game preview" width={800} height={1100} />
					{#if (session ?? imSession ?? $bingoLobby ?? $ironManLobby)?.opponentConnected && mode !== 'local'}
						<OverlayRow path="/obs/opponent" title="Watch opponent" width={730} height={600} />
					{/if}
					{#if $isElectron}
						<div class="row">
							<b class="grow">Inside the game</b>
							{#if canDrawInGame($froggiSettings?.platform)}
								<button class="btn inline-flex items-center gap-1" onclick={() => askChat(`Put ${selectedGame === 'bingo' ? 'the Bingo board' : 'my Iron Man characters'} inside my game`)}><ChatIcon size={16} /> Ask your AI</button>
							{:else}
								<span class="tag">Windows and Linux</span>
							{/if}
						</div>
					{/if}
				</div>
			</section>
		{/if}
	</div>
</Page>

<Modal open={!!selectedGame && (showTimes || showRules)} onclose={() => (showTimes = showRules = false)}>
	<div class="dialog info">
		{#if showRules}
			<p class="dialog-title">How to play {selectedGame === 'ironman' ? 'Iron Man' : 'Bingo'}</p>
			{#each rules[selectedGame ?? 'bingo'] as { title, text, list }}
				<div>
					<p><b>{title}</b></p>
					{#if text}<p>{text}</p>{/if}
					{#if list}
						<dl>
							{#each list as [key, value]}<dt>{key}</dt><dd>{value}</dd>{/each}
						</dl>
					{/if}
				</div>
			{/each}
		{:else}
			{@const version = selectedGame === 'ironman' ? $ironManLeaderboard.currentVersion : $bingoLeaderboard.currentVersion}
			<p class="dialog-title">Best times alone</p>
			{#each times as { title, isCurrent, entries }}
				<div>
					<p><b>{title}</b> {#if isCurrent}<span class="tag tag-ok">Chosen now</span>{/if}</p>
					<table>
						<tbody>
							{#each entries as entry, i}
								<tr>
									<td>{i + 1}</td>
									<td><b>{formatTime(entry.timeSeconds)}</b></td>
									<td class="note">{formatDate(entry.completedAt)}</td>
									<td class="note">{entry.version === version ? '' : `Froggi ${entry.version}`}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{:else}
				<p>Finish a game alone to set a time.</p>
			{/each}
		{/if}
	</div>
</Modal>

<style>
	.parts { display: flex; flex-direction: column; gap: 1rem; }
	b { font-weight: 600; }

	.status { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; }
	.says { flex: 1; } /* beside its dot, also in two lines */
	.join { width: 9rem; }

	.options { display: flex; flex-wrap: wrap; gap: 0.75rem 1.75rem; min-width: 0; padding: 0.875rem; font-size: 0.8125rem; }
	.option { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; }
	.option > span:first-child, .option > label { font-weight: 600; }
	.rule { flex-basis: 100%; }
	.ad { padding: 0.75rem; }
	.minutes { width: 4.5rem; }
	.channel { width: 10rem; }

	.pick, .vote { padding: 0.875rem; }

	.board { aspect-ratio: 1; }

	.time { font-size: 1.375rem; font-weight: 700; line-height: 1.2; text-align: center; font-variant-numeric: tabular-nums; }
	/* The last five minutes: turned around. */
	.time--short { border-radius: 0.25rem; background: var(--secondary-color); color: var(--primary-color); }
	.match { display: grid; grid-template-columns: 1fr auto auto auto 1fr; align-items: center; gap: 0.75rem; padding: 0.625rem 0.875rem; }
	.match b { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.match b:last-child { text-align: right; }
	.rounds { font-size: 1.375rem; font-weight: 700; line-height: 1.2; font-variant-numeric: tabular-nums; }
	.result { display: flex; flex-direction: column; align-items: center; gap: 0.375rem; padding: 0.75rem; background: var(--line-color); text-align: center; }
	.result--mine { background: var(--accent-color); }
	.result b { font-size: 1.375rem; font-weight: 700; line-height: 1.2; }

	.vote { display: flex; flex-direction: column; gap: 0.5rem; }
	.vote-option { display: grid; grid-template-columns: auto 1fr 8rem 2rem; align-items: center; gap: 0.5rem; }
	.vote-option > :last-child { text-align: right; font-variant-numeric: tabular-nums; }
	.vote-track { height: 0.5rem; overflow: hidden; border: 1px solid var(--secondary-color); border-radius: 1rem; }
	.vote-bar { height: 100%; background: var(--accent-color); transition: width 0.4s ease-out; }

	.rosters { display: flex; flex-wrap: wrap; }
	.roster { flex: 1 1 18rem; display: flex; flex-direction: column; gap: 0.5rem; padding: 0.875rem; text-align: center; }
	.roster + .roster { border-left: 1px solid var(--line-color); }
	.next { display: flex; align-items: center; justify-content: center; gap: 0.375rem; }
	.next img { width: 2.5rem; height: 2.5rem; object-fit: contain; }

	.info { width: min(90vw, 35rem); overflow-y: auto; }
	dl { display: grid; grid-template-columns: 7rem 1fr; gap: 0.25rem 0.75rem; margin-top: 0.25rem; }
	dt { font-weight: 600; }
	table { width: 100%; }
	td { padding: 0.25rem 0; border-top: 1px solid var(--line-color); font-variant-numeric: tabular-nums; }
</style>
