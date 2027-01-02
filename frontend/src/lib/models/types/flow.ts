import type { MatchChange, WhichMatch } from './startgg';
import type { ObsLive } from './obsTypes';
import type { LiveStatsScene } from '../enum';
import type { ControllerButtons } from './controller';
import type { StrikePhase } from './stageStriking';
import type { SecretSite } from '../../utils/secrets';
import type { WebhookEvent } from './webhook';

/**
 * Flows (Homey-style automation): WHEN a trigger fires, AND every condition on the path holds, THEN run
 * the actions. Stored in SQLite (FlowEntity); run in Electron (flowService). The graph is nodes + edges
 * like Svelte Flow: trigger → conditions → actions; an action runs when a path of passing conditions
 * connects it to the trigger.
 */
/** What a player did on their phone during stage striking (trigger "Stage Striking"). */
/** What happened in stage striking: a player's choice, or `change` — anything else (game reported, set start, host…). */
export type StrikeEvent = 'rps' | 'order' | 'strike' | 'ban' | 'pick' | 'character' | 'agreement' | 'change';

export type FlowFormat = 'any' | 'singles' | 'doubles';
export type FlowPlayer = 'any' | 'p1' | 'p2' | 'current';
export type FlowCompare = '<=' | '>=' | '==';
/** Compare condition: numbers compare as numbers when both sides are numeric, otherwise as text. */
export type FlowCompareOp = '==' | '!=' | '<' | '<=' | '>' | '>=' | 'contains';
export type FlowGameMode = 'local' | 'direct' | 'teams' | 'unranked' | 'ranked';

export type FlowTrigger =
	| { type: 'sceneChange'; scene?: LiveStatsScene }
	| { type: 'controllerCombo'; buttons: Partial<ControllerButtons> }
	| { type: 'gameStart' }
	| { type: 'gameEnd' }
	| { type: 'damageTaken'; player?: FlowPlayer; minDamage?: number }
	| { type: 'stockLost'; player?: FlowPlayer }
	/** A punish (every hit until the opponent escapes — incl. edgeguards and kills) or a combo (hitstun
	 *  chain) ends — Slippi's definitions. player = the attacker's side. */
	| { type: 'sequence'; kind?: 'punish' | 'combo'; player?: FlowPlayer }
	/** A combo that is still going has this many hits: once per combo, and only live. player = the attacker's side. */
	| { type: 'comboHits'; hits: number; player?: FlowPlayer }
	/** `direction`: only another rank (Gold 3 to Platinum 1). None: also when only the rating changes. */
	| { type: 'rankChange'; direction?: 'up' | 'down' }
	| { type: 'setStart' }
	| { type: 'setEnd' }
	/** start.gg has the result of the set in Froggi, whoever entered it. */
	/** `late`: also when the host closed the set or started the next one before start.gg had it. Not by itself: a flow can stop a recording. */
	| { type: 'resultConfirmed'; late?: boolean }
	/** Something happens to a match on start.gg. `which`: none = the dashboard's. `late` is about that one, as above. */
	| { type: 'startggMatch'; what: MatchChange | 'any'; which?: WhichMatch; late?: boolean }
	| { type: 'dolphinConnection'; connected?: boolean }
	/** Stage Striking: event `all` = every change, `any` (default) = any player choice, else that event. */
	| { type: 'strikeAction'; event?: StrikeEvent | 'any' | 'all' }
	| { type: 'obsReplaySaved' }
	/** OBS shows another scene, whoever switched it. */
	| { type: 'obsSceneChange'; sceneName?: string }
	/** OBS goes live or a recording starts (`active`), or it stops. */
	| { type: 'obsStream'; active: boolean }
	| { type: 'obsRecord'; active: boolean }
	/** Another program calls the card's own address (http://…/in/<token>). `example`: what it sends, for Test and for the
	 *  values to insert ("?song=Lava" in its first line = from the address). `calledAt`: it is from a real call, so it isn't
	 *  shared with the flow. The address is never in the flow (flowService.addresses). */
	| { type: 'appCall'; example?: string; calledAt?: string }
	/** The clock: once soon after the flow goes on or Froggi starts, then every `seconds` (whole, 1 to 24 hours). */
	| { type: 'every'; seconds: number };

