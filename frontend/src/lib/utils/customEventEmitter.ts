import type { AiAtHand, ChatAi, ChatProvider, ChatDevice, ChatFile, ChatMessage, ChatNote, ChatPart, ChatPhone, ChatServer, ChatStatus, ChatSummary, PhoneAbility } from '../models/types/chat';
import type { McpApp, McpConnection } from '../models/types/mcp';
import type { GameProgram, OpenProgram } from '../models/types/injectorTypes';
import type {
	Obs,
	ObsAuth,
	ObsConnection,
} from '../models/types/obsTypes';
import {
	CommandType,
	type Controller,
	type ControllerCommand,
	type SceneSwitchCommands,
	type Command,
	type RequestType,
	type PayloadType,
} from '../models/types/commandTypes';
import type {
	AutoUpdaterStatus,
	BestOf,
	ConnectionState,
	InGameState,
	LiveStatsScene,
	NotificationType,
} from '../models/enum';
import type { PlayerController } from '../models/types/controller';
import type { AssetPack, Crop } from '../models/types/assetPack';
import type { AspectRatio, Overlay, OverlayClip, OverlayEditor, Scene, Url } from '../models/types/overlay';
import type {
	CurrentPlayer,
	GameStartTypeExtended,
	GameStats,
	ResultOverride,
	MatchStats,
	Player,
	SessionStats,
} from '../models/types/slippiData';
import type { RpsChoice, StrikeState } from '../models/types/stageStriking';
import type { Flow } from '../models/types/flow';
import type { FlowDraft } from './flowDraft';
import type { FrameEntryType } from '../models/types/slippiTypes';
import localEmitter from 'eventemitter2';
import type { Froggi } from '../models/types/froggiConfigTypes';
import type { WebhookProfile, RankChangeDiff, WebhookEvent } from '../models/types/webhook';
import type { SecretAsk, SecretInfo, SecretSite } from './secrets';
import type { TechniqueDetectedPayload, ActionStateHistoryPayload } from '../models/types/actionState';
import type { BingoSettings, BingoStatePayload, BingoChallengeUpdatePayload, BingoLobbyPayload, BingoSession, BingoLeaderboard, BingoVoteStates, BingoVoteActionType, BingoTileReplacedPayload, BingoTilesRollingPayload } from '../models/types/bingo';
import type { IronManSettings, IronManSession, IronManStatePayload, IronManLobbyPayload, IronManLeaderboard } from '../models/types/ironman';
import type { DirectState } from '../models/types/direct';
import type { Minigame } from '../models/types/minigame';
import type { TailscaleInfo } from './hostSetup';
import type { StartggResult, StartggState, TournamentInfo } from '../models/types/startgg';

type LogType = 'info' | 'warn' | 'error';

