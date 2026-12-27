import { execFile } from 'child_process';
import fs from 'fs/promises';
import type { GameProgram, OpenProgram } from '../../frontend/src/lib/models/types/injectorTypes';

/** A program that runs. `program` = what the system calls it: the whole path on a Mac, cut after 15 letters on Linux. */
export type Running = { pid: number; program: string; title?: string; path?: string };
/** The game Froggi found. `name` = the program's own name, without its folder and ".exe". */
export type Game = { pid: number; name: string; kind: 'dolphin' | 'unlocked' | 'added' };
type Names = { [platform in NodeJS.Platform]?: string[] };

const DOLPHIN: Names = {
	win32: ['Dolphin.exe', 'Slippi_Dolphin.exe', 'Slippi Dolphin.exe', 'Citrus Dolphin.exe', 'DolphinWx.exe', 'DolphinQt2.exe'],
	linux: ['dolphin-emu', 'dolphin-emu-qt2', 'dolphin-emu-wx', 'slippi-r18-netplay', 'slippi-r16-netplay', 'slippi-r11-netplay', 'slippi-r10-netplay'],
	darwin: ['Slippi Dolphin', 'Slippi_Dolphin'],
};
/** Also Dolphin's, but any AppImage can have them: only when nothing else fits. */
const DOLPHIN_VAGUE: Names = { linux: ['AppRun', 'AppRun.wrapped', 'launch-fm'] };
/** Melee Unlocked's game, never its launcher: that one runs without a game, and is called MeleeUnlocked on Linux. */
const UNLOCKED: Names = {
	win32: ['melee_source', 'melee_port'],
	darwin: ['MeleeUnlocked'],
	linux: ['melee_source', 'melee_source_compat', 'melee_linux'],
};

/** A program can have quotes, brackets or $() in its name: names are only compared, never put into a command. */
export const programName = (program: string) => (program.split(/[\\/]/).pop() ?? '').replace(/\.exe$/i, '').trim();
const key = (program: string, platform: NodeJS.Platform) => {
	const name = programName(program).toLowerCase();
	return platform === 'linux' ? name.slice(0, 15) : name;
};
export const sameProgram = (a: string, b: string, platform = process.platform) => key(a, platform) === key(b, platform);

/** Lines of "pid program", as `ps` and the PowerShell line below write them. */
export const parsePrograms = (text: string): Running[] =>
	text.split('\n').flatMap((line) => {
		const [, pid, program] = /^\s*(\d+)\s+(.*\S)\s*$/.exec(line) ?? [];
		return program ? [{ pid: Number(pid), program }] : [];
	});

const findDolphin = (running: Running[], platform: NodeJS.Platform) => {
	const names = DOLPHIN[platform] ?? [];
	return running.find((r) => names.some((name) => sameProgram(name, r.program, platform)))
		?? running.find((r) => [...names, ...(DOLPHIN_VAGUE[platform] ?? [])].some((name) => r.program.toLowerCase().includes(name.toLowerCase())));
};

/** One game at a time. A whole name goes before one that only contains Dolphin's, Froggi's own list before what the person added. `first` = just added. */
export function chooseGame(running: Running[], added: string[], first?: string, platform = process.platform): Game | undefined {
	const exact = (names: string[]) => names.map((name) => running.find((r) => sameProgram(name, r.program, platform))).find(Boolean);
	const game = (found: Running | undefined, kind: Game['kind']) => found && { pid: found.pid, name: programName(found.program), kind };
	return game(first ? exact([first]) : undefined, 'added')
		?? game(exact(DOLPHIN[platform] ?? []), 'dolphin')
		?? game(exact(UNLOCKED[platform] ?? []), 'unlocked')
		?? game(exact(added), 'added')
		?? game(findDolphin(running, platform), 'dolphin');
}

export const LABELS = { dolphin: 'Slippi Dolphin', unlocked: 'Melee Unlocked' };

/** Settings → Game: all that Froggi looks for, and what each of them does now. */
export function gameRows(running: Running[], added: string[], game?: Game, state?: GameProgram['state'], platform = process.platform): GameProgram[] {
	const runs = (names: string[]) => running.some((r) => names.some((name) => sameProgram(name, r.program, platform)));
	const row = (kind: Game['kind'], name: string, isOpen: boolean): GameProgram => ({
		name,
		label: kind === 'added' ? name : LABELS[kind],
		added: kind === 'added',
		state: game?.kind === kind && (kind !== 'added' || sameProgram(game.name, name, platform)) ? state : isOpen ? 'open' : undefined,
	});
	return [
		row('dolphin', 'dolphin', !!findDolphin(running, platform)),
		row('unlocked', 'unlocked', runs(UNLOCKED[platform] ?? [])),
		...added.map((name) => row('added', name, runs([name]))),
	];
}

