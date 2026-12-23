import { EventEmitter } from 'events';

/**
 * Stands in for `ws`: two services in one test, joined by a connection that carries what one sends to the other.
 * Use: `jest.mock('ws', () => require('./helpers/peers').FakeSocket)`, then set `FakeSocket.host` to the host's peer server.
 */
export class FakeSocket extends EventEmitter {
	static OPEN = 1;
	static host: EventEmitter | null = null;
	readyState = 1;
	private other: FakeSocket | null = null;

	constructor(url?: string) {
		super();
		if (!url) return;
		const other = new FakeSocket();
		this.other = other;
		other.other = this;
		setImmediate(() => {
			FakeSocket.host?.emit('connection', other);
			this.emit('open');
		});
	}

	send(text: string) {
		this.other?.emit('message', text);
	}

	/** Set to true: the line is cut, and neither side is told. */
	static dead = false;

	ping() {
		if (!FakeSocket.dead) this.emit('pong');
	}

	terminate() {
		this.close();
	}

	close() {
		if (this.readyState !== 1) return;
		this.readyState = 3;
		this.emit('close');
		const { other } = this;
		this.other = null;
		other?.close();
	}
}
