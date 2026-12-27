import 'reflect-metadata';
import { EventEmitter } from 'events';
import os from 'os';
import childProcess, { type ChildProcess } from 'child_process';
import { PassThrough } from 'stream';
import type { Wanted } from '../../electron/linuxOverlay';
import { OverlayInjector } from '../../electron/services/injectOverlay';
import { ConnectionState } from '../../frontend/src/lib/models/enum';

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** A game window that Froggi is let into as soon as `dolphin.running`. Only the switches are tested, not the drawing. */
const setup = (every: boolean | undefined) => {
	const settings = { every, on: [] as string[] };
	const store = {
		getAutoInjectEnabled: () => settings.every === true,
		getAutoInjectOverlayIds: () => settings.on,
		setAutoInjectOverlayIds: (ids: string[]) => void (settings.on = ids),
	};
	const client = new EventEmitter();
	const local = new EventEmitter();
	const messages: string[] = [];
	const messageHandler = { sendMessage: (topic: string, text: string) => topic === 'Notification' && messages.push(text) };
	const log = { info: jest.fn(), warn: jest.fn(), error: jest.fn() };
	const overlayStore = { getOverlayById: async () => undefined };
	const injector = new OverlayInjector(false, log as any, client as any, local as any, messageHandler as any, {} as any, overlayStore as any, store as any);
	const dolphin = { running: false };
	(injector as any).realInject = injector.injectIntoGame;
	injector.injectIntoGame = async () => {
		if (dolphin.running) (injector as any).overlay = { detach: jest.fn() };
	};
	const start = async () => {
		dolphin.running = true;
		local.emit('DolphinConnectionState', ConnectionState.Connected);
		await wait(550);
	};
	const stop = async () => {
		dolphin.running = false;
		await injector.stopInjection();
	};
	return { injector, settings, messages, start, stop };
};

describe('showing an overlay inside the game', () => {
	beforeEach(() => void jest.spyOn(os, 'platform').mockReturnValue('win32'));
	afterEach(() => jest.restoreAllMocks());

	it('just this time, switched on before Dolphin starts: it appears once, then the switch is off again', async () => {
		const { injector, settings, messages, start, stop } = setup(false);
		expect(await injector.setOverlayInjection('board', true)).toBe(false);
		expect(messages).toEqual(['The overlay shows up when the game starts']);
		await start();
		expect(injector.injectedOverlayIds).toEqual(['board']);
		await stop();
		expect(settings.on).toEqual([]);
		await start();
		expect(injector.injectedOverlayIds).toEqual([]);
	});

	it('every time: it comes back in the next game', async () => {
		const { injector, settings, start, stop } = setup(true);
		await injector.setOverlayInjection('board', true);
		await start();
		await stop();
		await start();
		expect(injector.injectedOverlayIds).toEqual(['board']);
		expect(settings.on).toEqual(['board']);
	});

	it('a switch that is still on (Froggi was closed before Dolphin) keeps its word: shown in the next game, then off', async () => {
		const { injector, settings, start, stop } = setup(false);
		settings.on = ['old'];
		await start();
		expect(injector.injectedOverlayIds).toEqual(['old']);
		await stop();
		expect([settings.on, injector.injectedOverlayIds]).toEqual([[], []]);
	});

	it('in a running game it appears at once, also one that was on but not shown', async () => {
		const { injector, settings, start } = setup(false);
		await start();
		expect(await injector.setOverlayInjection('board', true)).toBe(true);
		settings.on = [...settings.on, 'chat'];
		expect(await injector.setOverlayInjection('chat', true)).toBe(true);
		await injector.setOverlayInjection('board', false);
		expect([settings.on, injector.injectedOverlayIds]).toEqual([['chat'], ['chat']]);
	});
});

describe('showing an overlay inside the game on Linux', () => {
	const GAME = { pid: 7, name: 'dolphin-emu', kind: 'dolphin' as const, live: true };
	/** The process with the see-through window: what Froggi writes to it, and what it says back. */
	const spawned: { child: ChildProcess; options: string[]; wanted: () => Wanted[]; say: (line: string) => void }[] = [];
	beforeEach(() => {
		spawned.length = 0;
		jest.spyOn(os, 'platform').mockReturnValue('linux');
		jest.spyOn(childProcess, 'spawn').mockImplementation(((_: string, options: string[]) => {
			const stdin = new PassThrough(), stdout = new PassThrough();
			const child = Object.assign(new EventEmitter(), { pid: 1, stdin, stdout, kill: jest.fn() }) as unknown as ChildProcess;
			let text = '';
			stdin.on('data', (data) => (text += data));
			spawned.push({ child, options, wanted: () => text.split('\n').filter(Boolean).map((line) => JSON.parse(line)), say: (line) => void stdout.write(`${line}\n`) });
			return child;
		}) as unknown as typeof childProcess.spawn);
	});
	afterEach(() => jest.restoreAllMocks());

	const linux = () => {
		const all = setup(false);
		const injector = all.injector as any;
		injector.injectIntoGame = injector.realInject; // the real one, not the stand-in above
		injector.errorReporter = { report: jest.fn(async () => {}) };
		return { ...all, start: () => all.injector.setGame(GAME) };
	};

	it('starts the window with the first overlay, tells it what to follow, and ends it with the last one', async () => {
		const { injector, messages, start } = linux();
		await injector.setOverlayInjection('board', true);
		expect([messages, spawned.length]).toEqual([['The overlay shows up when the game starts'], 0]);
		start();
		expect(await injector.setOverlayInjection('chat', true)).toBe(true);
		await injector.setOverlayInjection('board', true);
		await wait(20);
		expect(spawned).toHaveLength(1);
		expect(spawned[0].options).toEqual(expect.arrayContaining(['--froggi-overlay', '--ozone-platform=x11', '--force-device-scale-factor=1']));
		expect(spawned[0].wanted().at(-1)).toEqual({ game: { pid: 7, name: 'dolphin-emu', kind: 'dolphin' }, url: expect.stringMatching(/\/obs\/overlay\/inject$/), aspect: { width: 16, height: 9 } });
		injector.setGame({ ...GAME, live: false });
		await wait(20);
		expect(spawned[0].wanted().at(-1)?.url).toMatch(/\/obs\/overlay\/inject\?scene=/);
		await injector.setOverlayInjection('chat', false);
		expect(spawned[0].child.kill).not.toHaveBeenCalled();
		await injector.setOverlayInjection('board', false);
		expect(spawned[0].child.kill).toHaveBeenCalled();
	});

	it('says what is wrong: a desktop without see-through windows, or a window that ended by itself', async () => {
		const { injector, messages, settings, start } = linux();
		start();
		await injector.setOverlayInjection('board', true);
		spawned[0].say('[1227/191500:WARNING:something] of the browser engine');
		spawned[0].say('{"overlay":"notSeeThrough"}');
		await wait(20);
		expect(messages.at(-1)).toBe('Turn on the effects of your desktop to see overlays in the game');
		spawned[0].child.emit('exit', 1);
		expect([injector.injectedOverlayIds, settings.on, messages.at(-1)]).toEqual([[], ['board'], 'The overlay could not be added to the game']);
		// Switched on again it starts anew
		expect(await injector.setOverlayInjection('board', true)).toBe(true);
		expect(spawned).toHaveLength(2);
		await injector.stopInjection();
		spawned[1].child.emit('exit', 0);
		expect([spawned.length, settings.on, messages.length]).toEqual([2, [], messages.length]);
	});
});
