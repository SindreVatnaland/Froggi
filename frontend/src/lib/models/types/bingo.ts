import type { MinigameBestOf, MinigameMatch } from './minigame';

export type BingoDifficulty = 'easy' | 'medium' | 'hard';

export type BingoChallengeId =
	| 'win_with_character'
	| 'win_in_a_row'
	| 'four_stock_opponent'
	| 'zero_death'
	| 'win_under_90s'
	| 'deal_damage_game'
	| 'stocks_under_percent'
	| 'spike_meteor_total'
	| 'spike_meteor_single_game'
	| 'spike_diverse_moves'
	| 'kill_per_stock_diverse'
	| 'kill_fsmash'
	| 'kill_usmash'
	| 'kill_nair'
	| 'kill_fair'
	| 'kill_bair'
	| 'kill_uair'
	| 'kill_dair'
	| 'kill_neutral_b'
	| 'kill_side_b'
	| 'kill_up_b'
	| 'kill_throw'
	| 'blast_zone_direction'
	| 'star_ko'
	| 'screen_ko'
	| 'same_blast_zone_game'
	| 'lcancel_rate'
	| 'wall_tech'
	| 'win_games_total'
	| 'all_blast_zones_game'
	| 'win_low_damage'
	| 'combo_damage'
	| 'same_move_kills'
	| 'no_smash_win'
	| 'win_no_shield'
	| 'win_no_grab'
	| 'win_aerials_only'
	| 'win_no_jump'
	| 'finish_spike'
	| 'finish_falcon_punch'
	| 'finish_warlock_punch'
	| 'rest_kill'
	| 'falcon_punch_kill'
	| 'warlock_punch_kill'
	| 'gwm_judge_kill'
	| 'peach_turnip_hold'
	| 'yoshi_egg_lay';

export interface BingoChallengeConfig {
	id: BingoChallengeId;
	label: string;
	description: string;
	hasProgress: boolean;
	maxPerBoard?: number;
	excludeWith?: BingoChallengeId[];
	params: BingoChallengeParams;
}

export interface BingoChallengeParams {
	difficulty: BingoDifficulty;
	/** Resolved integer target for this specific tile instance */
	target: number;
	/** For direction-specific challenges */
	direction?: 'left' | 'right';
	/** For character challenges */
	characterId?: number;
	characterName?: string;
	/** For percent-based challenges */
	percent?: number;
}

export interface BingoTile {
	instanceId: string;
	challengeId: BingoChallengeId;
	label: string;
	description: string;
	params: BingoChallengeParams;
	progress: number;
	target: number;
	completed: boolean;
	completedBy: 'local' | 'opponent' | 'both' | null;
	hasProgress: boolean;
	frozen?: boolean;
	frozenUntil?: number;
	/** True when the local player (host) initiated the freeze — opponent is the target */
	frozenForOpponent?: boolean;
}

export interface BingoBoard {
	id: string;
	size: number;
	tiles: BingoTile[];
	difficulty: BingoDifficulty;
	createdAt: number;
}

export type BingoMode = 'solo' | 'lockout' | 'free';
export type BingoRole = 'solo' | 'host' | 'guest';
/** Number of lines needed to win, full board, or lockout (majority, no stealing) */
export type BingoWinCondition = 1 | 2 | 3 | 4 | 5 | 'full' | 'lockout' | 'rowcontrol';

export interface BingoSettings {
	mode: BingoMode;
	boardSize: 3 | 4 | 5;
	difficulty: BingoDifficulty;
	winCondition: BingoWinCondition;
	/** Which line types count for win: rows, columns, diagonals */
	lines: { rows: boolean; columns: boolean; diagonals: boolean };
	requireQueueAfterGame: boolean;
	timer: { enabled: boolean; durationMinutes: number };
	twitchEnabled: boolean;
	twitchChannel: string;
	/** Rounds of a match against a friend. 1 when unset. */
	bestOf?: MinigameBestOf;
}

