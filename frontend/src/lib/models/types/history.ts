/** Game history import (history.sqlite, read by the AI): progress for Settings → Game history and the MCP. */
export interface HistoryStatus {
	state: 'idle' | 'scanning' | 'importing' | 'paused' | 'error';
	/** Replays in the folder that aren't imported yet (null = not counted yet). */
	pending: number | null;
	/** Replays found to import in this run, and how many are done / failed. */
	total: number;
	done: number;
	failed: number;
	/** Games in the history. */
	games: number;
	/** The signed-in connect code the history calls "me" (null = not signed in). */
	me: string | null;
	/** New replays are added by themselves: at the start, and each game right after it ends. */
	importOnGameEnd: boolean;
	replayRoot: string | null;
	error?: string;
}

/** One of the newest games, as the front page shows it. */
export interface RecentGame {
	/** The replay, as the history has it. */
	path: string;
	/** When it started (ISO). */
	at: string;
	mode: string | null;
	stage: number | null;
	mine: number | null;
	theirs: number | null;
	opponent: string | null;
	/** '' = not known: no winner, or a game at one computer, where nobody has a connect code. */
	result: 'Won' | 'Lost' | 'Tie' | '';
	score?: number[];
}

/** What a search in the game history found, the newest first. Without a search all of them. */
export interface FoundGames {
	search: string;
	games: RecentGame[];
	more: boolean;
}
