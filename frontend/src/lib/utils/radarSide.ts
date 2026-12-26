import type { FrameEntryType, PreFrameUpdateType } from '../models/types/slippiTypes';
import { isOffStage } from './gamePredicates';

export type RadarSide = 'left' | 'right';

/** Left or right of the stage's middle: Melee's stages are centered on x = 0. */
export const sideOfCenter = (pre: PreFrameUpdateType | undefined): RadarSide | undefined => (!pre?.positionX ? undefined : pre.positionX < 0 ? 'left' : 'right');

/**
 * Ultimate-style radar corner: it appears on the side the FIRST fighter went off stage and stays
 * there while anyone is still off stage (it never jumps, and only one radar shows). Returns null when
 * everyone is back on stage. `players` = per player: off stage? and which side of the stage centre.
 */
export function nextRadarSide(
	previous: RadarSide | null,
	players: { offStage: boolean; side: RadarSide | undefined }[],
): RadarSide | null {
	const off = players.filter((p) => p.offStage);
	if (!off.length) return null;
	if (previous) return previous;
	return off.find((p) => p.side)?.side ?? null;
}

let latch: RadarSide | null = null;
/** The corner now, for all four in doubles. One for the whole page: every radar reads the same side, so only one of "Radar Left" and "Radar Right" is true. */
export const radarSide = (gameFrame: FrameEntryType | null | undefined, players: { playerIndex: number }[], stageId: number | null | undefined) =>
	(latch = nextRadarSide(latch, [0, 1, 2, 3].map((i) => {
		const player = gameFrame?.players?.[players.at(i)?.playerIndex ?? i];
		return { offStage: isOffStage(player, stageId), side: sideOfCenter(player?.pre) };
	})));
