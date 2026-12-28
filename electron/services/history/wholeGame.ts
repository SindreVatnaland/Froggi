import { SlippiGame } from '@slippi/slippi-js/node';
import type { GameStartType } from '../../../frontend/src/lib/models/types/slippiTypes';
import { nulled } from '../../../frontend/src/lib/models/types/slippiTypes';
import { Recording } from '../../../frontend/src/lib/utils/viewer/recording';

/** A whole replay as text, for the drawn viewer: its settings in the first line, then a line for each frame (viewer/recording.ts). */
export function wholeGame(file: string): string {
	const slp = new SlippiGame(file), recording = new Recording();
	const settings = nulled(slp.getSettings()) as GameStartType, frames = nulled(slp.getFrames());
	for (const frame of Object.values(frames).sort((a, b) => (a.frame ?? 0) - (b.frame ?? 0))) recording.add(frame as never);
	return recording.text({ settings });
}
