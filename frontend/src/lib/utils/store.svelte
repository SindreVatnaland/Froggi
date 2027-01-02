<script lang="ts" module>
	import { writable, readable, derived } from 'svelte/store';
	import { browser } from '$app/env';
	import {
		AutoUpdaterStatus,
		ConnectionState,
		InGameState,
		LiveStatsScene,
	} from '$lib/models/enum';
	import Device from 'svelte-device-info';
	import type { Overlay, OverlayEditor, Url } from '$lib/models/types/overlay';
	import type { AssetPack } from '$lib/models/types/assetPack';
	import type { CurrentPlayer, GameStartTypeExtended, GameStats, MatchStats, Player, SessionStats } from '$lib/models/types/slippiData';
	import type { FrameEntryType } from '../models/types/slippiTypes';
	import type { PlayerController } from '$lib/models/types/controller';
	import { TypedEmitter } from './customEventEmitter';
	import type { Obs, ObsConnection } from '$lib/models/types/obsTypes';
	import type { Controller, SceneSwitchCommands } from '$lib/models/types/commandTypes';
	import type { AutoUpdater } from '$lib/models/types/autoUpdaterTypes';
	import type { Froggi } from '$lib/models/types/froggiConfigTypes';
	import type { StrikeState } from '$lib/models/types/stageStriking';
	import type { WebhookProfile } from '$lib/models/types/webhook';
	import type { TechniqueDetectedPayload, ActionStateHistoryEntry } from '$lib/models/types/actionState';
	import type { BingoSession, BingoLobbyPayload, BingoLeaderboard, BingoVoteState, BingoVoteStates, BingoVoteActionType } from '$lib/models/types/bingo';
	import type { IronManSession, IronManLobbyPayload, IronManLeaderboard } from '$lib/models/types/ironman';
	import type { Minigame } from '$lib/models/types/minigame';
	import type { DirectState } from '$lib/models/types/direct';
	import type { ViewerFrame, ViewerSettings } from '$lib/utils/viewer/renderData';
	import { handsShown } from '$lib/utils/strikeStageStatus';
	import { NOBODY } from '$lib/utils/flowState';
	import type { SharedValues } from '$lib/utils/sharedValues';

	export const localEmitter = writable<TypedEmitter>(new TypedEmitter());
	export const electronEmitter = writable<TypedEmitter>(new TypedEmitter());

	function safeLocalStorage(key: string): string {
		try { return localStorage.getItem(key) ?? ''; } catch { return ''; }
	}
	function checkIsIframe(): boolean {
		try { return window.self !== window.top; } catch { return true; }
	}

	export const authorizationKey = writable<string>(safeLocalStorage('AuthorizationKey'));
	export const isAuthorized = writable<boolean>(Boolean(window.electron));
	/** Host-password prompt (components/auth/AuthPrompt.svelte): opened when a remote device's command is blocked. */
	export const authPromptOpen = writable<boolean>(false);
	/** Counts Froggi's answers about access: whoever asked waits for the next one (components/auth/access.ts). */
	export const accessAnswers = writable<number>(0);
	/** Froggi has this device's password and looks at it in a moment. */
	export const accessChecking = writable<boolean>(false);
	/** Counts the times the person unlocked this device: the open page starts over, so it gets what it was refused before. */
	export const unlocks = writable<number>(0);
	export const isBrowser = writable<boolean>(!window.electron && browser);
	export const isDesktop = writable<boolean>(
		!window.electron && browser && !Device.isMobile && !Device.isTablet,
	);
	export const isElectron = writable<boolean>(window.electron);
	export const isMobile = writable<boolean>(!window.electron && Device.isMobile);
	export const isTablet = writable<boolean>(!window.electron && Device.isTablet);
	export const isIframe = writable<boolean>(checkIsIframe());
	export const isOverlayPage = writable<boolean>(false);
	export const isEditPage = writable<boolean>(false);

	export const isPwa = writable<boolean>(
		window.electron ||
			(!window.electron && browser && !Device.isMobile && !Device.isTablet) ||
			!!(
				(window.matchMedia?.('(display-mode: standalone)').matches ||
					(window.navigator as any).standalone) &&
				(Device.isMobile || Device.isTablet)
			),
	);

	export const autoUpdater = writable<AutoUpdater>({
		status: AutoUpdaterStatus.LookingForUpdate,
	} as AutoUpdater);
	export const currentPlayer = writable<CurrentPlayer>({} as CurrentPlayer);
	export const currentPlayers = writable<Player[]>([
		{ displayName: '' } as Player,
		{ displayName: '' } as Player,
	]);
	export const dolphinState = writable<ConnectionState | undefined>(ConnectionState.None);
	export const froggiSettings = writable<Froggi>({} as Froggi);
	export const gameFrame = writable<FrameEntryType | null | undefined>({} as FrameEntryType);
	// Another player's live game, streamed over the peer connection (watch-opponent).
	export const opponentGameState = writable<{ settings: ViewerSettings | null; frame: ViewerFrame | null; score: number[]; playerIndex: number | null } | null>(null);
	/** The friend's game as it is drawn on overlays: null when none runs. Its last frame stays a moment, so the KO that ends it is seen. */
	export const friendGame = derived<typeof opponentGameState, { settings: ViewerSettings; frame: ViewerFrame; playerIndex: number | null } | null>(opponentGameState, ($game, set) => {
		if ($game?.frame && $game.settings?.stageId != null) return set({ settings: $game.settings, frame: $game.frame, playerIndex: $game.playerIndex });
		if (!$game) return set(null);
		const gone = setTimeout(() => set(null), 1500);
		return () => clearTimeout(gone);
	}, null);
	// Bingo or Iron Man, in the same words for both: how far each is, and the match against a friend.
	export const minigame = writable<Minigame | null>(null);
	export const gameScore = writable<number[]>([0, 0]);
	export const gameSettings = writable<GameStartTypeExtended>({} as GameStartTypeExtended);
	export const gameState = writable<InGameState>(InGameState.Inactive);
	/** The game is drawn, with its percents: while it is played and, where it was seen, as long as "Game End" lasts (5 s). The KO that ends it only begins on
	 *  its last frame. A page that opens in that time shows no game: it would be the last one's. */
	export const gameShown = readable(false, (set) => {
		let shown = false;
		return gameState.subscribe(($state) => set((shown = $state === InGameState.Running || $state === InGameState.Paused || (shown && $state !== InGameState.Inactive))));
	});
	export const memoryReadController = writable<PlayerController>({} as PlayerController);
	export const obsConnection = writable<ObsConnection>({
		state: ConnectionState.None,
	} as ObsConnection);
	export const controller = writable<Controller>({
		enabled: false,
		inputCommands: [],
	});
	export const sceneSwitch = writable<SceneSwitchCommands | undefined>();

	export const overlays = writable<Record<string, Overlay>>({});
	export const currentOverlayEditor = writable<OverlayEditor>({ layerIndex: 0 } as OverlayEditor);
	/** What each shown element displays, by item id — element triggers watch it (utils/elementTriggers.ts). */
	export const elementValues = writable<Record<string, string>>({});
	export const postGame = writable<GameStats>({} as GameStats);
	export const currentMatch = writable<MatchStats>({} as MatchStats);
	export const recentRankedSets = writable<GameStats[]>([]);
	export const recentGames = writable<GameStats[]>([]);
	export const sessionStats = writable<SessionStats | undefined>();
	/** The scene this page shows: the live one, or in the editor the tab you picked. */
	export const statsScene = writable<LiveStatsScene>(LiveStatsScene.WaitingForDolphin);
	/** The scene Froggi is in now, also on stream. */
	export const liveScene = writable<LiveStatsScene>(LiveStatsScene.WaitingForDolphin);

	export const injectedOverlays = writable<string[]>([]);
	/** Custom character asset packs (built-ins are BUILTIN_ASSET_PACKS in models/types/assetPack). */
	export const assetPacks = writable<AssetPack[]>([]);
	/** Latest "replay animations" request for preview renders (MCP test_overlay_animation / preview
	 *  button). A store, not emitter listeners — one listener per previewed element blew past the limit. */
	export const previewTestAnimation = writable<{ overlayId?: string; itemId?: string; itemIds?: string[]; only?: 'shown' | 'trigger'; n: number } | null>(null);

	export const obs = writable<Obs>();
	export const obsPreviewFrame = writable<string>('');
	export const urls = writable<Url>();
	export const remoteAddresses = writable<{ tailscale?: string; ngrok?: string }>({});
	export const tailscaleStatus = writable<import('$lib/utils/hostSetup').TailscaleInfo | undefined>(undefined);
	/** The addresses that open Froggi from outside. Tailscale always has one, but it answers only while its public link is on. */
	export const remoteAccess = derived([remoteAddresses, tailscaleStatus], ([$addresses, $tailscale]) => ({
		...$addresses, tailscale: $tailscale?.funnelActive ? $addresses.tailscale : undefined,
	}));
	/** Their name on Discord, while it is open. Only in Froggi's window. */
	export const discordName = writable<string>('');
	export const mcpConnections = writable<import('$lib/models/types/mcp').McpConnection[]>([]);
	/** Settings → Game. */
	export const gamePrograms = writable<import('$lib/models/types/injectorTypes').GameProgram[]>([]);
	/** What is open right now, for "Add a game". Undefined until Froggi has looked. */
	export const openPrograms = writable<import('$lib/models/types/injectorTypes').OpenProgram[] | undefined>(undefined);
	/** The chat inside Froggi (components/chat). Electron holds the conversation, these mirror it. */
	export const chatOpen = writable(false);
	/** A question another part of the app puts in the chat's message field (askChat). */
	export const chatQuestion = writable('');
	export const chatStatus = writable<import('$lib/models/types/chat').ChatStatus | undefined>(undefined);
	export const chatMessages = writable<import('$lib/models/types/chat').ChatMessage[]>([]);
	/** What the chat remembers about the person; undefined = not asked yet. */
	export const chatNotes = writable<import('$lib/models/types/chat').ChatNote[] | undefined>();
	export const chatServers = writable<{ servers: import('$lib/models/types/chat').ChatServer[]; problem?: string }>({ servers: [] });
	export const chatHistory = writable<import('$lib/models/types/chat').ChatSummary[]>([]);
	/** Host only: the phones that may use the chat, and those that ask to. */
	/** Every AI and its models, for the "Ask AI" cards. Only on the computer itself. */
	export const chatModels = writable<import('$lib/models/types/chat').AiAtHand[]>([]);
	export const chatDevices = writable<import('$lib/models/types/chat').ChatDevice[]>([]);
	/** On another device: may it use the chat, and which AIs has the computer? undefined = not told, it needs the host password. */
	export const chatPhone = writable<import('$lib/models/types/chat').ChatPhone | undefined>(undefined);
	export const autoInjectOverlays = writable<string[]>([]);
	export const ngrokStatus = writable<{ installed: boolean; authenticated: boolean; running: boolean; url?: string; installMethod?: string } | undefined>(undefined);
	export const obsProcessStatus = writable<{ running: boolean; websocketEnabled?: boolean; port?: string; password?: string } | null>(null);
	export const strikeState = writable<StrikeState | undefined>(undefined);
	/** The striking as the stream shows it. After a draw in rock, paper, scissors both pick again at once: here their two equal hands stay for a moment, and then
	 *  the hands that decide, however quickly the players go on. After that it is where they are. */
	export const strikeShown = readable<StrikeState | undefined>(undefined, (set) => {
		const STAY_MS = 3000; // they shuffle for half of it (RpsIcon)
		let line: StrikeState[] = [];
		let now: StrikeState | undefined;
		let staying: ReturnType<typeof setTimeout> | undefined;
		const next = () => {
			clearTimeout(staying);
			const hands = line.shift();
			staying = hands && setTimeout(next, STAY_MS);
			set(hands ?? now);
		};
		const stop = strikeState.subscribe(($state) => {
			const hands = handsShown(now, $state);
			now = $state;
			const drawn = now?.rps?.draws; // gone with a new set, and when the host starts this step again
			line = drawn ? [...line, ...(hands ? [hands] : [])] : [];
			if (!drawn || !staying) next();
			else if (!line.length && now?.phase === 'rpsResult') set(now); // the same hands, but the host swapped the sides or paused
		});
		return () => (stop(), clearTimeout(staying));
	});
	/** Seconds left of this step of the striking. null = no timer runs. */
	export const strikeSeconds = derived<typeof strikeState, number | null>(strikeState, ($state, set) => {
		const end = $state?.deadline;
		if (end == null) return set(null);
		const tick = () => set(Math.max(0, Math.ceil((end - Date.now()) / 1000)));
		tick();
		const ticking = setInterval(tick, 200);
		return () => clearInterval(ticking);
	}, null);
	/** In a browser: is this page connected to Froggi? null = not yet, or Froggi's own window. */
	export const isConnected = writable<boolean | null>(null);
	/** Host only: per-player tokens for the phone links (/set/p/N?t=…) and the setup's own code (/set/station?k=…). */
	export const strikeTokens = writable<{ 1: string; 2: string; station: string; set: string } | undefined>(undefined);
	/** This phone's place in the set. undefined = not answered yet, null = none (any more). */
	export const strikeSeat = writable<{ seat: import('$lib/models/types/stageStriking').StrikeSeat; asked: string } | undefined>(undefined);
	/** Host only: start.gg on the dashboard. */
	export const startgg = writable<import('$lib/models/types/startgg').StartggState | undefined>(undefined);
	/** start.gg for overlays. */
	export const tournament = writable<import('$lib/models/types/startgg').TournamentInfo | null>(null);
	/** Automation flows (SQLite, run in Electron). */
	export const flows = writable<import('$lib/models/types/flow').Flow[]>([]);
	/** Froggi's own window: what isn't saved yet, by flow id. undefined = not known yet, it comes right before the flows. */
	export const flowDrafts = writable<Record<string, import('$lib/utils/flowDraft').FlowDraft> | undefined>();
	/** What the open page says about itself to the AI, beside its name (openPageLine). */
	export const pageAbout = writable<string[]>([]);
	/** What flows wrote on overlays ("Set text"): name → text. */
	export const flowTexts = writable<Record<string, string>>({});
	export const sharedValues = writable<SharedValues>({ me: NOBODY, own: {} });
	/** The elements that were cut or copied in the overlay editor, the newest first. */
	export const overlayClips = writable<import('$lib/models/types/overlay').OverlayClip[]>([]);
	export const highlightReels = writable<import('$lib/utils/highlightReel').HighlightReels>({});
	/** Replay windows Highlight Replay elements asked for ("<file id>:<from>:<to>" → frames, null = no replay). */
	export const highlightFrames = writable<Record<string, import('$lib/utils/highlightReel').HighlightFrames | null>>({});
	/** Flow lists Highlight Replay elements asked for, by name (replay fields only). */
	export const replayLists = writable<Record<string, import('$lib/utils/highlightReel').ReplayList>>({});
	/** Video volumes set by flows (key → 0–100); overrides the Video element's own volume. */
	export const videoVolumes = writable<Record<string, number>>({});
	/** Server clock − this device's clock (ms), so every device plays a reel at the same position. */
	export const serverClockOffset = writable<number>(0);
	export const flowFailures = writable<import('$lib/models/types/flow').FlowFailure[]>([]);
	export const flowGameState = writable<import('$lib/utils/flowState').FlowGameState | undefined>();
	/** By "<flow id>/<card id>". */
	export const flowAddresses = writable<Record<string, string>>({});
	export const flowTestResult = writable<Parameters<import('$lib/utils/customEventEmitter').MessageEvents['FlowTestResult']>[0] | undefined>();
	/** Doubles team names set by the host ('' = "Tag & Tag"). */
	export const teamNames = writable<[string, string]>(['', '']);
	export const continueSetAcrossSessions = writable<boolean>(true);
	// Screenshot preview (?state=<id>): a frozen replay moment — live game updates are ignored.
	export const previewFrozen = writable<boolean>(false);
	export const recentReplays = writable<import('$lib/models/types/slippiData').ReplaySummary[]>([]);
	export const liveFightStats = writable<import('$lib/utils/fightStats').LiveFightStats>({ game: {}, match: {} });
	export const webhookProfiles = writable<WebhookProfile[]>([]);
	export const webhooksEnabled = writable<boolean>(true);
	/** Secrets of flows and webhooks: names and sites, never a value (utils/secrets.ts). undefined = this device doesn't get them. */
	export const secrets = writable<import('$lib/utils/secrets').SecretInfo[] | undefined>(undefined);
	/** The open secrets dialog. `pick` = the field that waits for a name, `back` = the cursor goes back into it. */
	export const secretAsk = writable<(import('$lib/utils/secrets').SecretAsk & { pick?: (name: string) => void; back?: () => void }) | null>(null);
	/** What an AI asked for while that dialog was open: it comes after, somebody may be typing in this one. */
	export const nextSecretAsks = writable<import('$lib/utils/secrets').SecretAsk[]>([]);

	export const techniqueEvents = writable<Record<number, TechniqueDetectedPayload | null>>({});
	export const actionStateHistories = writable<Record<number, ActionStateHistoryEntry[]>>({});

	export const bingoSession = writable<BingoSession | null>(null);
	export const bingoLobby = writable<BingoLobbyPayload | null>(null);
	export const bingoRevertMessage = writable<string | null>(null);
	export const bingoLeaderboard = writable<BingoLeaderboard>({ currentVersion: '', records: {} });
	export const bingoVoteStates = writable<BingoVoteStates | null>(null);
	/** Compat: host's vote state (for dashboard/control views where local player = host) */
	export const bingoVoteState = derived(bingoVoteStates, ($s): BingoVoteState | null => $s?.host ?? null);
	export const bingoVoteActionNotice = writable<{ action: BingoVoteActionType; channel: string } | null>(null);
	export const twitchUsername = writable<string>('');

	export const ironManSession = writable<IronManSession | null>(null);
	export const ironManLobby = writable<IronManLobbyPayload | null>(null);
	export const ironManLeaderboard = writable<IronManLeaderboard>({ currentVersion: '', records: [], fullRosterRecords: [], standardRecords: [] });
	export const ironManCurrentChar = writable<{ localCharId: number | null; oppCharId: number | null }>({ localCharId: null, oppCharId: null });

	/** The connection to a friend by short code (hosting or joined). */
	export const directState = writable<DirectState | null>(null);

	// A froggi://join/<code> deep link or Discord "Join" arrived — the minigames page
	// consumes this, routes it through the normal connect-code join, then clears it.
	export const pendingJoinCode = writable<string | null>(null);

	// Game history import progress (Settings → Game history).
	export const historyGames = writable<import('$lib/models/types/history').FoundGames>({ search: '', games: [], more: false });
	export const gameToWatch = writable<{ file: string; text: string } | undefined>();
	export const historyStatus = writable<import('$lib/models/types/history').HistoryStatus | null>(null);
</script>
