import type { StageStatus, StrikeState } from '../models/types/stageStriking';
import { VisibilityOption } from '../models/types/animationOption';

/** A set is being played: it has begun and nobody has won it yet. */
export const isPlayed = (state: Partial<StrikeState> | null | undefined): boolean => !!state?.phase && state.phase !== 'lobby' && state.phase !== 'setComplete';

/**
 * Display state of one stage (Melee ruleset):
 *  - picked  — the stage this game is played on
 *  - struck  — struck in game 1, or banned by the previous winner for this game
 *  - dsr     — the player picking may not choose it (they already won on it); shown while a stage is
 *              being banned/picked for game 2+
 *  - locked  — not usable right now: a counterpick during game 1, or not in this ruleset at all
 *  - available
 */
export function stageStatus(state: StrikeState | undefined, stageId: number): StageStatus {
	if (!state) return 'available';
	const legal = [...(state.starters ?? []), ...(state.counterpicks ?? [])];
	if (!legal.includes(stageId)) return 'locked';
	if (state.finalStageId === stageId && state.phase !== 'stageBan' && state.phase !== 'stagePick') return 'picked';

	const firstGame = (state.gameNum ?? 1) === 1 && !state.lastWinner;
	if (firstGame) {
		if (!state.starters.includes(stageId)) return 'locked';
		return state.strikes?.includes(stageId) ? 'struck' : 'available';
	}

	if (state.bans?.includes(stageId) || (state.phase === 'stageBan' && state.strikes?.includes(stageId))) return 'struck';
	const picker: 1 | 2 | null = state.lastWinner ? (state.lastWinner === 1 ? 2 : 1) : null;
	const choosing = state.phase === 'stageBan' || state.phase === 'stagePick';
	if (choosing && picker && state.dsrStages?.[picker === 1 ? 'p1' : 'p2']?.includes(stageId)) return 'dsr';
	return 'available';
}

/** The legal-stage set shown by stage-striking overlays, with their per-state visibility conditions. */
export const STRIKE_STAGES: { stageId: number; name: string; conditions: Record<StageStatus, VisibilityOption> }[] = [
	{ stageId: 2, name: 'Fountain of Dreams', conditions: { available: VisibilityOption.StrikeFoDAvailable, locked: VisibilityOption.StrikeFoDLocked, struck: VisibilityOption.StrikeFoDStruckState, dsr: VisibilityOption.StrikeFoDDsr, picked: VisibilityOption.StrikeFoDPicked } },
	{ stageId: 31, name: 'Battlefield', conditions: { available: VisibilityOption.StrikeBFAvailable, locked: VisibilityOption.StrikeBFLocked, struck: VisibilityOption.StrikeBFStruckState, dsr: VisibilityOption.StrikeBFDsr, picked: VisibilityOption.StrikeBFPicked } },
	{ stageId: 32, name: 'Final Destination', conditions: { available: VisibilityOption.StrikeFDAvailable, locked: VisibilityOption.StrikeFDLocked, struck: VisibilityOption.StrikeFDStruckState, dsr: VisibilityOption.StrikeFDDsr, picked: VisibilityOption.StrikeFDPicked } },
	{ stageId: 28, name: 'Dream Land', conditions: { available: VisibilityOption.StrikeDLAvailable, locked: VisibilityOption.StrikeDLLocked, struck: VisibilityOption.StrikeDLStruckState, dsr: VisibilityOption.StrikeDLDsr, picked: VisibilityOption.StrikeDLPicked } },
	{ stageId: 8, name: 'Yoshi\'s Story', conditions: { available: VisibilityOption.StrikeYSAvailable, locked: VisibilityOption.StrikeYSLocked, struck: VisibilityOption.StrikeYSStruckState, dsr: VisibilityOption.StrikeYSDsr, picked: VisibilityOption.StrikeYSPicked } },
	{ stageId: 3, name: 'Pokémon Stadium', conditions: { available: VisibilityOption.StrikePSAvailable, locked: VisibilityOption.StrikePSLocked, struck: VisibilityOption.StrikePSStruckState, dsr: VisibilityOption.StrikePSDsr, picked: VisibilityOption.StrikePSPicked } },
];

/** Who won the set: the one the host named when it ended early, else the one with more games. */
export const setWinnerOf = (state: StrikeState): 1 | 2 => state.setWinner ?? (state.score.p1 > state.score.p2 ? 1 : 2);

/** A finished set as its result is said: the winner's games first. null when they don't have more: the other one gave up, or never came. */
export const finalScore = (state: StrikeState): [number, number] | null => {
	const { p1, p2 } = state.score;
	const [won, lost] = setWinnerOf(state) === 1 ? [p1, p2] : [p2, p1];
	return won > lost ? [won, lost] : null;
};

/** Has this side won the set? The Dashboard says it, also after a DQ or when somebody gave up. Without a set there, or with another match on stream: whoever won the last game. */
export const hasWonSet = (side: 1 | 2, state: StrikeState | undefined, wonLastGame: boolean) =>
	state?.elsewhere ? wonLastGame : state?.phase === 'setComplete' ? setWinnerOf(state) === side : !isPlayed(state) && wonLastGame;

export type StrikeAction =
	| 'waiting' | 'pickCharacter' | 'rps' | 'chooseStrikeOrder' | 'strike' | 'ban' | 'pick'
	| 'answerAgreement' | 'play' | 'done';

