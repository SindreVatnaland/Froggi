import fs from 'fs';
import path from 'path';

/** start.json, beside the settings: how the last starts of Froggi went. */
export interface StartNotes {
	/** The version that was opening, and hasn't said yet that it is open. */
	opening?: string;
	/** The last version that opened on this computer. */
	opened?: string;
	/** Versions that didn't open when they were last tried. They aren't offered again. */
	broken: string[];
}

const isVersion = (value: unknown): value is string => typeof value === 'string' && /^\d+\.\d+\.\d+/.test(value);

/** A damaged file is the same as none: nothing is known. */
export function readNotes(folder: string): StartNotes {
	try {
		const { opening, opened, broken } = JSON.parse(fs.readFileSync(path.join(folder, 'start.json'), 'utf8'));
		return { opening: isVersion(opening) ? opening : undefined, opened: isVersion(opened) ? opened : undefined, broken: Array.isArray(broken) ? broken.filter(isVersion) : [] };
	} catch {
		return { broken: [] };
	}
}

export function writeNotes(folder: string, change: Partial<StartNotes>): void {
	const file = path.join(folder, 'start.json'), text = JSON.stringify({ ...readNotes(folder), ...change });
	fs.mkdirSync(folder, { recursive: true });
	fs.writeFileSync(`${file}.new`, text);
	try {
		fs.renameSync(`${file}.new`, file);
	} catch {
		fs.writeFileSync(file, text); // Windows: a virus scanner can hold a new file for a moment
	}
}

/** Whether this person gets betas: the switch in the settings. When those can't be read, whoever has a beta does. */
export function wantsBetas(folder: string, version: string): boolean {
	try {
		return Boolean(JSON.parse(fs.readFileSync(path.join(folder, 'config.json'), 'utf8'))?.settings?.froggi?.betaOptIn);
	} catch (err) {
		return (err as NodeJS.ErrnoException).code !== 'ENOENT' && version.includes('-');
	}
}

/** Now, on this computer's clock, for the name of a file: 2026-12-27-14-05-30 */
export const stamp = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 19).replace(/[T:]/g, '-');

/** Damaged settings are put aside, never deleted, so that Froggi can start with new ones. Returns the name they have now. */
export function putAsideBrokenSettings(folder: string): string | null {
	const file = path.join(folder, 'config.json');
	let text: string;
	try {
		text = fs.readFileSync(file, 'utf8');
	} catch {
		return null; // none yet, or only not readable right now: those are still good
	}
	try {
		JSON.parse(text);
		return null;
	} catch {
		const name = `config.broken-${stamp()}.json`;
		fs.renameSync(file, path.join(folder, name));
		return name;
	}
}

/** The settings and databases as they are now, with what SQLite keeps beside them. All of it, or it throws and leaves nothing. */
export async function copyData(folders: string[], to: string): Promise<void> {
	const { copyFile, mkdir, readdir, rm, stat } = fs.promises;
	try {
		// Mostly one folder with two spellings (Froggi, froggi).
		for (const folder of new Set(folders.filter((f) => fs.existsSync(f)).map((f) => fs.realpathSync.native(f)))) {
			const into = path.join(to, path.basename(folder));
			await mkdir(into, { recursive: true });
			for (const name of await readdir(folder)) {
				if (!/^(config\.json|.+\.sqlite(-\w+)?)$/.test(name)) continue;
				await copyFile(path.join(folder, name), path.join(into, name), fs.constants.COPYFILE_FICLONE);
				const [here, there] = await Promise.all([stat(path.join(folder, name)), stat(path.join(into, name))]);
				if (here.size !== there.size) throw new Error(`${name} was not copied completely`);
			}
		}
	} catch (err) {
		await rm(to, { recursive: true, force: true }).catch(() => {});
		throw err;
	}
}
