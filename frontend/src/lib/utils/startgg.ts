import type { GameRecord } from '../models/types/stageStriking';
import type { MatchChange, StartggEntrant, StartggLink, StartggPerson, StartggResult, StartggSet, TournamentStanding } from '../models/types/startgg';

// What start.gg calls things, and the other way round. No requests here (electron/services/startggService.ts).

/** What a set's `state` says. */
export const SET_WAITING = 1;
export const SET_STARTED = 2;
export const SET_DONE = 3;
export const SET_CALLED = 6;

/** The problem of an online bracket nobody has started: only start.gg's own page can do that. */
export const NOT_STARTED = 'Start the bracket on start.gg first.';

/** start.gg's number of each Melee character, by Slippi's (0 Captain Falcon … 25 Ganondorf). */
const CHARACTERS = [2, 3, 6, 16, 10, 1, 11, 12, 13, 14, 15, 17, 18, 20, 8, 9, 22, 24, 26, 23, 5, 25, 4, 21, 19, 7];
/** … and of the tournament stages. */
const STAGES: Record<number, number> = { 2: 11, 3: 15, 8: 5, 28: 25, 31: 19, 32: 20 };

/** The fields toSet reads. In doubles a set is 18 objects of the 1,000 an answer can have. */
export const SET_FIELDS = `id state fullRoundText bestOf winnerId event { id name } station { number } stream { streamName } phaseGroup { id phase { id } }
	slots { slotIndex entrant { id name initialSeedNum participants { gamerTag player { id } } } }`;
/** … and how a finished set ended: six more objects each. */
export const RESULT_FIELDS = SET_FIELDS.replace('slotIndex', 'slotIndex standing { stats { score { value } } }');

/* eslint-disable @typescript-eslint/no-explicit-any -- start.gg's answers, checked here field by field */
const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

/** A set as start.gg sends it. null while a side is still open. */
export function toSet(node: any): StartggSet | null {
	const slots = [...(node?.slots ?? [])].filter((slot) => slot?.entrant?.id != null).sort((a, b) => (a.slotIndex ?? 0) - (b.slotIndex ?? 0));
	if (node?.id == null || slots.length !== 2) return null;
	const entrant = ({ entrant: e }: any): StartggEntrant => {
		const people = (e.participants ?? []).filter((p: any) => text(p?.gamerTag));
		const tags = people.map((p: any) => text(p.gamerTag));
		return { id: String(e.id), name: text(e.name) || tags.join(' & ') || 'Player', tags, people: people.map((p: any) => String(p.player?.id ?? '')), seed: Number(e.initialSeedNum) || null };
	};
	const place = [node.event?.id, node.phaseGroup?.phase?.id, node.phaseGroup?.id].map(String);
	return {
		id: String(node.id),
		event: text(node.event?.name),
		eventId: String(node.event?.id ?? ''),
		round: text(node.fullRoundText),
		bestOf: Number(node.bestOf) || null,
		state: Number(node.state) || 1,
		station: node.station?.number ?? null,
		stream: text(node.stream?.streamName) || null,
		bracket: place.every((id) => /^\d+$/.test(id)) ? place.join('/') : null,
		entrants: [entrant(slots[0]), entrant(slots[1])],
		winnerId: node.winnerId == null ? null : String(node.winnerId),
		...(slots.some((slot) => 'standing' in slot) && { score: slots.map((slot) => slot.standing?.stats?.score?.value ?? null) as [number | null, number | null] }),
	};
}

/** An event's standings. `setRecordWithoutByes` is JSON: { wins, losses }. */
export const toStandings = (nodes: any): TournamentStanding[] =>
	(Array.isArray(nodes) ? nodes : []).flatMap((node: any) => {
		const name = text(node?.entrant?.name) || (node?.entrant?.participants ?? []).map((p: any) => text(p?.gamerTag)).filter(Boolean).join(' & ');
		const count = (value: unknown) => (Number.isInteger(value) ? (value as number) : null);
		const { wins, losses } = node?.setRecordWithoutByes ?? {};
		return name && Number(node.placement) ? [{ place: Number(node.placement), name, won: count(wins), lost: count(losses), seed: Number(node.entrant.initialSeedNum) || null }] : [];
	});

