/** The connection to a friend by short code. */
export interface DirectState {
	role: 'host' | 'guest';
	code: string;
	/**
	 * `waiting`: looking for the friend. `nobody`: a guest found no game with this code yet, and keeps looking.
	 * `blocked`: they found each other, but the two networks allow no direct connection.
	 * `full`: the host already has a friend. `offline`: none of the public servers answers.
	 */
	status: 'waiting' | 'nobody' | 'connected' | 'blocked' | 'full' | 'offline';
	/** Guest: the game the host has open. */
	game: 'bingo' | 'ironman' | null;
	/** Host: posted on the Froggi Discord, anyone can join. */
	isPublic?: boolean;
}