export type FlowCondition =
	| { type: 'gameMode'; modes: FlowGameMode[] }
	| { type: 'gameFormat'; format: 'singles' | 'doubles' }
	/** Free comparison: both sides are text with {{keys}} filled (trigger keys + {{state.…}}). */
	| { type: 'compare'; left: string; op: FlowCompareOp; right: string }
	| { type: 'scene'; scene: LiveStatsScene }
	| { type: 'playerStocks'; player: Exclude<FlowPlayer, 'any'>; compare: FlowCompare; value: number }
	| { type: 'playerPercent'; player: Exclude<FlowPlayer, 'any'>; compare: FlowCompare; value: number }
	| { type: 'strikePhase'; phase: StrikePhase }
	| { type: 'obsScene'; sceneName: string }
	| { type: 'obsReplayBuffer'; active: boolean }
	| { type: 'obsStreaming'; active: boolean }
	| { type: 'obsRecording'; active: boolean };

/** HTTP POST body: the event that fired the flow, the latest payload of a webhook event, a game-state
 *  snapshot, or a custom template (any text — JSON or not) with {{key}} placeholders filled. */
export type FlowPostBody = 'trigger' | 'gameState' | 'custom' | WebhookEvent;

/** OAuth 2 client credentials: Froggi gets an access token from tokenUrl, caches it until it expires,
 *  and sends it as "Authorization: Bearer …" (replaces bearerToken). Credentials go in the form body
 *  (default) or as HTTP Basic auth — providers differ. */
export interface FlowOAuth {
	tokenUrl: string;
	clientId: string;
	clientSecret: string;
	scope?: string;
	credentials?: 'body' | 'basic';
}

/** Extra request header; {{keys}} in the value are filled. */
export interface FlowHeader {
	name: string;
	value: string;
}

/** Values a trigger hands to its actions (Homey "tokens"), e.g. {{damage}}, {{percent}}, {{playerName}}. */
export type FlowTokens = Record<string, string | number | boolean | null>;