export interface BingoSession {
	board: BingoBoard;
	settings: BingoSettings;
	startedAt: number;
	/** When somebody won: the clock stops there. */
	endedAt?: number;
	localPlayerIndex: number | null;
	role: BingoRole;
	opponentConnected: boolean;
	localName: string;
	opponentName: string | null;
	winState?: BingoWinState;
	/** With a friend: the rounds. Kept by the service, the host's decides. */
	match?: MinigameMatch;
	/** `gameStartId` of my last game before this round. While it is still played it counts for nothing. */
	gameBefore?: string;
}

export type BingoChallengeUpdate = {
	instanceId: string;
	progress: number;
	completed: boolean;
	completedBy?: 'local' | 'opponent' | 'both';
	frozen?: boolean;
	frozenUntil?: number;
	frozenForOpponent?: boolean;
};

export type BingoVoteActionType = 'randomize_opponent_tile' | 'freeze_tile' | 'swap_tiles' | 'shuffle_untouched' | 'no_action';

export interface BingoVoteOption {
	id: BingoVoteActionType;
	label: string;
	description: string;
	votes: number;
}

export interface BingoVoteState {
	active: boolean;
	options: BingoVoteOption[];
	startedAt: number;
	durationMs: number;
	/** Which role sees the full vote UI; opponent sees a teaser instead */
	forRole: BingoRole | 'all';
	/** Which role's Twitch channel this vote belongs to */
	role?: 'host' | 'guest';
	/** Custom question shown instead of "Chat Vote" */
	question?: string;
	/** Gold styling for rare special events */
	special?: boolean;
	result?: {
		winner: BingoVoteActionType;
		description: string;
		/** Display name for "X's chat voted" in the result popup */
		channelName?: string;
	};
}

export interface BingoVoteStates {
	host: BingoVoteState | null;
	guest: BingoVoteState | null;
}

export interface BingoTileReplacedPayload {
	instanceId: string;
	tile: BingoTile;
}

export interface BingoTilesRollingPayload {
	rolls: Array<{ instanceId: string; frames: BingoTile[] }>;
	delayMs: number;
}

export interface BingoLobbyPayload {
	role: 'host' | 'guest';
	opponentConnected: boolean;
	opponentName: string | null;
	localName: string;
	settings?: BingoSettings;
	localTwitchUsername?: string;
	opponentTwitchUsername?: string;
}

export interface BingoControlledLine {
	type: 'row' | 'col';
	index: number;
}

export interface BingoWinState {
	/** Indices of tiles that are part of a completed/controlled line for each player */
	localWinTileIndices: number[];
	oppWinTileIndices: number[];
	/** Controlled rows/cols for rowcontrol mode (used for border rendering instead of per-tile highlight) */
	localControlledLines?: BingoControlledLine[];
	oppControlledLines?: BingoControlledLine[];
	/** Score value based on win condition (lines, tiles, or controlled rows) */
	localScore: number;
	oppScore: number | null; // null for solo
	scoreTarget: number;
	scoreUnit: 'tiles' | 'lines';
	hasWon: boolean;
	localWinner: boolean;
	oppWinner: boolean;
}

export interface BingoStatePayload {
	session: BingoSession | null;
}

export interface BingoLeaderboardEntry {
	timeSeconds: number;
	completedAt: number;
	version: string;
}

export interface BingoLeaderboard {
	currentVersion: string;
	records: Record<string, BingoLeaderboardEntry[]>;
}

export interface BingoChallengeUpdatePayload {
	updates: BingoChallengeUpdate[];
	reverted?: boolean;
	webhookData?: {
		totalCheckedLocal: number;
		totalCheckedOpponent: number;
		latestUpdate: {
			instanceId: string;
			label: string;
			completedBy: 'local' | 'opponent' | 'both' | null;
			reverted: boolean;
		} | null;
	};
}
