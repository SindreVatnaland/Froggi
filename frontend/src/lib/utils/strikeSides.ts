import type { StrikeState } from '../models/types/stageStriking';
import { plainTag } from './startgg';

/**
 * Do the people sit where the set has them? Froggi's sides follow the ports (Player 1 = the lower one), a set's names and
 * phones follow people. Online the names tell (one that is found is enough), else what both picked on their phones against
 * what is played.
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
	const team = (...characters: (number | null | undefined)[]) => characters.filter((c) => c != null).sort().join();
	return compare(
		team(set.characters.p1, set.partnerCharacters?.p1),
		team(set.characters.p2, set.partnerCharacters?.p2),
		team(players[0]?.characterId, players[2]?.characterId),
		team(players[1]?.characterId, players[3]?.characterId),
	);
}

/** Every result is about a person: a game or the host showed who sits where, or the host said all winners by name. */
export const winnersKnown = ({ sidesSure, games }: Pick<StrikeState, 'sidesSure' | 'games'>) => !!sidesSure || games.every((game) => game.warmup || !!game.byName);
