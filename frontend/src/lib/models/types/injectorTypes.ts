/** open = it runs. noData = it runs and doesn't share its game: no score, no stats, no flows. */
export type GameProgramState = 'open' | 'connected' | 'noData';

/** A program Froggi looks for. `state` only while it runs. */
export interface GameProgram {
	name: string;
	label: string;
	added: boolean;
	state?: GameProgramState;
}

/** For "Add a game". `title` = its window's, which is private: only on this computer, and to the AI when it asks. */
export interface OpenProgram {
	name: string;
	title: string;
	likely: boolean;
}
