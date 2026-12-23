import { randomInt, scrypt } from 'crypto';
import { BrowserWindow } from 'electron';
import type { ElectronLog } from 'electron-log';
import { EventEmitter } from 'events';
import path from 'path';
import { delay, inject, singleton } from 'tsyringe';
import WebSocket from 'ws';
import { TypedEmitter } from '../../frontend/src/lib/utils/customEventEmitter';
import { CODE_LENGTH, CODE_LETTERS, DIRECT, shortCode } from '../../frontend/src/lib/utils/shortCode';
import type { DirectState } from '../../frontend/src/lib/models/types/direct';
import { scopedLog } from '../utils/logger';
import { MessageHandler } from './messageHandler';

type Game = NonNullable<DirectState['game']>;
/** What goes over the line. A game talks through `text`, everything else is about the line itself. */
type Frame = { game?: Game | null; open?: Game; text?: string; ping?: true; pong?: true; close?: true };

const NOBODY_MS = 20000;

/** A game's connection through the line. It looks like a `ws`, so the games do not know how the friend came. */
class DirectSocket extends EventEmitter {
	readyState: number = WebSocket.OPEN;

	constructor(private tell: (frame: Frame) => void) {
		super();
	}

	send(text: string) {
		this.tell({ text });
	}

	ping() {
		this.tell({ ping: true });
	}

	close() {
		if (this.readyState === WebSocket.OPEN) this.tell({ close: true });
		this.closed();
	}

	terminate() {
		this.close();
	}

	/** Closed by the friend, or the line is gone. */
	closed() {
		if (this.readyState === WebSocket.CLOSED) return;
		this.readyState = WebSocket.CLOSED;
		this.emit('close');
	}
}

/**
 * Playing with a friend by a short code: the two computers talk directly (WebRTC), without ngrok or Tailscale.
 * The browser in Electron does the work, in a hidden window (`frontend/direct/page.js`) that only lives while it is used.
 */
@singleton()
export class DirectService {
	state: DirectState | null = null;
	private hostedGame: Game | null = null;
	private window: BrowserWindow | null = null;
	private socket: DirectSocket | null = null;
	private nobody: ReturnType<typeof setTimeout> | undefined;

	constructor(
		@inject('ElectronLog') private log: ElectronLog,
		@inject('BrowserWindow') mainWindow: BrowserWindow,
		@inject('ClientEmitter') clientEmitter: TypedEmitter,
		@inject(delay(() => MessageHandler)) private messageHandler: MessageHandler,
	) {
		this.log = scopedLog(this.log, 'Direct');
		clientEmitter.on('DirectHost', () => {
			if (this.state?.role === 'host') return;
			void this.open('host', Array.from({ length: CODE_LENGTH }, () => CODE_LETTERS[randomInt(CODE_LETTERS.length)]).join(''));
		});
		clientEmitter.on('DirectJoin', (raw) => {
			const code = shortCode(raw);
			if (code) void this.open('guest', code);
		});
		clientEmitter.on('DirectLeave', () => this.leave());
		// A hidden window keeps the app running after its last visible one.
		mainWindow.once('closed', () => this.window?.destroy());
	}

	/** The game this Froggi hosts right now, for a friend who comes by code or by web address. */
	get game(): Game | null {
		return this.hostedGame;
	}

	set game(game: Game | null) {
		this.hostedGame = game;
		this.tell({ game });
	}

	/** Guest: the way to the friend's game, by code or by web address (ngrok, Tailscale). */
	socketTo(game: Game, address: string): WebSocket {
		if (address !== DIRECT) return new WebSocket(`${address.replace(/^http/, 'ws').replace(/\/$/, '')}/${game}-peer`);
		const socket = this.newSocket();
		setImmediate(() => {
			if (socket.readyState !== WebSocket.OPEN) return;
			// Only into the game the host has open: a try for another one must not cut the one that runs.
			if (this.state?.status !== 'connected' || this.state.game !== game) return socket.closed();
			this.use(socket);
			this.tell({ open: game });
			socket.emit('open');
		});
		return socket as unknown as WebSocket;
	}

