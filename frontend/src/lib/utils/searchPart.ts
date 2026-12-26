/** Whose it is, in front of a name: "score" is also a direct hit for "Player 1 score". */
const WHOSE = /^(player \d|team \d|your|this) /;

/**
 * Where a search of the editor's pickers lists an option. 0, on top: its name, or the group or heading it stands under, is or
 * begins with the words. 1: they have the words somewhere. 2: only its description does. -1: no hit.
 */
export function searchPart(query: string, names: string[], description = ''): number {
	const words = query.toLowerCase().split(/\s+/).filter(Boolean);
	const lower = names.map((name) => name.trim().toLowerCase());
	const have = (texts: string[]) => words.every((word) => texts.join(' ').includes(word));
	if (lower.some((name) => [name, name.replace(WHOSE, '')].some((start) => start.startsWith(words.join(' '))))) return 0;
	return have(lower) ? 1 : have([...lower, description.toLowerCase()]) ? 2 : -1;
}
