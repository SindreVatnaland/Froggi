import { InGameState, LiveStatsScene } from '../models/enum';
import type { ActionCountsType, FrameEntryType, GameEndType, StockType } from '../models/types/slippiTypes';
import type { CurrentPlayer, GameStartTypeExtended, GameStats, MatchStats, OverallTypeExtended, Player, RankedNetplayProfile, SessionStats } from '../models/types/slippiData';
import { sumFightStats, type FightStatsByPlayer, type LiveFightStats } from './fightStats';
import { getPlayerRank } from './playerRankHelper';
import { shownPlayers } from './sides';
import { unpack } from './viewer/recording';
import { toViewerState, type ViewerPlayerState } from './viewer/renderData';

/**
 * The sample game: what the live preview in the editor and the overlays page play. Everything about it is in this file and in the two
 * recordings (static/demo/sample-singles.txt and sample-doubles.txt, made with scripts/extract-sample-game.js). Nothing of it ever
 * goes to Froggi: the page that plays it (components/obs/overlays/sample/SampleGame.svelte) isn't connected.
 */
export type SampleFormat = 'singles' | 'doubles';
export type SampleMoment = 'start' | 'stock' | 'last' | 'end' | 'up' | 'down';
export const SAMPLE_MOMENTS: [SampleMoment, string][] = [['start', 'Start'], ['stock', 'Stock lost'], ['last', 'Last stock'], ['end', 'Game end'], ['up', 'Rank up'], ['down', 'Rank down']];
/** Where the game is: `from` seconds after the start of the round, at the time `since`. No `since`: it stands still. `scene`: only that one is shown. */
export interface SampleRun { format: SampleFormat; from: number; since?: number; scene?: LiveStatsScene }

/** The frame where the clock is at 0:00 (eight minutes). */
export const CLOCK_END = 28800;

/** Nova's ranks: as it was, after a set that was won, and after one that was lost (the same as before). */
type RankStep = 0 | 1 | 2;
interface Phase { moment: SampleMoment; scene: LiveStatsScene; seconds: number; part?: number; over?: boolean; decided?: boolean; was: RankStep; is: RankStep }
const GAME = LiveStatsScene.InGame, RANK = LiveStatsScene.RankChange;
/** One round. The seconds of a part are those of its frames. */
const PHASES: Phase[] = [
	{ moment: 'start', scene: GAME, seconds: 10, part: 0, was: 0, is: 0 },
	{ moment: 'stock', scene: GAME, seconds: 8, part: 1, was: 0, is: 0 },
	{ moment: 'last', scene: GAME, seconds: 8, part: 2, was: 0, is: 0 },
	{ moment: 'end', scene: GAME, seconds: 8, part: 3, was: 0, is: 0 },
	{ moment: 'end', scene: GAME, seconds: 2.5, over: true, was: 0, is: 0 },
	{ moment: 'end', scene: LiveStatsScene.PostGame, seconds: 6, over: true, decided: true, was: 0, is: 0 },
	{ moment: 'end', scene: LiveStatsScene.PostSet, seconds: 6, over: true, decided: true, was: 0, is: 0 },
	// As Slippi answers: the old rank, then the new one beside it, then only the new one.
	{ moment: 'up', scene: RANK, seconds: 1, over: true, decided: true, was: 0, is: 0 },
	{ moment: 'up', scene: RANK, seconds: 3, over: true, decided: true, was: 0, is: 1 },
	{ moment: 'up', scene: RANK, seconds: 4, over: true, decided: true, was: 1, is: 1 },
	{ moment: 'down', scene: RANK, seconds: 1, over: true, decided: true, was: 1, is: 1 },
	{ moment: 'down', scene: RANK, seconds: 3, over: true, decided: true, was: 1, is: 2 },
	{ moment: 'down', scene: RANK, seconds: 4, over: true, decided: true, was: 2, is: 2 },
];
export const ROUND = PHASES.reduce((sum, { seconds }) => sum + seconds, 0);

