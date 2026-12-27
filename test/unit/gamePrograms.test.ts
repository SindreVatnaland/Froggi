import child_process from 'child_process';
import { addable, chooseGame, gameRows, isNotAGame, listPrograms, listWindows, parsePrograms, parseWindows, pickProcess, portOwners, sameProgram, startedWith, whoAnswers } from '../../electron/utils/gamePrograms';
import { isAllowed } from '../../frontend/src/lib/utils/authTopics';

/** Names that a shell or PowerShell would take apart. Froggi only compares them. */
const ODD = [`Kite's Melee`, 'Melee "HD" (beta) [2]', 'Melee $(calc)', 'melee; rm -rf .', 'Melee `whoami` & more', 'Smash.*'];
const running = (...programs: string[]) => programs.map((program, i) => ({ pid: i + 1, program }));

describe('finding the game among the programs that run', () => {
	it('reads "pid program", also with spaces and odd letters in the name', () => {
		expect(parsePrograms('  12 /Applications/A B.app/Contents/MacOS/A B\n7 melee_source.exe\r\n\nnonsense\n')).toEqual([
			{ pid: 12, program: '/Applications/A B.app/Contents/MacOS/A B' },
			{ pid: 7, program: 'melee_source.exe' },
		]);
		expect(parsePrograms(ODD.map((name, i) => `${i + 1} ${name}`).join('\n'))).toEqual(running(...ODD));
	});

	it('knows Dolphin and Melee Unlocked on every system, and never the launcher', () => {
		const kind = (platform: NodeJS.Platform, program: string) => chooseGame(running('explorer.exe', program), [], undefined, platform)?.kind;
		expect(kind('win32', 'Slippi Dolphin.exe')).toBe('dolphin');
		expect(kind('win32', 'Slippi_Dolphin.exe')).toBe('dolphin');
		expect(kind('darwin', '/Users/nova/Library/Application Support/Slippi Launcher/netplay/Slippi Dolphin.app/Contents/MacOS/Slippi Dolphin')).toBe('dolphin');
		expect(kind('linux', 'AppRun.wrapped')).toBe('dolphin');
		expect(kind('win32', 'melee_source.exe')).toBe('unlocked');
		expect(kind('win32', 'melee_port.exe')).toBe('unlocked');
		expect(kind('darwin', '/Applications/MeleeUnlocked.app/Contents/MacOS/MeleeUnlocked')).toBe('unlocked');
		expect(kind('linux', 'melee_source')).toBe('unlocked');
		expect(kind('linux', 'melee_source_co')).toBe('unlocked'); // melee_source_compat, as Linux says it
		expect(kind('win32', 'MeleeUnlockedLauncher.exe')).toBeUndefined();
		expect(kind('darwin', '/Applications/MeleeUnlocked.app/Contents/MacOS/MeleeUnlockedLauncher')).toBeUndefined();
		expect(kind('linux', 'MeleeUnlocked')).toBeUndefined();
	});

	it('one at a time: whole names first, then what was added, and what was just picked before all', () => {
		const open = running('My Dolphin.exe Helper', 'melee.exe', 'melee_source.exe', 'Slippi Dolphin.exe');
		const choose = (programs: typeof open, added: string[], first?: string) => chooseGame(programs, added, first, 'win32')?.name;
		expect(choose(open, ['melee'])).toBe('Slippi Dolphin');
		expect(choose(open.slice(0, 3), ['melee'])).toBe('melee_source');
		expect(choose(open.slice(0, 2), ['melee'])).toBe('melee');
		expect(choose(open.slice(0, 1), ['melee'])).toBe('My Dolphin.exe Helper');
		expect(choose(open, ['melee'], 'melee')).toBe('melee');
		expect(choose(running('melee_tool.exe', 'xmelee.exe'), ['melee'])).toBeUndefined();
	});

	it.each(ODD)('an added game called %s is found by its whole name', (name) => {
		expect(chooseGame(running('explorer.exe', `${name}2`, name), [name], undefined, 'win32')).toEqual({ pid: 3, name, kind: 'added' });
	});

	it('the rows of Settings say what each one does', () => {
		const open = running('melee_source.exe', 'melee.exe', 'Slippi Dolphin.exe');
		const states = (...args: Parameters<typeof gameRows>) => gameRows(args[0], args[1], args[2], args[3], 'win32').map((row) => [row.label, row.state]);
		expect(states(open.slice(0, 2), ['melee', 'kite'], { pid: 1, name: 'melee_source', kind: 'unlocked' }, 'connected')).toEqual([
			['Slippi Dolphin', undefined], ['Melee Unlocked', 'connected'], ['melee', 'open'], ['kite', undefined],
		]);
		expect(states(open.slice(1), ['melee'], { pid: 2, name: 'melee', kind: 'added' }, 'noData')).toEqual([['Slippi Dolphin', 'open'], ['Melee Unlocked', undefined], ['melee', 'noData']]);
	});
});