export interface MessageEvents {
	/** `checking`: this device's password waits its turn, the answer follows (deviceAccess.ts). */
	Authorize: (isAuthorized: boolean, checking?: boolean) => void;
	AutoUpdaterProgress: (progress: string | undefined) => void;
	AutoUpdaterStatus: (status: AutoUpdaterStatus) => void;
	AutoUpdaterVersion: (version: string | undefined) => void;
	AutoUpdaterCheckForUpdate: () => void;
	AutoUpdaterDownloadUpdate: () => void;
	AutoUpdaterDownloadUrl: (url: string) => void;
	AutoUpdaterInstall: () => void;
	/** How long the set is, 3 or 5: also while it runs. */
	BestOfUpdate: (bestOf: BestOf) => void;
	BetaOptIn: (optIn: boolean) => void;
	/** Linux: the AppImage moves to ~/Applications and gets an entry with its icon. */
	AddToApps: () => void;
	SetCloseAction: (action: 'minimize' | 'quit' | null) => void;
	SetCrashReportsEnabled: (enabled: boolean) => void;
	SetDiscordStatusEnabled: (enabled: boolean) => void;
	SetDiscordWatchLive: (enabled: boolean) => void;
	SetMcpReadEnabled: (enabled: boolean) => void;
	SetMcpWriteEnabled: (enabled: boolean) => void;
	/** The chat looks at the web without asking first. */
	SetWebWithoutAsking: (on: boolean) => void;
	SetMcpTailscaleEnabled: (enabled: boolean) => void;
	/** Settings → "Connect an AI app": makes a token for it and hands it over (extension, install link or clipboard). */
	McpConnect: (app: McpApp) => void;
	/** To Froggi's own window only: the address / command with the token is on the clipboard. */
	McpConnectCopied: (app: McpApp) => void;
	McpConnectionRevoke: (id: string) => void;
	McpConnectionsRequest: () => void;
	/** To Froggi's own window only. Never holds a token. */
	McpConnections: (connections: McpConnection[]) => void;
	/** The chat panel opened, or is waiting for its AI to be set up: answers with ChatMessages + ChatStatus. */
	ChatRequest: () => void;
	/** Makes the window wider for the chat, or gives the width back. */
	ChatOpen: (open: boolean) => void;
	/** `open` = what is open in Froggi (openPageLine), for the AI only. */
	ChatSend: (text: string, open?: string, files?: ChatFile[]) => void;
	/** A message that waits: the person changes it, is done with that, sends it now, or takes it back. */
	ChatWaiting: (id: string, does: 'edit' | 'keep' | 'send' | 'away', text?: string) => void;
	ChatStop: () => void;
	ChatNew: () => void;
	/** The list behind the clock: answers with ChatHistory. */
	ChatHistoryRequest: () => void;
	ChatHistory: (chats: ChatSummary[]) => void;
	/** Go on with an earlier chat. */
	ChatShow: (id: string) => void;
	ChatDelete: (id: string) => void;
	/** Another AI starts a new chat, another model or effort goes on with this one. */
	ChatPick: (ai: ChatAi, model?: string, effort?: string) => void;
	/** API key of the picked AI, for OpenCode the one of a provider; '' removes it. */
	ChatKey: (key: string, provider?: ChatProvider) => void;
	/** /usage is open: ask the AI's program for the newest numbers. */
	ChatUsageRequest: () => void;
	/** Starts the sign-in of the AI's own program, or (false) stops waiting for it. */
	ChatSignIn: (on?: boolean) => void;
	ChatInstall: () => void;
	/** The MCP servers behind /mcp: connects what is ticked, answers with ChatServers. */
	ChatServersRequest: () => void;
	/** `place` = an address, a command, or the JSON other AI apps use. `key` = for an address that wants one. */
	ChatServerAdd: (name: string, place: string, key: string) => void;
	ChatServerTick: (id: string, on: boolean) => void;
	/** In the person's browser. */
	ChatServerSignIn: (id: string) => void;
	ChatServerRemove: (id: string) => void;
	/** A step that waits for the person (ChatPart 'ask'): may it run? `always` = the chat never asks about the web again. */
	ChatAllow: (id: string, yes: boolean, always?: boolean) => void;
	/** What the chat remembers about the person: answers with ChatNotes. */
	ChatNotesRequest: () => void;
	ChatNotes: (notes: ChatNote[]) => void;
	ChatNoteForget: (id: string) => void;
	/** The next three go to Froggi's own window only. `problem` = why a server couldn't be added. */
	ChatServers: (servers: ChatServer[], problem?: string) => void;
	ChatStatus: (status: ChatStatus) => void;
	/** An "Ask AI" card is open: answers with ChatModels as each AI is looked at. */
	ChatModelsRequest: () => void;
	ChatModels: (ais: AiAtHand[]) => void;
	/** The phones that may use the chat, and those that ask to. */
	ChatDevices: (devices: ChatDevice[]) => void;
	/** The next two go to the window, or to a phone with its own chat. */
	ChatMessages: (messages: ChatMessage[]) => void;
	/** One new or changed piece of an answer, while it is written. */
	ChatPart: (message: number, index: number, part: ChatPart) => void;
	/** From a phone: may it use the chat? `name` = what the person at the computer sees. */
	ChatAccessAsk: (name: string) => void;
	/** From the window: No or Allow, and "Take away". `id` = the one in ChatDevices. */
	ChatAccessAnswer: (id: string, yes: boolean) => void;
	ChatAccessTake: (id: string) => void;
	/** From the window: a switch of one phone. */
	ChatAccessSwitch: (id: string, ability: PhoneAbility, on: boolean) => void;
	/** To that one phone. */
	ChatPhone: (state: ChatPhone) => void;
	SetAutoInjectEnabled: (enabled: boolean) => void;
	/** The games Froggi looks for (Settings → Game). This and OpenPrograms go to Froggi's own window only, as they are asked for there. */
	GameProgramsRequest: () => void;
	GamePrograms: (programs: GameProgram[]) => void;
	/** What could be added as a game, with the titles of the windows. */
	OpenProgramsRequest: () => void;
	OpenPrograms: (programs: OpenProgram[]) => void;
	GameProgramAdd: (name: string) => void;
	GameProgramRemove: (name: string) => void;
	/** The persisted set of overlays toggled for injection (auto-injected on Dolphin connect). */
	AutoInjectOverlays: (overlayIds: string[]) => void;
	CurrentPlayer: (player: CurrentPlayer | undefined) => void;
	CurrentPlayers: (player: Player[] | undefined) => void;
	CurrentMatch: (matchStats: MatchStats) => void;
	CurrentOverlayEditor: (overlay: OverlayEditor) => void;
	DolphinConnectionState: (state: ConnectionState | undefined) => void;
	FroggiSettings: (settings: Froggi) => void;
	GameFrame: (frame: FrameEntryType | undefined | null) => void;
	GameScore: (score: number[]) => void;
	GameSettings: (settings: GameStartTypeExtended | undefined) => void;
	GameState: (state: InGameState | undefined) => void;
	InjectOverlay: (overlayId: string) => void;
	InjectedOverlays: (overlayId: string[]) => void;
	CloseInjectedOverlay: (overlayId: string) => void;
	CloseAllInjectedOverlays: (overlayId: string) => void;
	InitElectron: () => void;
	/** `file` (base64) = from a browser on another computer. Without it a window to choose one opens on this computer. */
	ImportCustomFile: (overlayId: string, directory: string, fileName: string, acceptedExtensions: string[], file?: { name: string; data: string }) => void;
	/** To every page: a second editor may have another overlay open on the same scene. */
	ImportCustomFileComplete: (fileName: string, overlayId: string) => void;
	Log: (message: string, severity: LogType) => void;
	MemoryControllerInput: (controllerInputs: PlayerController) => void;
	/** `link` = a page of the app (e.g. "/settings#ai-assistant") that a click on the toast opens. */
	Notification: (message: string, type: NotificationType, timeout?: number, link?: string) => void;
	OpenUrl: (url: string) => void;
	PlayersUpdate: (players: Player[]) => void; // Here
	PostGameStats: (stats: GameStats | undefined) => void;
	LiveFightStats: (stats: import('./fightStats').LiveFightStats) => void;
	RecentGames: (games: GameStats[]) => void;
	RecentGamesDelete: (gameIndex: number) => void; // Here
	RecentGamesMock: (game: GameStats, index: number) => void; // Here
	RecentRankedSets: (games: GameStats[]) => void;
	RemoveDuplicateItems: () => void;
	RemoveDuplicateItemsByOverlayId: (overlayId: string) => void;
	LiveStatsSceneChange: (scene: LiveStatsScene) => void;
	LayerDelete: (overlayId: string, statsScene: LiveStatsScene, sceneId: number, LayerDelete: number) => void;
	/** `layerId` here and below: the layer that is meant. Its number can be another one by now. */
	LayerDuplicate: (overlayId: string, liveStatsScene: LiveStatsScene, layerIndex: number, layerId?: number) => void;
	LayerNew: (overlayId: string, statsScene: LiveStatsScene, sceneId: number, layerIndex: number) => void;
	LayerMove: (overlayId: string, statsScene: LiveStatsScene, sceneId: number, layerIndex: number, relativeSwap: number, layerId?: number) => void;
	Url: (url: Url) => void;
	LogsSave: () => void;
	LogsCopy: () => void;
	Obs: (obs: Obs | undefined) => void;
	ObsConnection: (connection: ObsConnection) => void;
	ObsManualConnect: (auth: ObsAuth) => void;
	ObsWebsocketEnable: () => void;
	ObsProcessRefresh: () => void;
	ObsProcessStatus: (status: { running: boolean; websocketEnabled?: boolean; port?: string; password?: string }) => void;
	ObsCreateBrowserSource: (url: string, inputName: string, aspectRatio: AspectRatio) => void;
	Overlays: (overlays: Record<string, Overlay> | undefined) => void;
	OverlayCreate: (aspectRatio: AspectRatio, title?: string) => void;
	OverlayDelete: (overlayId: string) => void;
	AssetPacks: (packs: AssetPack[]) => void;
	AssetPackCreate: (title: string) => void;
	AssetPackDuplicate: (packId: string) => void;
	AssetPackUpdate: (packId: string, title?: string, fallback?: string) => void;
	AssetPackDelete: (packId: string) => void;
	AssetPackSetSlot: (packId: string, characterId: number, skinId: number) => void;
	AssetPackRemoveSlot: (packId: string, characterId: number, skinId: number) => void;
	/** A character's close-up. null = Froggi's own again. */
	AssetPackSetCrop: (packId: string, characterId: number, crop: Crop | null) => void;
	/** Yes or no to what an AI suggested (AssetPack.suggested): for one character, or for all. */
	AssetPackSuggested: (packId: string, yes: boolean, characterId?: number) => void;
	AssetPackImportFolder: (packId: string) => void;
	AssetPackExport: (packId: string) => void;
	AssetPackImport: () => void;
	OverlayDeletePermanent: (overlayId: string) => void;
	OverlayRestore: (overlayId: string) => void;
	OverlayDownload: (overlayId: string) => void;
	OverlayDuplicate: (overlayId: string) => void;
	OverlayUpdate: (overlay: Overlay) => void;
	OverlayUpload: () => void;
	SceneItemDuplicate: (overlayId: string, liveStatsScene: LiveStatsScene, itemIds: string[]) => void;
	/** From an editor: `had` = the scene it began with (what somebody else changed since stays), `sent` = its number for this change, which comes back with the answer. */
	SceneUpdate: (overlayId: string, liveStatsScene: LiveStatsScene, scene: Scene, had?: Scene, sent?: string) => void;
	/** Elements cut or copied in the editor, and pasted: the newest ones, or an earlier clip. `OverlayClips` = the last ten. */
	OverlayCopy: (overlayId: string, liveStatsScene: LiveStatsScene, itemIds: string[], cut: boolean) => void;
	OverlayPaste: (overlayId: string, liveStatsScene: LiveStatsScene, layerIndex: number, clipId?: string, layerId?: number) => void;
	OverlayClips: (clips: OverlayClip[]) => void;
	/** Editor undo / redo of one history entry in this scene (the backend owns the history; the result arrives as SceneUpdate). */
	/** The list this element is a line of gets so many lines (utils/overlayRows.ts). */
	OverlayRows: (overlayId: string, liveStatsScene: LiveStatsScene, itemId: string, rows: number, columns: number) => void;
	OverlayUndo: (overlayId: string, liveStatsScene: LiveStatsScene) => void;
	OverlayRedo: (overlayId: string, liveStatsScene: LiveStatsScene) => void;
	SelectedItemChange: (itemId: string) => void;
	SessionStats: (session: SessionStats | undefined) => void;
	SimulateGameStart: () => void;
	SimulateGameEnd: () => void;

