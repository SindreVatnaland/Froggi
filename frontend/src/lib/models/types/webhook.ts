import type { RankedNetplayProfile } from './slippiData';
import type { BingoTile } from './bingo';
import type { IronManCharSlot, IronManSession } from './ironman';

export enum WebhookEvent {
	GameStart = 'GameStart',
	GameEnd = 'GameEnd',
	GameScore = 'GameScore',
	StrikeState = 'StrikeState',
	RankChange = 'RankChange',
	PercentChange = 'PercentChange',
	StockChange = 'StockChange',
	PlayerInfo = 'PlayerInfo',
	BingoUpdate = 'BingoUpdate',
	BingoBoardState = 'BingoBoardState',
	IronManUpdate = 'IronManUpdate',
}

export type WebhookAuthType = 'none' | 'bearer' | 'oauth2';

export interface WebhookProfile {
	id: string;
	name: string;
	url: string;
	enabled: boolean;
	authType: WebhookAuthType;
	bearerToken: string;
	clientId: string;
	clientSecret: string;
	loginUrl: string;
	events: WebhookEvent[];
}

export interface WebhookPayload<T = unknown> {
	eventName: string;
	timestamp: string;
	payload: T;
}

// ── Stripped payload types (only these fields are sent) ──────────────────────

export interface StageInfo {
	id: number;
	name: string;
}

export interface GameStartPlayer {
	playerIndex: number;
	port: number;
	characterId: number | null;
	characterName: string | null;
	characterColor: number | null;
	connectCode: string;
	displayName: string;
}

export interface GameStartPayload {
	stage: StageInfo | null;
	mode: string | null;
	matchId: string | null;
	gameNumber: number | null;
	bestOf: number | null;
	isTeams: boolean | null;
	players: GameStartPlayer[];
}

export interface GameEndPayload {
	score: number[];
	stage: StageInfo | null;
	mode: string | null;
	gameEndMethod: string | null;
	lrasInitiatorIndex: number | null;
	timestamp: string | null;
}

export interface GameRecordPayload {
	stage: StageInfo | null;
	winner: 1 | 2 | null;
	p1Char: number | null;
	p2Char: number | null;
}

export interface StrikeStatePayload {
	p1Name: string;
	p2Name: string;
	bestOf: number;
	score: { p1: number; p2: number };
	gameNum: number;
	phase: string;
	starters: StageInfo[];
	counterpicks: StageInfo[];
	strikes: StageInfo[];
	finalStage: StageInfo | null;
	currentStriker: 1 | 2 | null;
	rps: { p1: string | null; p2: string | null; winner: 1 | 2 | null };
	characters: { p1: number | null; p2: number | null };
	dsrStages: { p1: StageInfo[]; p2: StageInfo[] };
	lastWinner: 1 | 2 | null;
	games: GameRecordPayload[];
	/** Who must act now and what they must do (player null = both players, or nobody). */
	turn: { player: 1 | 2 | null; name: string | null; action: string };
	/** Every legal stage with its state: available | locked | struck | dsr | picked. */
	stages: (StageInfo & { status: string })[];
	/** Stages the previous winner banned for this game. */
	bans: StageInfo[];
	/** A pending request to play a stage the picker already won on. */
	agreement: { stage: StageInfo | null; requestedBy: 1 | 2 } | null;
	/** Winner of the set when it was ended by the host (null = no result). */
	setWinner: 1 | 2 | null;
}

export interface StrippedRankProfile {
	rating: number;
	rank: string;
	wins: number;
	losses: number;
	totalGames: number;
	leaderboardPlacement: number | null;
	characters: Array<{ characterId: number; characterName: string; gameCount: number }>;
}

export interface RankChangePayload {
	connectCode: string;
	displayName: string;
	before: StrippedRankProfile;
	after: StrippedRankProfile;
	diff: {
		rating: number;
		wins: number;
		losses: number;
		rankChanged: boolean;
	};
}

export interface PlayerStatDiff {
	connectCode: string | null;
	displayName: string | null;
	isCurrentPlayer: boolean;
	prev: number;
	current: number;
	diff: number;
}

export interface PlayerStatChangePayload {
	p1: PlayerStatDiff | null;
	p2: PlayerStatDiff | null;
	/** Doubles: the partners (1 + 3 are team 1). */
	p3?: PlayerStatDiff | null;
	p4?: PlayerStatDiff | null;
	currentPlayer: PlayerStatDiff | null;
}

export interface PlayerStockDiff {
	connectCode: string | null;
	displayName: string | null;
	isCurrentPlayer: boolean;
	current: number;
	deathDirection: 'left' | 'right' | 'up' | 'down' | 'star' | null;
}

export interface StockChangePayload {
	p1: PlayerStockDiff | null;
	p2: PlayerStockDiff | null;
	p3?: PlayerStockDiff | null;
	p4?: PlayerStockDiff | null;
	currentPlayer: PlayerStockDiff | null;
}

export interface PlayerInfoEntry {
	playerIndex: number;
	port: number;
	characterId: number | null;
	characterName: string | null;
	characterColor: number | null;
	connectCode: string;
	displayName: string;
	/** rating: null without a ranked set this season. */
	rank: (Omit<StrippedRankProfile, 'rating'> & { rating: number | null }) | null;
}

export interface PlayerInfoPayload {
	p1: PlayerInfoEntry | null;
	p2: PlayerInfoEntry | null;
	currentPlayer: PlayerInfoEntry | null;
}

export interface BingoUpdatePayload {
	totalCheckedLocal: number;
	totalCheckedOpponent: number;
	latestUpdate: {
		instanceId: string;
		label: string;
		completedBy: 'local' | 'opponent' | 'both' | null;
		reverted: boolean;
	} | null;
}

// BingoTile with the mutable fields replaced by normalized webhook versions.
// New fields added to BingoTile automatically appear here.
export type BingoBoardTileWebhook = Omit<BingoTile, 'completedBy' | 'frozen' | 'frozenUntil' | 'frozenForOpponent'> & {
	index: number;
	row: number;
	col: number;
	/** Players who completed this tile. Empty = uncompleted. 'both' is split into ['local','opponent']. */
	completedBy: ('local' | 'opponent')[];
	/** Active effects, e.g. ['frozen']. Extensible without changing this type. */
	states: string[];
};

export interface BingoBoardStatePayload {
	size: number;
	tiles: BingoBoardTileWebhook[];
	localScore: number;
	oppScore: number | null;
	localName: string;
	opponentName: string | null;
	winner: 'local' | 'opponent' | null;
	hasWon: boolean;
	winCondition: string;
	role: string;
}

// IronManCharSlot extended with display name and active marker.
// New fields added to IronManCharSlot automatically appear here.
export type IronManCharSlotWebhook = IronManCharSlot & {
	characterName: string;
	isActive: boolean;
};

export type IronManUpdatePayload = Pick<IronManSession, 'winner' | 'pendingCarryStocks' | 'localName' | 'opponentName'> & {
	variant: string;
	role: string;
	roster: IronManCharSlotWebhook[];
	currentCharacter: (IronManCharSlot & { characterName: string }) | null;
	opponentRoster: IronManCharSlotWebhook[] | null;
};

// ── Internal type used by storeCurrentPlayer ─────────────────────────────────

export interface RankChangeDiff {
	connectCode: string;
	displayName: string;
	before: RankedNetplayProfile;
	after: RankedNetplayProfile;
	diff: {
		rating: number;
		wins: number;
		losses: number;
		rankChanged: boolean;
	};
}
