import { type ChildProcessWithoutNullStreams, execFile, spawn } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import readline from 'readline';
import { stripVTControlCharacters } from 'util';
import type { ChatEvent, Running } from './engine';

export const WINDOWS = process.platform === 'win32';

/** A program on this computer. `before` goes before its arguments, `path` is where it finds its helpers (node). */
export interface Program {
	file: string;
	before: string[];
	path: string;
}

/** Where installers put programs. An app opened from the Dock or the Start menu has almost no PATH of its own. */
function folders(): string[] {
	const home = os.homedir();
	const own = (process.env.PATH ?? '').split(path.delimiter).filter(Boolean);
	if (WINDOWS) return [path.join(home, '.local', 'bin'), path.join(home, '.opencode', 'bin'), path.join(process.env.LOCALAPPDATA ?? home, 'Programs', 'OpenAI', 'Codex', 'bin'), path.join(process.env.APPDATA ?? home, 'npm'), path.join(process.env.LOCALAPPDATA ?? home, 'Microsoft', 'WinGet', 'Links'), path.join(process.env.PROGRAMFILES ?? 'C:\\Program Files', 'nodejs'), ...own];
	const nvm = path.join(home, '.nvm', 'versions', 'node');
	const nodes = fs.existsSync(nvm) ? fs.readdirSync(nvm).sort((a, b) => b.localeCompare(a, undefined, { numeric: true })).map((v) => path.join(nvm, v, 'bin')) : [];
	const own_ = ['.local/bin', '.opencode/bin', '.npm-global/bin', '.bun/bin', '.volta/bin', '.local/share/pnpm', 'Library/pnpm'].map((f) => path.join(home, f));
	return [...own_, '/opt/homebrew/bin', '/usr/local/bin', '/home/linuxbrew/.linuxbrew/bin', '/snap/bin', ...nodes, ...own, '/usr/bin', '/bin'];
}

/** For programs that find others by name, like `npx`. */
export const searchPath = () => folders().join(path.delimiter);

/** Windows: npm makes a small .cmd file for a program. It can't be started safely, so start what it points at. */
export function readCmdShim(text: string, folder: string): { file: string; before: string[] } | null {
	const target = [...text.matchAll(/"%dp0%\\([^"]+\.(?:exe|c?js|mjs))"/gi)].map((m) => m[1]).filter((t) => !/^node\.exe$/i.test(t)).at(-1);
	if (!target) return null;
	const file = path.win32.join(folder, target);
	return /\.exe$/i.test(file) ? { file, before: [] } : { file: 'node.exe', before: [file] };
}

const askedShell = new Map<string, Promise<string | null>>();
/** Last resort, once per start: the person's own terminal may know folders we don't (mise, asdf, fnm…). */
const askShell = (name: string) => {
	if (!askedShell.has(name)) askedShell.set(name, new Promise((resolve) => {
		execFile(process.env.SHELL || '/bin/sh', ['-ilc', `command -v ${name}`], { timeout: 5000 }, (_err, out) => {
			const file = String(out).trim().split('\n').at(-1) ?? '';
			resolve(path.isAbsolute(file) && fs.existsSync(file) ? file : null);
		});
	}));
	return askedShell.get(name)!;
};

/** Every copy of a program on this computer. Looks again every time, so one installed while Froggi is open is found. */
export async function findPrograms(name: 'claude' | 'codex' | 'opencode'): Promise<Program[]> {
	const all = [...new Set(folders())];
	const withPath = (file: string, before: string[] = [], folder = path.dirname(file)): Program => ({ file, before, path: [...new Set([folder, ...all])].join(path.delimiter) });
	const found = all.flatMap((folder) => {
		const file = path.join(folder, WINDOWS ? `${name}.exe` : name);
		if (fs.existsSync(file)) return [withPath(file)];
		const cmd = path.join(folder, `${name}.cmd`);
		const real = WINDOWS && fs.existsSync(cmd) && readCmdShim(fs.readFileSync(cmd, 'utf8'), folder);
		return real ? [withPath(real.file, real.before, folder)] : [];
	});
	if (found.length || WINDOWS) return found;
	const file = await askShell(name);
	return file ? [withPath(file)] : [];
}

