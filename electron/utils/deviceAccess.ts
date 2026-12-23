import type { IncomingMessage } from 'http';

/** Who is at the other end, and whether they came through the public link (or from the same network). */
export interface Visitor { who: string; link: boolean }

/** After this many wrong passwords, from one person and from all together, there is a pause. Each further one doubles it. They count for a day. */
const FREE = { one: 5, all: 30 }, PAUSE = 30_000, LONGEST = 3_600_000, DAY = 86_400_000;

const plain = (address: string) => address.trim().replace(/^::ffff:/i, '');

/**
 * Everyone on a public link arrives from this computer (Tailscale, ngrok), with their own address in a header. Only its last
 * entry counts: the tunnel wrote it, what stands before it can be made up. Of an IPv6 address the first half, the rest is free to choose.
 */
export function visitorOf(request: Pick<IncomingMessage, 'headers'> & { socket: { remoteAddress?: string } }): Visitor {
	const direct = plain(request.socket.remoteAddress ?? '');
	const link = /^(127\.|::1$|$)/.test(direct);
	const address = (link && plain(String(request.headers['x-forwarded-for'] ?? '').split(',').pop()!)) || direct;
	if (!link || !address.includes(':')) return { who: address, link };
	const [start, end] = address.split('::').map((part) => part.split(':').filter(Boolean));
	const groups = end ? [...start, ...Array(Math.max(0, 8 - start.length - end.length)).fill('0'), ...end] : start;
	return { who: groups.slice(0, 4).join(':'), link };
}

/**
 * Which of the connected devices may control Froggi: those that sent the host password that counts now (none set = nobody).
 * Never accept anything Froggi itself sends out (match ids, codes): every viewer of a public link gets that.
 */
export class DeviceAccess {
	private sent = new Map<string, string>();
	private visitors = new Map<string, Visitor & { device?: string }>();
	/** A device's own id (made up by its page, nobody else knows it) and the password it has shown to know. */
	private proven = new Map<string, string>();
	private wrong: (Visitor & { key: string; at: number })[] = [];

	constructor(private readonly password: () => string, private readonly now: () => number = Date.now) {}

	arrived(socketId: string, visitor: Visitor) {
		this.visitors.set(socketId, visitor);
	}

	private isRight(key: unknown): boolean {
		const password = this.password();
		return Boolean(password) && typeof key === 'string' && key.trim() === password;
	}

	/** Compared with the password of this moment, so a new one shuts a device out at once. */
	has(socketId: string): boolean {
		return this.isRight(this.sent.get(socketId));
	}

	/** Milliseconds until a password from here is looked at again. */
	wait(socketId: string): number {
		const { who, link, device } = this.visitor(socketId);
		// A device that knew it is always let in: somebody else on the same Wi-Fi, or with the same link, can't shut it out.
		if (device && this.isRight(this.proven.get(device))) return 0;
		this.wrong = this.wrong.filter(({ at }) => this.now() - at < DAY);
		const left = (tries: { at: number }[], free: number) =>
			tries.length < free ? 0 : Math.max(0, tries[tries.length - 1].at + Math.min(LONGEST, PAUSE * 2 ** (tries.length - free)) - this.now());
		const sameWay = this.wrong.filter((one) => one.link === link);
		return Math.max(left(sameWay, FREE.all), left(sameWay.filter((one) => one.who === who), FREE.one));
	}

	/** The password in a device's message (a keep-alive has none and changes nothing). True = the device has access from now on. */
	note(socketId: string, key: unknown, device?: unknown): boolean {
		if (typeof key !== 'string' || !key || key.length > 500) return false;
		if (typeof device === 'string' && device.length === 32) this.visitors.set(socketId, { ...this.visitor(socketId), device });
		const had = this.has(socketId);
		// During a pause it isn't looked at, so the answer says nothing about it.
		if (key !== this.sent.get(socketId) && !this.wait(socketId)) {
			this.sent.set(socketId, key);
			const { who, link } = this.visitor(socketId), tried = key.trim(); // as isRight reads it: spaces around it are no other password
			// The same one again is no new try: a phone sends the password it knows with every message.
			if (!this.isRight(key) && !this.wrong.some((one) => one.who === who && one.key === tried)) this.wrong.push({ who, link, key: tried, at: this.now() });
		}
		const has = this.has(socketId);
		if (has) this.knows(socketId, this.sent.get(socketId)!);
		return !had && has;
	}

	/** The password is another one now: guesses at the old one say nothing about it. */
	startOver() {
		this.wrong = [];
	}

	/** This device has the password that counts now (it may have just changed it). */
	knows(socketId: string, password: string) {
		this.sent.set(socketId, password);
		const { device } = this.visitor(socketId);
		if (device) this.proven.set(device, password);
	}

	forget(socketId: string) {
		this.sent.delete(socketId);
		this.visitors.delete(socketId);
	}

	devices(): string[] {
		return [...this.sent.keys()];
	}

	private visitor(socketId: string): Visitor & { device?: string } {
		return this.visitors.get(socketId) ?? { who: '', link: true };
	}
}
