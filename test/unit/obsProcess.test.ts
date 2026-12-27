import fs from 'fs';
import os from 'os';
import path from 'path';
import { enableObsWebsocket, getObsWebsocketConfig, obsFolders } from '../../electron/utils/obsProcess';

const SETTINGS = 'plugin_config/obs-websocket/config.json';
const PLACES = { package: '.config/obs-studio', flatpak: '.var/app/com.obsproject.Studio/config/obs-studio', snap: 'snap/obs-studio/current/.config/obs-studio' };

/** An OBS in this home that was opened so many minutes ago. */
const install = (home: string, place: string, port: number, minutes: number, enabled = true) => {
	const folder = path.join(home, place);
	fs.mkdirSync(path.join(folder, 'plugin_config/obs-websocket'), { recursive: true });
	fs.mkdirSync(path.join(folder, 'logs'));
	fs.writeFileSync(path.join(folder, SETTINGS), JSON.stringify({ server_enabled: enabled, server_port: port, auth_required: true, server_password: 'made up' }));
	const at = new Date(Date.now() - minutes * 60000);
	fs.utimesSync(path.join(folder, 'logs'), at, at);
	return folder;
};

describe("Finding OBS's settings on Linux", () => {
	let home: string;
	const folders = (xdg?: string) => obsFolders('linux', home, xdg);
	beforeEach(() => { home = fs.mkdtempSync(path.join(os.tmpdir(), 'froggi-obs-')); });
	afterEach(() => fs.rmSync(home, { recursive: true, force: true }));

	it.each(Object.entries(PLACES))('finds OBS from a %s, and turns its server on', (_, place) => {
		const folder = install(home, place, 4460, 1, false);
		expect(getObsWebsocketConfig(folders(''))).toMatchObject({ server_enabled: false, server_port: 4460 });
		expect(enableObsWebsocket(folders(''))).toBe(true);
		expect(JSON.parse(fs.readFileSync(path.join(folder, SETTINGS), 'utf8'))).toEqual({ server_enabled: true, server_port: 4460, auth_required: true, server_password: 'made up' });
	});

	it('takes the OBS that was opened last when there are two, and leaves the other one alone', () => {
		const old = install(home, PLACES.package, 4455, 9000, false);
		install(home, PLACES.flatpak, 4456, 2, false);
		expect(getObsWebsocketConfig(folders(''))?.server_port).toBe(4456);
		enableObsWebsocket(folders(''));
		expect(JSON.parse(fs.readFileSync(path.join(old, SETTINGS), 'utf8')).server_enabled).toBe(false);
	});

	it('looks in the folder for settings that the system names', () => {
		install(home, 'my settings/obs-studio', 4470, 1);
		expect(getObsWebsocketConfig(folders(path.join(home, 'my settings')))?.server_port).toBe(4470);
	});

	it('says that nothing was found without an OBS', () => {
		expect(getObsWebsocketConfig(folders(''))).toBeUndefined();
		expect(enableObsWebsocket(folders(''))).toBe(false);
	});
});
