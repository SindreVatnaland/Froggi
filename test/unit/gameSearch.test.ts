import 'reflect-metadata';
import { EventEmitter } from 'events';
import { ConnectionEvent, ConnectionStatus, DolphinConnection } from '@slippi/slippi-js/node';
import { SlippiJs } from '../../electron/services/slippi';
import * as playkey from '../../electron/utils/playkey';
import * as programs from '../../electron/utils/gamePrograms';

jest.mock('electron', () => ({}));

const here = process.platform;

/** A computer with made-up programs. `answers` = the one that has Slippi's port. */
const setup = (added: string[] = []) => {
	const open: programs.Running[] = [];
	const computer = { answers: undefined as programs.Running | undefined, status: ConnectionStatus.DISCONNECTED };
	jest.spyOn(programs, 'listPrograms').mockImplementation(async () => [...open]);
	jest.spyOn(programs, 'openPrograms').mockImplementation(async (known) => programs.addable(open.map((p) => ({ ...p, title: p.program, path: 'D:\\x.exe' })), known, 'win32'));
	jest.spyOn(programs, 'isRunning').mockImplementation((pid) => open.some((p) => p.pid === pid));
	jest.spyOn(programs, 'whoAnswers').mockImplementation(async () => (computer.answers ? [computer.answers] : []));
	jest.spyOn(programs, 'commandLineOf').mockResolvedValue('melee --replay-dir "D:\\Replays" --user-dir "D:\\nobody"');
	const connect = jest.spyOn(DolphinConnection.prototype, 'connect').mockImplementation(async () => void (computer.status = ConnectionStatus.CONNECTING));
	jest.spyOn(DolphinConnection.prototype, 'getStatus').mockImplementation(() => computer.status);

	const log = { info: jest.fn(), warn: jest.fn(), error: jest.fn() };
	const states: string[] = [], told: string[] = [];
	const store = {
		programs: [] as { label: string; state?: string }[], replayFolder: undefined as string | undefined,
		getAddedGames: () => added, setAddedGames: (names: string[]) => void (added = names),
		setDolphinConnectionState: (state: string) => void states.push(state),
	};
	const messages = { sendMessage: (topic: string, text: string) => topic === 'Notification' && told.push(text), sendHostMessage: () => {} };
	const memory = { initMemoryRead: jest.fn(), stopMemoryRead: jest.fn() };
	const injector = { setGame: jest.fn(), stopInjection: jest.fn().mockResolvedValue(undefined), injectIntoGame: jest.fn().mockResolvedValue(undefined), showSwitchedOn: jest.fn() };
	const service = new SlippiJs(log as any, {} as any, new EventEmitter() as any, {} as any, {} as any, {} as any, store as any, { checkAndResetSessionStats: async () => {} } as any, {} as any, messages as any, memory as any, injector as any);
	jest.spyOn(service.dolphinConnection, 'disconnect').mockImplementation(() => void says(ConnectionStatus.DISCONNECTED));
	const says = (status: ConnectionStatus) => { computer.status = status; service.dolphinConnection.emit(ConnectionEvent.STATUS_CHANGE, status); };
	const wait = (ms: number) => jest.advanceTimersByTimeAsync(ms);
	const rows = () => Object.fromEntries(store.programs.map((row) => [row.label, row.state]));
	return { service, open, computer, connect, says, wait, rows, states, told, store, memory, injector, log };
};
const melee = { pid: 7, program: 'melee.exe' }, dolphin = { pid: 8, program: 'Slippi Dolphin.exe' };

