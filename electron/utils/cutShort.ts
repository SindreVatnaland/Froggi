import fs from 'fs';
import type { GameEndType } from '../../frontend/src/lib/models/types/slippiTypes';
import { isDisconnectEnding, isLrasEnding } from '../../frontend/src/lib/utils/gamePredicates';

/** Slippi plays on for 7 frames without the other one's inputs, then it stands still, and after 7 seconds it ends the game. */
const AHEAD = 7;
/** So many frames before the end still tell how it ended: the game runs on for a moment after that. */
const LAST = 15;
const FRAME = 0x37, BOOKEND = 0x3c;
const A_L_R = 0x160;

export interface ReplayTail {
	/** At the end the game waited for the other player's inputs. */
	stalled: boolean;
	/** The ports (playerIndex) that held L + R + A at the end: that is how one leaves. */
	leaving: number[];
}

/** How a replay's last frames looked. undefined = it can't be read. slippi-js gives neither of the two: it only keeps what is final. */
export function replayTail(data: Buffer): ReplayTail | undefined {
	let at = data.indexOf('raw[$U#l') + 12;
	if (at < 12 || data[at] !== 0x35) return;
	const sizes = new Map<number, number>(), end = at + 1 + data[at + 1];
	for (let i = at + 2; i + 2 < end; i += 3) sizes.set(data[i], data.readUInt16BE(i + 1));
	const ahead: number[] = [], held: { frame: number; port: number }[] = [];
	let last = -Infinity;
	for (at = end; at < data.length; at += 1 + sizes.get(data[at])!) {
		const size = sizes.get(data[at]);
		if (size === undefined || at + size >= data.length) break; // what comes behind the game, or not written yet
		if (data[at] === BOOKEND && size >= 8) {
			last = data.readInt32BE(at + 1);
			ahead.push(last - data.readInt32BE(at + 5));
		} else if (data[at] === FRAME && !data[at + 6] && (data.readUInt16BE(at + 0x31) & A_L_R) === A_L_R) held.push({ frame: data.readInt32BE(at + 1), port: data[at + 5] });
	}
	return { stalled: ahead.slice(-LAST).some((frames) => frames >= AHEAD), leaving: [...new Set(held.filter(({ frame }) => frame > last - LAST).map(({ port }) => port))] };
}

export const readTail = async (file: string | null | undefined) => (file ? replayTail(await fs.promises.readFile(file)) : undefined);

/**
 * Who ended an online game? Slippi tells no lost connection: it writes that the player at the recording computer left, whoever
 * was gone. So this is sure: somebody else than the recorder left, or L + R + A were held. Without that the recorder left, or the
 * other one's game was closed ('unclear'). `recorder` = the port at the computer that wrote the replay (undefined = nobody knows:
 * then only held buttons are sure).
 */
export function howItEnded(end: GameEndType, tail: ReplayTail | undefined, recorder: number | undefined): 'left' | 'lost' | 'unclear' | undefined {
	if (isDisconnectEnding(end)) return 'lost';
	if (!isLrasEnding(end)) return;
	const who = end.lrasInitiatorIndex!;
	if (recorder !== undefined && who !== recorder) return 'left';
	if (tail?.stalled) return 'lost';
	return tail?.leaving.includes(who) ? 'left' : 'unclear';
}
