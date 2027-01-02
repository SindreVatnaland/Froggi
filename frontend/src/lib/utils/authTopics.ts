import type { PhoneAbility } from '../models/types/chat';
import type { MessageEvents } from './customEventEmitter';

// Browser-safe (the client uses it to tell a blocked command apart): which topics a client may send
// WITHOUT the host password (Settings → Host password). Enforced by messageHandler.fromDevice.

// Media / Highlight Replay elements in OBS browser sources have no host password: HighlightReelShown only starts
// a key's shared clock once; ReplayListRequest gets a list's replay fields only (file ids + frames);
// HighlightFramesRequest reads frames of a registered .slp id (never a path).
const unauthorized: (keyof MessageEvents)[] = ["Ping", "HighlightReelShown", "ReplayListRequest", "HighlightFramesRequest"];

/** Only from Froggi's own window, never from another device (host password or not): they give out or take back access
 *  for AI apps, use the AI of the person at this computer, or decide what a secret is and where it may go. */
export const HOST_ONLY_TOPICS: string[] = [
    "McpConnect", "McpConnectionRevoke", "McpConnectionsRequest", "SetMcpReadEnabled", "SetMcpWriteEnabled", "SetMcpTailscaleEnabled", "SetWebWithoutAsking",
    "ChatRequest", "ChatOpen", "ChatSend", "ChatWaiting", "ChatStop", "ChatNew", "ChatPick", "ChatKey", "ChatUsageRequest", "ChatSignIn", "ChatInstall", "ChatModelsRequest",
    "HistoryGamesRequest", "GameToWatchRequest", "ChatHistoryRequest", "ChatShow", "ChatDelete",
    "ChatServersRequest", "ChatServerAdd", "ChatServerTick", "ChatServerSignIn", "ChatServerRemove", "ChatAllow",
    "ChatNotesRequest", "ChatNoteForget",
    "ChatAccessAsk", "ChatAccessAnswer", "ChatAccessTake", "ChatAccessSwitch", "AddToApps",
    "SecretSave", "SecretAllow", "SecretDelete",
    "FlowTestGo", "FlowTimingRequest", "FlowRecord", // answered only to Froggi's own window
    "FlowEdit", "WebhookEdit", // with what is typed there: Froggi keeps it for its own window, and answers only that one
    "StartggConnect", "StartggDisconnect",
    "FolderChoose", "HighlightShowFile", "OverlayDownload", "OverlayUpload", "AssetPackExport", "AssetPackImport", "AssetPackImportFolder", // opens a window on this computer
    "GameProgramsRequest", "OpenProgramsRequest", "GameProgramAdd", "GameProgramRemove", // what is open here, and what Froggi may draw in
    "RemoteAccessStatus", "NgrokStatus", // the public address: the players' link is made with it
] satisfies (keyof MessageEvents)[];

/** The chat from a phone. These stay in the list above: with the host password they take a way of their own, to that phone's
 *  own chat and never to the window's (messageHandler.fromDevice, chat/phoneChats.ts). */
export const DEVICE_CHAT_TOPICS: string[] = ["ChatAccessAsk", "ChatRequest", "ChatSend", "ChatWaiting", "ChatStop", "ChatNew", "ChatPick", "ChatAllow"] satisfies (keyof MessageEvents)[];

/** Froggi's own window and devices with the host password get these, nobody else who has the link (viewers, phones, OBS
 *  sources): automation says a lot about the person. The other way round from the lists above: what Froggi sends out. */
export const HOST_DATA_TOPICS: string[] = [
    "Flows", "FlowAddresses", "FlowFailures", "FlowTestResult", "FlowLookedUp", "FlowRequestTried", "FlowCalled", "FlowCallTried", "FlowWaitTaken", "FlowState", "WebhookProfiles", "Secrets",
    "DirectState", // with the code a stranger could join
    "StartggState",
    "StrikePlayerTokens", // the players' links
    "DiscordName", // only sent to the window
    "RemoteAccessStatus", "TailscaleStatus", "NgrokStatus", // who has ngrok's link for today must not get the one that stays
    "HistoryStatus", "ObsReplaySaved", // folders on this computer, with the name of its user
    "Highlights", "HighlightsChanged", // years of who played whom
    "OverlayClips", // also from overlays that are deleted
    "OBSPreview", // a picture of OBS every second
    "ChatPhone", "ChatMessages", "ChatPart", // a phone's own chat
] satisfies (keyof MessageEvents)[];

/** A message as another device gets it. The OBS password never leaves this computer, not even with the host password. */
export const forDevices = (topic: string, payload: unknown[], socketId?: string): string =>
    JSON.stringify({ [topic]: payload, socketId }, topic.startsWith('Obs') ? (key, value) => (key === 'password' ? undefined : value) : undefined);

/** Stage-striking actions a player's phone may send without the host password, and which argument is the player's link
 *  token (StationSeat: the setup's code). It must be in that very place: setService takes an action without a token for the host's, and otherwise checks
 *  it against the player and the turn. */
export const STRIKE_PLAYER_TOPICS: { [topic in keyof MessageEvents]?: number } = {
    StrikePlayerConnect: 1, StrikePlayerLeave: 1, StrikeUndoAction: 1, StationSeat: 1, RpsWinnerOrder: 1, StrikeStage: 1, PickStage: 1,
    RpsChoice: 2, SelectCharacter: 2, StrikeAgreeRequest: 2, StrikeAgreeResponse: 2, StrikeSetName: 2,
};

/** May an unauthenticated client send this? (connection basics, or a striking action carrying a token) */
export const isAllowedUnauthenticated = (topic: string, value: unknown): boolean => {
    if (unauthorized.includes(topic as keyof MessageEvents)) return true;
    const place = STRIKE_PLAYER_TOPICS[topic as keyof MessageEvents];
    const token = place && Array.isArray(value) ? value[place] : undefined;
    return typeof token === 'string' && token.length >= 16;
};

/** The commands behind each switch of a phone in Settings, by how their names begin. What only asks for something isn't one. */
const ABILITY_TOPICS: [PhoneAbility, RegExp][] = [
    ['build', /^(Overlay|Layer|Scene|AssetPack|RemoveDuplicate|Flow(?!\w*Request$)|SharedValue|ControllerCommand|ImportCustomFile|InjectOverlay|CloseInjected|CloseAllInjected|SetAutoInject|SetWebhook|DeleteWebhook|TestWebhook)/],
    ['obs', /^(Obs|ExecuteCommand|EnableReplayBuffer|LiveStatsSceneChange)/],
    ['results', /^(BestOf|StartSet|ResetSet|MarkWarmup|ReportWinner|SwapSides|SetTeamNames|SetPlayerKeys|SetContinueSet|LoadSetGames|AddSetGame|RecentGames(Delete|Reorder|Set|Mock)|PlayersUpdate|Strike(?!PlayerTokensRequest)|RpsChoice|RpsWinnerOrder|PickStage|SelectCharacter|Startgg(?!Look|Finished))/],
];
export const abilityOf = (topic: string): PhoneAbility | undefined => ABILITY_TOPICS.find(([, names]) => names.test(topic))?.[0];

/** May this message from another device go through? */
export const isAllowed = (topic: string, value: unknown, hasPassword: boolean): boolean =>
    !HOST_ONLY_TOPICS.includes(topic) && (hasPassword || isAllowedUnauthenticated(topic, value));