const NOT_A_GAME = new Set([
	'chrome', 'google chrome', 'chromium', 'chromium-browser', 'msedge', 'microsoft edge', 'firefox', 'firefox-bin', 'librewolf', 'zen', 'safari', 'opera', 'brave', 'brave browser', 'vivaldi', 'arc',
	'obs', 'obs64', 'obs32', 'streamlabs desktop', 'streamlabs obs', 'xsplit.core',
	'froggi', 'electron', 'slippi launcher', 'meleeunlockedlauncher', 'steam', 'steamwebhelper', 'epicgameslauncher',
	'discord', 'slack', 'spotify', 'code', 'claude', 'chatgpt', 'terminal', 'iterm2', 'windowsterminal', 'cmd', 'powershell', 'pwsh', 'conhost',
	'explorer', 'taskmgr', 'systemsettings', 'applicationframehost', 'textinputhost', 'svchost', 'lsass', 'csrss', 'winlogon', 'dwm', 'services',
	'finder', 'dock', 'loginwindow', 'windowserver', 'launchd', 'systemd', 'gnome-shell', 'plasmashell', 'xorg', 'xwayland',
]);
const LIKELY = /melee|slippi|dolphin|smash/i;

/** Browsers, OBS, Froggi itself, launchers and the system's own programs: Froggi never looks for these, and never draws in them. */
export const isNotAGame = (program: string, platform = process.platform) => {
	const name = programName(program).toLowerCase();
	// Linux: Melee Unlocked's launcher, and the files window of KDE.
	return !name || NOT_A_GAME.has(name) || sameProgram(program, process.execPath, platform) || (platform === 'linux' && ['meleeunlocked', 'dolphin'].includes(name));
};

const SYSTEM_FOLDERS: { [platform in NodeJS.Platform]?: RegExp } = {
	win32: /^[a-z]:\\windows\\/i,
	darwin: /^\/(System|Library|usr|sbin|bin)\//,
	linux: /^\/(usr|sbin|bin|lib\w*|snap\/(core|snapd)\w*)\//,
};

/** What can be added as a game, the likely ones first. Froggi knows the rest by itself, or it isn't a game. */
export function addable(running: Running[], added: string[], platform = process.platform): OpenProgram[] {
	const found = running.flatMap(({ program, title, path = program }) => {
		const name = programName(program);
		const [, app, inside] = /^(?:.*\/)?([^/]+)\.app\/Contents\/MacOS\/[^/]+$/.exec(program) ?? [];
		const shown = title || app || name;
		const likely = LIKELY.test(name) || (!!title && LIKELY.test(title));
		const isApp = platform === 'win32' ? !!title : platform === 'darwin' ? !!app && !inside && program.split('.app/').length === 2 : path !== program;
		const known = chooseGame([{ pid: 0, program }], added, undefined, platform);
		if (known || isNotAGame(program, platform) || (!LIKELY.test(name) && (!isApp || SYSTEM_FOLDERS[platform]?.test(path)))) return [];
		return [{ name, title: shown, likely }];
	});
	return found
		.filter((program, i) => found.findIndex((other) => other.name === program.name) === i)
		.sort((a, b) => Number(b.likely) - Number(a.likely) || a.title.localeCompare(b.title));
}

/** ConvertTo-Json gives one object for one window, a list for more, nothing for none. */
export const parseWindows = (json: string): Running[] => {
	const text = json.trim(); // also without the mark that Windows can put in front
	const list = text ? [JSON.parse(text)].flat() : [];
	return list.filter((p) => typeof p?.Id === 'number' && p.ProcessName).map((p) => ({ pid: p.Id, program: p.ProcessName, title: p.MainWindowTitle?.trim(), path: p.Path ?? '' }));
};

/** The process to draw in: the whole name before one that only contains it, and of those the one with a window. */
export function pickProcess(running: Running[], name: string): Running | undefined {
	const [asked, all] = [programName(name).toLowerCase(), running.map((r) => ({ r, name: programName(r.program).toLowerCase() }))];
	const exact = all.filter((p) => p.name === asked);
	const fits = (exact.length || !asked ? exact : all.filter((p) => p.name.includes(asked))).map((p) => p.r);
	return fits.find((r) => r.title) ?? fits[0];
}

/** The programs that have this port, from what the system says about it (portOwner). */
export const portOwners = (said: string, port: number, platform = process.platform): number[] =>
	said.split('\n').flatMap((line) => {
		if (platform === 'darwin') return /^\d+$/.test(line.trim()) ? [Number(line)] : [];
		if (!new RegExp(`:${port}\\s`).test(line)) return [];
		return [...line.matchAll(platform === 'linux' ? /pid=(\d+)/g : /(\d+)\s*$/g)].map((found) => Number(found[1]));
	});

