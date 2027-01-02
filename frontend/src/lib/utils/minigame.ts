import type { BingoSession } from '../models/types/bingo';
import type { IronManSession } from '../models/types/ironman';
import type { Minigame, MinigameBestOf, MinigameMatch } from '../models/types/minigame';
import type { Scene } from '../models/types/overlay';
import type { GameStartTypeExtended, Player } from '../models/types/slippiData';
import { CustomElement } from '../models/constants/customElement';
import { fullestLine, isMine, isTheirs } from './bingoWinCondition';
import { rosterProgress } from './ironmanElements';
import { setWinChance } from './winProbability';

export const MATCH_LENGTHS: MinigameBestOf[] = [1, 3, 5];

/** Milliseconds a full line stands on stream before the tiles leave: everybody sees why it is Bingo. */
export const LINE_STANDS = 1600;

/** Bingo and Iron Man count Slippi's unranked games only, for two at one computer (`local`) the offline ones (and what a developer simulates). */
export const countsForMinigame = (settings: GameStartTypeExtended | null | undefined, local = false): boolean =>
	!!settings?.isSimulated || (settings?.matchInfo?.mode === (local ? 'local' : 'unranked') && !settings.isReplay && !settings.isBroadcast);

export const newMatch = (bestOf: MinigameBestOf | undefined, id: string): MinigameMatch => ({ id, roundId: id, bestOf: bestOf ?? 1, score: [0, 0], roundWinner: null, winner: null });

export const nextRound = (match: MinigameMatch, roundId: string): MinigameMatch => ({ ...match, roundId, roundWinner: null });

/** The round is over: its winner gets a point, a draw gives none. */
export function roundWon(match: MinigameMatch, roundWinner: NonNullable<MinigameMatch['roundWinner']>): MinigameMatch {
	const score: [number, number] = [match.score[0] + Number(roundWinner === 'local'), match.score[1] + Number(roundWinner === 'opponent')];
	const needed = Math.ceil(match.bestOf / 2);
	return { ...match, score, roundWinner, winner: score[0] >= needed ? 'local' : score[1] >= needed ? 'opponent' : null };
}

/** The first round is 1. One that was a draw keeps its number. */
export const roundNumber = ({ score, roundWinner }: MinigameMatch): number => score[0] + score[1] + (roundWinner && roundWinner !== 'draw' ? 0 : 1);

const OTHER = { local: 'opponent', opponent: 'local', draw: 'draw' } as const;

/** The match as the friend sees it. */
export const flippedMatch = (match: MinigameMatch): MinigameMatch => ({
	...match,
	score: [match.score[1], match.score[0]],
	roundWinner: match.roundWinner && OTHER[match.roundWinner],
	winner: match.winner && (OTHER[match.winner] as 'local' | 'opponent'),
});

/** A match from the other Froggi: checked, because it comes from outside. */
export const isMatch = (match: MinigameMatch | null | undefined): match is MinigameMatch =>
	[match?.id, match?.roundId].every((id) => typeof id === 'string' && id.length <= 40) && MATCH_LENGTHS.includes(match!.bestOf)
	&& Array.isArray(match!.score) && match!.score.length === 2 && match!.score.every((rounds) => Number.isInteger(rounds) && rounds >= 0 && rounds <= 3)
	&& [null, 'local', 'opponent', 'draw'].includes(match!.roundWinner) && [null, 'local', 'opponent'].includes(match!.winner);

/** The game that runs, in the same words for Bingo and Iron Man. */
export function minigameOf(bingo: BingoSession | null | undefined, ironMan: IronManSession | null | undefined): Omit<Minigame, 'onStream'> | null {
	const session = bingo ?? ironMan;
	if (!session) return null;
	const alone = session.role === 'solo', isWaiting = !bingo && !ironMan!.opponentRoster; // Iron Man: one has started, the other one still chooses
	const common = { names: [session.localName, alone ? null : session.opponentName || 'Opponent'] as Minigame['names'], match: (!isWaiting && session.match) || null };
	if (bingo) {
		const { tiles, size } = bingo.board;
		// One line wins: 0 of 1 until it is over says nothing, so the tiles of the fullest one count.
		if (bingo.settings.winCondition === 1) return { game: 'bingo', ...common, progress: { mine: fullestLine(tiles, size, isMine), theirs: alone ? null : fullestLine(tiles, size, isTheirs), goal: size, unit: 'tiles' } };
		const { localScore = 0, oppScore = 0, scoreTarget = 0, scoreUnit = 'lines' } = bingo.winState ?? {};
		return { game: 'bingo', ...common, progress: { mine: localScore, theirs: alone ? null : oppScore ?? 0, goal: scoreTarget, unit: scoreUnit } };
	}
	const { settings, localRoster, opponentRoster } = ironMan!;
	const done = [localRoster, opponentRoster].map((roster) => rosterProgress(roster, settings.variant));
	// Standard is a crew battle: whoever takes out all characters of the other one wins.
	const [mine, theirs] = settings.variant === 'standard' && !alone ? done.reverse() : done;
	return { game: 'ironman', ...common, progress: { mine, theirs: alone ? null : theirs, goal: localRoster.slots.length, unit: 'characters' } };
}

