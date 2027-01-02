/** start.gg on the Tournament dashboard (electron/services/startggService.ts, rules in .claude/rules/startgg.md).
 *  Ids stay text: a set of a pool that hasn't started is called "preview_…". */
export interface StartggEntrant {
	id: string;
	/** As the bracket shows it: the tag, or the team's name. */
	name: string;
	/** Everybody's own tag: one in singles, two in doubles. */
	tags: string[];
	/** start.gg's numbers of the same people, for their Slippi codes and earlier sets. */
	people?: string[];
	/** 1 = expected to win it all. */
	seed?: number | null;
}

/** Somebody in the tournament: their tag, and the Slippi code they linked ('' = none), as plainCode writes it. */
export interface StartggPerson {
	tag: string;
	code: string;
}

/** A set whose two sides are known. */
export interface StartggSet {
	id: string;
	event: string;
	eventId?: string;
	/** "Winners Semi-Final" */
	round: string;
	bestOf: number | null;
	/** SET_DONE = over; the others can be played. */
	state: number;
	station: number | null;
	stream: string | null;
	/** Its bracket in the organizer's address on start.gg: event/phase/pool. */
	bracket?: string | null;
	/** [0] starts as Froggi's Player / Team 1. */
	entrants: [StartggEntrant, StartggEntrant];
	winnerId: string | null;
	/** Games won, as `entrants`. -1 = disqualified. Only where it was asked for. */
	score?: [number | null, number | null];
}

/** What can happen to a match there, for flows (utils/startgg.ts, changesOf). */
export type MatchChange = 'called' | 'started' | 'score' | 'finished' | 'corrected';
/** The dashboard's match, those of the place it follows, or the whole tournament's. */
export type WhichMatch = 'mine' | 'station' | 'all';
export interface StartggMatch {
	what: MatchChange;
	match: string;
	p1Name: string;
	p2Name: string;
	score: string | null;
	round: string;
	place: string | null;
	winner: string | null;
	dq: boolean;
	corrected: boolean;
}

/** What start.gg should say about a set. */
export interface StartggResult {
	/** null = nobody won: the set is open again. */
	winnerId: string | null;
	/** The other one was disqualified. */
	dq?: boolean;
	/** Games won: the winner's first. */
	score?: [number, number] | null;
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
	/** Open again on start.gg: the games as they were. Nothing goes out until they change. */
	rest?: string;
	/** What the two played against each other before, the latest first: 0 = entrants[0]. Missing: not asked yet. */
	earlier?: { tournament: string; round: string; score: [number | null, number | null]; won: 0 | 1 }[];
}

/** What overlays and flows get: only what everybody can read on start.gg. */
export interface TournamentInfo {
	name: string;
	event: string;
	entrants: number | null;
	/** The best first. Two can have the same place. */
	standings: TournamentStanding[];
	/** The set in Froggi, [0] = its Player / Team 1. null = it is not from start.gg. */
	set: {
		seeds: [number | null, number | null];
		/** Sets won against each other before this one. null = not known (doubles). */
		wins: [number, number] | null;
		/** Those sets, the latest first. */
		earlier: { tournament: string; round: string; score: [number | null, number | null]; won: 1 | 2 }[];
		/** The lower seed won: so many rounds further than it was expected to come. 0 = no upset, or not over yet. */
		upset: number;
		/** The lower seed has won more games. */
		lowerLeads: boolean;
	} | null;
}

export interface TournamentStanding {
	place: number;
	name: string;
	won: number | null;
	lost: number | null;
	seed: number | null;
}

/** For Froggi's window and devices with the host password. Never holds the token. */
export interface StartggState {
	/** The account's tag. null = not connected. */
	user: string | null;
	/** What doesn't work right now, in words for the host. */
	problem: string | null;
	/** When that is a bracket nobody has started (NOT_STARTED): where it is (StartggSet.bracket). null = not known. */
	bracket: string | null;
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
	/** The one of `sets` that is played online on this computer. Not sure = not everybody in it was found. */
	playing: { id: string; sure: boolean } | null;
	link: StartggLink | null;
	/** Those of `sets` whose player broadcasts to this person's Slippi (the launcher's Spectate Remote Control). */
	broadcasts: string[];
	/** Froggi opens the broadcast of the set that runs. null = it isn't played online, or the launcher doesn't answer.
	 *  'closed' = the person closed its Dolphin, and decides themselves. */
	spectate: 'waiting' | 'open' | 'closed' | null;
	/** The last sets that are over, the latest first. null = not asked (StartggFinished). */
	finished: StartggSet[] | null;
	/** A corrected result that start.gg doesn't have yet. */
	correcting: {
		/** The set it is for. */
		id: string;
		/** "Nova beats Kite 2-1" */
		words: string;
		/** The old result is gone already, so the set is open there. */
		open: boolean;
		/** start.gg refused the new one: Froggi waits for the host's "Try again". */
		stuck: boolean;
	} | null;
	/** An AI wants to send this, and waits for the person's click (StartggAnswer). */
	ask: { id: string; by: string; words: string; about: string } | null;
}