export type FlowAction =
	/** HTTP request (type name kept from when it was POST-only). method: POST (default), GET, or any
	 *  other (PUT, PATCH, DELETE…). GET/HEAD send no body; {{keys}} in the URL are filled. `key` = "Save the answer as"
	 *  (utils/flowAnswer.ts), `answer` = the names in the last one that was tried ("current.temp", "files[].id"), never a value. */
	| { type: 'httpPost'; method?: string; url: string; bearerToken?: string; oauth?: FlowOAuth; headers?: FlowHeader[]; body: FlowPostBody; template?: string; file?: string; key?: string; answer?: string[] }
	/** "Set media": on media key `key` (several, separated by commas) — `path` = a file id ({{file}} from OBS: save replay), a file
	 *  path or a web link (http/https); `start` / `end` = seconds into the video (empty = all; numbers or
	 *  formulas). Or `path` = {{list}} and nothing else: the whole list, over and over, each item's file from its start to its end;
	 *  the key follows the list. Empty path = clear the key. Images show as images. `onlyOwn` (set by Froggi) = the AI on a phone wrote it, or
	 *  it came in a shared flow: of this computer it shows only what Froggi and OBS made. */
	| { type: 'setHighlightVideo'; key?: string; path: string; start?: string | number; end?: string | number; onlyOwn?: boolean }
	/** "Set text": what the "Text from a flow" elements named `key` show ({{keys}} filled). Empty = clear it.
	 *  isLive: the {{state.…}} in it follow the game until another text comes on the name or the flow is off. */
	| { type: 'setText'; key: string; text: string; isLive?: boolean }
	/** List card (utils/flowList.ts): change list `key` (several, separated by commas: the same with each) — add an item (`fields`, {{keys}} filled), add all of
	 *  list `from`, sort by / keep where (`formula` over {{item.<field>}}, sort `order`), set `field` of
	 *  every item to `formula` (map), keep the first `count`, or shuffle. Lists stay until Clear values. */
	| { type: 'list'; key: string; op: import('../../utils/flowList').ListOp; fields?: import('../../utils/flowList').ListField[]; from?: string; formula?: string; order?: import('../../utils/flowList').ListOrder; field?: string; /** A number or a formula. */ count?: number | string; /** What the list holds — shown when hovering its key in later cards. */ description?: string }
	/** "Ask AI": an AI answers `question` ({{keys}} filled) with exactly these `fields` (utils/askAi.ts), each a {{name}} for the
	 *  cards after it. Without any tools, at most `perHour` times an hour (none: ASKS_AN_HOUR). `ai` + `model`: none = what is
	 *  picked in the chat. `effort`: none = low. */
	| { type: 'askAi'; question: string; fields: import('../../utils/askAi').AiField[]; perHour?: number; ai?: import('./chat').ChatAi; model?: string; effort?: import('./chat').ChatEffort }
	/** Clear values: empty these values / lists (names, comma-separated) — put it after any event. */
	| { type: 'clearValues'; keys: string }
	/** Calculate: {{key}} = the formula's result. The value belongs to this flow and stays (also for its next
	 *  runs) until a Clear values card clears it; never set / cleared reads as empty (0 in a formula). */
	| { type: 'calculate'; key: string; formula: string; /** What the value means — shown when hovering its key in later cards. */ description?: string }
	/** Volume (0–100) for the Media elements showing `key` — overrides the element's own volume. */
	| { type: 'setVideoVolume'; key: string; volume: number }
	/** OBS replay buffer length (s), file format and file name prefix ({{keys}} filled, no folders);
	 *  nothing happens when already set. */
	| { type: 'obsReplayBufferSettings'; seconds?: number; format?: string; fileName?: string }
	/** Switch Froggi's scene (what overlays show). Works with automatic scene switching on or off. */
	| { type: 'setScene'; scene: LiveStatsScene }
	/** Timer card: the cards after it run when it fires (their conditions are checked then). Starting a
	 *  timer whose key is already running restarts it. Keys are shared by all flows and may hold {{keys}}
	 *  (e.g. save-{{startFrame}}: one timer per punish). `seconds`: a number or a formula. */
	| { type: 'timer'; key: string; seconds: number | string }
	| { type: 'cancelTimer'; key: string }
	/** Debug: a toast in Froggi; {{keys}} filled. */
	| { type: 'notify'; message: string }
	/** Debug: a line in Froggi's log; {{keys}} filled. */
	| { type: 'log'; message: string }
	| { type: 'obsScene'; sceneName: string }
	| { type: 'obsToggleSource'; sourceName: string }
	| { type: 'obsVolume'; inputName: string; volume: number }
	/** Saves the replay buffer, waits for OBS's file and hands on SAVE_KEYS: {{file}} (its id), {{path}},
	 *  {{fileSeconds}} (its length) and {{savedAt}} (when it ends — the save request, wall clock ms). */
	| { type: 'obsSaveReplay' }
	/** A PNG of an overlay as it is on stream at that moment (`scene`: that one instead of the scene on stream), transparent
	 *  around it; of a scene or source in OBS ('' = what viewers see). Kept in `folder` (none: Pictures/Froggi). Hands on PICTURE_KEYS. */
	| { type: 'overlayPicture'; overlay: string; scene?: LiveStatsScene; folder?: string }
	| { type: 'obsPicture'; source: string; folder?: string }
	| { type: 'obsStartRecording' }
	/** fileName: without it the file keeps the name OBS gave it. */
	| { type: 'obsStopRecording'; fileName?: string }
	/** "Look up in my games": one SELECT over the game history ({{keys}} in it are bound values, never text). The columns of the
	 *  first row are values for the cards after it (utils/lookUp.ts), with a `key` all rows are that list. `about`: what the card is called. */
	| { type: 'lookUp'; about: string; sql: string; key?: string }
	/** "Save highlight": the moment goes into the library of highlights for good, with who did it to whom. `from` / `to`: its frames
	 *  in the game's replay. `file`, `start`, `end`: its clip, and the seconds it is in there. All but the file are numbers or
	 *  formulas. Saved again (its clip comes later) it gets what is new. */
	| { type: 'saveHighlight'; score?: string | number; from?: string | number; to?: string | number; file?: string; start?: string | number; end?: string | number }
	/** "Clean up clips": what this flow's "OBS: save replay" cards had OBS save and nothing uses any more goes to the computer's trash. Kept for `days`: 1 = today's stay. */
	| { type: 'cleanUpClips'; days: number };

