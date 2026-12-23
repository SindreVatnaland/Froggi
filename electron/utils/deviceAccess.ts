/**
 * Which of the connected devices may control Froggi: those that sent the host password that counts now (none set = nobody).
 * Never accept anything Froggi itself sends out (match ids, codes): every viewer of a public link gets that.
 */
export class DeviceAccess {
	private sent = new Map<string, string>();

	constructor(private readonly password: () => string) {}

	isRight(key: unknown): boolean {
		const password = this.password();
		return Boolean(password) && typeof key === 'string' && key.trim() === password;
	}

	/** Compared with the password of this moment, so a new one shuts a device out at once. */
	has(socketId: string): boolean {
		return this.isRight(this.sent.get(socketId));
	}

	/** The password in a device's message (a keep-alive has none and changes nothing). True = the device has access from now on. */
	note(socketId: string, key: unknown): boolean {
		if (typeof key !== 'string' || !key) return false;
		const had = this.has(socketId);
		this.sent.set(socketId, key);
		return !had && this.has(socketId);
	}

	forget(socketId: string) {
		this.sent.delete(socketId);
	}

	devices(): string[] {
		return [...this.sent.keys()];
	}
}
