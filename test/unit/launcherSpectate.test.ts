import 'reflect-metadata';
import type { AddressInfo } from 'net';
import { WebSocketServer, type WebSocket } from 'ws';
import { LauncherSpectate } from '../../electron/services/launcherSpectate';

/** The Slippi Launcher's Spectate Remote Control (spectate-protocol), as far as Froggi talks to it. The real one is never asked. */
class StandIn {
	server = new WebSocketServer({ port: 0, host: '127.0.0.1', handleProtocols: (offered) => (offered.has('spectate-protocol') ? 'spectate-protocol' : false) });
	client: WebSocket | undefined;
	protocol = '';
	heard: any[] = [];
	broadcasts = [{ id: 'b1', name: 'NOVA#1', broadcaster: { name: 'Nova', uid: 'u1' } }, { id: 'b2', name: 'KITE#2', broadcaster: { name: 'Kite', uid: 'u2' } }];
	private windows = 0;
	constructor() {
		this.server.on('connection', (ws) => {
			if (this.client) return ws.close(); // one at a time
			this.client = ws;
			this.protocol = ws.protocol;
			this.say({ op: 'spectating-broadcasts-event', spectatingBroadcasts: [] });
			ws.on('close', () => (this.client = undefined));
			ws.on('message', (data) => {
				const said = JSON.parse(String(data));
				this.heard.push(said);
				if (said.op === 'list-broadcasts-request') this.say({ op: 'list-broadcasts-response', broadcasts: this.broadcasts });
				if (said.op === 'spectate-broadcast-request') this.say({ op: 'spectate-broadcast-response', broadcastId: said.broadcastId, dolphinId: said.dolphinId ?? `spectate-${++this.windows}`, path: '/Spectate' });
			});
		});
	}
	say = (what: unknown) => this.client!.send(typeof what === 'string' ? what : JSON.stringify(what));
	port = () => (this.server.address() as AddressInfo).port;
}

const log: any = { info() {}, debug() {}, warn: jest.fn(), error() {} };
log.scope = () => log;
const until = async (test: () => unknown) => { for (let i = 0; i < 300 && !test(); i++) await new Promise((resolve) => setTimeout(resolve, 10)); expect(!!test()).toBe(true); };
const open: (() => void)[] = [];
afterEach(() => open.splice(0).forEach((close) => close()));
const froggi = async (port: number | undefined) => {
	const launcher = new LauncherSpectate(log, { getSlippiLauncherSettings: () => ({ spectateRemoteControlPort: port }), getCurrentPlayerConnectCode: () => 'HOST#1' } as never);
	open.push(() => launcher.want(false));
	return launcher;
};
const connected = async () => {
	const there = new StandIn();
	await new Promise((resolve) => there.server.once('listening', resolve));
	open.push(() => { there.server.clients.forEach((ws) => ws.terminate()); there.server.close(); });
	const launcher = await froggi(there.port());
	launcher.want(true);
	await until(() => launcher.broadcasts.length);
	return { there, launcher };
};

it('asks for the broadcasts, and leaves when nobody needs them', async () => {
	const { there, launcher } = await connected();
	expect([there.protocol, launcher.connected, launcher.broadcasts]).toEqual(['spectate-protocol', true, [{ id: 'b1', name: 'NOVA#1', player: 'Nova' }, { id: 'b2', name: 'KITE#2', player: 'Kite' }]]);
	let told = 0;
	launcher.changed = () => told++;
	launcher.want(false);
	expect([launcher.connected, launcher.broadcasts, told]).toEqual([false, [], 1]);
	await until(() => !there.client);
});

it('one Dolphin for every match, until the person closes it', async () => {
	const { there, launcher } = await connected();
	const closed: string[] = [];
	launcher.closed = (id) => closed.push(id);
	launcher.watch('b1');
	await until(() => launcher.isOpen('b1'));
	there.say({ op: 'new-file-event', broadcastId: 'b1', dolphinId: 'spectate-1', filePath: '/Spectate/one.slp' });
	await until(() => launcher.broadcasterOf('/Spectate/one.slp'));
	launcher.watch('b2');
	await until(() => launcher.isOpen('b2'));
	expect([launcher.isOpen('b1'), launcher.broadcasterOf('/Spectate/one.slp'), launcher.broadcasterOf('/other.slp')]).toEqual([false, 'NOVA#1', undefined]);
	expect(there.heard.filter(({ op }) => op === 'spectate-broadcast-request')).toEqual([{ op: 'spectate-broadcast-request', broadcastId: 'b1' }, { op: 'spectate-broadcast-request', broadcastId: 'b2', dolphinId: 'spectate-1' }]);
	there.say({ op: 'dolphin-closed-event', dolphinId: 'spectate-1' });
	await until(() => closed.length);
	expect([closed, launcher.isOpen('b2')]).toEqual([['b2'], false]);
});

it('says when a game is complete, and nonsense changes nothing', async () => {
	const { there, launcher } = await connected();
	const ended: string[] = [];
	launcher.ended = (file) => ended.push(file);
	for (const odd of ['nonsense', 'null', { op: 'list-broadcasts-response', broadcasts: 'many' }, { op: 'list-broadcasts-response', err: 'not signed in' }, { op: 'new-file-event', filePath: 4 }, { op: 'else' }]) there.say(odd);
	there.say({ op: 'game-end-event', broadcastId: 'b1', dolphinId: 'x', filePath: '/Spectate/one.slp' });
	await until(() => ended.length);
	expect([ended, launcher.broadcasts.length]).toEqual([['/Spectate/one.slp'], 2]);
});

it('no launcher there: nobody hears of it', async () => {
	log.warn.mockClear();
	const launcher = await froggi(9); // nothing listens there
	launcher.changed = () => { throw new Error('told'); };
	launcher.want(true);
	await new Promise((resolve) => setTimeout(resolve, 200));
	launcher.watch('b1');
	expect([launcher.connected, log.warn.mock.calls]).toEqual([false, []]);
});