	AuthorizationKey: (key: string) => void;
	AuthorizationKeyUpdate: (key: string) => void;
	RecentGamesReorder: (fromIndex: number, toIndex: number) => void;

	ControllerCommand: (command: Controller) => void;
	ControllerCommandAdd: (command: ControllerCommand) => void;
	ControllerCommandDelete: (commandId: string) => void;
	ControllerCommandStateToggle: () => void;
	SceneSwitchCommands: (options: SceneSwitchCommands) => void;
	SceneSwitchCommandAdd: (scene: LiveStatsScene, options: Command) => void;
	SceneSwitchCommandDelete: (scene: LiveStatsScene, commandId: string) => void;
	SceneSwitchCommandStateToggle: () => void;
	ExecuteCommand: (
		type: CommandType,
		requestType: RequestType,
		requestData?: PayloadType,
	) => void;

	/** Replay element animations in preview renders (MCP test_overlay_animation / preview button). No itemId = every element. */
	PreviewTestAnimation: (overlayId?: string, itemId?: string) => void;


	Ping: () => void;

	RemoteAccessStatus: (url: string | undefined, provider: 'tailscale' | 'ngrok' | undefined) => void;
	RemoteAccessRefresh: () => void;
	TailscaleFunnel: (enable: boolean) => void;
	/** Turns Tailscale on, and opens its page to sign in when it needs that. */
	TailscaleUp: () => void;
	TailscaleStatus: (status: TailscaleInfo) => void;
	NgrokStatus: (status: { installed: boolean; authenticated: boolean; running: boolean; url?: string; installMethod?: string }) => void;
	NgrokStart: () => void;
	NgrokStop: () => void;
	NgrokRestart: () => void;
	NgrokSetAuthtoken: (token: string) => void;
	NgrokInstall: () => void;

