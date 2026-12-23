import 'reflect-metadata';
import { EventEmitter } from 'events';
import { DirectService } from '../../electron/services/directService';
import { TypedEmitter } from '../../frontend/src/lib/utils/customEventEmitter';
import { CODE_LETTERS, DIRECT, joinLink, shortCode } from '../../frontend/src/lib/utils/shortCode';
import { HOST_DATA_TOPICS } from '../../frontend/src/lib/utils/authTopics';

/** The hidden window: `says` is its page talking to Froggi, `told` is what Froggi told the page. */
class MockWindow {
	static all: MockWindow[] = [];
	told: any[] = [];
	other: MockWindow | null = null;
	webContents = { ipc: new EventEmitter(), send: (_: string, message: any) => { this.told.push(message); if (message.text) this.other?.says({ text: message.text }); } };
	constructor() { MockWindow.all.push(this); }
	says(message: object) { this.webContents.ipc.emit('direct', {}, message); }
	loadFile = async () => undefined;
	destroy = () => undefined;
	isDestroyed = () => false;
}
const mockWindow = MockWindow;
jest.mock('electron', () => ({ BrowserWindow: function () { return new mockWindow(); } }));

function froggi() {
	const client = new TypedEmitter(), handler = { sendMessage: jest.fn(), bingoPeerWss: new EventEmitter(), ironManPeerWss: new EventEmitter() };
	const log = { info: jest.fn(), error: jest.fn(), warn: jest.fn(), debug: jest.fn() };
	return { client, handler, log, direct: new DirectService(log as any, { once: jest.fn() } as any, client, handler as any) };
}
const until = async (ready: () => unknown) => { while (!ready()) await new Promise((done) => setTimeout(done, 5)); };

/** Two Froggis with the same code, whose pages have found each other. */
async function pair() {
	MockWindow.all = [];
	const host = froggi(), guest = froggi();
	host.direct.game = 'bingo';
	host.client.emit('DirectHost');
	guest.client.emit('DirectJoin', ` ${host.direct.state!.code.toLowerCase()} `);
	const [a, b] = MockWindow.all;
	await until(() => a.told.length && b.told.length);
	[a.other, b.other] = [b, a];
	const start = [a.told[0].start, b.told[0].start];
	for (const window of [b, a]) window.says({ status: 'connected' });
	return { host, guest, a, b, start };
}

