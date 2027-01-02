import 'reflect-metadata';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { decode, encode } from '@msgpack/msgpack';
import { WebSocketServer } from 'ws';
import type { AddressInfo } from 'net';
import { ConnectionState } from '../../frontend/src/lib/models/enum';
import { DEMO_FLOWS } from '../../frontend/src/lib/content/demoFlows';
import type { Flow, FlowAction } from '../../frontend/src/lib/models/types/flow';
import { forFile, renameFile } from '../../electron/utils/fileNames';
import { TypedEmitter } from '../../frontend/src/lib/utils/customEventEmitter';

const home = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'froggi-recording-')));
const mockHome = home;
jest.mock('electron', () => ({ app: { getPath: () => mockHome, getVersion: () => '1.0.0' }, dialog: {} }));
jest.mock('electron-store', () => class { get = () => undefined; set = () => {}; delete = () => {}; });
jest.mock('../../electron/utils/obsProcess', () => ({ isObsRunning: async () => false, enableObsWebsocket: () => false, getObsWebsocketConfig: () => null }));
/* eslint-disable @typescript-eslint/no-require-imports */
const { FlowService } = require('../../electron/services/flowService') as typeof import('../../electron/services/flowService');
const { ObsWebSocket } = require('../../electron/services/obs') as typeof import('../../electron/services/obs');
const none: any = new Proxy({}, { get: (_, key) => (key === 'then' ? undefined : key === 'scope' ? () => none : () => undefined) });
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** OBS as obs-websocket 5 speaks: it answers a stop with the file at once, and closes the file a moment later. */
const stand = { recording: false, streaming: false, tell: (_event: string, _state: string) => {}, starts: true, slow: 60, asked: [] as string[], file: '', closed: false };
const server = new WebSocketServer({ port: 0, host: '127.0.0.1', handleProtocols: () => 'obswebsocket.msgpack' });
server.on('connection', (socket) => {
	const say = (op: number, d: object) => socket.send(encode({ op, d }));
	const state = (name: string) => say(5, { eventType: 'RecordStateChanged', eventIntent: 64, eventData: { outputActive: name === 'STARTED', outputState: `OBS_WEBSOCKET_OUTPUT_${name}`, outputPath: stand.file } });
	stand.tell = (eventType, name) => say(5, { eventType, eventIntent: 64, eventData: { outputActive: name === 'STARTED', outputState: `OBS_WEBSOCKET_OUTPUT_${name}` } });
	say(0, { obsWebSocketVersion: '5.5.0', rpcVersion: 1 });
	socket.on('message', (raw: Buffer) => {
		const { op, d } = decode(raw) as { op: number; d: { requestType: string; requestId: string } };
		if (op === 1) return say(2, { negotiatedRpcVersion: 1 });
		const known: Record<string, object> = { GetInputList: { inputs: [] }, GetSceneList: { scenes: [] }, GetRecordStatus: { outputActive: stand.recording }, GetStreamStatus: { outputActive: stand.streaming }, StartRecord: {}, StopRecord: { outputPath: stand.file } };
		const answer = known[d.requestType];
		if (/Record/.test(d.requestType)) stand.asked.push(d.requestType);
		if (d.requestType === 'StartRecord') {
			state('STARTING');
			setTimeout(() => ((stand.recording = stand.starts), state(stand.starts ? 'STARTED' : 'STOPPED')), stand.slow);
		}
		if (d.requestType === 'StopRecord') {
			state('STOPPING');
			setTimeout(() => ((stand.recording = false), (stand.closed = true), state('STOPPED')), stand.slow);
		}
		say(7, { requestType: d.requestType, requestId: d.requestId, requestStatus: answer ? { result: true, code: 100 } : { result: false, code: 600, comment: 'Not here' }, ...(answer && { responseData: answer }) });
	});
});

