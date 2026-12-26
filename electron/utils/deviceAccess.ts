import { createHash } from 'crypto';
import type { IncomingMessage } from 'http';

/** Who is at the other end. `link` = they arrive from this computer, as everyone on a public link does; `away` = over that link. */
export interface Visitor { who: string; link: boolean; away: boolean }

/** A new password is looked at this often at most: of one person, and of all together. */
const EACH = 2000, ALL = 1000;

/** What somebody without the password may ask at once, and how much more every second. */
const ASKS = 100, MORE = 5;
/** What waits for a device that doesn't read: more, and it is cut off (messageHandler.ts, workers/websocketWorker.ts). */
export const MAX_WAITING = 50 * 1024 * 1024;
/** The largest message a device can send, and one without the password: packed, megabytes are a few KB on the line. */
export const MAX_MESSAGE = 16 * 1024 * 1024;
export const MAX_QUESTION = 64 * 1024;

const plain = (address: string) => address.trim().replace(/^::ffff:/i, '');

/**
 * Everyone on a public link arrives from this computer (Tailscale, ngrok), with their own address in a header. Only its last
 * entry counts: the tunnel wrote it, what stands before it can be made up. Of an IPv6 address the first half, the rest is free to choose.
 */
export function visitorOf(request: Pick<IncomingMessage, 'headers'> & { socket: { remoteAddress?: string } }): Visitor {
	const direct = plain(request.socket.remoteAddress ?? '');
	const link = /^(127\.|::1$|$)/.test(direct);
	const sent = plain(String(request.headers['x-forwarded-for'] ?? '').split(',').pop()!);
	const away = link && (!!sent || !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(request.headers.host ?? ''));
	const address = (link && sent) || direct;
	if (!link || !address.includes(':')) return { who: address, link, away };
	const [start, end] = address.split('::').map((part) => part.split(':').filter(Boolean));
	const groups = end ? [...start, ...Array(Math.max(0, 8 - start.length - end.length)).fill('0'), ...end] : start;
	return { who: groups.slice(0, 4).join(':'), link, away };
}

/** A page of another site, open in a browser on this computer (no link, no password). A browser says whose page it is; other programs say nothing. */
export const isForeign = ({ headers }: Pick<IncomingMessage, 'headers'>, { link, away }: Visitor) =>
	link && !away && headers.origin !== undefined && !/^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(headers.origin);

/**
 * Which of the connected devices may control Froggi: those that sent the host password that counts now (none set = nobody).
 * Never accept anything Froggi itself sends out (match ids, codes): every viewer of a public link gets that.
 *
 * Guessing is slow, whatever connections it comes over: a password waits in line until it is looked at, right or wrong.
 */
export class DeviceAccess {
	/** The password of each device that was looked at last. */
	private sent = new Map<string, string>();
	/** The newest one of each device in line, the first one next. */
	private line = new Map<string, string>();
	private looks: { who: string; at: number }[] = [];
	private next: ReturnType<typeof setTimeout> | undefined;
	private visitors = new Map<string, Visitor & { device?: string }>();
	/** A device's own id (made up by its page, nobody else knows it) and the password it has shown to know. */
	private proven = new Map<string, string>();

	/** `later`: a password that had to wait was looked at. `isNew` = the device has access from now on. */
	constructor(private readonly password: () => string, private readonly later: (socketId: string, isNew: boolean) => void = () => {}) {}

	arrived(socketId: string, visitor: Visitor) {
		this.visitors.set(socketId, visitor);
	}

	private isRight(key: string | undefined): boolean {
		return Boolean(key) && key === this.password();
	}

	/** Compared with the password of this moment, so a new one shuts a device out at once. */
	has(socketId: string): boolean {
		return this.isRight(this.sent.get(socketId));
	}

	/** Its password is in line. There is no answer until it was looked at. */
	isWaiting(socketId: string): boolean {
		return this.line.has(socketId);
	}