describe('"Add a game"', () => {
	it('Windows: open windows, the likely ones first, without browsers, OBS, the system and what Froggi knows', () => {
		const windows = parseWindows(JSON.stringify([
			{ Id: 1, ProcessName: 'chrome', MainWindowTitle: 'Melee tier list', Path: 'C:\\Program Files\\Chrome\\chrome.exe' },
			{ Id: 2, ProcessName: 'obs64', MainWindowTitle: 'OBS', Path: 'C:\\obs\\obs64.exe' },
			{ Id: 3, ProcessName: 'mmc', MainWindowTitle: 'Devices', Path: 'C:\\Windows\\System32\\mmc.exe' },
			{ Id: 4, ProcessName: 'paint', MainWindowTitle: 'Frog', Path: 'D:\\paint.exe' },
			{ Id: 5, ProcessName: 'melee', MainWindowTitle: 'Super Smash Bros. Melee', Path: 'D:\\melee\\melee.exe' },
			{ Id: 6, ProcessName: 'Slippi Dolphin', MainWindowTitle: 'Slippi', Path: 'D:\\Slippi Dolphin.exe' },
			{ Id: 7, ProcessName: 'quiet', MainWindowTitle: '', Path: 'D:\\quiet.exe' },
			{ Id: 8, ProcessName: 'Froggi', MainWindowTitle: 'Froggi', Path: 'D:\\Froggi.exe' },
			{ Id: 9, ProcessName: 'mine', MainWindowTitle: 'Mine', Path: 'D:\\mine.exe' },
		]));
		expect(addable(windows, ['mine'], 'win32')).toEqual([
			{ name: 'melee', title: 'Super Smash Bros. Melee', likely: true },
			{ name: 'paint', title: 'Frog', likely: false },
		]);
		expect(parseWindows('')).toEqual([]);
		expect(parseWindows('\uFEFF[{"Id":5,"ProcessName":"Mêlée Ø"}]\r\n')[0].program).toBe('Mêlée Ø');
		expect(parseWindows('{"Id":5,"ProcessName":"melee","MainWindowTitle":null}')).toHaveLength(1); // one window is no list
	});

	it('Mac: apps by the name of the app, not their helpers or the system', () => {
		const open = running(
			'/System/Library/CoreServices/Finder.app/Contents/MacOS/Finder',
			'/Applications/Paint.app/Contents/MacOS/paint-bin',
			'/Applications/Paint.app/Contents/Frameworks/Paint Helper.app/Contents/MacOS/Paint Helper',
			'/Applications/Firefox.app/Contents/MacOS/firefox',
			'/usr/libexec/something',
			`/Users/kite/Kite's Melee`,
		);
		expect(addable(open, [], 'darwin')).toEqual([
			{ name: `Kite's Melee`, title: `Kite's Melee`, likely: true },
			{ name: 'paint-bin', title: 'Paint', likely: false },
		]);
	});

	it('Linux: the own programs outside the folders of the system, and a likely name from anywhere', () => {
		const open = [
			{ pid: 1, program: 'bash', path: '/usr/bin/bash' },
			{ pid: 2, program: 'frogger', path: '/home/kite/frogger/frogger' },
			{ pid: 3, program: 'melee.exe', path: '/usr/bin/wine64-preloader' },
			{ pid: 4, program: 'dolphin', path: '/usr/bin/dolphin' }, // the files window of KDE
			{ pid: 5, program: 'kworker', path: 'kworker' }, // not the person's: no path to read
		];
		expect(addable(open, [], 'linux').map((p) => p.name)).toEqual(['melee', 'frogger']);
	});

	it('never one of these, whatever a page or an AI asks for', () => {
		for (const name of ['chrome', 'Google Chrome', 'firefox.exe', 'obs64', 'Froggi', 'svchost.exe', 'explorer', 'Slippi Launcher', 'MeleeUnlockedLauncher.exe', '', process.execPath]) expect([name, isNotAGame(name)]).toEqual([name, true]);
		for (const name of ODD) expect(isNotAGame(name)).toBe(false);
		expect(isNotAGame('MeleeUnlocked', 'linux')).toBe(true);
	});
});

