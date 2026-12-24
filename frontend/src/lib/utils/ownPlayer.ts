import { plainTag } from './startgg';
import { isLabel } from './strikeSides';

/**
 * Whose phone this is at a setup, so nobody taps their name twice: not after a restart, and not when they play the next match
 * too. Only what the person did here counts as their name, never what the set calls a side: that can be the next players.
 */
interface OwnPlayer {
	/** The name they tapped, and the one they typed after it. */
	names: string[];
	/** Their link's secret: their place in this set. */
	token?: string;
}
const KEY = 'froggi.player';

export function ownPlayer(): OwnPlayer | null {
	try {
		const own = JSON.parse(localStorage.getItem(KEY) ?? 'null');
		return Array.isArray(own?.names) ? own : null;
	} catch { return null; }
}
export function keepPlayer(own: OwnPlayer | null) {
	try { localStorage.setItem(KEY, JSON.stringify(own)); } catch { /* storage is blocked: the phone asks again */ }
}
/** Not them after all. */
export const forgetPlayer = () => keepPlayer(null);
/** They typed how they want to be called: the next set can have either name. */
export function alsoCalled(name: string) {
	const own = ownPlayer();
	if (own) keepPlayer({ ...own, names: [own.names[0], name] });
}

/** "TSM | Nova / C9 | Moss" and "moss / nova" are the same team. */
const plain = (name: string) => name.split('/').map(plainTag).sort().join('/');
/** Which of a set's two players this is. null = neither, or it can't be told. */
export function sideOf(names: string[], pair: string[]): 1 | 2 | null {
	const own = names.filter((name) => !isLabel(name)).map(plain);
	const [one, two] = pair.map((name) => !!plain(name) && own.includes(plain(name)));
	return one === two ? null : one ? 1 : 2;
}
