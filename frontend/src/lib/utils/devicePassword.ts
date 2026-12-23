const NOW = 'AuthorizationKey', BEFORE = 'AuthorizationKeyBefore', ID = 'AuthorizationDevice';

/**
 * The host password on another device (a phone, a co-host's browser). The one from before is kept too: a change can get lost
 * with a bad connection, or another tab has made it. When Froggi says no, the device tries the other one by itself.
 */
export class DevicePassword {
	private refused = new Set<string>();
	now: string;
	/** Made up once by this browser. Froggi knows a device by it that had the right password, whatever others on its network try. */
	readonly id: string;

	constructor(private readonly storage: Pick<Storage, 'getItem' | 'setItem'>) {
		this.now = storage.getItem(NOW) ?? '';
		this.id = storage.getItem(ID) ?? Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) => n.toString(16).padStart(2, '0')).join('');
		storage.setItem(ID, this.id);
	}

	use(key: string) {
		this.storage.setItem(BEFORE, this.now);
		this.storage.setItem(NOW, key);
		this.now = key;
		this.startOver();
	}

	/** Froggi said no. True = there is another password to ask with, and it is in use now. */
	another(): boolean {
		this.refused.add(this.now);
		const other = [NOW, BEFORE].map((name) => this.storage.getItem(name)).find((key) => key && !this.refused.has(key));
		if (other) this.now = other;
		return Boolean(other);
	}

	/** After a yes, and at every new connection. */
	startOver() {
		this.refused.clear();
	}
}
