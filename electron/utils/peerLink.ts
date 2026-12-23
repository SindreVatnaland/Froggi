import type { EventEmitter } from 'events';
import type { ElectronLog } from 'electron-log';
import WebSocket from 'ws';

const PING_MS = 5000;
const RETRY_MS = 3000;
const RETRIES = 40;

/**
 * The connection to the one friend in an online minigame: they come to us (host) or we go to them (guest).
 * Both say hello first; the games must match, so both need the same version of Froggi.
 * A guest who loses the connection keeps trying for two minutes.
 */
export class PeerLink<Message extends { type: string; version?: string }> {
	private socket: WebSocket | null = null;
	private retry: ReturnType<typeof setTimeout> | undefined;

	constructor(
		private log: ElectronLog,
		private version: string,
		private on: {
			fromGuest: (message: Message) => void;
			fromHost: (message: Message) => void;
			/** They left, or the connection was lost. Not called for our own `close()`. */
			gone: () => void;
			/** For the user: why it did not work. */
			failed: (reason: string) => void;
		},
	) {}

	get open(): boolean {
		return this.socket?.readyState === WebSocket.OPEN;
	}

	send(message: Message) {
		if (this.open) this.socket!.send(JSON.stringify(message));
	}

	close() {
		clearTimeout(this.retry);
		const ws = this.socket;
		this.socket = null;
		ws?.close();
	}

	/** Host: one friend may come in while `isOpen()`. */
	host(server: Pick<EventEmitter, 'on'>, isOpen: () => boolean) {
		server.on('connection', (ws: WebSocket) => {
			const mayJoin = () => !this.open && isOpen();
			if (!mayJoin()) return ws.close(1008, 'No open place');
			this.listen(ws, (message) => {
				if (this.socket !== ws) {
					if (!mayJoin()) return ws.close(1008, 'No open place');
					if (message.version !== this.version) {
						this.on.failed(this.differs(message.version));
						ws.send(JSON.stringify({ type: 'OtherVersion', version: this.version }));
						return ws.close(1008, 'Other version');
					}
					this.socket = ws;
				}
				this.on.fromGuest(message);
			}, this.on.gone);
		});
	}

	/** Guest: go to a friend and say `hello`. */
	connect(url: string, hello: Message, retriesLeft = 0) {
		this.close();
		const ws = new WebSocket(url);
		this.socket = ws;
		let isIn = false;
		ws.on('open', () => ws.send(JSON.stringify({ ...hello, version: this.version })));
		this.listen(ws, (message) => {
			if (this.socket !== ws) return;
			if (!isIn && message.version !== this.version) {
				this.on.failed(this.differs(message.version));
				return this.close();
			}
			isIn = true;
			this.on.fromHost(message);
		}, () => {
			const tries = isIn ? RETRIES : retriesLeft - 1;
			if (!isIn && !retriesLeft) this.on.failed('Could not connect. Ask your friend to check that they are still hosting.');
			this.on.gone();
			if (tries > 0) this.retry = setTimeout(() => this.connect(url, hello, tries), RETRY_MS);
		});
	}

	private listen(ws: WebSocket, onMessage: (message: Message) => void, onGone: () => void) {
		ws.on('message', (raw) => {
			try {
				onMessage(JSON.parse(raw.toString()));
			} catch (err) {
				this.log.error('Peer message error:', err);
			}
		});
		// A cut line does not close by itself: no answer to a ping means they are gone.
		let answered = true;
		ws.on('pong', () => (answered = true));
		const beat = setInterval(() => {
			if (ws.readyState !== WebSocket.OPEN) return;
			if (!answered) return ws.terminate();
			answered = false;
			ws.ping();
		}, PING_MS);
		beat.unref?.();
		ws.on('error', (err) => this.log.error('Peer connection error:', err));
		ws.on('close', () => {
			clearInterval(beat);
			if (this.socket !== ws) return;
			this.socket = null;
			onGone();
		});
	}

	private differs(theirs: string | undefined): string {
		return `Your friend has Froggi ${theirs ?? 'in an older version'}, you have ${this.version}. Update both to play together.`;
	}
}
