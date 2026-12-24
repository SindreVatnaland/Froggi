import { randomUUID } from 'crypto';
import { nativeImage, type NativeImage } from 'electron';
import { reportFile, reportPicture, type ReportFile } from '../errorReporter';
import { MOST_ATTACHED_BYTES } from '../../../frontend/src/lib/utils/reportFiles';
import type { Asker } from './mcpTokens';

/** Pictures the person was shown and that may go along with a report: exactly these, by an id nobody can guess. The last few, until Froggi closes. */
const shown = new Map<string, ReportFile & { at: number }>();
const KEPT = 12;

/** `name` tells Froggi's developer what it is. null = not a picture. */
export function keepPicture(name: string, picture: Buffer | NativeImage): (ReportFile & { id: string }) | null {
	const drawn = reportPicture(name, Buffer.isBuffer(picture) ? nativeImage.createFromBuffer(picture) : picture);
	if (!drawn) return null;
	const id = `picture-${randomUUID().slice(0, 8)}`;
	shown.set(id, { ...drawn, at: Date.now() });
	if (shown.size > KEPT) shown.delete(shown.keys().next().value!);
	return { ...drawn, id };
}

/** For the text of a tool that shows a picture anyway: how to send it along. */
export const forReport = (name: string, picture: Buffer) => {
	const kept = keepPicture(name, picture);
	return kept ? ` Its id for a bug report or feature request: ${kept.id}.` : '';
};

/** The pictures they saw (`ids`) and the files they attached (`names`) for a report, or why it can't go out like this. */
export function attachedFor({ askedAt, attached }: Asker, ids: string[] = [], names: string[] = []): ReportFile[] | { error: string } {
	const gone = ids.filter((id) => !shown.has(id));
	if (gone.length) return { error: `Nothing was sent: there is no picture ${gone.join(', ')} (any more). Make it again with show_report_picture, then ask them.` };
	const pictures = [...new Set(ids)].map((id) => shown.get(id)!);
	if (pictures.some(({ at }) => at > askedAt))
		return { error: "Nothing was sent: they haven't written anything since they saw the pictures. Show them the text as well, ask if you may send it, and wait for their yes." };
	const files = [...new Set(names)].map((name) => {
		const found = attached(name);
		return (found && reportFile(name, found.read())) || name;
	});
	const missing = files.filter((file) => typeof file === 'string');
	if (missing.length) return { error: `Nothing was sent: ${missing.join(', ')} can't go along as a file. Only a replay, an exported overlay or a text they attached to this chat can. A photo or an image: show_report_picture.` };
	if ((files as ReportFile[]).reduce((sum, { data }) => sum + data.length, 0) > MOST_ATTACHED_BYTES) return { error: 'Nothing was sent: the files are up to 10 MB together.' };
	return [...pictures, ...(files as ReportFile[])];
}
