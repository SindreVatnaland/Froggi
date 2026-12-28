import fs from 'fs';
import os from 'os';
import path from 'path';
import { addToApps, isInApps } from '../../electron/utils/linuxApp';

/** Froggi among the person's apps on Linux: the AppImage moves, and an entry with the icon starts it. */
describe('Froggi among the apps on Linux', () => {
	const before = process.env.XDG_DATA_HOME, started = process.env.APPIMAGE;
	let home: string, app: string, downloaded: string;
	const entries = () => path.join(home, '.local/share/applications');
	const add = (file: string) => addToApps(file, Buffer.from('a picture'), 'froggi');

	beforeEach(() => {
		home = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'froggi apps ')));
		jest.spyOn(os, 'homedir').mockReturnValue(home); // $HOME isn't enough: jest's process.env is a copy, and the real home would be written to
		delete process.env.XDG_DATA_HOME;
		app = path.join(home, 'Applications/Froggi.AppImage');
		downloaded = path.join(home, 'Froggi-2.0.0-beta.110-linux-x86_64.AppImage');
		fs.writeFileSync(downloaded, 'the app');
	});
	afterEach(() => {
		jest.restoreAllMocks();
		if (before !== undefined) process.env.XDG_DATA_HOME = before;
		if (started === undefined) delete process.env.APPIMAGE;
		fs.rmSync(home, { recursive: true, force: true });
	});

	it('moves to a name without a version, with an entry that starts it', async () => {
		expect(isInApps(downloaded)).toBe(false);
		expect(await add(downloaded)).toBe(app);
		expect([fs.readFileSync(app, 'utf8'), fs.existsSync(downloaded), isInApps(app), process.env.APPIMAGE]).toEqual(['the app', false, true, app]);

		const entry = fs.readFileSync(path.join(entries(), 'froggi.desktop'), 'utf8').split('\n'), icon = path.join(home, '.local/share/icons/hicolor/512x512/apps/froggi.png');
		expect(entry[0]).toBe('[Desktop Entry]');
		expect(entry).toEqual(expect.arrayContaining([`Exec="${app}" %U`, `TryExec=${app}`, `Icon=${icon}`, 'StartupWMClass=froggi']));
		expect(fs.readFileSync(icon, 'utf8')).toBe('a picture');

		await addToApps(app, Buffer.from('a picture'), 'froggi', '--no-sandbox ');
		expect(fs.readFileSync(path.join(entries(), 'froggi.desktop'), 'utf8')).toContain(`Exec="${app}" --no-sandbox %U\n`);
	});

	it('a newer one takes the place of the old one, and one that is there already stays', async () => {
		await add(downloaded);
		fs.writeFileSync(downloaded, 'a newer one');
		expect(isInApps(downloaded)).toBe(false); // so Froggi asks
		await add(downloaded);
		expect(fs.readFileSync(app, 'utf8')).toBe('a newer one');

		fs.rmSync(path.join(entries(), 'froggi.desktop'));
		expect(await add(app)).toBe(app);
		expect([fs.readFileSync(app, 'utf8'), isInApps(app)]).toEqual(['a newer one', true]);
	});

	it('comes from another disk too', async () => {
		jest.spyOn(fs.promises, 'rename').mockRejectedValueOnce(Object.assign(new Error('cross-device link'), { code: 'EXDEV' }));
		await add(downloaded);
		expect([fs.readFileSync(app, 'utf8'), fs.existsSync(downloaded), fs.readdirSync(path.dirname(app))]).toEqual(['the app', false, ['Froggi.AppImage']]);
	});

	it('a card that can only be read keeps its file, and Froggi is among the apps', async () => {
		jest.spyOn(fs.promises, 'rename').mockRejectedValueOnce(Object.assign(new Error('cross-device link'), { code: 'EXDEV' }));
		jest.spyOn(fs.promises, 'rm').mockRejectedValueOnce(Object.assign(new Error('read-only'), { code: 'EROFS' }));
		expect(await add(downloaded)).toBe(app);
		expect([fs.existsSync(downloaded), isInApps(app)]).toEqual([true, true]);
	});

	it('leaves everything as it is when that fails', async () => {
		process.env.APPIMAGE = downloaded;
		jest.spyOn(fs.promises, 'rename').mockRejectedValueOnce(Object.assign(new Error('not allowed'), { code: 'EACCES' }));
		await expect(add(downloaded)).rejects.toThrow('not allowed');
		expect([fs.readFileSync(downloaded, 'utf8'), fs.readdirSync(entries()), process.env.APPIMAGE]).toEqual(['the app', [], downloaded]);

		fs.mkdirSync(path.join(entries(), 'froggi.desktop')); // the entry can't be written
		await expect(add(downloaded)).rejects.toThrow();
		expect([fs.existsSync(downloaded), fs.existsSync(app)]).toEqual([true, false]);
	});

	it('~/Applications may be a link to another disk', async () => {
		fs.mkdirSync(path.join(home, 'card'));
		fs.symlinkSync(path.join(home, 'card'), path.join(home, 'Applications'), 'dir');
		const there = path.join(home, 'card/Froggi.AppImage');
		expect(await add(downloaded)).toBe(there); // what $APPIMAGE says at the next start
		expect(isInApps(there)).toBe(true);
	});

	it('knows an entry that another program made for this file', () => {
		fs.mkdirSync(entries(), { recursive: true });
		fs.writeFileSync(path.join(entries(), 'appimagekit_1-Froggi.desktop'), `[Desktop Entry]\nExec=${downloaded} %U\n`);
		fs.symlinkSync(path.join(home, 'gone'), path.join(entries(), 'a-dead-link.desktop'));
		expect([isInApps(downloaded), isInApps(app)]).toEqual([true, false]);
	});
});