export const findProgram = async (name: 'claude' | 'codex' | 'opencode') => (await findPrograms(name))[0] ?? null;

/** What a program needs to run and to find its login. Nothing else from Froggi's own environment reaches it: no API
 *  keys, no settings that change what it may do. */
const KEEP = [
	'HOME', 'USER', 'LOGNAME', 'SHELL', 'LANG', 'LC_ALL', 'TZ', 'TMPDIR',
	'HTTP_PROXY', 'HTTPS_PROXY', 'NO_PROXY', 'http_proxy', 'https_proxy', 'no_proxy', 'NODE_EXTRA_CA_CERTS', 'SSL_CERT_FILE',
	'DISPLAY', 'WAYLAND_DISPLAY', 'XDG_RUNTIME_DIR', 'XDG_CONFIG_HOME', 'XDG_DATA_HOME', 'DBUS_SESSION_BUS_ADDRESS',
	// Linux: which desktop this is and where its programs are. Without them a sign-in finds no browser (a Flatpak one on SteamOS).
	'XAUTHORITY', 'XDG_CURRENT_DESKTOP', 'XDG_SESSION_TYPE', 'DESKTOP_SESSION', 'KDE_FULL_SESSION', 'KDE_SESSION_VERSION', 'XDG_DATA_DIRS', 'XDG_CONFIG_DIRS', 'BROWSER',
	'SYSTEMROOT', 'SYSTEMDRIVE', 'WINDIR', 'COMSPEC', 'PATHEXT', 'TEMP', 'TMP', 'USERPROFILE', 'USERNAME', 'USERDOMAIN',
	'HOMEDRIVE', 'HOMEPATH', 'APPDATA', 'LOCALAPPDATA', 'PROGRAMDATA', 'PROGRAMFILES', 'PROCESSOR_ARCHITECTURE', 'NUMBER_OF_PROCESSORS', 'OS',
];
export const cleanEnvironment = (program: Pick<Program, 'path'> & Partial<Program>, extra: Record<string, string>): Record<string, string> => ({
	...Object.fromEntries(KEEP.flatMap((name) => (process.env[name] === undefined ? [] : [[name, process.env[name]!]]))),
	PATH: program.path,
	...extra,
});

export interface RunOptions {
	cwd: string;
	env: Record<string, string>;
	/** null = keep its input open until it is stopped. */
	input?: string | null;
	onLine?: (line: string) => void;
	/** A line it writes about an error. Gives what of it can be the reason why the program stopped, '' = nothing. */
	onProblem?: (line: string) => string;
}
/** `code` null = it was stopped or never started; `problem` = the end of what it wrote about errors. */
export interface Result {
	code: number | null;
	problem: string;
}

/** Starts a program, gives it `input` and hands over each line it writes. */
export function run(program: Program, args: string[], { cwd, env, input = '', onLine, onProblem }: RunOptions): { done: Promise<Result>; stop: () => void } {
	let child: ChildProcessWithoutNullStreams;
	try {
		child = spawn(program.file, [...program.before, ...args], { cwd, env, windowsHide: true });
	} catch (err) {
		return { done: Promise.resolve({ code: null, problem: String((err as Error).message) }), stop: () => {} }; // half installed: npm 12 skips a package's own install step
	}
	let problem = '';
	const done = new Promise<Result>((resolve) => {
		child.once('error', (err) => resolve({ code: null, problem: err.message }));
		child.once('close', (code) => resolve({ code, problem: stripVTControlCharacters(problem).trim() }));
	});
	readline.createInterface({ input: child.stderr }).on('line', (line) => {
		const reason = onProblem ? onProblem(line) : line;
		if (reason) problem = `${problem}${reason}\n`.slice(-2000);
	});
	readline.createInterface({ input: child.stdout }).on('line', (line) => onLine?.(line));
	child.stdin.on('error', () => {}); // it ended before it read everything
	if (input !== null) child.stdin.end(input);
	let stopping = false;
	const stop = () => {
		if (stopping || child.exitCode !== null || child.pid === undefined) return;
		stopping = true;
		// Ctrl+C: it saves what it has and ends. Windows has no such signal, so the program and its helpers are ended.
		if (WINDOWS) return void execFile('taskkill', ['/pid', String(child.pid), '/T', '/F'], () => {});
		child.kill('SIGINT');
		const hard = setTimeout(() => child.kill('SIGKILL'), 3000);
		child.once('close', () => clearTimeout(hard));
	};
	return { done, stop };
}

