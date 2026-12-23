import { get } from 'svelte/store';
import { DevicePassword } from '$lib/utils/devicePassword';
import { accessAnswers, accessWait, authorizationKey, electronEmitter, isAuthorized } from '$lib/utils/store.svelte';

// What this device does with the host password. Not for Froggi's own window: that one always has access.
const storage = {
	getItem: (name: string) => { try { return localStorage.getItem(name); } catch { return null; } },
	setItem: (name: string, value: string) => { try { localStorage.setItem(name, value); } catch { /* kept until the page is closed */ } },
};
export const device = new DevicePassword(storage);

type Answer = 'ok' | 'wrong' | 'wait' | 'noAnswer';
/** Asks Froggi whether this device may control it. */
const ask = () =>
	new Promise<Answer>((done) => {
		const before = get(accessAnswers);
		let stop = () => {};
		const finish = (result: Answer) => { stop(); clearTimeout(timer); done(result); };
		const timer = setTimeout(() => finish('noAnswer'), 5000);
		stop = accessAnswers.subscribe((n) => { if (n !== before) finish(get(isAuthorized) ? 'ok' : get(accessWait) ? 'wait' : 'wrong'); });
		get(electronEmitter).emit('Ping');
	});

/** The person typed the host password on this device. */
export function unlock(key: string) {
	device.use(key.trim());
	authorizationKey.set(device.now);
	return ask();
}

/** Sets a new host password from this device, which keeps its access. */
export function changePassword(key: string) {
	get(electronEmitter).emit('AuthorizationKeyUpdate', key.trim()); // goes out with the password that counts now
	return unlock(key);
}