	StrikeState: (state: StrikeState | undefined) => void;
	/** A player's phone: I'm here, on this link. `device` = its connection, put in by messageHandler. */
	StrikePlayerConnect: (player: 1 | 2, token?: string, device?: string) => void;
	/** A player's phone leaves its page ("Not Kite?"). */
	StrikePlayerLeave: (player: 1 | 2, token?: string, device?: string) => void;
	/** Electron-internal: a device's connection is gone. */
	DeviceGone: (device: string) => void;
	/** Inside Electron: what a phone with the host password wants from its own chat (DEVICE_CHAT_TOPICS); no topic = only how it stands.
	 *  `device` = its connection, `phone` = the same for all of its pages (deviceAccess.ts). */
	ChatFromPhone: (device: string, phone: string, topic?: string, ...said: unknown[]) => void;
	/** Inside Electron: there is another host password from now on. */
	PasswordChanged: () => void;
	/** Host (Edit set): swap Player/Team 1 ↔ 2 for the set, or the two players inside Team 1 / Team 2. */
	SwapSides: (kind: 'sides' | 'team1' | 'team2') => void;
	/** Electron-internal: sides were swapped (the striking set swaps its own side data). */
	SidesSwapped: (kind: 'sides' | 'team1' | 'team2') => void;
	/** Inside Electron: "Start set" names the people on stream the other way round. */
	PlayersTurned: () => void;
	/** Dashboard Start Set. Doubles: `teams` = the typed team names and each team's player tags (lower port first; '' = none). */
	StartSet: (p1Name: string, p2Name: string, bestOf: 3 | 5, allowAgreement?: boolean, ruleset?: import('../models/types/stageStriking').StrikeRuleset, teams?: { names: [string, string]; tags: { p1: [string, string]; p2: [string, string] } }, round?: string) => void;
	StrikeAgreeRequest: (player: 1 | 2, stageId: number, token?: string) => void;
	StrikeAgreeResponse: (player: 1 | 2, accept: boolean, token?: string) => void;
	/** Host ends the match: a winner completes the set with that result, null cancels it. */
	StrikeEndMatch: (winner: 1 | 2 | null) => void;
	/** The host knows who sits where, said as `StrikeState.sidesSwapped`: the same answer twice changes nothing. */
	StrikePeople: (swapped: boolean) => void;
	/** Step back one striking action (strike, ban, pick, character, RPS). A phone sends its player and token: only its own last one. */
	StrikeUndoAction: (player?: 1 | 2, token?: string) => void;
	/** Host: start the current step over (e.g. all of game 1's strikes, or this game's ban + pick). */
	StrikeRestartStep: () => void;
	/** Host: pause/resume phone input. */
	StrikePause: (paused: boolean) => void;
	/** Host: seconds the players have for each step, 0 = no timer. */
	StrikeTimer: (seconds: import('../models/types/stageStriking').StrikeTimer) => void;
	/** The host only: the players' links, and the codes for /set/station, where each player taps their name: the setup's own (this
	 *  network), and the set's (over a public address, until it is over). */
	StrikePlayerTokens: (tokens: { 1: string; 2: string; station: string; set: string }) => void;
	/** Host: a new code for this setup and new links. The old ones stop working. */
	StrikeNewCode: () => void;
	/** A phone with a code: who holds it. Answered with StrikeSeat, to that phone only. 0 = does this code still work? (no answer = yes) */
	StationSeat: (player: 0 | 1 | 2, key: string) => void;
	/** To one phone: its link, or null when that one doesn't play (any more). Also the answer to StrikePlayerConnect. `asked` = the code or secret
	 *  it asked with: a late answer must not be taken for the next question's. */
	StrikeSeat: (seat: import('../models/types/stageStriking').StrikeSeat, asked: string) => void;
	StrikePlayerTokensRequest: () => void;
	/** Electron-local: a detected game change (same names/payloads as the webhooks) — drives flows. */
	GameEvent: (event: WebhookEvent, payload: unknown) => void;
	Flows: (flows: Flow[]) => void;
	FlowsRequest: () => void;
	/** `device` = the one it came from, as deviceAccess tells it (messageHandler adds that; none = Froggi's window). */
	FlowSave: (flow: Flow, device?: string) => void;
	FlowDelete: (flowId: string) => void;
	/** The flow's page in Froggi's window: what is on the canvas and not saved (null = nothing), and the selected card. `isOpen: false` = it was left. */
	FlowEdit: (edit: { id: string; draft: FlowDraft | null; card: string | null; isOpen: boolean }) => void;
	/** Only to that window: every flow with unsaved changes, by id. */
	FlowDrafts: (drafts: Record<string, FlowDraft>) => void;
	/** Only to that window: an AI changed the flow that is open there. `from` = the canvas as Froggi knew it. `isUsed`: it saves it too. */
	FlowDraftChanged: (change: { id: string; from: Flow; flow: Flow; ai?: FlowDraft['ai']; isUsed: boolean }) => void;
	FlowExport: (flowId: string) => void;
	/** Doubles team names ('' = "Tag & Tag"). */
	TeamNames: (names: [string, string]) => void;
	ContinueSetAcrossSessions: (enabled: boolean) => void;
	/** Host: list the latest replays (Slippi folder) to load into the set. */
	RecentReplaysRequest: () => void;
	RecentReplays: (replays: import('../models/types/slippiData').ReplaySummary[]) => void;
	/** Host: make these replays (paths from RecentReplays) the set's finished games. `swapSides`: the earliest
	 *  game's default Player/Team 1 (lower port / the team with the lowest port) becomes side 2. */
	LoadSetGames: (paths: string[], continueNextSession: boolean, swapSides?: boolean) => void;
	/** Host fix: set identity (froggiKey) per playerIndex for the running game, else the set's last game. */
	SetPlayerKeys: (keys: Record<number, string>) => void;
	/** Host: add one replay (path from RecentReplays) to the set's games. */
	AddSetGameFromReplay: (path: string) => void;
	/** Host: override game i's result (winner side, null = doesn't count) with a note; null clears it. */
	RecentGamesSetResult: (gameIndex: number, override: ResultOverride | null) => void;
	SetContinueSetAcrossSessions: (enabled: boolean) => void;
	SetTeamNames: (names: [string, string]) => void;
	FlowImport: () => void;
	/** The system's window to choose a folder in, open at `current`: only from Froggi's own window, and only that one gets the
	 *  answer (null = nothing chosen). */
	FolderChoose: (current: string) => void;
	FolderChosen: (folder: string | null) => void;
	/** "Test" on a flow's page: it goes the real way with example values, from the When card that is selected or leads to `card`. */
	FlowTest: (flowId: string, device?: string | null, card?: string | null) => void;
	/** In a test: past an And card that said no ("Go on anyway") or a Timer that waits ("Go on now"). No card = stop the test. */
	FlowTestGo: (flowId: string, card: string | null) => void;
	/** Only to Froggi's own window, while the flow is open there: what its cards do, one after the other, a test or a real run. */
	FlowStep: (step: import('./flowRun').FlowRunStep) => void;
	/** "Timing" on a flow's page is open (null = no longer), and its switch "Record runs". */
	FlowTimingRequest: (flowId: string | null) => void;
	FlowRecord: (flowId: string, isOn: boolean) => void;
	/** Only to Froggi's own window. */
	FlowTiming: (timing: import('./flowRun').FlowTiming) => void;
	/** "Try it" on a "Look up in my games" card, saved or not: what its SQL finds now, or why nothing. `device` as in HighlightFramesRequest. */
	FlowLookUp: (flowId: string, sql: string, device?: string) => void;
	FlowLookedUp: (found: { sql: string; rows?: Record<string, import('./flowList').ListValue>[]; problem?: string }) => void;
	/** The same on a web request that saves its answer: it is really sent. `shape` = the names for the card (flowAnswer.ts). */
	FlowRequestTry: (flowId: string, card: Extract<import('../models/types/flow').FlowAction, { type: 'httpPost' }>, device?: string) => void;
	FlowRequestTried: (tried: { name: string; shape?: string[]; rows?: import('./flowLabels').ValueRow[]; groups?: import('./flowLabels').ValueGroup[]; problem?: string }) => void;
	/** "Wait for a call" on an "Another app" card, saved or not: the next call comes back as its example. `isOn` false: no longer. */
	FlowWaitForCall: (flowId: string, cardId: string, isOn: boolean, device?: string) => void;
	/** Only to the page that waited: another one does now. */
	FlowWaitTaken: () => void;
	/** "Try it" on such a card: Froggi calls its address the way another app does, with this example. */
	FlowCallTry: (flowId: string, cardId: string, link: import('./appCall').CallLink, example: string, device?: string) => void;
	/** Only to who pressed it. `runs`: the flow is on, so it really started. */
	FlowCallTried: (tried: { card: string; runs?: boolean; problem?: string }) => void;
	FlowCalled: (call: { flowId: string; card: string; example: string; at: string }) => void;
	/** Put the default "Scene switching" flow back (enabled). */
	FlowRestoreSceneDefault: () => void;
	/** What flows wrote for "Text from a flow" elements (card "Set text"): name → text. */
	FlowTexts: (texts: Record<string, string>) => void;
	/** The values all flows and overlays share (utils/sharedValues.ts): everybody gets them, a device with the host password may change them. */
	SharedValues: (values: import('./sharedValues').SharedValues) => void;
	SharedValueSet: (key: string, value: import('./sharedValues').SharedValue) => void;
	SharedValueDelete: (key: string) => void;
	/** Videos by key (utils/highlightReel.ts — a reel or one whole file), the server clock (ms) so clients
	 *  play in sync, and volumes set by flows (key → 0–100, overrides the element's volume). */
	HighlightReels: (reels: import('./highlightReel').HighlightReels, serverNow: number, volumes: Record<string, number>) => void;
	/** A client shows reel `key` — starts its shared clock once (allowed without the host password). */
	HighlightReelShown: (key: string, id: string) => void;
	/** A Highlight Replay element asks for a flow list by name; Froggi answers (and re-sends on change) with ReplayList. */
	ReplayListRequest: (name: string) => void;
	ReplayList: (list: import('./highlightReel').ReplayList) => void;
	/** Frames from…to of a .slp by file id; answered with HighlightFrames("<id>:<from>:<to>", frames | null). */
	/** `device` = who asked, set by messageHandler; the window has none. */
	HighlightFramesRequest: (id: string, from: number, to: number, device?: string) => void;
	HighlightFrames: (key: string, frames: import('./highlightReel').HighlightFrames | null) => void;
	/** The library of highlights, for its page. `device`: where Froggi answers (a device's own id, none = its window). */
	HighlightsRequest: (query: import('../models/types/highlight').LibraryQuery, device?: string) => void;
	Highlights: (page: import('../models/types/highlight').LibraryPage | null) => void;
	/** Something in it is new, starred or gone: ask again. */
	HighlightsChanged: () => void;
	HighlightStar: (id: number, starred: boolean) => void;
	HighlightRemove: (id: number) => void;
	/** Its clip in Finder / Explorer. */
	HighlightShowFile: (file: string) => void;
	/** A game started in a different set than the last one (statsDisplay: recent games are cleared). */
	NewSetDetected: () => void;
	/** Electron-internal: OBS saved its replay buffer to this file. */
	ObsReplaySaved: (path: string) => void;
	/** Inside Froggi only, for the flows: OBS shows another scene, goes live, records, or stops. */
	ObsChanged: (what: { type: 'obsSceneChange'; sceneName: string } | { type: 'obsStream' | 'obsRecord'; active: boolean; path?: string }) => void;
	/** Recent flow action failures (newest first). */
	FlowFailures: (failures: import('../models/types/flow').FlowFailure[]) => void;
	/** The token in the address of every "Another app calls" card, by "<flow id>/<card id>". */
	FlowAddresses: (tokens: Record<string, string>) => void;
	FlowNewAddress: (flowId: string, cardId: string) => void;
	FlowFailuresRequest: () => void;
	FlowFailuresClear: () => void;
	FlowStateRequest: () => void;
	/** The live flow game state ({{state.…}}) for the editor's key picker. */
	FlowState: (state: import('./flowState').FlowGameState) => void;
	/** When a test is over: what every card it reached did (HTTP status + response text, or the error), and why an And card stopped it. */
	FlowTestResult: (result: { flowId: string; at: string; results: { action: string; ok: boolean; detail: string; secret?: SecretSite }[]; stopped?: string }) => void;
	RpsChoice: (player: 1 | 2, choice: RpsChoice, token?: string) => void;
	RpsWinnerOrder: (firstStriker: 1 | 2, token?: string) => void;
	StrikeStage: (stageId: number, token?: string) => void;
	PickStage: (stageId: number, token?: string) => void;
	SelectCharacter: (player: 1 | 2, charId: number, token?: string, partnerCharId?: number) => void;
	/** Rename a side of the running set — the host (either side) or a phone (its own side). */
	StrikeSetName: (player: 1 | 2, name: string, token?: string) => void;
	/** Electron-internal: a set was started from the Dashboard (flows trigger "Set starts"). */
	/** A game ended but its replay was not found (no stats) — flows still get "Game ends". */
	GameEndWithoutReplay: (gameEnd: import('../models/types/slippiTypes').GameEndType) => void;
	// Game history (history.sqlite, read by the AI): import progress + Settings → Game history controls.
	HistoryStatus: (status: import('../models/types/history').HistoryStatus) => void;
	HistoryStatusRequest: () => void;
	/** The newest games, for the front page and the game history. */
	HistoryGames: (found: import('../models/types/history').FoundGames) => void;
	HistoryGamesRequest: (search: string, limit: number) => void;
	/** A whole replay for the drawn viewer (viewer/recording.ts). Without a text it can't be read. */
	GameToWatch: (game: { file: string; text: string }) => void;
	GameToWatchRequest: (file: string) => void;
	HistoryImportStart: () => void;
	HistoryImportCancel: () => void;
	HistoryImportOnGameEnd: (enabled: boolean) => void;
	/** Electron-internal: a player did a striking action on their phone (flows trigger). */
	/** Something happened in stage striking (a player's choice, or event "change") — flows' "Stage Striking" trigger. */
	StrikePlayerAction: (action: { event: import('../models/types/flow').StrikeEvent; player: 1 | 2 | null; playerName: string | null; phase: string; stage?: string | null; character?: string | null; rps?: string | null }) => void;
	SetStarted: (set: { p1Name: string; p2Name: string; bestOf: number; ruleset: string; newSet: boolean }) => void;
	/** Electron-internal: a match of Bingo or Iron Man is over (flows' "A set is over"). The host's set says it with StrikeState. */
	MatchOver: (set: { p1Name: string; p2Name: string; score: string; winner: string | null; cancelled: boolean }) => void;
	/** Of a match on start.gg, for flows. Only inside Electron. */
	StartggMatch: (match: import('../models/types/startgg').StartggMatch, about: { isMine: boolean; isHere: boolean; late: boolean }) => void;
	/** Electron-internal: start.gg has a result of the set in Froggi that it didn't have before (flows trigger). */
	ResultConfirmed: (result: { result: string; winner: string; score: string | null; p1Name: string; p2Name: string; round: string; dq: boolean; corrected: boolean }, late: boolean) => void;
	ReportWinner: (player: 1 | 2) => void;
	MarkWarmup: () => void;
	ResetSet: () => void;