/** Who must act now and what they must do (null player = both, or nobody). */
export function strikeTurn(state: StrikeState | undefined): { player: 1 | 2 | null; action: StrikeAction } {
	switch (state?.phase) {
		case 'charSelect': return { player: null, action: 'pickCharacter' };
		case 'rps': return { player: null, action: 'rps' };
		case 'rpsResult': return { player: state.rps.winner, action: 'chooseStrikeOrder' };
		case 'striking': return { player: state.currentStriker, action: 'strike' };
		case 'stageBan': return { player: state.currentStriker, action: 'ban' };
		case 'stagePick':
			return state.agreement
				? { player: state.agreement.requestedBy === 1 ? 2 : 1, action: 'answerAgreement' }
				: { player: state.currentStriker, action: 'pick' };
		case 'charLock':
		case 'charPick': return { player: state.currentStriker, action: 'pickCharacter' };
		case 'playing': return { player: null, action: 'play' };
		case 'setComplete': return { player: null, action: 'done' };
		default: return { player: null, action: 'waiting' };
	}
}

/** Who still has to act in this step. Both while they choose at the same time, until one of them has. */
export function mustAct(state: StrikeState): (1 | 2)[] {
	const chosen = state.phase === 'charSelect' ? state.characters : state.phase === 'rps' ? state.rps : null;
	if (chosen) return ([1, 2] as const).filter((player) => chosen[player === 1 ? 'p1' : 'p2'] === null);
	const { player } = strikeTurn(state);
	return player ? [player] : [];
}

/** Hands in rock, paper, scissors that came since `before` and have to be seen, whatever the players do next: a draw (they pick again at once, so both are put back here), and after one the hands that decide. */
export function handsShown(before: StrikeState | undefined, now: StrikeState | undefined): StrikeState | null {
	const draws = now?.rps?.draws ?? [], hand = draws.at(-1);
	if (!now || !before || !hand) return null;
	if (now.phase === 'rps' && draws.length > (before.rps?.draws?.length ?? 0)) return { ...now, rps: { ...now.rps, p1: hand, p2: hand } };
	return now.phase === 'rpsResult' && !before.rps?.winner ? now : null;
}

/** What stands still until the host does something, the most urgent first: `order` = who strikes first, when the winner can't say it. */
export function strikeWaits(state: StrikeState | undefined, seconds: number | null): 'paused' | 'agreement' | 'order' | 'time' | null {
	if (!state || !isPlayed(state)) return null;
	if (state.paused) return 'paused';
	if (state.agreement) return 'agreement';
	const winner = state.phase === 'rpsResult' && state.rps.winner;
	if (winner && (seconds === 0 || !state.connectedPlayers.includes(winner))) return 'order';
	return seconds === 0 ? 'time' : null;
}

/** Stages the player whose turn it is still has to strike or ban. null = nobody does now. */
export function bansLeft(state: StrikeState | undefined): number | null {
	if (state?.phase === 'stageBan') return 1;
	if (state?.phase !== 'striking') return null;
	const share = state.strikeOrder.slice(0, state.strikeOrderIndex + 1).reduce((n, [, count]) => n + count, 0);
	return Math.max(0, share - state.strikes.length);
}

/** Milliseconds left of this step. null = all of it, or no timer. */
export const timeLeftOf = ({ deadline, timeLeft }: Pick<StrikeState, 'deadline' | 'timeLeft'>): number | null =>
	deadline == null ? (timeLeft ?? null) : Math.max(0, deadline - Date.now());

/** The countdown as every page shows it: 1:30, 59, 0. */
export const timerText = (seconds: number): string =>
	seconds < 60 ? String(seconds) : `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

export type TimelineStep = {
	kind: 'strike' | 'ban' | 'pick' | 'final';
	/** Who strikes/bans/picks (null = the stage that's left over in game 1). */
	player: 1 | 2 | null;
	/** The stage, once chosen. */
	stageId: number | null;
	/** The step being decided right now. */
	current: boolean;
};

/**
 * The stage-choosing steps of the current game in order, for a progress-bar timeline:
 * game 1 = the 1-2-1 strikes then the stage that's left; game 2+ = the winner's ban (none in Bo5)
 * then the loser's pick. Empty before game 1's strike order is chosen.
 */
export function strikeTimeline(state: StrikeState | undefined): TimelineStep[] {
	if (!state) return [];
	const steps: Omit<TimelineStep, 'current'>[] = [];
	const firstGame = (state.gameNum ?? 1) === 1 && !state.lastWinner;
	if (firstGame) {
		if (!state.strikeOrder?.length || ['charSelect', 'rps', 'rpsResult', 'lobby'].includes(state.phase)) return [];
		let i = 0;
		for (const [player, count] of state.strikeOrder) {
			for (let k = 0; k < count; k++) steps.push({ kind: 'strike', player, stageId: state.strikes?.[i++] ?? null });
		}
		steps.push({ kind: 'final', player: null, stageId: state.phase === 'striking' ? null : state.finalStageId });
	} else {
		if (!['stageBan', 'stagePick', 'charLock', 'charPick', 'playing'].includes(state.phase) || !state.lastWinner) return [];
		const winner = state.lastWinner;
		const loser: 1 | 2 = winner === 1 ? 2 : 1;
		const banning = state.phase === 'stageBan';
		const bans = banning ? (state.strikes ?? []) : (state.bans ?? []);
		const banCount = state.bestOf === 5 ? 0 : 1;
		for (let k = 0; k < banCount; k++) steps.push({ kind: 'ban', player: winner, stageId: bans[k] ?? null });
		steps.push({ kind: 'pick', player: loser, stageId: banning || state.phase === 'stagePick' ? null : state.finalStageId });
	}
	const deciding = ['striking', 'stageBan', 'stagePick'].includes(state.phase);
	const next = deciding ? steps.findIndex((s) => s.stageId === null) : -1;
	return steps.map((s, i) => ({ ...s, current: i === next }));
}
