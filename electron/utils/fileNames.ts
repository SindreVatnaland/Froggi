import fs from 'fs';
import path from 'path';

/** A name every system takes: no folders, nothing Windows forbids (a time becomes "13.05"), no dots or spaces at the ends. */
export const forFile = (name: string) =>
	name.replace(/(\d):(?=\d)/g, '$1.').replace(/[\\/:*?"<>|\x00-\x1f]+/g, ' ').replace(/\s+/g, ' ').replace(/^[. ]+|[. ]+$/g, '').replace(/^(con|prn|aux|nul|com\d|lpt\d)$/i, '$1_');

/**
 * Gives a file another name in its folder and returns where it is now. Never over another file: "Nova vs Kite 2.mp4".
 * Tries again while another program holds it. Throws when it can't, and the file stays as it was.
 */
export async function renameFile(file: string, name: string, tries = 20): Promise<string> {
	const free = path.join(path.dirname(file), name), ext = path.extname(file);
	for (let left = tries; ; left--) {
		let to = free + ext;
		for (let n = 2; fs.existsSync(to); n++) to = `${free} ${n}${ext}`;
		try {
			await fs.promises.rename(file, to);
			return to;
		} catch (err) {
			if (left <= 1 || !['EBUSY', 'EPERM', 'EACCES'].includes((err as NodeJS.ErrnoException).code ?? '')) throw err;
			await new Promise((r) => setTimeout(r, 500));
		}
	}
}
