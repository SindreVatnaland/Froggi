import { characterNameByExternalId } from '../models/constants/ids';
import type { GameRecord, StrikeState } from '../models/types/stageStriking';
import { plainTag } from './startgg';

/**
 * Do the people sit where the set has them? Froggi's sides follow the ports (Player 1 = the lower one), a set's names and
 * phones follow people. Online the names tell (one that is found is enough), else what both picked on their phones against
 * what is played: only when they found the stage there too. Two who picked and then went on without their phones may play
 * something else, or a friendly: then the host is asked.
 * `players` by side: [1, 2], in doubles also the second player of team 1 and of team 2.
 * null = that doesn't tell: nobody picked, both picked the same, or somebody took another character.
 */
export function sidesFit(
	set: Pick<StrikeState, 'phase' | 'p1Name' | 'p2Name' | 'characters' | 'partnerCharacters'> & Partial<Pick<StrikeState, 'teamMembers'>>,
	players: ({ connectCode?: string; displayName?: string; characterId?: number | null } | null | undefined)[],
): boolean | null {
	const compare = (a: string, b: string, one: string, two: string) => (!a || !b || a === b ? null : a === one && b === two ? true : a === two && b === one ? false : null);
	const [one, two] = [set.teamMembers?.p1 ?? [set.p1Name], set.teamMembers?.p2 ?? [set.p2Name]].map((names) => names.map(plainTag));
	// Only names from online: offline players are called what the set calls them.
	const found = players.flatMap((p, i) => {
		const name = p?.connectCode ? plainTag(p.displayName) : '';
		return name && one.includes(name) !== two.includes(name) ? [one.includes(name) === (i % 2 === 0)] : [];
	});
	const byName = found.length && found.every((fits) => fits === found[0]) ? found[0] : null;
	if (byName !== null || set.phase !== 'playing') return byName;
	// Who picks Sheik can start the game as Zelda, and the other way round.
	const team = (...characters: (number | null | undefined)[]) => characters.filter((c) => c != null).map((c) => (c === 19 ? 18 : c)).sort().join();
	return compare(
		team(set.characters.p1, set.partnerCharacters?.p1),
		team(set.characters.p2, set.partnerCharacters?.p2),
		team(players[0]?.characterId, players[2]?.characterId),
		team(players[1]?.characterId, players[3]?.characterId),
	);
}

/** Nobody typed it: that is what the side is called. */
export const isLabel = (name: string) => /^(Player|Team|Port) \d$/.test(name);

/** "Swap sides" would turn something people see: a name, a player, a character picked on a phone, a game. Else a press would show nothing, and turn whoever plays next. */
export const canSwap = (
	names: (string | undefined)[],
	players: ({ connectCode?: string; displayName?: string; characterId?: number | null } | null | undefined)[] = [],
	games: unknown[] = [],
	picked: (number | null | undefined)[] = [],
) => games.length > 0 || [...names, ...players.map((p) => p?.displayName)].some((name) => name && !isLabel(name)) || players.some((p) => p?.connectCode || p?.characterId != null) || picked.some((id) => id != null);

/** Every result is about a person: a game or the host showed who sits where, or the host said all winners by name. */
export const winnersKnown = ({ sidesSure, games }: Pick<StrikeState, 'sidesSure' | 'games'>) => !!sidesSure || games.every((game) => game.warmup || !!game.byName);

/**
 * What the host is asked when they aren't known. The ports tell which character won a game, only not who played it. With the same
 * ones on both sides that tells nothing: then it is who won. Either way one of the set's two names (or teams) is the answer.
 */
export function askWho({ winner, p1Char, p2Char, p1PartnerChar, p2PartnerChar }: GameRecord, game: number): string {
	const [one, two] = [[p1Char, p1PartnerChar], [p2Char, p2PartnerChar]].map((side) => side.flatMap((id) => characterNameByExternalId[id ?? -1] ?? []).sort());
	const won = (winner === 1 ? one : winner === 2 ? two : []).join(' and ');
	if (!won || one.length !== two.length || one.join() === two.join()) return `Who won game ${game}?`;
	return `${won} won game ${game}. ${one.length > 1 ? 'Which team is that?' : `Who played ${won}?`}`;
}
