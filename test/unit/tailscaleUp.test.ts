import 'reflect-metadata';
import fs from 'fs';
import http from 'http';
import os from 'os';
import path from 'path';

const mockOpened: string[] = [];
jest.mock('electron', () => ({ app: { getPath: () => '', on() {} }, shell: { openExternal: async (url: string) => void mockOpened.push(url) }, BrowserWindow: class {}, nativeImage: {}, dialog: {}, safeStorage: {} }));

import { MessageHandler } from '../../electron/services/messageHandler';
import { tailscaleProblem } from '../../electron/services/mcp/tailscaleServe';

const LINK = 'https://login.tailscale.com/a/1234abcd';
const PUBLIC = { Web: { 'pc.ts.net:443': { Handlers: { '/': { Proxy: 'http://127.0.0.1:3200' } } } }, AllowFunnel: { 'pc.ts.net:443': true } };

/** A made-up tailscale program: `state.json` is what it says, every command is written down. */
function froggi(state: object, up: string) {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'froggi tailscale ')), file = (name: string) => path.join(dir, name);
	const say = (now: object) => fs.writeFileSync(file('state.json'), JSON.stringify(now));
	say(state);
	fs.writeFileSync(file('serve.json'), JSON.stringify(PUBLIC));
	fs.writeFileSync(file('tailscale'), `#!/bin/sh\ncd "$(dirname "$0")"\ncase "$*" in\n"status --json") cat state.json;;\n"serve status --json") cat serve.json;;\n*) echo "$*" >> calls.txt; ${up};;\nesac\n`, { mode: 0o755 });
	const log: string[] = [], sent: [string, any][] = [], write = (...said: unknown[]) => void log.push(said.join(' '));
	const handler = Object.assign(Object.create(MessageHandler.prototype), {
		tailscaleBin: file('tailscale'), tailscaleLastStatus: null, tailscaleMisses: 0, tailscaleWaits: 3000, tailscaleUpRuns: false, oldMcpEntriesRemoved: true, tailscaleServeQueue: Promise.resolve(),
		log: { info: write, warn: write, error: write }, sendMessage: (topic: string, told: unknown) => sent.push([topic, told]), detectRemoteAccess: async () => undefined,
	});
	const calls = () => (fs.existsSync(file('calls.txt')) ? fs.readFileSync(file('calls.txt'), 'utf8').trim().split('\n') : []);
	return { handler, say, log, sent, calls, file, now: () => handler.getTailscaleStatus(), look: () => handler.detectTailscaleStatus() };
}
const until = async (test: () => unknown) => { for (const end = Date.now() + 8000; !test() && Date.now() < end; ) await new Promise((r) => setTimeout(r, 30)); expect(test()).toBeTruthy(); };
const unlessWindows = process.platform === 'win32' ? it.skip : it;