describe('looking for the game', () => {
	beforeEach(() => {
		jest.useFakeTimers();
		Object.defineProperty(process, 'platform', { value: 'win32' });
	});
	afterEach(() => {
		jest.useRealTimers();
		jest.restoreAllMocks();
		Object.defineProperty(process, 'platform', { value: here });
	});

	it('an added game that shares nothing: overlays are drawn in it, and Froggi keeps knocking without a word', async () => {
		const { service, open, connect, says, wait, rows, states, store, injector, log } = setup();
		open.push(melee);
		await wait(5000);
		expect(connect).not.toHaveBeenCalled(); // not known yet
		expect(await service.addGame('melee')).toBeUndefined();
		expect([rows().melee, connect.mock.calls.length]).toEqual(['open', 1]);
		await wait(5000);
		expect(rows().melee).toBe('noData');
		expect(injector.setGame).toHaveBeenLastCalledWith({ pid: melee.pid, name: 'melee', kind: 'added', live: false });
		expect(injector.showSwitchedOn).toHaveBeenCalledTimes(1);
		const [lines, before] = [log.info.mock.calls.length, states.length];
		for (let i = 0; i < 3; i++) {
			says(ConnectionStatus.DISCONNECTED);
			await wait(30000);
		}
		expect([connect.mock.calls.length, log.info.mock.calls.length, states.length, log.error.mock.calls.length]).toEqual([4, lines, before, 0]);
		expect(injector.stopInjection).not.toHaveBeenCalled();
		open.length = 0;
		await wait(5000);
		expect([rows().melee, injector.stopInjection.mock.calls.length, store.getAddedGames()]).toEqual([undefined, 1, ['melee']]);
	});

	it('one that shares its data: connected, with its own replay folder, and nothing is read from its memory', async () => {
		const { service, open, says, wait, rows, states, told, store, memory, injector } = setup(['melee']);
		open.push(melee);
		await wait(5000);
		says(ConnectionStatus.CONNECTED);
		await wait(0);
		expect([rows().melee, told, states.at(-1), store.replayFolder]).toEqual(['connected', ['melee connected'], 'Connected', 'D:\\Replays']);
		expect([memory.initMemoryRead.mock.calls.length, injector.injectIntoGame.mock.calls.length]).toEqual([0, 1]);
		service.removeGame('melee');
		await wait(10000);
		expect(rows()).toEqual({ 'Slippi Dolphin': undefined, 'Melee Unlocked': undefined });
		expect(states.slice(-2)).toEqual(['Disconnected', 'Searching']);
		expect(store.replayFolder).toBeUndefined();
	});

	it('two games open: connected is the one that answered, not the one that was found first', async () => {
		const { open, computer, says, wait, rows, told, memory } = setup(['melee']);
		open.push(melee);
		await wait(10000);
		open.push(dolphin);
		computer.answers = dolphin;
		says(ConnectionStatus.CONNECTED);
		await wait(0);
		expect(rows()).toEqual({ 'Slippi Dolphin': 'connected', 'Melee Unlocked': undefined, melee: 'open' });
		expect([told, memory.initMemoryRead.mock.calls.length]).toEqual([['Slippi Dolphin connected'], 1]);
	});

	it('Dolphin without Melee started in it is open, and no news every half minute', async () => {
		const { open, says, wait, rows, states } = setup();
		open.push(dolphin);
		await wait(5000);
		const before = states.length;
		for (let i = 0; i < 3; i++) {
			says(ConnectionStatus.DISCONNECTED);
			await wait(30000);
		}
		expect([rows()['Slippi Dolphin'], states.length]).toEqual(['open', before]);
	});

	it('without internet Dolphin is connected all the same, and overlays are drawn in it', async () => {
		const { service, open, says, wait, states, memory, injector } = setup();
		jest.spyOn(playkey, 'findPlayKey').mockResolvedValue({ connectCode: 'NOVA#001' } as never);
		const keep = jest.fn();
		Object.assign(service, {
			api: { getPlayerRankStats: async () => { throw new Error('getaddrinfo ENOTFOUND'); } },
			sqliteCurrentPlayer: { getCurrentPlayer: async () => undefined }, storeCurrentPlayer: { setCurrentPlayerCurrentRankStats: keep }, storeSettings: { setCurrentPlayerConnectCode: () => {} },
		});
		open.push(dolphin);
		await wait(5000);
		says(ConnectionStatus.CONNECTED);
		await wait(0);
		expect([states.at(-1), memory.initMemoryRead.mock.calls.length, injector.injectIntoGame.mock.calls.length]).toEqual(['Connected', 1, 1]);
		expect(keep).toHaveBeenCalledWith(undefined);
	});

	it('adds only what is open and is a game', async () => {
		const { service, open, store } = setup();
		open.push({ pid: 1, program: 'chrome.exe' }, melee);
		expect(await service.addGame('chrome')).toBe("That program isn't a game");
		expect(await service.addGame('kite')).toBe('Start the game, then add it');
		expect(await service.addGame({ name: 'melee' } as never)).toBe("That program isn't a game");
		expect(store.getAddedGames()).toEqual([]);
	});
});