/** A folder the game was started with: Melee Unlocked's launcher says --replay-dir and --user-dir. */
export const startedWith = (commandLine: string, option: string) => new RegExp(`${option}[ =]"?(.+?)"?(?=\\s+--?[a-z]|\\s*$)`, 'i').exec(commandLine)?.[1];

// ── The system ────────────────────────────────────────────────────────────────────────────────────────────────────

/** Names and folders can have letters like ø. An app that is started by a click has no language, and then `ps` writes them as codes. */
const env = { ...process.env, LC_ALL: process.platform === 'darwin' ? 'en_US.UTF-8' : 'C.UTF-8' };
const run = (file: string, args: string[]) =>
	new Promise<string>((resolve) => void execFile(file, args, { env, maxBuffer: 32 * 1024 * 1024, windowsHide: true }, (_, stdout) => resolve(stdout ?? '')))
		.catch(() => ''); // Windows says at once when a program is blocked
/** Always these same commands: nothing that comes from outside is put into them. */
const powershell = (script: string, ...options: string[]) => run('powershell.exe', ['-NoProfile', ...options, '-Command', `[Console]::OutputEncoding = [System.Text.Encoding]::UTF8; ${script}`]);
/** Get-Process leaves ".exe" out, and a Dolphin with another name is known by its "dolphin.exe" (findDolphin). */
const LIST_NAMES = `try { Get-CimInstance Win32_Process -ErrorAction Stop | ForEach-Object { '{0} {1}' -f $_.ProcessId, $_.Name } } catch { Get-Process | ForEach-Object { '{0} {1}.exe' -f $_.Id, $_.ProcessName } }`;
const LIST_WINDOWS = 'Get-Process | Select-Object Id, ProcessName, MainWindowTitle, Path | ConvertTo-Json -Compress';

/** "Slippi Dolphin.exe","4711","Console",… */
const parseTasklist = (said: string): Running[] => [...said.matchAll(/^"([^"]+)","(\d+)"/gm)].map(([, program, pid]) => ({ pid: Number(pid), program }));

export async function listPrograms(): Promise<Running[]> {
	if (process.platform !== 'win32') return parsePrograms(await run('ps', ['-e', '-o', 'pid=', '-o', 'comm=']));
	const found = parsePrograms(await powershell(LIST_NAMES));
	// Something always runs: an empty list means that PowerShell is blocked or gave nothing. tasklist needs none.
	return found.length ? found : parseTasklist(await run('tasklist', ['/FO', 'CSV', '/NH']));
}

/** Windows, with the titles of the windows. They are private: never into the log. */
export const listWindows = async () => parseWindows(await powershell(LIST_WINDOWS, '-ExecutionPolicy', 'Bypass'));

/** For "Add a game". Only when the person or their AI asks. */
export async function openPrograms(added: string[]): Promise<OpenProgram[]> {
	if (process.platform === 'win32') return addable(await listWindows(), added);
	const running = await listPrograms();
	if (process.platform !== 'linux') return addable(running, added);
	// Linux has no titles to ask for: the person's own programs that don't belong to the system.
	return addable(await Promise.all(running.map(async (r) => ({ ...r, path: await fs.readlink(`/proc/${r.pid}/exe`).catch(() => r.program) }))), added);
}

export const isDolphinRunning = async () => !!findDolphin(await listPrograms(), process.platform);

/** Without asking the system for the whole list again. EPERM: it runs, as somebody else. */
export const isRunning = (pid: number) => {
	try {
		return process.kill(pid, 0);
	} catch (err) {
		return (err as NodeJS.ErrnoException).code === 'EPERM';
	}
};

/** Two games can be open, and only one of them answers. Nothing when it is the one that was `found`: the list of programs takes seconds on a slow computer. */
export async function whoAnswers(port: number, found: number): Promise<Running[]> {
	const said = process.platform === 'win32' ? await run('netstat', ['-ano', '-p', 'UDP']) : process.platform === 'linux' ? await run('ss', ['-lunp']) : await run('lsof', ['-nP', `-iUDP:${port}`, '-t']);
	const pids = portOwners(said, port);
	return pids.length && !pids.includes(found) ? (await listPrograms()).filter((r) => pids.includes(r.pid)) : [];
}

export const commandLineOf = (pid: number) =>
	process.platform === 'win32' ? powershell(`(Get-CimInstance Win32_Process -Filter 'ProcessId = ${Number(pid)}').CommandLine`) : run('ps', ['-ww', '-o', 'args=', '-p', String(pid)]);