describe('Tailscale: off, signed out, on', () => {
	beforeEach(() => void (mockOpened.length = 0));

	unlessWindows('switched off: turned on with plain "up", never "login", and its public link counts only then', async () => {
		const f = froggi({ BackendState: 'Stopped' }, `echo '{"BackendState":"Running"}' > state.json`);
		await f.look();
		expect(f.now()).toEqual({ installed: true, authenticated: false, off: true, funnelActive: false });
		await f.handler.tailscaleUp();
		await until(() => f.now().authenticated);
		expect(f.now()).toEqual({ installed: true, authenticated: true, off: false, funnelActive: true });
		expect([f.calls(), mockOpened]).toEqual([['up'], []]);
		expect(f.sent.filter(([topic]) => topic === 'TailscaleStatus').map(([, status]) => status.step)).toEqual([undefined, 'asked', undefined]); // shown at once
	});

	unlessWindows('signed out: its page opens, again when pressed again, and it is on when they have signed in', async () => {
		const f = froggi({ BackendState: 'NeedsLogin' }, `echo "To authenticate, visit: ${LINK}" >&2; sleep 0.3; echo '{"BackendState":"NeedsLogin","AuthURL":"${LINK}"}' > state.json; while ! grep -q Running state.json; do sleep 0.1; done`);
		await f.look();
		expect(f.now()).toMatchObject({ authenticated: false, off: false });
		await Promise.all([f.handler.tailscaleUp(), f.handler.tailscaleUp()]); // twice by mistake
		expect([mockOpened, f.now().step]).toEqual([[LINK], 'browser']);
		await f.look();
		expect(f.now().step).toBe('browser'); // the next look keeps it
		await f.handler.tailscaleUp();
		expect([mockOpened, f.calls()]).toEqual([[LINK, LINK], ['up']]);
		f.say({ BackendState: 'Running' });
		await until(() => f.now().authenticated);
		expect(f.now().step).toBeUndefined();
		expect(JSON.stringify([f.log, f.sent])).not.toContain('1234abcd'); // whoever opens it gets this computer
	});

	unlessWindows('another address than Tailscale\'s own is not opened, and the person hears that something is needed there', async () => {
		const f = froggi({ BackendState: 'NeedsLogin', AuthURL: 'https://login.tailscale.com.evil.example/a/1' }, 'sleep 1');
		f.handler.tailscaleWaits = 700;
		await f.look();
		await f.handler.tailscaleUp();
		expect([mockOpened, f.now().step]).toEqual([[], undefined]);
		expect(f.sent).toContainEqual(['Notification', 'Open Tailscale on this computer, it needs something there']);
		await until(() => !f.handler.tailscaleUpRuns);
	});

	unlessWindows('what went wrong is said', async () => {
		const f = froggi({ BackendState: 'Stopped' }, 'echo "Access denied: checkprefs access denied" >&2; exit 1');
		await f.look();
		await f.handler.tailscaleUp();
		await until(() => f.sent.some(([topic]) => topic === 'Notification'));
		expect(f.sent).toContainEqual(['Notification', 'Access denied: checkprefs access denied']);
		expect(f.now().step).toBeUndefined();
		expect(tailscaleProblem(`Command failed: "tailscale" up\n\nTo authenticate, visit:\n\n\t${LINK}\n`)).toBe('');
	});

	unlessWindows('one missing answer does not take the link away', async () => {
		const f = froggi({ BackendState: 'Running' }, 'true');
		await f.look();
		fs.writeFileSync(f.file('state.json'), '');
		await f.look();
		expect(f.now().funnelActive).toBe(true);
		for (let i = 0; i < 5; i++) await f.look();
		expect(f.now()).toMatchObject({ authenticated: false, off: true, funnelActive: false });
	});

	unlessWindows('nor the address in it, which the players\' code is made with', async () => {
		jest.spyOn(http, 'get').mockImplementation((() => { const quiet = { on: (event: string, run: () => void) => (event === 'error' && run(), quiet), setTimeout: () => quiet }; return quiet; }) as never); // no ngrok
		const f = froggi({ BackendState: 'Running', Self: { DNSName: 'pc.ts.net.' } }, 'true'), look = () => MessageHandler.prototype['detectRemoteAccess'].call(f.handler);
		Object.assign(f.handler, { ngrokMisses: 0, tailscaleUrlMisses: 0, applyMcpTailscaleServe: () => undefined });
		await look();
		fs.writeFileSync(f.file('state.json'), '');
		await look();
		expect(f.handler.getTailscaleUrl()).toBe('https://pc.ts.net');
		f.say({ BackendState: 'Running', Self: { DNSName: 'new.ts.net.' } });
		await look();
		expect(f.handler.getTailscaleUrl()).toBe('https://new.ts.net');
		fs.writeFileSync(f.file('state.json'), '');
		for (let i = 0; i < 3; i++) await look();
		expect(f.handler.getTailscaleUrl()).toBeUndefined();
		f.say({ BackendState: 'Running', Self: { DNSName: 'new.ts.net.' } });
		await look();
		f.say({ BackendState: 'NeedsLogin' }); // signed out: that is an answer
		await look();
		expect(f.handler.getTailscaleUrl()).toBeUndefined();
	});

	unlessWindows('it ended and nothing is on: the button can be pressed again', async () => {
		const f = froggi({ BackendState: 'NeedsLogin' }, 'true');
		await f.look();
		await f.handler.tailscaleUp();
		await until(() => !f.handler.tailscaleUpRuns && f.now().step === undefined);
		await f.handler.tailscaleUp();
		expect(f.calls()).toEqual(['up', 'up']);
	});
});
