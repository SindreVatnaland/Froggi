import { fileKind, fileProblem } from './overlayFiles';

/** What can go along with a report besides pictures, just as it is, and what an AI hears it is. */
const KINDS = new Map([['slp', 'replay'], ['froggi', 'exported overlay'], ['txt', 'text'], ['log', 'text'], ['json', 'text']]);
export const REPORT_FILES = [...KINDS.keys()].map((type) => `.${type}`);
/** Of one report, or one message from a phone: photos and files together. With the log they fit into one message to Froggi (MAX_MESSAGE) and to Discord. */
export const MOST_ATTACHED = 4;
export const MOST_ATTACHED_BYTES = 10 * 1024 * 1024;

/** How long a message of this many letters may take to get out (ms): 50 KB a second, a slow line. */
export const wayOut = (letters: number) => letters / 50;

/** "replay"; null = it doesn't go along as it is (a picture is drawn anew). */
export const reportFileKind = (name: string): string | null => KINDS.get(/\.(\w+)$/.exec(name)?.[1].toLowerCase() ?? '') ?? null;

export const sizeInWords = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);

/** Why a chat can't take this file, in words for the person; null = it can. */
export function attachProblem(name: string, bytes: number): string | null {
	if (fileKind(name)) return fileProblem(name, bytes);
	if (!reportFileKind(name)) return `"${name}" can't be used. Froggi takes images, videos, fonts, replays, exported overlays and text files.`;
	if (bytes > MOST_ATTACHED_BYTES) return `"${name}" is too big: up to 10 MB.`;
	return bytes ? null : `"${name}" is empty.`;
}