/** Two players' sets against each other (start.gg's numbers of the two). Melee singles only, and nobody was disqualified. */
export const toEarlier = (nodes: any, two: [string, string]): NonNullable<StartggLink['earlier']> =>
	(Array.isArray(nodes) ? nodes : []).flatMap((node: any) => {
		const [a, b] = two.map((id) => (node?.slots ?? []).find((s: any) => s?.entrant?.participants?.length === 1 && String(s.entrant.participants[0]?.player?.id) === id));
		if (String(node?.event?.videogame?.id) !== '1' || !a || !b || node.winnerId == null) return [];
		const score = [a, b].map((slot) => slot.standing?.stats?.score?.value ?? null) as [number | null, number | null];
		if (score.some((games) => games !== null && games < 0)) return []; // that is how start.gg writes a DQ
		return [{ tournament: text(node.event.tournament?.name), round: text(node.fullRoundText), score, won: String(a.entrant.id) === String(node.winnerId) ? (0 as const) : (1 as const) }];
	});

/** "MANG#0", "mang#0" and "MANG 0" are the same Slippi code. People type it by hand on start.gg. */
export const plainCode = (code: unknown) => text(code).normalize('NFKC').toUpperCase().replace(/[\s#-]/g, '');
/** "FRG | Nova" and "nova" are the same person. */
export const plainTag = (name: string | null | undefined) => (name ?? '').split('|').pop()!.trim().toLowerCase();

interface Online {
	connectCode: string;
	displayName?: string;
}
/** By the Slippi code they linked, else by a tag that is also their name on Slippi. */
const isOne = ({ tag, code }: StartggPerson, players: Online[]) =>
	players.some((p) => (!!code && code === plainCode(p.connectCode)) || (!!plainTag(tag) && plainTag(tag) === plainTag(p.displayName)));

const peopleOf = (set: StartggSet, people: Map<string, StartggPerson>): StartggPerson[] => set.entrants.flatMap((e) => e.tags.map((tag, i) => ({ tag, code: people.get(e.people?.[i] ?? '')?.code ?? '' })));
/** The Slippi codes start.gg knows of who plays this set. */
export const codesIn = (set: StartggSet, people: Map<string, StartggPerson>) => peopleOf(set, people).flatMap(({ code }) => code || []);

/** The broadcasts of who plays this set: `name` is the connect code. Only somebody who linked none is found by their tag. */
export const broadcastsOf = <B extends { name: string; player: string }>(set: StartggSet, people: Map<string, StartggPerson>, broadcasts: B[]): B[] =>
	peopleOf(set, people).flatMap(({ tag, code }) => broadcasts.filter((b) => (code ? code === plainCode(b.name) : !!plainTag(tag) && plainTag(tag) === plainTag(b.player))));

/** start.gg's numbers of the people who play this online game. */
export const peopleIn = (players: Online[], people: Map<string, StartggPerson>) => [...people].filter(([, person]) => isOne(person, players)).map(([id]) => id);

/**
 * Which of these sets is played by the people of an online game? sure = everybody was found. With one of them it is a
 * guess, and only when this person has no other set.
 */
export function playedBy(sets: StartggSet[], players: Online[], people: Map<string, StartggPerson>): { id: string; sure: boolean } | null {
	const found = sets
		.filter((set) => set.entrants.flatMap((e) => e.tags).length === players.length)
		.map(({ id, entrants }) => ({ id, known: entrants.flatMap((e) => e.tags.filter((tag, i) => isOne({ tag, code: people.get(e.people?.[i] ?? '')?.code ?? '' }, players))).length }))
		.filter(({ known }) => known)
		.sort((a, b) => b.known - a.known);
	const [first, second] = found;
	if (!first) return null;
	const sure = first.known === players.length;
	return sure || first.known !== second?.known ? { id: first.id, sure } : null;
}

export const isDoubles = (set: StartggSet) => set.entrants.every(({ tags }) => tags.length === 2);

/** Who plays Froggi's Player / Team 1 or 2. The set began with entrants[0] on side 1; `swapped` = they changed (StrikeState.sidesSwapped). */
export const entrantOf = (set: StartggSet, player: 1 | 2, swapped: boolean) => set.entrants[(player === 1) === swapped ? 1 : 0];

const winnerFirst = (set: StartggSet, winnerId: string | null) => (set.entrants[1].id === winnerId ? [set.entrants[1], set.entrants[0]] : set.entrants);

/** "Nova beats Kite 2-1": what a set will say on start.gg. The names are the bracket's, so this is text and nothing else. */
export function resultWords(set: StartggSet, { winnerId, dq, score }: StartggResult): string {
	const [winner, loser] = winnerFirst(set, winnerId).map((e) => e.name);
	if (!winnerId) return `${winner} vs ${loser} is open again`;
	const [are, win, beat] = isDoubles(set) ? ['are', 'win', 'beat'] : ['is', 'wins', 'beats'];
	return dq ? `${loser} ${are} disqualified, ${winner} ${win}` : `${winner} ${beat} ${loser}${score ? ` ${score.join('-')}` : ''}`;
}

/** The result a set has on start.gg now. */
export function resultOf({ entrants, winnerId, score }: StartggSet): StartggResult {
	const [won, lost] = (score && (entrants[1].id === winnerId ? [score[1], score[0]] : score)) || [null, null];
	const dq = (lost ?? 0) < 0;
	return { winnerId, dq, score: winnerId && !dq && won !== null && lost !== null && won > lost ? [won, lost] : null };
}

/** A match as it was seen last. `result`: the one start.gg had, also when it was taken back since. */
export interface SeenMatch {
	set: StartggSet;
	result?: StartggResult;
}
/** The same match after its bracket was started or it was reset: start.gg gives it another id then. */
export const matchKey = (set: StartggSet) => [set.eventId, set.round, ...set.entrants.map((e) => e.id).sort()].join('|');

/** What happened to a match between two looks. Where a list says nothing of the score, the earlier one counts. */
export function changesOf(before: SeenMatch | undefined, now: StartggSet): { what: MatchChange | null; seen: SeenMatch } {
	const was = before?.set.state, had = before?.result;
	if (now.state === SET_DONE) {
		const result = resultOf(now), isOther = !!had && (had.winnerId !== result.winnerId || !!had.dq !== !!result.dq || (!!had.score && !!result.score && had.score.join() !== result.score.join()));
		const what = !before || (had && !isOther) ? null : had ? 'corrected' : 'finished';
		return { what, seen: { set: now, result: { ...result, score: result.score ?? (isOther ? null : had?.score) } } }; // the score can come after the winner
	}
	const turned = !!before && before.set.entrants[0].id !== now.entrants[0].id, old = before?.set.state === SET_DONE ? undefined : before?.set.score;
	const score = now.score ?? (turned && old ? ([old[1], old[0]] as typeof old) : old);
	const games = (of: StartggSet['score'], swap = false) => (swap ? [...(of ?? [0, 0])].reverse() : (of ?? [0, 0])).map((n) => n ?? 0).join('-');
	const what =
		!before || was === SET_DONE ? null
		: now.state === SET_STARTED && was !== SET_STARTED ? 'started'
		: now.state === SET_CALLED && was === SET_WAITING ? 'called'
		: now.state === SET_STARTED && games(score) !== games(old, turned) ? 'score'
		: null;
	return { what, seen: { set: { ...now, ...(score && { score }) }, result: had } };
}

/** How a set of this length can end, the winner's games first. */
export const endings = (bestOf: number | null): [number, number][] =>
	(bestOf ? [Math.ceil(bestOf / 2)] : [2, 3]).flatMap((won) => Array.from({ length: won }, (_, lost) => [won, lost] as [number, number]));

/** The finished games as start.gg takes them. Always the whole list: it replaces what start.gg had. */
export const gameData = (games: GameRecord[], set: StartggSet, swapped: boolean) =>
	games
		.filter((game) => !game.warmup && game.winner)
		.map((game, index) => {
			const id = (player: 1 | 2) => entrantOf(set, player, swapped).id;
			const picks: [1 | 2, number | null | undefined][] = [[1, game.p1Char], [2, game.p2Char], [1, game.p1PartnerChar], [2, game.p2PartnerChar]];
			const [first, second] = swapped ? [...(game.stocks ?? [])].reverse() : (game.stocks ?? []);
			return {
				gameNum: index + 1,
				winnerId: id(game.winner!),
				...(game.stocks ? { entrant1Score: first, entrant2Score: second } : {}),
				...(STAGES[game.stageId] ? { stageId: STAGES[game.stageId] } : {}),
				selections: picks.flatMap(([player, character]) => (character != null && CHARACTERS[character] ? [{ entrantId: id(player), characterId: CHARACTERS[character] }] : [])),
			};
		});