const beginOf = (is: (phase: Phase) => boolean): number | undefined => {
	const index = PHASES.findIndex(is);
	return index < 0 ? undefined : PHASES.slice(0, index).reduce((sum, { seconds }) => sum + seconds, 0);
};
/** Go to a moment. */
export const runFrom = (format: SampleFormat, moment: SampleMoment, now: number): SampleRun => ({ format, from: beginOf((phase) => phase.moment === moment)!, since: now });
/** Go to a scene. One that no game has (Waiting, Menu, Stage striking) stays. */
export const runScene = (format: SampleFormat, scene: LiveStatsScene, now: number): SampleRun => {
	const from = beginOf((phase) => phase.scene === scene);
	return from === undefined ? { format, from: 0, scene } : { format, from, since: now };
};
/** How many seconds of the round are played. */
const secondsOf = ({ from, since }: SampleRun, now: number) => (((from + (since === undefined ? 0 : (now - since) / 1000)) % ROUND) + ROUND) % ROUND;
export const pauseRun = (run: SampleRun, now: number): SampleRun => ({ ...run, from: secondsOf(run, now), since: undefined });

/** Where a run is now. */
export function phaseOf(run: SampleRun, now: number): { phase: Phase; seconds: number } {
	let seconds = run.scene ? 0 : secondsOf(run, now);
	for (const phase of PHASES) {
		if (seconds < phase.seconds) return { phase, seconds };
		seconds -= phase.seconds;
	}
	return { phase: PHASES[0], seconds: 0 };
}

/** What only overlay elements read of a player, behind what the drawing needs (utils/viewer/recording.ts). */
const EXTRA = { pre: ['buttons', 'physicalButtons', 'cStickX', 'cStickY', 'physicalLTrigger', 'physicalRTrigger'], post: ['lastHitBy', 'isAirborne', 'jumpsRemaining', 'hitlagRemaining', 'currentComboCount'] } as const;
const KEYS = [...EXTRA.pre.map((key) => ['pre', key] as const), ...EXTRA.post.map((key) => ['post', key] as const)];
/** For the script that makes the files: [port, …numbers] of each player. */
export const extra = (frame: FrameEntryType): (number | null)[][] =>
	Object.entries(frame.players).flatMap(([port, player]) => (player?.post ? [[Number(port), ...KEYS.map(([side, key]) => {
		const value = (player[side] as unknown as Record<string, unknown>)?.[key];
		return typeof value === 'number' ? Math.round(value * 1000) / 1000 : typeof value === 'boolean' ? Number(value) : null;
	})]] : []));

interface SampleFile {
	settings: GameStartTypeExtended;
	parts: [number, number][];
	/** The fight stats from a frame on, by port ("port1"). */
	fights: [number, FightStatsByPlayer][];
	overall: OverallTypeExtended[];
	actionCounts: ActionCountsType[];
	stocks: StockType[];
	match: MatchStats;
	gameEnd: GameEndType;
}

/** By port. In doubles port 1 and 2 are a team. */
const NAMES: Record<SampleFormat, string[]> = { singles: ['Nova', 'Kite'], doubles: ['Nova', 'Echo', 'Kite', 'Moss'] };
const codeOf = (name: string) => `${name.toUpperCase()}#101`;

const RATINGS: Record<string, [number, number, number]> = { Nova: [2130.4, 41, 33], Kite: [2151.7, 58, 49], Echo: [1897.2, 30, 27], Moss: [1985.6, 22, 18] };
function profile(name: string, characterId: number | null, step: RankStep = 0): RankedNetplayProfile {
	const [start, won, lost] = RATINGS[name];
	const rating = start + (step === 1 ? 18.5 : 0), wins = won + (step > 0 ? 1 : 0), losses = lost + (step > 1 ? 1 : 0), totalSets = wins + losses;
	return {
		connectCode: codeOf(name), displayName: name, userId: name, continent: 'EUROPE', continentInitials: 'EU', characters: characterId === null ? [] : [{ characterId, characterName: '', characterColorId: undefined, gameCount: totalSets * 2, gameCountPercent: 100 }],
		leaderboardPlacement: undefined, dailyGlobalPlacement: 0, dailyRegionalPlacement: 0, rating, rank: getPlayerRank(rating, null, null, totalSets), seasons: [], ratingMu: 0, ratingSigma: 0,
		totalGames: totalSets * 2, totalSets, wins, losses, winsPercent: (wins / totalSets) * 100, lossesPercent: (losses / totalSets) * 100, isMock: true, timestamp: new Date(0),
	};
}

