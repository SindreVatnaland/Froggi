import type { MessageEvents } from './customEventEmitter';

// Browser-safe (the client uses it to tell a blocked command apart): which topics a client may send
// WITHOUT the host password (Settings → Authorization). Enforced by websocketAuthentication.ts.

// Media / Highlight Replay elements in OBS browser sources have no host password: HighlightReelShown only starts
// a key's shared clock once; ReplayListRequest gets a list's replay fields only (file ids + frames);
// HighlightFramesRequest reads frames of a registered .slp id (never a path).
const unauthorized: (keyof MessageEvents)[] = ["InitData", "InitElectron", "InitAuthentication", "Ping", "HighlightReelShown", "ReplayListRequest", "HighlightFramesRequest"];

/** Only from Froggi's own window, never from another device (host password or not): they give out or take back access
 *  for AI apps, use the AI of the person at this computer, or decide what a secret is and where it may go. */
export const HOST_ONLY_TOPICS: string[] = [
    "McpConnect", "McpConnectionRevoke", "McpConnectionsRequest",
    "ChatRequest", "ChatOpen", "ChatSend", "ChatStop", "ChatNew", "ChatPick", "ChatKey", "ChatSignIn",
    "ChatHistoryRequest", "ChatShow", "ChatDelete",
    "ChatServersRequest", "ChatServerAdd", "ChatServerTick", "ChatServerSignIn", "ChatServerRemove", "ChatAllow",
    "SecretSave", "SecretAllow", "SecretDelete",
] satisfies (keyof MessageEvents)[];

/** Froggi's own window and devices with the host password get these, nobody else who has the link (viewers, phones, OBS
 *  sources): automation says a lot about the person. The other way round from the lists above: what Froggi sends out. */
export const HOST_DATA_TOPICS: string[] = [
    "Flows", "FlowFailures", "FlowTestResult", "FlowState", "WebhookProfiles", "Secrets",
] satisfies (keyof MessageEvents)[];

/** A message as another device gets it. The OBS password never leaves this computer, not even with the host password. */
export const forDevices = (topic: string, payload: unknown[], socketId?: string): string =>
    JSON.stringify({ [topic]: payload, socketId }, topic.startsWith('Obs') ? (key, value) => (key === 'password' ? undefined : value) : undefined);

/** Stage-striking actions a player's phone may send without the host password — but only with the
 *  player's link token as the last argument; setService checks the token against the player/turn. */
export const STRIKE_PLAYER_TOPICS: (keyof MessageEvents)[] = [
    "StrikePlayerConnect", "RpsChoice", "RpsWinnerOrder", "StrikeStage", "PickStage", "SelectCharacter",
    "StrikeAgreeRequest", "StrikeAgreeResponse", "StrikeSetName",
];

/** May an unauthenticated client send this? (connection basics, or a striking action carrying a token) */
export const isAllowedUnauthenticated = (topic: string, value: unknown): boolean => {
    if (unauthorized.includes(topic as keyof MessageEvents)) return true;
    if (!STRIKE_PLAYER_TOPICS.includes(topic as keyof MessageEvents)) return false;
    const args = Array.isArray(value) ? value : [];
    return typeof args.at(-1) === 'string' && (args.at(-1) as string).length >= 16;
};