	EnableReplayBuffer: () => void;

	OBSPreview: (imageData: string) => void;
	OBSPreviewToggle: (enabled: boolean) => void;

	WebhookProfiles: (profiles: WebhookProfile[]) => void;
	SetWebhookProfile: (profile: WebhookProfile) => void;
	DeleteWebhookProfile: (id: string) => void;
	WebhooksEnabled: (enabled: boolean) => void;
	SetWebhooksEnabled: (enabled: boolean) => void;
	TestWebhookProfile: (profileId: string) => void;
	/** The form that is open in Froggi's window (null = closed), and what an AI filled in there. `isSaved`: it saved it too. */
	WebhookEdit: (form: WebhookProfile | null) => void;
	WebhookFilled: (filled: { changes: Partial<WebhookProfile>; by: string; isSaved: boolean }) => void;
	/** Secrets of flows and webhooks: names and sites, never a value (utils/secrets.ts). */
	Secrets: (secrets: SecretInfo[]) => void;
	/** Froggi's own window only: the person typed a value, allowed another site, or deleted one. */
	SecretSave: (name: string, value: string, sites: string[]) => void;
	SecretAllow: (name: string, site: string) => void;
	SecretDelete: (name: string) => void;
	/** To Froggi's own window: an AI asks the person to add one. */
	SecretAsk: (ask: SecretAsk) => void;
	RankChange: (diff: RankChangeDiff) => void;