/** What Froggi would have told the overlay. Everything but the frame stays the same object as long as it says the same. */
export interface SampleState {
	scene: LiveStatsScene;
	gameState: InGameState;
	gameSettings: GameStartTypeExtended;
	gameFrame: FrameEntryType;
	currentPlayers: Player[];
	currentPlayer: CurrentPlayer;
	gameScore: number[];
	postGame: GameStats;
	recentGames: GameStats[];
	matchStats: MatchStats;
	fightStats: LiveFightStats;
	sessionStats: SessionStats;
}
export interface SampleGame {
	at: (run: SampleRun, now: number) => SampleState;
	/** For the drawing of the game: how a player got into what they do. */
	stateOn: (playerIndex: number, frame: number) => ViewerPlayerState | undefined;
}

export function readSample(text: string, format: SampleFormat): SampleGame {
	const [first, ...lines] = text.split('\n'), file = JSON.parse(first) as SampleFile;
	const nameOf = (port: number) => NAMES[format][port];
	const settings = {
		...file.settings,
		players: file.settings.players.map((player) => ({ ...player, displayName: nameOf(player.playerIndex), connectCode: codeOf(nameOf(player.playerIndex)), nametag: null, userId: nameOf(player.playerIndex) })),
		matchInfo: { matchId: 'sample', sessionId: 'sample', gameNumber: 3, tiebreakerNumber: 0, mode: format === 'singles' ? 'ranked' : 'teams', bestOf: 3 },
		gameStartId: 'sample', gameInSet: 3,
	} as unknown as GameStartTypeExtended;

	const byFrame = new Map(lines.map((line) => [parseInt(line.slice(1, 9)), line]));
	const read = new Map<number, FrameEntryType>();
	/** Only every second one is there: the one before it. */
	const frameAt = (wanted: number): FrameEntryType | undefined => {
		const frame = byFrame.has(wanted) ? wanted : wanted - 1, line = byFrame.get(frame);
		if (!line) return undefined;
		if (read.size > 300) read.clear();
		if (!read.has(frame)) {
			const whole = unpack(line) as unknown as FrameEntryType;
			for (const [port, ...values] of (JSON.parse(line) as [number, ...(number | null)[][][]])[5] as number[][]) {
				const player = whole.players[port] as unknown as Record<'pre' | 'post', Record<string, unknown>>;
				player.pre ??= {};
				KEYS.forEach(([side, key], i) => (player[side][key] = key === 'isAirborne' ? !!values[i] : values[i]));
				player.pre.playerIndex = port;
				player.pre.percent = player.post.percent;
				player.pre.positionX = player.post.positionX;
				player.pre.positionY = player.post.positionY;
			}
			read.set(frame, whole);
		}
		return read.get(frame);
	};

	const last = frameAt(file.parts[3][1])!;
	const edgeGuard = { totalAttempts: 5, successfulAttempts: 2, unsuccessfulAttempts: 3, successfulAttemptsPercent: 40, unsuccessfulAttemptsPercent: 60 };
	const postGameStats = { overall: file.overall.map((overall) => ({ ...overall, edgeGuard })), actionCounts: file.actionCounts, stocks: file.stocks, conversions: [], combos: [] } as unknown as GameStats['postGameStats'];
	/** A game of the set: who won it is said, as the host can say it. */
	const game = (number: number, stageId: number | null, winner: 0 | 1, score: number[], timestamp: number) => ({
		settings: { ...settings, stageId, gameInSet: number, matchInfo: { ...settings.matchInfo, gameNumber: number } }, gameEnd: file.gameEnd, lastFrame: last, postGameStats, score,
		resultOverride: { winnerSlot: winner, note: '' }, isMock: false, isReplay: false, timestamp: new Date(timestamp),
	}) as unknown as GameStats;
	const before = [game(1, 31, 0, [1, 0], 0), game(2, 28, 1, [1, 1], 300_000)];
	/** Nova wins the last game, and so the set. Where the rank goes down it was Kite. */
	const won = game(3, settings.stageId, 0, [2, 1], 600_000), lost = { ...won, resultOverride: { winnerSlot: 1 as const, note: '' }, score: [1, 2] };
	const sets = { before, won: [...before, won], lost: [...before, lost] };

	const keyed = (stats: FightStatsByPlayer): FightStatsByPlayer => Object.fromEntries(settings.players.map((player) => [player.connectCode!, sumFightStats([stats[`port${player.playerIndex + 1}`]])]));
	const whole = keyed(file.fights.at(-1)![1]);
	const fights = file.fights.map(([frame, stats]): [number, LiveFightStats] => {
		const now = keyed(stats);
		return [frame, { game: now, match: Object.fromEntries(Object.entries(now).map(([key, value]) => [key, sumFightStats([value, whole[key], whole[key]])])) }];
	});
	const fightsAt = (frame: number) => (fights.filter(([from]) => from <= frame).at(-1) ?? fights[0])[1];

	const players = shownPlayers({ settings });
	const me = settings.players.find((player) => player.displayName === 'Nova')!;
	const known = (was: RankStep, is: RankStep) => {
		const current = profile('Nova', me.characterId, was), now = profile('Nova', me.characterId, is);
		const predictedRating = { win: { mu: 0, sigma: 0, ordinal: current.rating + 18.5 }, loss: { mu: 0, sigma: 0, ordinal: current.rating - 15.2 } };
		return {
			currentPlayers: players.map((player) => ({ ...player, rank: player.displayName === 'Nova' ? { current, predictedRating } : { current: profile(player.displayName!, player.characterId), predictedRating: undefined } })) as unknown as Player[],
			currentPlayer: { ...me, rank: { current, new: now, predictedRating } } as unknown as CurrentPlayer,
			sessionStats: { startRankStats: { ...profile('Nova', me.characterId), wins: 37, losses: 31, rating: 2101.3 }, currentRankStats: current, startTime: new Date(0), latestUpdate: new Date(0) } as SessionStats,
		};
	};
	const ranks: Record<string, ReturnType<typeof known>> = {};
	const ties = [1, 1], wins = [2, 1], losses = [1, 2];

	return {
		at: (run, now) => {
			const { phase, seconds } = phaseOf(run, now);
			const [from, to] = file.parts[phase.part ?? 3];
			const frame = phase.part === undefined ? to : Math.min(to, from + Math.floor(seconds * 60));
			const down = phase.moment === 'down';
			return {
				scene: run.scene ?? phase.scene,
				gameState: run.scene ? InGameState.Inactive : phase.over ? InGameState.End : InGameState.Running,
				gameSettings: settings,
				gameFrame: frameAt(frame) ?? last,
				...(ranks[`${phase.was}${phase.is}`] ??= known(phase.was, phase.is)),
				gameScore: !phase.decided ? ties : down ? losses : wins,
				postGame: down ? lost : phase.decided ? won : before[1],
				recentGames: !phase.decided ? sets.before : down ? sets.lost : sets.won,
				matchStats: file.match,
				fightStats: fightsAt(frame),
			};
		},
		stateOn: (playerIndex, frame) => {
			const player = frameAt(frame)?.players[playerIndex];
			return player?.post ? toViewerState(player.post, player.pre ?? undefined, frame) : undefined;
		},
	};
}