describe('the process to draw in', () => {
	const window = (pid: number, program: string, title = '') => ({ pid, program, title });
	it('the whole name before one that only contains it, and the one with a window', () => {
		expect(pickProcess([window(1, 'melee_launcher', 'Launcher'), window(2, 'melee'), window(3, 'Melee', 'Game')], 'melee')?.pid).toBe(3);
		expect(pickProcess([window(1, 'melee_launcher', 'Launcher'), window(2, 'melee')], 'melee')?.pid).toBe(2);
		expect(pickProcess([window(1, 'other', 'x'), window(2, 'Slippi Dolphin'), window(3, 'Slippi Dolphin', 'y')], 'Dolphin.exe')?.pid).toBe(3);
		expect(pickProcess([window(1, 'other', 'x')], 'melee')).toBeUndefined();
	});
	it.each(ODD)('%s is only compared, letter by letter', (name) => {
		expect(pickProcess([window(1, 'Melee', 'x'), window(2, name, 'y')], name)?.pid).toBe(2);
		expect(pickProcess([window(1, 'Smash', 'x')], name)).toBeUndefined();
	});
});

describe('what the game was started with', () => {
	it('finds its folders with and without quotes, with spaces in them', () => {
		expect(startedWith(`"D:\\MU\\melee_source.exe" --sys-dir "D:\\MU\\Sys" --replay-dir "D:\\My games\\Replays" --card-dir "D:\\MU\\User"`, '--replay-dir')).toBe('D:\\My games\\Replays');
		expect(startedWith('/Users/kite/MeleeUnlocked --replay-dir /Users/kite/Melee Unlocked/Replays --user-dir /Users/kite/x', '--replay-dir')).toBe('/Users/kite/Melee Unlocked/Replays');
		expect(startedWith('melee --replay-dir /home/kite/Replays\n', '--replay-dir')).toBe('/home/kite/Replays');
		expect(startedWith('melee --fullscreen', '--replay-dir')).toBeUndefined();
	});
});

it('Linux cuts a name after 15 letters', () => {
	expect(sameProgram('melee_source_compat', 'melee_source_co', 'linux')).toBe(true);
	expect(sameProgram('melee_source_compat', 'melee_source_co', 'win32')).toBe(false);
});

it('says who has the port, from what each system answers', () => {
	const netstat = '\r\nActive Connections\r\n\r\n  Proto  Local Address          Foreign Address        State           PID\r\n  UDP    0.0.0.0:5353           *:*                                    2412\r\n  UDP    127.0.0.1:51441        *:*                                    9120\r\n  UDP    127.0.0.1:514410       *:*                                    7\r\n';
	const ss = 'State  Recv-Q Send-Q Local Address:Port  Peer Address:Port Process\nUNCONN 0      0          127.0.0.1:51441      0.0.0.0:*    users:(("melee_source",pid=9120,fd=31))\nUNCONN 0      0            0.0.0.0:5353       0.0.0.0:*    users:(("x",pid=8,fd=3))\n';
	expect(portOwners(netstat, 51441, 'win32')).toEqual([9120]);
	expect(portOwners(ss, 51441, 'linux')).toEqual([9120]);
	expect(portOwners('9120\n', 51441, 'darwin')).toEqual([9120]);
	for (const platform of ['win32', 'linux', 'darwin'] as const) expect(portOwners('', 51441, platform)).toEqual([]);
});

