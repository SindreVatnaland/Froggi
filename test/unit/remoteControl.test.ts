import 'reflect-metadata';
import path from 'path';
import { withoutAccess } from '../../electron/services/errorReporter';
import { FUNNEL_OFF, isFroggiPublic } from '../../electron/services/mcp/tailscaleServe';
import { mayFetch } from '../../electron/utils/devFiles';
import { DeviceAccess } from '../../electron/utils/deviceAccess';
import { forDevices, HOST_DATA_TOPICS, HOST_ONLY_TOPICS, isAllowed } from '../../frontend/src/lib/utils/authTopics';
import { DevicePassword } from '../../frontend/src/lib/utils/devicePassword';

jest.mock('electron', () => ({ app: {} }));

// Anyone with a public link (Tailscale Funnel / ngrok) can connect, so this decides who controls Froggi.
describe('what another device may do', () => {
	const goesThrough = (key: string, password: string, topic: string, value: unknown[] = []) => isAllowed(topic, value, new DeviceAccess(() => password).isRight(key));

	it('commands need the host password, and one must be set', () => {
		for (const [key, password] of [['', ''], ['', 'secret'], ['wrong', 'secret'], ['anything', '']]) {
			expect(goesThrough(key, password, 'AuthorizationKeyUpdate', ['taken-over'])).toBe(false);
			expect(goesThrough(key, password, 'BestOfUpdate', [5])).toBe(false);
		}
		expect(goesThrough('secret', 'secret', 'BestOfUpdate', [5])).toBe(true);
		expect(goesThrough(' secret ', 'secret', 'BestOfUpdate', [5])).toBe(true); // a phone keyboard adds a space
	});

	it('watching and striking with the own phone link work without it', () => {
		expect(goesThrough('', 'secret', 'Ping')).toBe(true);
		expect(goesThrough('', 'secret', 'StrikeStage', [1, 'a-long-player-link-token'])).toBe(true);
		expect(goesThrough('', 'secret', 'StrikeStage', [1])).toBe(false);
	});

	it('without it a device cannot make the computer work: starting up again looks for Tailscale each time', () => {
		for (const topic of ['InitElectron', 'InitData', 'RemoteAccessRefresh']) expect(goesThrough('', 'secret', topic)).toBe(false);
	});

	it('nothing gives out or takes back AI access, uses the chat or changes a secret, not even with the password', () => {
		expect(HOST_ONLY_TOPICS).toEqual(expect.arrayContaining(['McpConnect', 'McpConnectionRevoke', 'McpConnectionsRequest', 'ChatRequest', 'ChatOpen', 'ChatSend', 'ChatStop', 'ChatNew', 'ChatPick', 'ChatKey', 'ChatSignIn', 'ChatHistoryRequest', 'ChatShow', 'ChatDelete', 'ChatServersRequest', 'ChatServerAdd', 'ChatServerTick', 'ChatServerSignIn', 'ChatServerRemove', 'ChatAllow', 'SecretSave', 'SecretAllow', 'SecretDelete']));
		for (const topic of HOST_ONLY_TOPICS) expect(goesThrough('secret', 'secret', topic, ['link'])).toBe(false);
	});
});

describe('a device keeps its access', () => {
	/** A host and its devices, the way messageHandler and the pages use them. */
	const host = (password: string) => ({ access: new DeviceAccess(() => password), setPassword: (key: string) => (password = key) });
	const browser = () => {
		const kept = new Map<string, string>();
		return () => new DevicePassword({ getItem: (name) => kept.get(name) ?? null, setItem: (name, value) => void kept.set(name, value) });
	};
	/** Asks like the page does: after a no it tries the other password it knows. */
	const asks = (device: DevicePassword, right: string) => {
		for (let tries = 1; device.now !== right; tries++) {
			expect(tries).toBeLessThan(4);
			if (!device.another()) return false;
		}
		device.startOver();
		return true;
	};

	it('a keep-alive without a password takes nothing away', () => {
		const { access } = host('first');
		expect(access.note('phone', 'first')).toBe(true);
		expect([access.note('phone', undefined), access.note('phone', ''), access.has('phone')]).toEqual([false, false, true]);
		access.note('phone', 'wrong');
		expect(access.has('phone')).toBe(false);
	});

	it('the one that changes the password, and only that one', () => {
		const { access, setPassword } = host('first');
		access.note('phone', 'first');
		access.note('tablet', 'first');
		setPassword('second');
		access.note('phone', 'second');
		expect([access.has('phone'), access.has('tablet'), access.devices()]).toEqual([true, false, ['phone', 'tablet']]);
		access.forget('phone');
		expect(access.has('phone')).toBe(false);
	});

	it('when the change never arrived, and in another tab', () => {
		const open = browser(), phone = open();
		phone.use('first');
		const tab = open();
		phone.use('second');
		expect(asks(open(), 'first')).toBe(true); // the host never heard of the second one
		expect(asks(tab, 'second')).toBe(true); // it did, and the other tab finds it
		expect(asks(phone, 'elsewhere')).toBe(false); // changed by someone else: ask the person
	});
});