	TechniqueDetected: (data: TechniqueDetectedPayload) => void;
	ActionStateHistory: (data: ActionStateHistoryPayload) => void;

	/** The Bingo or Iron Man that is played, the same for both: how far each is, and the rounds of a match against a friend. */
	Minigame: (minigame: Minigame | null) => void;
	/** The host: the round is over, on with the match. */
	MinigameNextRound: () => void;
	/** The friend's running game in Bingo and Iron Man (utils/friendGame.ts). `frame` is null between their games, all of it once
	 *  they have left. Structural, without the viewer's types: Electron doesn't build those. */
	OpponentGameState: (
		data: {
			settings: { stageId?: number | null; isTeams?: boolean | null; startingTimerSeconds?: number | null; players: unknown[] } | null;
			frame: { frame?: number | null; players: Record<number, unknown>; items?: unknown[]; stageEvents?: unknown[] } | null;
			/** Of the people in that game. */
			score: number[];
			/** The friend's own port in it. */
			playerIndex: number | null;
		} | null,
	) => void;

	BingoStartLobby: () => void;
	BingoEndToLobby: () => void;
	BingoUpdateLobbySettings: (settings: BingoSettings) => void;
	StartBingo: (session: BingoSession) => void;
	BingoRestart: (session: BingoSession) => void;
	StopBingo: () => void;
	BingoLobbyState: (data: BingoLobbyPayload | null) => void;
	BingoState: (data: BingoStatePayload) => void;
	BingoChallengeUpdates: (data: BingoChallengeUpdatePayload) => void;
	BingoRevert: (message: string) => void;
	BingoPeerConnect: (hostUrl: string) => void;
	BingoDevSimulate: (instanceId: string, player: 'local' | 'opponent') => void;
	GetBingoLeaderboard: () => void;
	BingoLeaderboard: (data: BingoLeaderboard) => void;
	BingoVoteState: (state: BingoVoteStates | null) => void;
	BingoVoteActionExecuted: (data: { action: BingoVoteActionType; channel: string }) => void;
	BingoDevStartVote: () => void;
	BingoDevResolveVote: (action: BingoVoteActionType) => void;
	BingoDevSimulateOpponent: () => void;
	BingoTileReplaced: (data: BingoTileReplacedPayload) => void;
	BingoTilesRolling: (data: BingoTilesRollingPayload) => void;
	BingoTilesSwapped: (data: { indexA: number; indexB: number }) => void;
	BingoTilesShuffled: (data: { newOrder: number[] }) => void;
	GetTwitchUsername: () => void;
	TwitchUsername: (username: string) => void;
	SaveTwitchUsername: (username: string) => void;
	TwitchChatMessage: (data: { username: string; text: string; channel: string }) => void;