	/** The password in a device's message (a keep-alive has none and changes nothing). True = the device has access from now on. */
	note(socketId: string, key: unknown, device?: unknown): boolean {
		if (typeof key !== 'string' || key.length > 500) return false;
		const tried = key.trim(); // a phone keyboard adds a space
		if (!tried) return false;
		if (typeof device === 'string' && device.length === 32) this.visitors.set(socketId, { ...this.visitor(socketId), device });
		// The same one again is no new try: a phone sends the password it knows with every message.
		if (tried === this.sent.get(socketId)) {
			this.line.delete(socketId);
			return false;
		}
		// Who knows the password already can't learn anything: nobody else with the same link, or on the same Wi-Fi, holds them up.
		const known = this.visitor(socketId).device;
		if (this.has(socketId) || (known && this.isRight(this.proven.get(known)))) return this.look(socketId, tried);
		this.line.set(socketId, tried); // a newer one of the same device keeps its place
		if (this.turn() === socketId) return this.look(socketId, tried, true);
		this.plan();
		return false;
	}

	private look(socketId: string, key: string, counts = false): boolean {
		this.line.delete(socketId);
		if (counts) this.looks.push({ who: this.visitor(socketId).who, at: performance.now() });
		const had = this.has(socketId);
		this.sent.set(socketId, key);
		const has = this.has(socketId);
		if (has) this.knows(socketId, key);
		return !had && has;
	}

	/** Milliseconds until a password from here can be looked at. */
	private wait(socketId: string): number {
		const { who } = this.visitor(socketId), now = performance.now(); // not the clock: that one can be set back
		this.looks = this.looks.filter(({ at }) => now - at < EACH);
		return Math.max(0, ...this.looks.map((one) => one.at + (one.who === who ? EACH : ALL) - now));
	}

	/** The first in line that can be looked at now. */
	private turn(): string | undefined {
		return [...this.line.keys()].find((id) => !this.wait(id));
	}

	private plan() {
		clearTimeout(this.next);
		if (!this.line.size) return;
		this.next = setTimeout(() => {
			const id = this.turn();
			if (id) this.later(id, this.look(id, this.line.get(id)!, true));
			this.plan();
		}, Math.ceil(Math.min(...[...this.line.keys()].map((id) => this.wait(id)))));
	}

	/** This device has the password that counts now (it may have just changed it). */
	knows(socketId: string, password: string) {
		this.sent.set(socketId, password);
		this.line.delete(socketId);
		const { device } = this.visitor(socketId);
		if (device) this.proven.set(device, password);
	}

	/** By address, what is left to ask and since when. */
	private asks = new Map<string, { left: number; at: number }>();

	/**
	 * May this device have an answer? A page that asks in a loop would use up the computer, so whoever has only the link gets so many
	 * at once and a few every second. No limit for hosts and for pages on this computer (OBS sources). What is asked without a
	 * connection comes with its visitor.
	 */
	mayAsk(from: string | Visitor, cost = 1): boolean {
		const { who, link, away } = typeof from === 'string' ? this.visitor(from) : from;
		if ((link && !away) || (typeof from === 'string' && this.has(from))) return true;
		const now = performance.now(), before = this.asks.get(who) ?? { left: ASKS, at: now };
		const left = Math.min(ASKS, before.left + ((now - before.at) / 1000) * MORE), may = left >= cost;
		if (this.asks.size > 1000) this.asks.clear(); // ponytail: everybody starts afresh, forget only the oldest if that ever happens
		this.asks.set(who, { left: may ? left - cost : left, at: now });
		return may;
	}

	forget(socketId: string) {
		this.sent.delete(socketId);
		this.line.delete(socketId);
		this.visitors.delete(socketId);
	}

	devices(): string[] {
		return [...this.sent.keys()];
	}

	/** The same for every page of one device, and nothing that opens its access: its id itself stays in here. */
	hashOf(socketId: string): string | undefined {
		const { device } = this.visitor(socketId);
		return device && createHash('sha256').update(device).digest('hex');
	}

	/** Over the public link, not from the same network. */
	isAway(socketId: string): boolean {
		return this.visitor(socketId).away;
	}

	private visitor(socketId: string): Visitor & { device?: string } {
		return this.visitors.get(socketId) ?? { who: '', link: true, away: true };
	}
}
