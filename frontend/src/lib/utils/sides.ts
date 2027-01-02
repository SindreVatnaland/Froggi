import type { GameStats, SetSides } from '../models/types/slippiData';
import type { GameStartType, PlayerType } from '../models/types/slippiTypes';
import { orderTeams, type TeamsPlayer } from './teams';

/**
 * Who is Player/Team 1 and 2. Every game of a set says it itself (GameStats.sides): `swapped` = the lower port is
 * Player/Team 2, `teamOrder` = that team's higher port is shown first. It is worked out once, when the game starts
 * (decideSides), and never again from another game: whatever the host deletes, moves or adds, a result stays with its person,
 * and the names on stream agree with the score.
 */
type Game = { settings: GameStartType | null; sides?: SetSides | null };
type Sides = Required<SetSides>;

/** The two sides by port, lower one first: a player each, in doubles a team. */
const byPort = (settings: GameStartType | null | undefined): PlayerType[][] => {
	const players = (settings?.players ?? []).filter((p) => p);
	const sides = settings?.isTeams ? orderTeams(players).map((team) => team.players) : [...players].sort((a, b) => a.playerIndex - b.playerIndex).map((p) => [p]);
	return sides.slice(0, 2);
};

/** [Player/Team 1, Player/Team 2] of a game, in doubles each with the player in front that is shown first. */
export function sidesOf({ settings, sides }: Game): PlayerType[][] {
	const order = sides?.swapped ? byPort(settings).reverse() : byPort(settings);
	return order.map((side, i) => (sides?.teamOrder?.[i] ? [...side].reverse() : side));
}

/** The players in the order overlay elements know them: Player 1 and 2, in doubles then each team's second player. */
export function shownPlayers(game: Game): PlayerType[] {
	const [one = [], two = []] = sidesOf(game);
	return [one[0], two[0], one[1], two[1]].filter((p) => p);
}

/** The sides that show these two ports first: Player 1 and 2, in doubles each team's first player. */
export function sidesWith(settings: GameStartType | null | undefined, [one, two]: number[]): Sides {
	const now = byPort(settings);
	const swapped = !!now[1]?.some((p) => p.playerIndex === one);
	const [first, second] = swapped ? [...now].reverse() : now;
	return { swapped, teamOrder: [!!first && first[0].playerIndex !== one, !!second && second[0].playerIndex !== two] };
}

const codes = (settings: GameStartType | null | undefined) => (settings?.players ?? []).filter((p) => p).map((p) => p.connectCode ?? '').sort().join();

/** Nobody else sat down: online the connect codes are the same. Offline that is all Froggi can know. */
export const samePeople = (a: GameStartType | null | undefined, b: GameStartType | null | undefined) => !!a?.isTeams === !!b?.isTeams && codes(a) === codes(b);

/** Everything on the other side: what the host's "Swap sides" does to every game. */
export const turned = (sides: SetSides | null | undefined): Sides => ({ swapped: !sides?.swapped, teamOrder: [!!sides?.teamOrder?.[1], !!sides?.teamOrder?.[0]] });

type Told = (p: PlayerType) => string | number | null | undefined;
const person: Told = (p) => (p as TeamsPlayer).froggiKey || p.connectCode;
const port: Told = (p) => p.playerIndex;
const character: Told = (p) => p.characterId;

/** Does everybody sit as in that game? false = the other way round, undefined = that doesn't tell. */
function stays(now: PlayerType[][], then: PlayerType[][], by: Told): boolean | undefined {
	const shared = (a: PlayerType[] = [], b: PlayerType[] = []) => a.filter((p) => (by(p) ?? '') !== '' && b.some((q) => by(q) === by(p))).length;
	const same = shared(now[0], then[0]) + shared(now[1], then[1]);
	const other = shared(now[0], then[1]) + shared(now[1], then[0]);
	return same === other ? undefined : same > other;
}

/**
 * The sides of a game that starts or is added. `games` = the ones its list has, `next` = what the host chose before the first.
 * Online the connect codes tell, in offline doubles the team colours (froggiKey). Offline singles: the ports while they are the
 * same two, else the characters, else the port that stayed, else the lower port stays the lower one. A game added by hand names
 * people: its characters can tell, its ports and codes are only copied.
 */
export function decideSides(settings: GameStartType | null | undefined, games: Game[], next?: SetSides | null): Sides {
	const now = byPort(settings);
	const others = withSides(games).filter((g) => !!g.settings?.isTeams === !!settings?.isTeams && g.settings?.players?.length).reverse(); // the newest first
	const played = others.filter((g) => !(g as GameStats).isMock);
	const known = played.find((g) => stays(now, sidesOf(g), person) !== undefined);
	const real = known ?? played[0];
	const last = real ?? others[0];
	if (!last) return { swapped: !!next?.swapped, teamOrder: [!!next?.teamOrder?.[0], !!next?.teamOrder?.[1]] };
	const then = sidesOf(last), before = real ? last.sides : next;
	const samePorts = !!real && now.flat().every((p) => then.flat().some((q) => port(q) === port(p)));
	const stay = known
		? stays(now, then, person)
		: samePorts
			? stays(now, then, port)
			: (stays(now, then, character) ?? (real ? stays(now, then, port) : undefined));
	// `then` has Player 1 in front, `now` the lower port.
	const swapped = stay === undefined ? !!before?.swapped : !stay;
	const order = swapped ? [...now].reverse() : now;
	const teamOrder = [0, 1].map((i) => {
		const first = then[i]?.[0];
		const at = real && first && person(first) ? (order[i] ?? []).findIndex((p) => person(p) === person(first)) : -1;
		return at < 0 ? !!before?.teamOrder?.[i] : at > 0;
	});
	return { swapped, teamOrder: teamOrder as [boolean, boolean] };
}

/** Raw replays, and lists from before every game knew its sides: worked out one after the other. */
export const withSides = <G extends Game>(games: G[]): G[] =>
	games.reduce((done: G[], game) => [...done, !game || game.sides ? game : { ...game, sides: decideSides(game.settings, done.filter((g) => g)) }], []);

/** The people changed sides: what the host said by name goes with them (games added by hand, results they set). */
export const turnNamed = (games: GameStats[]): GameStats[] =>
	games.map((game) => ({ ...game, sides: game.isMock ? turned(game.sides) : game.sides, resultOverride: game.resultOverride?.quit ? game.resultOverride : otherWinner(game.resultOverride) }));

export const otherWinner = (result: GameStats['resultOverride']): GameStats['resultOverride'] =>
	result && result.winnerSlot !== null ? { ...result, winnerSlot: result.winnerSlot === 0 ? 1 : 0 } : result;

/** The score as the live game's HUD shows its players, by port: first the side that has the lowest one. `players` as they are shown: side 1, 2, 1, 2. */
export const scoreByPort = (players: { playerIndex: number }[], score: number[]): number[] => {
	const lowest = Math.min(...players.map((p) => p.playerIndex));
	return players.findIndex((p) => p.playerIndex === lowest) % 2 === 1 ? [score[1], score[0]] : score;
};
