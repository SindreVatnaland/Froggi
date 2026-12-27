import 'reflect-metadata';
import { EventEmitter } from 'events';
import os from 'os';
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