export type FlowNode =
	| { id: string; kind: 'trigger'; position: { x: number; y: number }; data: FlowTrigger }
	| { id: string; kind: 'condition'; position: { x: number; y: number }; data: FlowCondition }
	| { id: string; kind: 'action'; position: { x: number; y: number }; data: FlowAction }
	/** A note on the canvas — not connected, never runs. */
	| { id: string; kind: 'note'; position: { x: number; y: number }; data: { type: 'note'; text: string } };

export interface FlowEdge {
	id: string;
	source: string;
	target: string;
	/** Which output of the source card: a condition (And card) → none / "true" = Yes (holds), "false" = No;
	 *  an action → none = Continue (after it ran / worked), "error" = it failed (FLOW_ERROR_ACTIONS) —
	 *  {{error}} holds the reason. Decisions belong in And cards, never in actions. */
	sourceHandle?: 'true' | 'false' | 'error';
}

/** An action that failed while a flow ran (kept in memory for Flows → Problems). */
export interface FlowFailure {
	at: string;
	flowId: string;
	flowName: string;
	action: string;
	/** Its id in the flow. */
	card: string;
	message: string;
	/** It would send a secret to a site nobody allowed yet: the flow's page asks. */
	secret?: SecretSite;
}

/** OBS replay-buffer formats a browser source can play (OBS profile value → name). */
export const REPLAY_FORMATS: Record<string, string> = { hybrid_mp4: 'Hybrid MP4', mp4: 'MP4', hybrid_mov: 'Hybrid MOV', mov: 'MOV' };

/** Actions that can fail: an Error output ({{error}} = the reason). */
export const FLOW_ERROR_ACTIONS: FlowAction['type'][] = ['httpPost', 'setHighlightVideo', 'obsReplayBufferSettings', 'obsScene', 'obsToggleSource', 'obsVolume', 'obsSaveReplay', 'overlayPicture', 'obsPicture', 'obsStartRecording', 'obsStopRecording', 'askAi', 'lookUp'];
/** Actions that change {{keys}} for the cards after them. */
export const FLOW_TOKEN_ACTIONS: FlowAction['type'][] = ['calculate', 'list', 'clearValues'];

/** What "OBS: save replay" hands on. */
export const SAVE_KEYS = ['file', 'path', 'fileSeconds', 'savedAt'];
/** What "OBS: stop recording" hands on. */
export const RECORDING_KEYS = ['recording', 'recordingPath'];
/** What the two picture cards hand on. */
export const PICTURE_KEYS = ['picture', 'picturePath'];
export const HANDS_ON: { [type in FlowAction['type']]?: string[] } = { obsSaveReplay: SAVE_KEYS, overlayPicture: PICTURE_KEYS, obsPicture: PICTURE_KEYS, obsStopRecording: RECORDING_KEYS };
/** Keys every flow can use besides its triggers' and Calculate / List cards' keys: the last error, and
 *  what the cards above hand on. */
export const FLOW_RUN_KEYS = ['error', ...SAVE_KEYS, ...PICTURE_KEYS, ...RECORDING_KEYS];


/** A Calculate card's key: a plain name (letters, digits, _), not a {{state.…}} path. */
export const CALC_KEY = /^[A-Za-z_][A-Za-z0-9_]*$/;