	StartIronMan: (session: IronManSession) => void;
	IronManStartLobby: (settings: IronManSettings) => void;
	IronManUpdateLobbySettings: (settings: IronManSettings) => void;
	StopIronMan: () => void;
	IronManState: (data: IronManStatePayload) => void;
	IronManLobbyState: (data: IronManLobbyPayload | null) => void;
	IronManPeerConnect: (hostUrl: string) => void;
	GetIronManLeaderboard: () => void;
	IronManLeaderboard: (data: IronManLeaderboard) => void;
	/** Fires when a new game starts — carries the char the local player queued with */
	IronManCurrentChar: (data: { localCharId: number | null; oppCharId: number | null }) => void;

	// ── start.gg on the Tournament dashboard (startggService) ──────────────────
	/** The card is on screen: only then Froggi asks start.gg for the next sets. */
	StartggLook: () => void;
	/** The account's token, from Froggi's window only. */
	StartggConnect: (token: string) => void;
	StartggDisconnect: () => void;
	/** From the list, or the tournament's address. */
	StartggTournament: (slug: string) => void;
	/** 'station:3', 'stream:12' or '' (the whole tournament). */
	StartggFollow: (place: string) => void;
	StartggStart: (setId: string, bestOf?: 3 | 5) => void;
	/** Open the running set's broadcast after all: the person had closed its Dolphin. */
	StartggWatch: () => void;
	/** The set's winner goes to start.gg. dq = the other one is disqualified. */
	StartggSend: (dq?: boolean) => void;
	/** The last sets that are over: asked for when the host opens their list. */
	StartggFinished: () => void;
	/** Another result than start.gg has, a disqualification, or (winnerId null) the set is open again. */
	StartggCorrect: (setId: string, result: StartggResult) => void;
	/** start.gg refused a corrected result when the old one was gone already: try again, or leave the set open there. */
	StartggCorrectAgain: (again: boolean) => void;
	/** The person's answer to StartggState.ask. */
	StartggAnswer: (askId: string, yes: boolean) => void;
	StartggState: (state: StartggState) => void;
	/** For everybody: what overlays show of the tournament and the set (names, places, seeds). null = nothing from start.gg. */
	TournamentInfo: (info: TournamentInfo | null) => void;