let nameless = '';
/** An empty folder for a program to run in. It tells the AI the path, and Froggi's own has the computer's user name in it, often
 *  somebody's real one: a flow's question (`rules`) gets a folder without, because its answer can be seen on a stream. */
export function emptyFolder(folder: string, rules?: string): string {
	if (!rules) return path.join(folder, 'empty');
	if (!fs.existsSync(nameless)) nameless = fs.mkdtempSync(path.join((WINDOWS && process.env.PUBLIC) || os.tmpdir(), 'froggi-'));
	return nameless;
}

/** Writes a file a program reads. Not again when it says the same: the answer to another chat may be reading it right now. */
export function keepFile(file: string, text: string) {
	if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== text) fs.writeFileSync(file, text);
}

/** Everything a short command writes. */
export async function output(program: Program, args: string[], options: Omit<RunOptions, 'onLine'>): Promise<Result & { text: string }> {
	const lines: string[] = [];
	const { done, stop } = run(program, args, { ...options, onLine: (line) => lines.push(line) });
	const slow = setTimeout(stop, 15_000);
	const result = await done;
	clearTimeout(slow);
	return { ...result, text: lines.join('\n') };
}

/** The program's own sign-in, in the person's browser. Its input stays open: it may offer to paste a code there. `onLine` gets what it writes. */
export function signInWith(name: 'claude' | 'codex', args: string[], prepare: (program: Program) => Pick<RunOptions, 'cwd' | 'env'>, onLine?: (line: string) => void): Running {
	let stopped = false;
	let running: { stop: () => void } | null = null;
	const signIn = async () => {
		const program = await findProgram(name);
		if (!program || stopped) return;
		const started = run(program, args, { ...prepare(program), input: null, onLine, onProblem: (line) => (onLine?.(line), '') });
		running = started;
		await started.done;
	};
	return {
		done: signIn().catch(() => {}),
		stop: () => {
			stopped = true;
			running?.stop();
		},
	};
}

/** One answer from an installed program: `prepare` gives its arguments, `read` turns its lines into events. */
export function askProgram<P extends Program>(
	find: () => Promise<P | null>,
	label: string,
	prepare: (program: P) => { args: string[]; options: RunOptions } | Promise<{ args: string[]; options: RunOptions }>,
	read: (line: string) => ChatEvent[],
	on: (event: ChatEvent) => void,
): Running {
	let stopped = false;
	let failed = false;
	let running: { stop: () => void } | null = null;
	const answer = async () => {
		const program = await find();
		if (!program) return on({ type: 'error', text: `${label} is not on this computer anymore.` });
		if (stopped) return;
		const { args, options } = await prepare(program);
		if (stopped) return;
		const started = run(program, args, {
			...options,
			onLine: (line) => {
				for (const event of read(line)) {
					failed ||= event.type === 'error';
					on(event);
				}
			},
		});
		running = started;
		const { code, problem } = await started.done;
		if (stopped || failed || code === 0) return;
		const tooOld = /unknown option|unexpected argument|unrecognized subcommand/i.test(problem);
		on({ type: 'error', text: tooOld ? `This ${label} is too old for the chat. Update it and try again.` : problem.split('\n').at(-1) || `${label} stopped without an answer.` });
	};
	return {
		done: answer().catch((err) => {
			if (!stopped) on({ type: 'error', text: String(err?.message ?? err) });
		}),
		stop: () => {
			stopped = true;
			running?.stop();
		},
	};
}