describe('recording from a flow', () => {
	let connected = ConnectionState.Connected;
	let obs: InstanceType<typeof ObsWebSocket>;
	const made: string[] = [];
	const local = new TypedEmitter();
	let strike: object | undefined = { phase: 'playing', p1Name: 'Echo', p2Name: 'Moss', score: { p1: 0, p2: 1 } };
	const make = (from = local) => new FlowService(none, from, none, none, { initializing: new Promise(() => undefined) } as never, none, none, none, none, { getStrikeState: () => strike } as never, none, none, none, none, { made: (file: string) => (made.push(file), `id of ${path.basename(file)}`) } as never, obs as never, { usedNames: [] } as never, none, none);
	let service: ReturnType<typeof make>;
	const run = async (action: FlowAction, tokens: Record<string, unknown> = {}) => {
		const event = { type: 'gameStart', tokens };
		const said = await service['runAction'](DEMO_FLOWS[0], action, event as never).catch((err: Error) => err.message);
		return { said, ...event.tokens } as { said: string; recording?: string | null; recordingPath?: string | null };
	};
	const write = (name: string, text = 'video') => (fs.writeFileSync(path.join(home, name), text), path.join(home, name));

	beforeAll(async () => {
		if (!server.address()) await new Promise((up) => server.once('listening', up));
		obs = new ObsWebSocket(none, none, new Proxy({}, { get: (_, key) => (key === 'getConnectionState' ? () => connected : key === 'then' ? undefined : () => undefined) }) as never, none, none, none);
		obs['initConnection' as never] = (() => undefined) as never;
		await obs.obs.connect(`ws://127.0.0.1:${(server.address() as AddressInfo).port}`);
		service = make();
	});
	beforeEach(() => Object.assign(stand, { recording: false, streaming: false, starts: true, slow: 60, asked: [], closed: false }));
	afterAll(async () => {
		await obs.obs.disconnect();
		server.close();
		fs.rmSync(home, { recursive: true, force: true });
	});

	it('starts, and is done when OBS records: a stop right after it finds the recording', async () => {
		stand.file = write('2026-12-23 19-42-10.mp4');
		expect((await run({ type: 'obsStartRecording' })).said).toBe('Recording started');
		expect(stand.recording).toBe(true);
		const got = await run({ type: 'obsStopRecording' });
		expect(got).toMatchObject({ recording: 'id of 2026-12-23 19-42-10.mp4', recordingPath: stand.file });
		expect(made).toEqual([stand.file]); // so "File" on a web request may send it
	});

	it('a match that starts while OBS still closes the last film is recorded too', async () => {
		Object.assign(stand, { recording: true, file: write('last.mp4') });
		const last = run({ type: 'obsStopRecording' });
		while (!stand.asked.includes('StopRecord')) await wait(5);
		expect((await run({ type: 'obsStartRecording' })).said).toBe('Recording started');
		expect([(await last).recordingPath, stand.recording]).toEqual([stand.file, true]);
	});

	it('recording already, or not at all, is no error', async () => {
		stand.recording = true;
		expect((await run({ type: 'obsStartRecording' })).said).toBe('OBS was recording already');
		stand.recording = false;
		// What an earlier card handed on isn't this recording.
		expect(await run({ type: 'obsStopRecording', fileName: 'x' }, { recording: 'old', recordingPath: '/old' })).toEqual({ said: 'OBS was not recording', recording: null, recordingPath: null });
		expect(stand.asked.filter((a) => a !== 'GetRecordStatus')).toEqual([]);
	});

	it('follows whether OBS streams or records: a pause still counts, and nothing does once OBS is gone', async () => {
		const { ElectronObsStore } = require('../../electron/services/store/storeObs') as typeof import('../../electron/services/store/storeObs');
		const kept: Record<string, any> = {}, before = (obs as any).storeObs;
		const store = Object.assign(Object.create(ElectronObsStore.prototype), { obsConnectionState: ConnectionState.Connected, store: { get: () => kept, set: (key: string, value: unknown) => void (kept[key.split('.').pop()!] = value) } });
		Object.assign(obs, { storeObs: store });
		expect(store.getLive()).toEqual({ streaming: false, recording: false }); // nothing is known yet
		const after = async (event: string, state: string, now: object) => (Object.assign(stand, now), stand.tell(event, state), await wait(80), store.getLive());
		expect(await after('StreamStateChanged', 'STARTED', { streaming: true })).toEqual({ streaming: true, recording: false });
		expect(await after('RecordStateChanged', 'PAUSED', { recording: true })).toEqual({ streaming: true, recording: true });
		expect(await after('StreamStateChanged', 'STOPPED', { streaming: false })).toEqual({ streaming: false, recording: true });
		store.obsConnectionState = ConnectionState.Disconnected;
		expect(store.getLive()).toEqual({ streaming: false, recording: false });
		Object.assign(obs, { storeObs: before });
	});

	it('when OBS says no, the pages say so in words, with OBS\'s own reason', async () => {
		const told: string[] = [], pages = { sendMessage: (_topic: string, text: string) => told.push(text) };
		Object.assign(obs, { messageHandler: pages });
		expect(await obs.executeCommand('SetCurrentProgramScene', { sceneName: 'Stage' })).toBe(false);
		jest.spyOn(obs.obs, 'call').mockRejectedValueOnce(new Error('Not connected')); // what obs-websocket-js says then
		expect(await obs.executeCommand('SaveReplayBuffer', undefined)).toBe(false);
		Object.assign(obs, { messageHandler: none });
		expect(told).toEqual(['OBS couldn\'t do "set current program scene". Not here', "OBS isn't connected"]);
	});

	it('says when OBS doesn\'t record, or isn\'t there', async () => {
		stand.starts = false;
		expect((await run({ type: 'obsStartRecording' })).said).toBe('OBS did not start recording. Look at Settings, Output in OBS');
		connected = ConnectionState.Disconnected;
		expect((await run({ type: 'obsStartRecording' })).said).toBe('OBS is not connected');
		expect((await run({ type: 'obsStopRecording' })).said).toBe('OBS is not connected');
		connected = ConnectionState.Connected;
	});

	it('gets the name on the card once OBS has closed the file, and never takes the place of another', async () => {
		const stop = async (name: string, tokens = {}) => {
			Object.assign(stand, { recording: true, closed: false, file: write('raw.mkv', name) });
			const rename = jest.spyOn(fs.promises, 'rename').mockImplementationOnce(async (from, to) => (expect(stand.closed).toBe(true), fs.renameSync(from, to)));
			const { recordingPath } = await run({ type: 'obsStopRecording', fileName: name }, tokens);
			rename.mockRestore();
			expect(fs.readFileSync(recordingPath!, 'utf8')).toBe(name);
			return path.basename(recordingPath!);
		};
		const names = { p1Name: 'Nova', p2Name: 'Kite' };
		expect(await stop('{{p1Name}} vs {{p2Name}}', names)).toBe('Nova vs Kite.mkv');
		expect(await stop('{{p1Name}} vs {{p2Name}}', names)).toBe('Nova vs Kite 2.mkv');
		expect(await stop('{{p1Name}} vs {{p2Name}}', names)).toBe('Nova vs Kite 3.mkv');
		expect(await stop('{{p1Name}} vs {{p2Name}}', { p1Name: 'a/b\\..', p2Name: 'C:<x>|"?*.' })).toBe('a b .. vs C x.mkv');
		expect(await stop('../../{{p1Name}}', names)).toBe('Nova.mkv');
		expect((await stop('x'.repeat(400))).length).toBe(124);
		expect(fs.existsSync(path.join(home, 'raw.mkv'))).toBe(false);
	});

	it('a file that can\'t be renamed is still handed on', async () => {
		Object.assign(stand, { recording: true, file: '/not/on/this/computer.mp4' });
		expect(await run({ type: 'obsStopRecording', fileName: 'Nova' })).toMatchObject({ recordingPath: stand.file, said: `Recording saved: ${stand.file} (it keeps this name: the file is not on this computer)` });
	});

	it('names every system takes', () => {
		expect(forFile('Nova vs Kite 2026-12-26 13:05')).toBe('Nova vs Kite 2026-12-26 13.05');
		expect(['CON', 'nul', 'com1', 'Con vs Nul', '..', ' .a. ', 'tab\there', 'Nova: "GG"?'].map(forFile)).toEqual(['CON_', 'nul_', 'com1_', 'Con vs Nul', '', 'a', 'tab here', 'Nova GG']);
	});

	it('tries again while the file is held', async () => {
		const file = write('held.mp4');
		const held = Object.assign(new Error('held'), { code: 'EBUSY' });
		const rename = jest.spyOn(fs.promises, 'rename').mockRejectedValueOnce(held);
		expect(await renameFile(file, 'free')).toBe(path.join(home, 'free.mp4'));
		rename.mockRejectedValue(held);
		await expect(renameFile(path.join(home, 'free.mp4'), 'never', 1)).rejects.toThrow('held');
		rename.mockRestore();
		expect(fs.existsSync(path.join(home, 'free.mp4'))).toBe(true);
	});

	describe('"A set is over"', () => {
		const set = (phase: string, more = {}) => ({ phase, p1Name: 'Nova', p2Name: 'Kite', score: { p1: 2, p2: 1 }, setWinner: null, ...more });
		const ends = (...states: (object | undefined)[]) => {
			const from = new TypedEmitter(), seen: object[] = [];
			const flows = make(from);
			(flows as any).handle = (e: { type: string; tokens: object }) => e.type === 'setEnd' && seen.push(e.tokens);
			states.forEach((s) => from.emit('StrikeState', s as never));
			return seen;
		};
		const won = { p1Name: 'Nova', p2Name: 'Kite', score: '2-1', winner: 'Nova', cancelled: false };
		const off = { ...won, winner: null, cancelled: true };
		beforeAll(() => (strike = undefined));

		it('comes once: when it is won, and not again when the Dashboard is cleared', () => {
			expect(ends(set('charSelect'), set('playing'), set('setComplete'), set('setComplete'), { phase: 'lobby' }, { phase: 'lobby' })).toEqual([won]);
			expect(ends(set('playing'), set('setComplete', { setWinner: 2 }))).toEqual([{ ...won, winner: 'Kite' }]);
		});
		it('comes for a set that is cancelled, with its own names', () => {
			expect(ends(set('striking'), { phase: 'lobby', p1Name: '', p2Name: '', score: { p1: 0, p2: 0 } })).toEqual([off]);
			expect(ends(set('striking'), undefined)).toEqual([off]);
		});
		it('not for a set that starts over, and again for one that was opened again', () => {
			expect(ends(set('playing'), set('charSelect'), set('playing'))).toEqual([]);
			expect(ends(set('playing'), set('setComplete'), set('playing'), set('setComplete'))).toEqual([won, won]);
			expect(ends({ phase: 'lobby' }, undefined, { phase: 'lobby' })).toEqual([]);
		});
		it('also when Froggi was opened in the middle of the set', () => {
			strike = set('playing');
			expect(ends(set('setComplete'))).toEqual([won]);
			strike = undefined;
		});
	});

	it('"start.gg has the result" hands on the words and the names', () => {
		const from = new TypedEmitter(), seen: object[] = [];
		(make(from) as any).handle = (e: object) => seen.push(e);
		const result = { result: 'Nova beats Kite 2-1', winner: 'Nova', score: '2-1', p1Name: 'Nova', p2Name: 'Kite', round: 'Winners Final', dq: false, corrected: false };
		from.emit('ResultConfirmed', result, false);
		expect(seen).toEqual([{ type: 'resultConfirmed', late: false, payload: result, tokens: result }]);
	});

	it('the example "Record every set": a file per set, also for one that is cancelled', async () => {
		const flow = structuredClone(DEMO_FLOWS.find((f) => f.id === 'demo-record-sets')) as Flow;
		const timer = flow.nodes.find((n) => n.id === 'w')!.data as { seconds: number };
		expect(timer.seconds).toBe(10);
		timer.seconds = 0.1;
		const from = new TypedEmitter(), flows = make(from);
		flows['flows'] = [{ ...flow, enabled: true }];
		let active = false; // as state.set.isActive says it: also while a set that is over stands there, until it is played on
		from.on('StrikeState', (s) => (active = !!s && !['lobby', 'setComplete'].includes(s.phase)));
		flows['stateTokens'] = () => ({ 'state.set.isActive': active });
		flows['context'] = () => ({ players: [] }) as never;
		const start = (p1Name: string) => (from.emit('StrikeState', { phase: 'charSelect', p1Name, p2Name: 'Kite', score: { p1: 0, p2: 0 } } as never), from.emit('SetStarted', { p1Name, p2Name: 'Kite', bestOf: 3, ruleset: 'singles', newSet: true }));
		stand.file = write('one.mp4', 'one');
		start('Moss');
		await wait(150);
		expect(stand.recording).toBe(true);
		from.emit('StrikeState', { phase: 'setComplete', p1Name: 'Moss', p2Name: 'Kite', score: { p1: 2, p2: 0 } } as never);
		expect(stand.recording).toBe(true); // the last moments
		await wait(400);
		expect(stand.recording).toBe(false);
		expect(fs.readFileSync(path.join(home, 'Moss vs Kite.mp4'), 'utf8')).toBe('one');
		stand.file = write('two.mp4', 'two');
		start('Echo');
		await wait(150);
		from.emit('StrikeState', { phase: 'lobby' } as never);
		await wait(400);
		expect(fs.readFileSync(path.join(home, 'Echo vs Kite.mp4'), 'utf8')).toBe('two');
		// It wasn't over after all: the recording goes on.
		stand.file = write('three.mp4', 'three');
		start('Nova');
		await wait(350);
		const nova = (phase: string) => from.emit('StrikeState', { phase, p1Name: 'Nova', p2Name: 'Kite', score: { p1: 1, p2: 0 } } as never);
		nova('setComplete');
		nova('playing');
		await wait(400);
		expect(stand.recording).toBe(true);
		// The next set starts before the time is up: a file for each, and nothing stops the new one.
		const asked = stand.asked.length;
		from.emit('StrikeState', { phase: 'lobby' } as never);
		start('Moss');
		await wait(500);
		expect(stand.recording).toBe(true);
		expect(stand.asked.slice(asked).filter((a) => /^St(art|op)Record$/.test(a))).toEqual(['StopRecord', 'StartRecord']);
	});
});