describe('Playing with a friend by short code', () => {
	it('reads the code from what people type or paste, and leaves the long codes alone', () => {
		for (const raw of ['F7KQ2', ' f7kq2\n', 'froggi://join/F7KQ2', joinLink('F7KQ2')]) expect(shortCode(raw)).toBe('F7KQ2');
		for (const raw of ['F7KQ', 'F7KQ22', 'F7KO2', 'https://abc.ngrok-free.app', 'Hx9fQWERTYasdf', '']) expect(shortCode(raw)).toBeNull();
	});

	it('both meet in the same room, which does not tell the code', async () => {
		const { host, start, a } = await pair();
		const { code } = host.direct.state!;
		expect([...code].every((letter) => CODE_LETTERS.includes(letter))).toBe(true);
		expect(start.map(({ role }) => role)).toEqual(['host', 'guest']);
		expect([start[0].room, start[0].password]).toEqual([start[1].room, start[1].password]);
		expect(start[0].room).not.toBe(start[0].password);
		expect(JSON.stringify(a.told)).not.toContain(code);
	});

	it('carries a game both ways, and tells when it ends', async () => {
		const { host, guest } = await pair();
		expect(guest.direct.state).toMatchObject({ role: 'guest', status: 'connected', game: 'bingo' });
		const heard: string[] = [];
		host.handler.bingoPeerWss.on('connection', (ws) => {
			ws.on('message', (text: string) => { heard.push(`host: ${text}`); ws.send('welcome'); });
			ws.on('close', () => heard.push('host: closed'));
		});
		const ws = guest.direct.socketTo('bingo', DIRECT);
		ws.on('open', () => { ws.send('hello'); ws.ping(); });
		ws.on('message', (text) => heard.push(`guest: ${text}`));
		ws.on('pong', () => heard.push('guest: pong'));
		await until(() => heard.length === 3);
		ws.close();
		expect(heard).toEqual(['host: hello', 'guest: welcome', 'guest: pong', 'host: closed']);
	});

	it('the guest follows the host to the next game', async () => {
		const { host, guest } = await pair();
		host.direct.game = null;
		expect(guest.direct.state!.game).toBeNull();
		host.direct.game = 'ironman';
		expect(guest.direct.state!.game).toBe('ironman');
	});

	it('a lost line closes the game, and there is no way in until it is back', async () => {
		const { guest, b } = await pair(), closed = jest.fn(), opened = jest.fn();
		await new Promise((open) => guest.direct.socketTo('bingo', DIRECT).on('close', closed).on('open', open));
		b.says({ status: 'waiting' });
		expect(closed).toHaveBeenCalledTimes(1);
		const next = guest.direct.socketTo('bingo', DIRECT);
		next.on('open', opened).on('close', closed);
		await until(() => closed.mock.calls.length === 2);
		expect(opened).not.toHaveBeenCalled();
	});

	it('trusts nothing from the other side', async () => {
		const { host, guest, a, b } = await pair(), connected = jest.fn();
		for (const { handler } of [host, guest]) for (const wss of [handler.bingoPeerWss, handler.ironManPeerWss]) wss.on('connection', connected);
		b.says({ text: JSON.stringify({ open: 'bingo' }) }); // a host cannot walk into the guest
		b.says({ text: JSON.stringify({ game: 'poker' }) });
		for (const text of ['{', 'null', '1', JSON.stringify({ open: 'constructor' }), JSON.stringify({ text: { a: 1 } })]) a.says({ text });
		for (const text of ['{', 'null', '1', 'true', '"x"', '[]']) b.says({ text });
		expect(connected).not.toHaveBeenCalled();
		expect(guest.direct.state!.game).toBeNull();
	});

	it('a try for the other game, from before, leaves the one that runs alone', async () => {
		const { host, guest } = await pair(), closed = jest.fn(), other = jest.fn();
		await new Promise((open) => guest.direct.socketTo('bingo', DIRECT).on('close', closed).on('open', open));
		const wrong = guest.direct.socketTo('ironman', DIRECT);
		wrong.on('close', other);
		await until(() => other.mock.calls.length);
		guest.direct.socketTo('ironman', DIRECT).close();
		expect([closed.mock.calls.length, host.direct.state!.status]).toEqual([0, 'connected']);
	});

	it('a guest hears after twenty seconds that there is no game, also when the host left', async () => {
		const { guest, b } = await pair();
		jest.useFakeTimers();
		b.says({ status: 'waiting' });
		jest.advanceTimersByTime(19000);
		expect(guest.direct.state!.status).toBe('waiting');
		jest.advanceTimersByTime(1000);
		expect(guest.direct.state!.status).toBe('nobody');
		b.says({ status: 'connected' });
		jest.advanceTimersByTime(60000);
		expect(guest.direct.state!.status).toBe('connected');
		jest.useRealTimers();
	});

	it('keeps the code out of the log and away from viewers', async () => {
		const { host } = await pair();
		expect(JSON.stringify(host.log.info.mock.calls)).not.toContain(host.direct.state!.code);
		expect(HOST_DATA_TOPICS).toContain('DirectState');
	});

	it('leaving ends the game for both, and the page says goodbye', async () => {
		const { host, guest, a } = await pair(), closed = jest.fn();
		await new Promise((open) => guest.direct.socketTo('bingo', DIRECT).on('close', closed).on('open', open));
		host.client.emit('DirectLeave');
		expect(closed).toHaveBeenCalledTimes(1);
		expect(host.direct.state).toBeNull();
		expect(a.told.at(-1)).toEqual({ stop: true });
	});
});