	// ── Playing a minigame with a friend by short code (directService) ─────────
	DirectHost: () => void;
	DirectJoin: (code: string) => void;
	/** Host or guest: close the connection. */
	DirectLeave: () => void;
	DirectState: (state: DirectState | null) => void;
	/** A froggi://join/<code> link or Discord's "Join" was pressed: the minigames page joins, as if the code was typed. */
	JoinWithCode: (code: string) => void;
	/** Host: post the game on the Froggi Discord, so anyone can join. */
	SetLobbyPublic: (isPublic: boolean) => void;

	/** User-submitted feature request / bug report → developer Discord channel. `files` = photos and other files (base64), up to MOST_ATTACHED. */
	SubmitFeedback: (data: { id: number; type: 'feature' | 'bug'; message: string; includeLogs: boolean; files?: { name: string; data?: string }[]; discord?: string }) => void;
	/** The person's name on Discord while it is open, for an answer to a report. Only to Froggi's own window. */
	DiscordName: (name: string | null) => void;
	/** Its answer: whether it went out. */
	FeedbackSent: (sent: boolean, id: number) => void;
	/** Uncaught frontend error / unhandled rejection (desktop renderer or external device). */
	FrontendError: (data: { message: string; stack?: string; source?: string; kind: 'error' | 'unhandledrejection'; device: 'desktop' | 'browser' }) => void;
}

export class TypedEmitter extends localEmitter {
	// @ts-ignore
	private _untypedOn = this.on;
	// @ts-ignore
	private _untypedEmit = this.emit;
	public on = <K extends keyof MessageEvents>(event: K, listener: MessageEvents[K]): this =>
		this._untypedOn(event, listener);

	public emit = <K extends keyof MessageEvents>(
		event: K,
		...args: Parameters<MessageEvents[K]>
	): boolean => this._untypedEmit(event, ...args);
}
