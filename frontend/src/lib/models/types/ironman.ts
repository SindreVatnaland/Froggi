import type { MinigameBestOf, MinigameMatch } from './minigame';

/** External character IDs (Slippi game settings) in CSS order + Sheik after Zelda */
export const IRONMAN_CHARS = [
	22,  8,  7,  5, 12, 17,  1,  0, 25,
	20,  2, 11, 14,  4, 16, 18, 19,  6, 21,
	24, 13, 15, 10,  3,  9, 23,
] as const; // 26 total

export const IRONMAN_CHAR_NAMES: Record<number, string> = {
	0: 'C. Falcon', 1: 'Donkey Kong', 2: 'Fox', 3: 'Mr. G&W', 4: 'Kirby',
	5: 'Bowser', 6: 'Link', 7: 'Luigi', 8: 'Mario', 9: 'Marth',
	10: 'Mewtwo', 11: 'Ness', 12: 'Peach', 13: 'Pikachu',
	14: 'Ice Climbers', 15: 'Jigglypuff', 16: 'Samus', 17: 'Yoshi',
	18: 'Zelda', 19: 'Sheik', 20: 'Falco', 21: 'Young Link',
	22: 'Dr. Mario', 23: 'Roy', 24: 'Pichu', 25: 'Ganondorf',
};

/** Fallback CSS icons for characters that share an icon slot */
export const IRONMAN_CHAR_FALLBACK: Record<number, number> = {};

/**
 * standard  — lose a game → your character is depleted. Last to have characters wins.
 * full_roster — win with each character to complete it. Race: first to complete all wins.
 * challenge — solo, full roster. Any loss resets all progress. Time-based.
 */
export type IronManVariant = 'standard' | 'full_roster' | 'challenge';
export type IronManRole = 'solo' | 'host' | 'guest' | 'local';

export interface IronManCharSlot {
	characterId: number;
	/** standard: char lost all stocks and is out. full_roster/challenge: unused. */
	depleted: boolean;
	/** full_roster/challenge: player won with this char. standard: unused. */
	completed: boolean;
	/** stocks remaining after winning a game (for carry-over display) */
	stocksRemaining: number;
}

export interface IronManRoster {
	slots: IronManCharSlot[];
	/** The first character that is still to be played (= how many there are when none is). With the order Free any
	 *  character that is left may be played. */
	currentIndex: number;
}

export type IronManCharOrder = 'free' | 'fixed' | 'random';
export type IronManCharSelection = 'pick' | 'random';
export type IronManRandomSync = 'shared' | 'independent';

export interface IronManSettings {
	variant: IronManVariant;
	rosterSize: number;      // 5–26
	hideOpponent: boolean;
	stocksPerChar: number;   // 4 for Melee standard
	charOrder: IronManCharOrder;
	charSelection: IronManCharSelection;
	randomSync: IronManRandomSync;
	/** Standard: the winner keeps the stocks they lost — next game they SD that many first. Off when unset. */
	carryOver?: boolean;
	/** Time runs out: always a rematch. Off when unset: more stocks wins, then the lower percent as the game shows it, and only the same is a rematch. */
	timeoutRematch?: boolean;
	/** Rounds of a match against a friend. 1 when unset. */
	bestOf?: MinigameBestOf;
}

export interface IronManSession {
	settings: IronManSettings;
	localRoster: IronManRoster;
	opponentRoster: IronManRoster | null;
	role: IronManRole;
	localName: string;
	opponentName: string | null;
	localPlayerIndex: number | null;
	opponentConnected: boolean;
	startedAt: number;
	/** When the winner was decided: the clock stops there. */
	endedAt?: number;
	/** Of this round. */
	winner: 'local' | 'opponent' | null;
	/** With a friend, from when both have started: the rounds. Kept by the service, the host's decides. */
	match?: MinigameMatch;
	/** `gameStartId` of my last game before this round. While it is still played it counts for nothing. */
	gameBefore?: string;
	/** Carry-over: stocks the last winner still has to SD (null = nothing pending). Cleared once they're down. */
	pendingCarryStocks: number | null;
}

export interface IronManStatePayload {
	session: IronManSession | null;
}

export interface IronManLobbyPayload {
	role: 'host' | 'guest';
	opponentConnected: boolean;
	opponentName: string | null;
	localName: string;
	settings?: IronManSettings;
	/** The other one has chosen and pressed Ready (the guest) or Start (the host). */
	opponentReady?: boolean;
}

export interface IronManLeaderboardEntry {
	timeSeconds: number;
	completedAt: number;
	version: string;
	rosterSize: number;
	wins?: number;
}

export interface IronManLeaderboard {
	currentVersion: string;
	records: IronManLeaderboardEntry[];         // challenge
	fullRosterRecords: IronManLeaderboardEntry[]; // full_roster solo
	standardRecords: IronManLeaderboardEntry[];   // standard solo (sorted by wins desc)
}
