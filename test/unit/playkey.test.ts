import fs from 'fs';
import os from 'os';
import path from 'path';
import { findPlayKey } from '../../electron/utils/playkey';

// Who is logged in to Slippi: the launcher keeps the login with the game it starts, and the new game has another folder than the old one.
const platform = process.platform;
let home: string;
const login = (folder: string, connectCode: string, at: number) => {
	fs.mkdirSync(path.join(home, folder), { recursive: true });
	fs.writeFileSync(path.join(home, folder, 'user.json'), JSON.stringify({ connectCode }));
	fs.utimesSync(path.join(home, folder, 'user.json'), at, at);
};

beforeEach(() => {
	home = fs.mkdtempSync(path.join(os.tmpdir(), 'froggi-login-'));
	jest.spyOn(os, 'homedir').mockReturnValue(home);
	Object.defineProperty(process, 'platform', { value: 'linux' });
});
afterEach(() => {
	Object.defineProperty(process, 'platform', { value: platform });
	jest.restoreAllMocks();
	fs.rmSync(home, { recursive: true, force: true });
});

describe('the login to Slippi on Linux', () => {
	it.each(['.config/SlippiOnline/Slippi', '.config/slippi-dolphin/netplay/Slippi', '.config/slippi-dolphin/netplay-beta/Slippi'])('is found in %s', async (folder) => {
		login(folder, 'NOVA#001', 1000);
		expect((await findPlayKey()).connectCode).toBe('NOVA#001');
	});

	it('the one written last counts, and a game with a login of its own goes first', async () => {
		login('.config/SlippiOnline/Slippi', 'OLD#1', 1000);
		login('.config/slippi-dolphin/netplay/Slippi', 'NEW#1', 2000);
		login('own', 'OWN#1', 500);
		expect((await findPlayKey()).connectCode).toBe('NEW#1');
		expect((await findPlayKey(path.join(home, 'own'))).connectCode).toBe('OWN#1');
		expect((await findPlayKey(path.join(home, 'nothing'))).connectCode).toBe('NEW#1');
	});

	it('nobody is logged in: it says so', () => expect(findPlayKey()).rejects.toThrow());
});
