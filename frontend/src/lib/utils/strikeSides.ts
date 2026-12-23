import type { StrikeState } from '../models/types/stageStriking';

/** "C9 | Mango" and "mango" are the same person. */
const tag = (name: string | null | undefined) => (name ?? '').split('|').pop()!.trim().toLowerCase();

/**
 * Do the people sit where the set has them? Froggi's sides follow the ports (Player 1 = the lower one), a set's names and
 * phones follow people. Online Slippi's names tell, else what both picked on their phones against what is played.
 * `players` by side: [1, 2], in doubles also the second player of team 1 and of team 2.
 * null = that doesn't tell: nobody picked, both picked the same, or somebody took another character.
 */
export function sidesFit(
	set: Pick<StrikeState, 'phase' | 'p1Name' | 'p2Name' | 'characters' | 'partnerCharacters'>,
	players: ({ connectCode?: string; displayName?: string; characterId?: number | null } | null | undefined)[],
): boolean | null {
	const compare = (a: string, b: string, one: string, two: string) => (!a || !b || a === b ? null : a === one && b === two ? true : a === two && b === one ? false : null);
	// Only Slippi's own names: offline players are called what the set calls them.
	const [first, second] = [0, 1].map((i) => (players[i]?.connectCode ? tag(players[i]?.displayName) : ''));
	const byName = players[2] ? null : compare(first, second, tag(set.p1Name), tag(set.p2Name));
	if (byName !== null || set.phase !== 'playing') return byName;
	const team = (...characters: (number | null | undefined)[]) => characters.filter((c) => c != null).sort().join();
	return compare(
		team(set.characters.p1, set.partnerCharacters?.p1),
		team(set.characters.p2, set.partnerCharacters?.p2),
		team(players[0]?.characterId, players[2]?.characterId),
		team(players[1]?.characterId, players[3]?.characterId),
	);
}