export interface Flow {
	id: string;
	name: string;
	enabled: boolean;
	/** Legacy (before the "Game format is" condition) — migrateFlow turns it into a condition node. */
	format?: FlowFormat;
	nodes: FlowNode[];
	edges: FlowEdge[];
	updatedAt?: string;
	/** The AI assistant's own context on the flow (why it exists, what the user asked for). Hidden in the UI;
	 *  written only by the MCP; travels with the flow (export, copy). Visible Note cards stay for the user. */
	aiNote?: string | null;
}

/** Something that happened (raised by the backend) — matched against flow triggers. */
export type FlowEvent =
	| { type: 'sceneChange'; scene: LiveStatsScene }
	| { type: 'controllerCombo'; buttons: Partial<ControllerButtons> }
	| { type: 'gameStart'; payload?: unknown }
	| { type: 'gameEnd'; payload?: unknown }
	| { type: 'damageTaken'; player: 1 | 2; isCurrentPlayer: boolean; damage: number; payload?: unknown }
	| { type: 'stockLost'; player: 1 | 2; isCurrentPlayer: boolean; payload?: unknown }
	| { type: 'sequence'; kind: 'punish' | 'combo'; player: 1 | 2; isCurrentPlayer: boolean; payload?: unknown }
	| { type: 'comboHits'; hits: number; player: 1 | 2; isCurrentPlayer: boolean; payload?: unknown }
	| { type: 'rankChange'; direction?: 'up' | 'down'; payload?: unknown }
	| { type: 'setStart'; payload?: unknown }
	| { type: 'setEnd'; payload?: unknown }
	| { type: 'resultConfirmed'; late: boolean; payload?: unknown }
	| { type: 'startggMatch'; what: MatchChange; isMine: boolean; isHere: boolean; late: boolean; payload?: unknown }
	| { type: 'dolphinConnection'; connected: boolean; payload?: unknown }
	| { type: 'strikeAction'; event: StrikeEvent; payload?: unknown }
	| { type: 'obsReplaySaved'; payload?: unknown }
	| { type: 'obsSceneChange'; sceneName: string; payload?: unknown }
	| { type: 'obsStream' | 'obsRecord'; active: boolean; payload?: unknown }
	| { type: 'appCall'; payload?: unknown }
	| { type: 'every' };

/** Event + the keys it exposes to actions. */
/** One run of a flow (a trigger firing): its own copy of the keys, and the Calculate keys this run set itself
 *  — those stay the run's own across timers; other values are read as they are now. `steps`: how many cards ran since it began
 *  or a Timer let it go on. `at`: when it began. `card`: only this When card fired. `slow`: what the run still waits for beside its other cards. */
export type FlowEventWithTokens = FlowEvent & { tokens?: FlowTokens; computed?: Set<string>; steps?: { count: number }; at?: number; card?: string; slow?: Promise<void>[]; run?: FlowRun };

/** One run of a flow from its When card until nothing of it runs any more, also behind a Timer. Every copy of its event has it. */
export interface FlowRun {
	id: number;
	flowId: string;
	isTest: boolean;
	/** How much of it still runs or waits. 0 = over. */
	open: number;
	start: number;
	/** Cards that ran, and their time in ms: Froggi's own work, and waiting. */
	ran: number;
	own: number;
	waited: number;
	isCounted?: boolean;
	/** Timer cards it passed. */
	timers: Set<string>;
	/** A test only: what it may use, what its cards said, the values it set for all flows (nobody else gets them), where it stopped. */
	may?: { ask: boolean; obs: boolean; wait: boolean };
	shared?: FlowTokens;
	stops?: Map<string, () => void>;
	isStopped?: boolean;
}

/** Game state the conditions read. Players are Player 1 / Player 2 (slot order). */
export interface FlowContext {
	scene: LiveStatsScene | undefined;
	mode: FlowGameMode | undefined;
	isTeams: boolean;
	players: { stocks: number | undefined; percent: number | undefined }[];
	/** 0/1 = which slot is the current (local) player, if known. */
	currentPlayerSlot: number | undefined;
	strikePhase: StrikePhase | undefined;
	obsScene?: string;
	replayBufferActive?: boolean;
	obsLive?: ObsLive;
}
