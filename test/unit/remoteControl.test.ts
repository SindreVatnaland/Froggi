import 'reflect-metadata';
import path from 'path';
import { withoutAccess } from '../../electron/services/errorReporter';
import { FUNNEL_OFF, isFroggiPublic } from '../../electron/services/mcp/tailscaleServe';
import { mayFetch } from '../../electron/utils/devFiles';
import { forDevices, HOST_DATA_TOPICS, HOST_ONLY_TOPICS, sendAuthenticatedMessage } from '../../frontend/src/lib/utils/websocketAuthentication';

jest.mock('electron', () => ({ app: {} }));

// Anyone with a public link (Tailscale Funnel / ngrok) can connect, so this decides who controls Froggi.
describe('what another device may do', () => {
	const run = (key: string, hostPassword: string, topic: string, value: unknown[]) => {
		const emit = jest.fn();
		sendAuthenticatedMessage('socket', key, hostPassword, { emit } as never, {} as never, topic as never, value as never);
		return emit.mock.calls;
	};

	it('commands need the host password, and one must be set', () => {
		for (const [key, host] of [['', ''], ['', 'secret'], ['wrong', 'secret'], ['anything', '']]) {
			expect(run(key, host, 'AuthorizationKeyUpdate', ['taken-over'])).toEqual([]);
			expect(run(key, host, 'BestOfUpdate', [5])).toEqual([]);
		}
		expect(run('secret', 'secret', 'BestOfUpdate', [5])).toEqual([['BestOfUpdate', 5]]);
	});

	it('watching and striking with the own phone link work without it', () => {
		expect(run('', 'secret', 'Ping', [])).toHaveLength(1);
		expect(run('', 'secret', 'StrikeStage', [1, 'a-long-player-link-token'])).toHaveLength(1);
		expect(run('', 'secret', 'StrikeStage', [1])).toEqual([]);
	});

	it('nothing gives out or takes back AI access, uses the chat or changes a secret, not even with the password', () => {
		expect(HOST_ONLY_TOPICS).toEqual(expect.arrayContaining(['McpConnect', 'McpConnectionRevoke', 'McpConnectionsRequest', 'ChatRequest', 'ChatOpen', 'ChatSend', 'ChatStop', 'ChatNew', 'ChatPick', 'ChatKey', 'ChatSignIn', 'ChatHistoryRequest', 'ChatShow', 'ChatDelete', 'ChatServersRequest', 'ChatServerAdd', 'ChatServerTick', 'ChatServerSignIn', 'ChatServerRemove', 'ChatAllow', 'SecretSave', 'SecretAllow', 'SecretDelete']));
		for (const topic of HOST_ONLY_TOPICS) expect(run('secret', 'secret', topic, ['link'])).toEqual([]);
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