describe('what another device gets', () => {
	it('everything about OBS except its password', () => {
		const obs = { auth: { ipAddress: '127.0.0.1', port: '4455', password: 'hunter2' }, connection: { state: 'Connected' } };
		expect(JSON.parse(forDevices('Obs', [obs]))).toEqual({ Obs: [{ auth: { ipAddress: '127.0.0.1', port: '4455' }, connection: { state: 'Connected' } }] });
		expect(forDevices('ObsProcessStatus', [{ running: true, password: 'hunter2' }], 'socket')).toBe('{"ObsProcessStatus":[{"running":true}],"socketId":"socket"}');
		// Everything else as it is: only OBS has a password in it.
		expect(forDevices('Notification', ['Hi', { password: 'x' }])).toBe('{"Notification":["Hi",{"password":"x"}]}');
	});

	it('automation is for hosts only', () => {
		expect(HOST_DATA_TOPICS).toEqual(expect.arrayContaining(['Flows', 'FlowFailures', 'FlowTestResult', 'FlowState', 'WebhookProfiles', 'Secrets']));
	});

	it('no password, link to this computer or private address in a log that is sent', () => {
		const log = "server_enabled: true,\n  server_password: 'hun, ter2',\n  server_port: 4455\n tailscaleUrl= https://pc.tail1234.ts.net ngrokUrl= https://a-b.ngrok-free.app/set";
		expect(withoutAccess(log)).toBe("server_enabled: true,\n  server_password: <password>,\n  server_port: 4455\n tailscaleUrl= https://<link> ngrokUrl= https://<link>/set");
		expect(withoutAccess('{"password":"a","port":1}')).toBe('{"password":<password>,"port":1}');
		expect(withoutAccess(`POST https://discord.com/api/webhooks/123/${'aB3xK9mQ7t'.repeat(6)} → 400`)).toBe('POST https://discord.com/api/webhooks/123/<private> → 400');
		const useful = 'at https://github.com/SindreVatnaland/Froggi/issues/186, http://localhost:5173/src/lib/utils/initEventListener.svelte?t=1766349000000:12:3';
		expect(withoutAccess(useful)).toBe(useful);
	});

	it('Funnel for another app is not Froggi being public', () => {
		const status = (proxy: string) => ({ Web: { 'pc.ts.net:443': { Handlers: { '/': { Proxy: proxy }, '/eb': { Proxy: 'http://127.0.0.1:5080' } } } }, AllowFunnel: { 'pc.ts.net:443': true } });
		expect(isFroggiPublic(status('http://127.0.0.1:3200'))).toBe(true);
		expect(isFroggiPublic(status('http://127.0.0.1:8080'))).toBe(false);
		expect(isFroggiPublic({ ...status('http://127.0.0.1:3200'), AllowFunnel: {} })).toBe(false); // the user's own devices only
		expect(isFroggiPublic(null)).toBe(false);
		expect(FUNNEL_OFF).not.toContain('reset'); // that would clear the other app too
	});

	it('in development only files of the project go out', () => {
		const root = path.resolve('/home/me/froggi');
		const at = `/@fs/${root.replace(/\\/g, '/').replace(/^\//, '')}`; // Windows: /@fs/C:/home/…
		for (const ok of ['/', '/src/routes/+page.svelte', '/@id/virtual', `${at}/frontend/.svelte-kit/generated/client/app.js`]) expect([ok, mayFetch(ok, root)]).toEqual([ok, true]);
		for (const no of ['/@fs/etc/hosts', '/@fs//etc/hosts', '/%40fs/etc/hosts', '//@fs/etc/hosts', `${at}/../.ssh/id_rsa`, `${at}%2F..%2F.ssh/id_rsa`, `${at}-other/a`, '/%']) expect([no, mayFetch(no, root)]).toEqual([no, false]);
	});
});
