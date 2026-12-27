/**
 * One highlight of the library (electron/services/highlightLibrary.ts). The names are the table's columns, and those of a punish and
 * of a flow's lists: a row that a lookup finds plays with "Set media" (file, start, end) and on a Highlight Replay element
 * (replay, startFrame, endFrame) as it is.
 */
export interface LibraryHighlight {
	id: number;
	/** When it happened (ISO, UTC). */
	at: string;
	score: number | null;
	starred: number;
	playerName: string;
	playerCode: string | null;
	character: string | null;
	/** 1 = the person signed in to Slippi did it. */
	isMe: number | null;
	victimName: string;
	victimCode: string | null;
	victimCharacter: string | null;
	stage: string | null;
	damage: number | null;
	hits: number | null;
	didKill: number | null;
	winChanceSwing: number | null;
	moves: string | null;
	/** The game's .slp by id, and its path as in the game history. */
	replay: string | null;
	game: string | null;
	startFrame: number | null;
	endFrame: number | null;
	/** The clip OBS saved, by id, and where the moment is in it (seconds). Null once it is cleaned up. */
	file: string | null;
	start: number | null;
	end: number | null;
}

/** What the page "Highlights" asks for: the best first, else the newest. */
export interface LibraryQuery {
	best?: boolean;
	starred?: boolean;
	kos?: boolean;
	mine?: boolean;
	character?: string;
	against?: string;
	stage?: string;
	/** 2026-12-27, a day where Froggi runs. */
	day?: string;
	limit?: number;
}

export interface LibraryPage {
	rows: LibraryHighlight[];
	/** How many fit, and how many there are. */
	total: number;
	all: number;
	/** What there is to choose from. */
	choices: { character: string[]; against: string[]; stage: string[]; day: string[] };
}
