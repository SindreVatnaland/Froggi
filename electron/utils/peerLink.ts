import type { EventEmitter } from 'events';
import type { ElectronLog } from 'electron-log';
import WebSocket from 'ws';

const PING_MS = 5000;
const RETRY_MS = 3000;
/** After two minutes: the friend may be back much later. */
const SLOW_RETRY_MS = 15000;

/** Another person than the friend from before? One without a Slippi code can be the same one. */
export const isSomebodyElse = (before: string | null | undefined, now: string | null | undefined) => !!before && !!now && before !== now;

/** What the other Froggi says about itself is shown and used later: text only, and not endless. */
const checked = (message: Record<string, unknown>) => {
	for (const key of ['version', 'playerName', 'connectCode', 'twitchUsername']) {
		const value = message[key];
		if (typeof value === 'string') message[key] = value.slice(0, 40);
		else delete message[key];
	}
	return message;
};

/**
 * The connection to the one friend in an online minigame: they come to us (host) or we go to them (guest).
 * Both say hello first; the games must match, so both need the same version of Froggi.
 * A guest who loses the connection keeps trying until they leave.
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
			ws.on('error', (err) => this.log.error('Peer connection error:', err));
			const mayJoin = () => !this.open && isOpen();
			if (!mayJoin()) return ws.close(1008, 'No open place');
			this.listen(ws, (message) => {
				if (ws.readyState !== WebSocket.OPEN) return; // I closed it, and this was still on the way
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

	/** Guest: go to a friend and say `hello`. `tries`: how often since the connection was lost. */
	connect(open: () => WebSocket, hello: Message, tries?: number) {
		this.close();
		const ws = open();
		ws.on('error', (err) => this.log.error('Peer connection error:', err));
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
			const isFirst = !isIn && tries === undefined;
			if (isFirst) this.on.failed('Could not connect. Ask your friend to check that they are still hosting.');
			if (isIn || isFirst) this.on.gone();
			if (isFirst) return;
			const next = isIn ? 0 : tries! + 1;
			this.retry = setTimeout(() => this.connect(open, hello, next), next < 40 ? RETRY_MS : SLOW_RETRY_MS);
		});
	}

	private listen(ws: WebSocket, onMessage: (message: Message) => void, onGone: () => void) {
		ws.on('message', (raw) => {
			try {
				onMessage(checked(JSON.parse(raw.toString())) as Message);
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
