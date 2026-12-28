import fs from 'fs';
import os from 'os';
import path from 'path';

/**
 * Linux: Froggi is one file, the AppImage, and nothing puts it among the person's apps. When they say yes, it moves to ~/Applications and gets
 * an entry with its icon. Its new name has no version in it: electron-updater then keeps the name, and the entry stays right after an update.
 */
const data = () => process.env.XDG_DATA_HOME || path.join(os.homedir(), '.local/share');
const entries = () => path.join(data(), 'applications');

/** Whether an entry among the apps starts this very file, also one that AppImageLauncher or Gear Lever made. */
export function isInApps(file: string): boolean {
	const starts = (name: string) => {
		try {
			return name.endsWith('.desktop') && fs.readFileSync(path.join(entries(), name), 'utf8').includes(file);
		} catch {
			return false; // a dead link, or somebody else's file: the others still count
		}
	};
	return fs.existsSync(entries()) && fs.readdirSync(entries()).some(starts);
}

/**
 * Puts it there and says so in $APPIMAGE, where the updater looks. All that can go wrong comes before the file moves: then it is where it was.
 * `name` = app.getName(): the desktop finds the entry of an open window by it. `flags`: what Froggi needs to start here.
 */
export async function addToApps(file: string, icon: Buffer, name: string, flags = ''): Promise<string> {
	const picture = path.join(data(), 'icons/hicolor/512x512/apps', `${name}.png`), entry = path.join(entries(), `${name}.desktop`), folder = path.join(os.homedir(), 'Applications');
	for (const made of [folder, path.dirname(picture), entries()]) fs.mkdirSync(made, { recursive: true });
	const app = path.join(fs.realpathSync(folder), 'Froggi.AppImage'); // the real path, as in $APPIMAGE
	if (/["`$\\%\n]/.test(app + picture)) throw new Error(`An entry can't hold this folder's name: ${app}`);

	const old = isInApps(app);
	fs.writeFileSync(picture, icon);
	fs.writeFileSync(entry, `[Desktop Entry]
Type=Application
Name=Froggi
Comment=Overlays, stats and automation for Slippi
Exec="${app}" ${flags}%U
TryExec=${app}
Icon=${picture}
Terminal=false
Categories=Game;AudioVideo;
MimeType=x-scheme-handler/froggi;
StartupWMClass=${name}
`); // TryExec: whoever deletes the AppImage has no dead entry left
	try {
		if (file !== app) await move(file, app); // it is running: Linux lets go of the old name only
	} catch (err) {
		if (!old) fs.rmSync(entry, { force: true });
		throw err;
	}
	return (process.env.APPIMAGE = app);
}

async function move(from: string, to: string) {
	try {
		await fs.promises.rename(from, to);
	} catch (err) {
		if ((err as NodeJS.ErrnoException).code !== 'EXDEV') throw err;
		await fs.promises.copyFile(from, `${to}.new`); // from another disk, a memory card for example
		await fs.promises.rename(`${to}.new`, to);
		await fs.promises.rm(from, { force: true }).catch(() => {}); // a card that can only be read keeps its own
	}
}