/** Under "Bingo!" on stream: who has it. Both of us, when our last tiles came in the same moment. */
export function bingoWinner({ winState, localName, opponentName }: BingoSession): string {
	const friend = opponentName ?? 'Opponent';
	if (winState?.localWinner && winState.oppWinner) return `${localName} and ${friend}`;
	return !winState?.localWinner ? `${friend} wins` : localName === 'You' ? 'You win' : `${localName} wins`;
}

/** Chances to win the match, [mine, my friend's], 0 to 1: by the rounds, and by how far each is in this one. */
export function matchChances({ progress, match }: Pick<Minigame, 'progress'> & { match: MinigameMatch }): [number, number] {
	const round = match.roundWinner ? 0.5 : setWinChance(0.5, [progress.mine, progress.theirs ?? 0], progress.goal * 2 - 1); // over: the next one starts even
	const mine = setWinChance(round, match.score, match.bestOf);
	return [mine, 1 - mine];
}

const MINIGAME_ELEMENTS = /^(Bingo|IronMan|Minigame)/;
const SET_ELEMENTS = /^((CurrentSetGameRecent|Match)Player[12]Score|MatchBestOf|WinChanceSetPlayer[12])$/;
const SET_CONDITIONS = /^Player [12] (Score \d|Won The Set)$/;
const GAME_ELEMENTS = /^InGamePlayer[12](Percent|Stocks|Combo|Controller)/;
const GAME_CONDITIONS = /^Player [12] (Alive|Stock|Combo|Entering|Off Stage|Left|Right)/;
const SET_STATS = /^(PostGameMatch|LiveMatch)/;
const FRIEND_STATS = /^(PostGame|Live)(Player|Team)2/;

const elementsOf = (scene: Scene | null | undefined) => scene?.layers?.flatMap((layer) => layer.items) ?? [];

/** Has an overlay's scene a Bingo board, a roster or anything else of the two games? */
export const showsMinigame = (scene: Scene | null | undefined): boolean => elementsOf(scene).some((item) => MINIGAME_ELEMENTS.test(CustomElement[item.elementId] ?? ''));

/** Is an overlay's scene about the set (its score, its best of, or the Bingo board and the rosters), and does it show how the
 *  two in the running game stand? */
export function sceneShows(scene: Scene | null | undefined): { set: boolean; game: boolean } {
	const items = elementsOf(scene);
	const names = items.map((item) => CustomElement[item.elementId] ?? '');
	const conditions = items.flatMap((item) => item.data?.visibility?.selectedOptions ?? []).flatMap((option) => Object.entries(option)).filter(([, chosen]) => chosen);
	return {
		set: showsMinigame(scene) || names.some((name) => SET_ELEMENTS.test(name)) || conditions.some(([name]) => SET_CONDITIONS.test(name)),
		game: names.some((name) => GAME_ELEMENTS.test(name)) || conditions.some(([name]) => GAME_CONDITIONS.test(name)),
	};
}

/** Player 1 and 2 of a match: me and my friend, each with the character of their own game. A friend who is not in my game has no port here. */
export const matchPlayers = (names: Minigame['names'], me: Player | undefined, friend: Partial<Player> | undefined): Player[] =>
	[{ ...me, displayName: names[0] }, { playerIndex: -1, ...friend, displayName: names[1] }] as Player[];

/** In a match the stats of a whole set would be of my games against strangers, and of my friend's games nothing is known here. */
export function hasNoStats(elementId: CustomElement, players: Player[]): boolean {
	const name = CustomElement[elementId] ?? '';
	return SET_STATS.test(name) || (FRIEND_STATS.test(name) && players[1]?.playerIndex === -1);
}
