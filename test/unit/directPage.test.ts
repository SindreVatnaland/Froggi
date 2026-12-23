import fs from 'fs';
import path from 'path';

// frontend/direct/page.js, the hidden page behind a short code. It runs in a browser window, so here it gets a pretend room.
const source = fs.readFileSync(path.join(__dirname, '../../../frontend/direct/page.js'), 'utf8').replace(/^import .*$/m, '');

class Room {
	private peers = new Map<string, any>();
	relays = { one: { readyState: 1 } };

	/** One Froggi's page. `said` is what it tells Froggi. */
	enter(id: string, role: 'host' | 'guest') {
		const said: any[] = [], me: any = {};
		const room = {
			makeAction: () => ({
				send: async (message: object, { target }: { target: string }) => void this.peers.get(target)?.hear(message, { peerId: id }),
				onMessage: (hear: unknown) => (me.hear = hear),
			}),
			onPeerJoin: (joined: unknown) => (me.joined = joined),
			onPeerLeave: (left: unknown) => (me.left = left),
			onError: (error: unknown) => (me.error = error),
			getPeers: () => Object.fromEntries([...this.peers].filter(([other]) => other !== id)),
			leave: () => this.leave(id),
		};
		const froggi = { send: (message: object) => said.push(message), onMessage: (listener: unknown) => (me.fromFroggi = listener) };
		new Function('window', 'joinRoom', 'getRelaySockets', source)({ froggi }, () => room, () => this.relays);
		me.fromFroggi({ start: { room: 'room', password: 'password', role } });
		for (const [other, peer] of this.peers) {
			peer.joined({ peerId: id });
			me.joined({ peerId: other });
		}
		this.peers.set(id, me);
		return { said, status: () => said.filter((s) => s.status).map((s) => s.status), say: (text: string) => me.fromFroggi({ text }), error: (code: string) => me.error({ code }) };
	}

	leave(id: string) {
		this.peers.delete(id);
		for (const peer of this.peers.values()) peer.left({ peerId: id });
	}
}

describe('the page behind a short code', () => {
	beforeEach(() => void jest.useFakeTimers());
	afterEach(() => void jest.useRealTimers());
	const wait = async (seconds: number) => {
		for (let i = 0; i < seconds; i++) {
			jest.advanceTimersByTime(1000);
			for (let n = 0; n < 20; n++) await Promise.resolve();
		}
	};

	it('one friend at a time: the next one hears that the place is taken, and comes in when it is free', async () => {
		const room = new Room(), host = room.enter('h', 'host'), first = room.enter('a', 'guest');
		await wait(1);
		const second = room.enter('b', 'guest');
		await wait(10);
		expect([host.status(), first.status(), new Set(second.status())]).toEqual([['connected'], ['connected'], new Set(['full'])]);
		second.say('let me in');
		first.say('hello');
		await wait(1);
		expect(host.said.filter((s) => s.text)).toEqual([{ text: 'hello' }]);
		room.leave('a');
		await wait(4);
		expect([host.status(), second.status().at(-1)]).toEqual([['connected', 'waiting', 'connected'], 'connected']);
	});

	it('two friends at the same moment: one is in, the other knows', async () => {
		const room = new Room(), host = room.enter('h', 'host'), both = [room.enter('a', 'guest'), room.enter('b', 'guest')];
		await wait(10);
		expect(host.status()).toEqual(['connected']);
		expect(both.map((guest) => guest.status().at(-1)).sort()).toEqual(['connected', 'full']);
	});

	it('a friend who restarted comes in again as soon as the host has noticed', async () => {
		const room = new Room(), host = room.enter('h', 'host');
		room.enter('before', 'guest');
		await wait(1);
		const after = room.enter('after', 'guest');
		await wait(9);
		expect(after.status().at(-1)).toBe('full');
		room.leave('before');
		await wait(4);
		expect([after.status().at(-1), host.status().at(-1)]).toEqual(['connected', 'connected']);
	});

	it('no public server answers: that is told, and also when one does again', async () => {
		const room = new Room(), host = room.enter('h', 'host');
		room.relays.one.readyState = 3;
		host.error('relay-failed');
		await wait(30);
		expect(host.status()).toEqual(['offline']);
		room.relays.one.readyState = 1;
		await wait(30);
		expect(host.status()).toEqual(['offline', 'waiting']);
	});
});
