export type MinigameBestOf = 1 | 3 | 5;

/** A match against a friend. A round is a whole Bingo board or a whole Iron Man, and gives its winner one point. */
export interface MinigameMatch {
	/** Another one = another match. */
	id: string;
	/** Another one = another board, or full rosters again. */
	roundId: string;
	bestOf: MinigameBestOf;
	/** Rounds won: [mine, my friend's]. */
	score: [number, number];
	/** How the round ended. null while it is played. A draw gives no point, and the round is played again. */
	roundWinner: 'local' | 'opponent' | 'draw' | null;
	/** Who won the match. */
	winner: 'local' | 'opponent' | null;
}

/** The Bingo or Iron Man that is played, the same for both: what overlays and flows read (message `Minigame`). */
export interface Minigame {
	game: 'bingo' | 'ironman';
	/** [Me, my friend]. Alone there is no second one. */
	names: [string, string | null];
	/**
	 * How far each is in this round: whoever reaches the goal first wins it. Bingo: tiles or lines, by its rules.
	 * Iron Man: characters done, in Standard the characters the other one has lost.
	 */
	progress: { mine: number; theirs: number | null; goal: number; unit: 'tiles' | 'lines' | 'characters' };
	/** null alone, and until both have started. */
	match: MinigameMatch | null;
	/** The match stands where a set's score, best of and names stand. Not any more when it is over and somebody plays on,
	 *  or when the host starts a set on the Dashboard. */
	onStream: boolean;
}