it('only the window of Froggi itself asks what is open and changes the list, no phone and no overlay, not even with the password', () => {
	for (const topic of ['GameProgramsRequest', 'OpenProgramsRequest', 'GameProgramAdd', 'GameProgramRemove']) expect([topic, isAllowed(topic, ['melee'], true)]).toEqual([topic, false]);
});

// On Windows this runs on the build server, before a version is published (.github/workflows/deploy.yml).
it('the real list has this very program in it', async () => {
	expect((await listPrograms()).find((r) => r.pid === process.pid)?.program).toMatch(/node/i);
	if (process.platform === 'win32') expect((await listWindows()).find((r) => r.pid === process.pid)?.program).toMatch(/node/i);
}, 60_000);

describe('what Windows is asked', () => {
	const here = process.platform;
	const asked: string[][] = [];
	const windows = (answer: (file: string, script: string) => string) =>
		jest.spyOn(child_process, 'execFile').mockImplementation(((file: string, args: string[], _: unknown, done: (err: null, said: string) => void) => {
			asked.push([file, ...args]);
			done(null, answer(file, args.at(-1)!));
		}) as never);
	beforeEach(() => {
		asked.length = 0;
		Object.defineProperty(process, 'platform', { value: 'win32' });
	});
	afterEach(() => {
		jest.restoreAllMocks();
		Object.defineProperty(process, 'platform', { value: here });
	});

	it('finds each Dolphin that beta.106 found, whichever of the two lists Windows gives', async () => {
		const beta106 = ['Dolphin.exe', 'Slippi_Dolphin.exe', 'Slippi Dolphin.exe', 'Citrus Dolphin.exe', 'DolphinWx.exe', 'DolphinQt2.exe', 'FM Dolphin.exe', 'SLIPPI DOLPHIN.EXE'];
		windows(() => '');
		await listPrograms();
		const [first, second] = asked[0].at(-1)!.split('} catch {');
		expect([first.includes('$_.Name'), second.includes("'{0} {1}.exe' -f $_.Id, $_.ProcessName")]).toEqual([true, true]);
		for (const name of beta106)
			for (const line of [name, `${name.replace(/\.exe$/i, '')}.exe`]) {
				windows(() => `\uFEFF0 System Idle Process\r\n4 System\r\n4242 ${line}\r\n`);
				expect([line, chooseGame(await listPrograms(), [], undefined, 'win32')]).toEqual([line, expect.objectContaining({ pid: 4242, kind: 'dolphin' })]);
			}
	});

	it('has no double quote in what PowerShell gets: they are cut out on the way', async () => {
		windows(() => '');
		await Promise.all([listPrograms(), listWindows()]);
		expect(asked.filter(([file]) => file === 'powershell.exe').map((args) => args.join(' ').includes('"'))).toEqual([false, false]);
	});

	it('PowerShell gives nothing: tasklist names the programs', async () => {
		windows((file) => (file === 'tasklist' ? '"System Idle Process","0","Services","0","8 K"\r\n"Slippi Dolphin.exe","4242","Console","1","612.340 K"\r\n' : ''));
		expect(chooseGame(await listPrograms(), [], undefined, 'win32')).toMatchObject({ pid: 4242, kind: 'dolphin' });
	});

	it('PowerShell is blocked: nothing is found, and nothing breaks', async () => {
		jest.spyOn(child_process, 'execFile').mockImplementation((() => { throw new Error('spawn UNKNOWN'); }) as never);
		expect([await listPrograms(), await listWindows(), await whoAnswers(51441, 7)]).toEqual([[], [], []]);
	});

	it('the slow list of programs is only asked again when another game has the port', async () => {
		windows((file) => (file === 'netstat' ? '  UDP    127.0.0.1:51441        *:*      9120\r\n' : '7 melee.exe\r\n9120 Slippi Dolphin.exe\r\n'));
		expect(await whoAnswers(51441, 9120)).toEqual([]);
		expect(asked.map(([file]) => file)).toEqual(['netstat']);
		expect(await whoAnswers(51441, 7)).toEqual([{ pid: 9120, program: 'Slippi Dolphin.exe' }]);
	});
});
