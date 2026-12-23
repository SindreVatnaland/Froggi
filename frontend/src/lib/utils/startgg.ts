import type { GameRecord } from '../models/types/stageStriking';
import type { StartggSet } from '../models/types/startgg';

// What start.gg calls things, and the other way round. No requests here (electron/services/startggService.ts).

/** What a set's `state` says. */
export const SET_WAITING = 1;
export const SET_STARTED = 2;
export const SET_DONE = 3;
export const SET_CALLED = 6;

/** start.gg's number of each Melee character, by Slippi's (0 Captain Falcon … 25 Ganondorf). */
const CHARACTERS = [2, 3, 6, 16, 10, 1, 11, 12, 13, 14, 15, 17, 18, 20, 8, 9, 22, 24, 26, 23, 5, 25, 4, 21, 19, 7];
/** … and of the tournament stages. */
const STAGES: Record<number, number> = { 2: 11, 3: 15, 8: 5, 28: 25, 31: 19, 32: 20 };

/** The fields toSet reads. */
export const SET_FIELDS = `id state fullRoundText bestOf winnerId event { id name } station { number } stream { streamName }
	slots { slotIndex entrant { id name participants { gamerTag } } }`;

/* eslint-disable @typescript-eslint/no-explicit-any -- start.gg's answers, checked here field by field */
/** A set as start.gg sends it. null while a side is still open. */
export function toSet(node: any): StartggSet | null {
	const slots = [...(node?.slots ?? [])].filter((slot) => slot?.entrant?.id != null).sort((a, b) => (a.slotIndex ?? 0) - (b.slotIndex ?? 0));
	if (node?.id == null || slots.length !== 2) return null;
	const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');
	const entrant = ({ entrant: e }: any) => {
		const tags = (e.participants ?? []).map((p: any) => text(p?.gamerTag)).filter(Boolean);
		return { id: String(e.id), name: text(e.name) || tags.join(' & ') || 'Player', tags };
	};
	return {
		id: String(node.id),
		event: text(node.event?.name),
		round: text(node.fullRoundText),
		bestOf: Number(node.bestOf) || null,
		state: Number(node.state) || 1,
		station: node.station?.number ?? null,
		stream: text(node.stream?.streamName) || null,
		entrants: [entrant(slots[0]), entrant(slots[1])],
		winnerId: node.winnerId == null ? null : String(node.winnerId),
	};
}

export const isDoubles = (set: StartggSet) => set.entrants.every(({ tags }) => tags.length === 2);

/** Who plays Froggi's Player / Team 1 or 2. The set began with entrants[0] on side 1; `swapped` = they changed (StrikeState.sidesSwapped). */
export const entrantOf = (set: StartggSet, player: 1 | 2, swapped: boolean) => set.entrants[(player === 1) === swapped ? 1 : 0];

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
