/** start.gg on the Tournament dashboard (electron/services/startggService.ts, rules in .claude/rules/startgg.md).
 *  Ids stay text: a set of a pool that hasn't started is called "preview_…". */
export interface StartggEntrant {
	id: string;
	/** As the bracket shows it: the tag, or the team's name. */
	name: string;
	/** Everybody's own tag: one in singles, two in doubles. */
	tags: string[];
}

/** A set whose two sides are known. */
export interface StartggSet {
	id: string;
	event: string;
	/** "Winners Semi-Final" */
	round: string;
	bestOf: number | null;
	/** SET_DONE = over; the others can be played. */
	state: number;
	station: number | null;
	stream: string | null;
	/** [0] starts as Froggi's Player / Team 1. */
	entrants: [StartggEntrant, StartggEntrant];
	winnerId: string | null;
}

/** The set that runs in Froggi and on start.gg. */
export interface StartggLink {
	set: StartggSet;
	/** How many games start.gg has. */
	sent: number;
	/** start.gg has the set's result, from Froggi or from somebody there. */
	done: boolean;
	/** The host sent the result, and it is on its way. */
	sending?: boolean;
}

/** For Froggi's window and devices with the host password. Never holds the token. */
export interface StartggState {
	/** The account's tag. null = not connected. */
	user: string | null;
	/** What doesn't work right now, in words for the host. */
	problem: string | null;
	tournaments: { slug: string; name: string }[];
	/** The chosen one's slug. */
	tournament: string | null;
	/** The tournament's stations and streams. */
	places: { value: string; label: string }[];
	/** 'station:3' or 'stream:12' = that place's sets, '' = the whole tournament's. */
	follow: string;
	/** Sets that can be played, the next one first. null = not asked yet. */
	sets: StartggSet[] | null;
	/** There are more than these. */
	more: boolean;
	link: StartggLink | null;
}