	/** Only the connection in use may speak. */
	private newSocket(): DirectSocket {
		const socket: DirectSocket = new DirectSocket((frame) => {
			if (this.socket === socket) this.tell(frame);
		});
		return socket;
	}

	private use(socket: DirectSocket) {
		const before = this.socket;
		this.socket = socket;
		before?.closed();
	}

	private async open(role: DirectState['role'], code: string) {
		this.leave();
		const window = new BrowserWindow({
			show: false,
			webPreferences: { preload: path.join(__dirname, '../direct/preload.js'), backgroundThrottling: false, sandbox: true, partition: 'direct' },
		});
		this.window = window;
		window.webContents.ipc.on('direct', (_event, message) => this.window === window && this.onPage(message));
		this.setState({ role, code, status: 'waiting', game: null });
		try {
			// The public servers see the name of the room. Made slow, so nobody can try every code to read who plays.
			const key = await new Promise<string>((resolve, reject) =>
				scrypt(code, 'froggi', 48, { N: 2 ** 17, maxmem: 2 ** 28 }, (err, bytes) => (err ? reject(err) : resolve(bytes.toString('hex')))));
			if (this.window !== window) return;
			await window.loadFile(path.join(__dirname, '../direct/page.html'));
			window.webContents.send('direct', { start: { role, room: key.slice(0, 32), password: key.slice(32) } });
			this.log.info(role === 'host' ? 'Hosting by code' : 'Joining by code');
		} catch (err) {
			if (this.window === window) this.log.error('The direct line did not open:', err);
		}
	}

	private leave() {
		clearTimeout(this.nobody);
		this.socket?.close();
		this.socket = null;
		const { window } = this;
		this.window = null;
		if (window && !window.isDestroyed()) {
			window.webContents.send('direct', { stop: true }); // says goodbye first
			setTimeout(() => window.isDestroyed() || window.destroy(), 1000);
		}
		if (this.state) this.setState(null);
	}

	private setState(state: DirectState | null) {
		if (state?.status !== this.state?.status) {
			clearTimeout(this.nobody);
			if (state?.role === 'guest' && state.status === 'waiting') this.nobody = setTimeout(() => this.setState({ ...this.state!, status: 'nobody' }), NOBODY_MS);
		}
		this.state = state;
		this.messageHandler.sendMessage('DirectState', state);
	}

	/** The game is posted on the Froggi Discord (LobbyService). */
	set isPublic(isPublic: boolean) {
		if (this.state) this.setState({ ...this.state, isPublic });
	}

	private tell(frame: Frame) {
		if (this.state?.status === 'connected') this.window?.webContents.send('direct', { text: JSON.stringify(frame) });
	}

	private onPage({ status, text }: { status?: DirectState['status']; text?: string }) {
		if (!this.state) return;
		if (text !== undefined) return this.onFrame(text);
		if (!status || status === this.state.status) return;
		this.log.info(`Direct line: ${status}`);
		this.setState({ ...this.state, status, game: null });
		if (status !== 'connected') this.socket?.closed();
		else if (this.state.role === 'host') this.tell({ game: this.game });
	}

	/** From the friend's computer: trust nothing. The games check what is in `text`. */
	private onFrame(raw: string) {
		let frame: Frame;
		try {
			frame = JSON.parse(raw);
		} catch {
			return;
		}
		if (typeof frame !== 'object' || !frame) return;
		const isGame = (game: unknown): game is Game => game === 'bingo' || game === 'ironman';
		if (this.state!.role === 'guest' && 'game' in frame) this.setState({ ...this.state!, game: isGame(frame.game) ? frame.game : null });
		if (this.state!.role === 'host' && isGame(frame.open)) {
			this.use(this.newSocket());
			this.messageHandler[frame.open === 'bingo' ? 'bingoPeerWss' : 'ironManPeerWss'].emit('connection', this.socket);
		}
		if (typeof frame.text === 'string') this.socket?.emit('message', frame.text);
		if (frame.ping) this.tell({ pong: true });
		if (frame.pong) this.socket?.emit('pong');
		if (frame.close) this.socket?.closed();
	}
}
