import os from 'os';
import { inspect } from 'util';
import 'reflect-metadata';
import fs from 'fs';
import path from 'path';
import { scrub, withoutAccess } from '../../electron/services/errorReporter';
import { FUNNEL_OFF, isFroggiPublic } from '../../electron/services/mcp/tailscaleServe';
import { DeviceAccess, isForeign, visitorOf } from '../../electron/utils/deviceAccess';
import { abilityOf, forDevices, HOST_DATA_TOPICS, HOST_ONLY_TOPICS, isAllowed } from '../../frontend/src/lib/utils/authTopics';
import { editorPath, isEditor } from '../../frontend/src/lib/utils/overlayPath';
import { needsPassword, pageTitle } from '../../frontend/src/lib/utils/pages';
import { DevicePassword } from '../../frontend/src/lib/utils/devicePassword';

jest.mock('electron', () => ({ app: {} }));

// Anyone with a public link (Tailscale Funnel / ngrok) can connect, so this decides who controls Froggi.
describe('what another device may do', () => {
	const goesThrough = (key: string, password: string, topic: string, value: unknown[] = []) => {
		const access = new DeviceAccess(() => password);
		access.note('phone', key);
		return isAllowed(topic, value, access.has('phone'));
	};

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
		expect(HOST_ONLY_TOPICS).toEqual(expect.arrayContaining(['ChatInstall', 'McpConnect', 'McpConnectionRevoke', 'McpConnectionsRequest', 'SetMcpReadEnabled', 'SetMcpWriteEnabled', 'SetMcpTailscaleEnabled', 'ChatRequest', 'ChatOpen', 'ChatSend', 'ChatStop', 'ChatNew', 'ChatPick', 'ChatKey', 'ChatSignIn', 'ChatHistoryRequest', 'ChatShow', 'ChatDelete', 'ChatServersRequest', 'ChatServerAdd', 'ChatServerTick', 'ChatServerSignIn', 'ChatServerRemove', 'ChatAllow', 'ChatAccessAnswer', 'ChatAccessTake', 'SecretSave', 'SecretAllow', 'SecretDelete']));
		for (const topic of HOST_ONLY_TOPICS) expect(goesThrough('secret', 'secret', topic, ['link'])).toBe(false);
		// The public address too: the players' link is made with it.
		for (const topic of ['RemoteAccessStatus', 'NgrokStatus']) expect(HOST_ONLY_TOPICS).toContain(topic);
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
		expect([access.has('phone'), access.isWaiting('phone')]).toEqual([false, false]);
	});

	it('the one that changes the password, and only that one', () => {
		const { access, setPassword } = host('first');
		access.knows('phone', 'first');
		access.knows('tablet', 'first');
		setPassword('second');
		access.knows('phone', 'second');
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

describe('guessing the password is slow', () => {
	const id = (n: number) => String(n).padStart(32, '0');
	beforeEach(() => jest.useFakeTimers());
	afterEach(() => jest.useRealTimers());

	/** One connection per password, as a script would do it. `answers`: what was looked at, by its connection. */
	const setup = () => {
		let password = 'right', socket = 0;
		const answers: Record<string, boolean> = {};
		const access = new DeviceAccess(() => password, (name) => (answers[name] = access.has(name)));
		const tries = (key: string, who: string, device?: string, name = `s${++socket}`) => {
			access.arrived(name, { who, link: true, away: true });
			access.note(name, key, device);
			if (!access.isWaiting(name)) answers[name] = access.has(name);
			return name;
		};
		return { access, answers, tries, change: (to: string) => (password = to) };
	};

	it('one person: the first at once, then one every two seconds, whatever connection it comes over', () => {
		const { access, answers, tries } = setup();
		const [first, second, third] = [tries('wrong 1', 'a'), tries('wrong 2', 'a'), tries('right', 'a')];
		expect(answers).toEqual({ [first]: false });
		jest.advanceTimersByTime(1990);
		expect([access.isWaiting(second), access.isWaiting(third), access.has(third)]).toEqual([true, true, false]); // right or wrong, there is no answer yet
		jest.advanceTimersByTime(20);
		expect(answers).toEqual({ [first]: false, [second]: false });
		jest.advanceTimersByTime(2000);
		expect(answers[third]).toBe(true);
	});

	it('all together: one a second, in the order they came', () => {
		const { answers, tries } = setup();
		const names = [1, 2, 3, 4].map((n) => tries(`wrong ${n}`, `stranger ${n}`)), mine = tries('right', 'me');
		expect(Object.keys(answers)).toEqual([names[0]]);
		jest.advanceTimersByTime(2010);
		expect(Object.keys(answers)).toEqual(names.slice(0, 3));
		jest.advanceTimersByTime(2000);
		expect(answers[mine]).toBe(true);
	});

	it('an hour of trying from everywhere is an hour of seconds, and then the right one still gets in', () => {
		const { answers, tries } = setup();
		for (let n = 0; n < 3600; n++) {
			tries(`wrong ${n}`, `stranger ${n}`, undefined, `s${n % 5}`); // five may be connected
			tries(`more ${n}`, 'the same', undefined, `s${n % 5}`);
			jest.advanceTimersByTime(1000);
		}
		const mine = tries('right', 'me');
		jest.advanceTimersByTime(8000);
		expect(answers[mine]).toBe(true);
	});

	it('only the newest one of a device counts, and it keeps its place', () => {
		const { access, answers, tries } = setup();
		tries('wrong', 'a');
		const phone = tries('typo', 'b'), other = tries('wrong too', 'c');
		access.note(phone, 'right');
		jest.advanceTimersByTime(1010);
		expect([answers[phone], answers[other]]).toEqual([true, undefined]);
	});

	it('a page that asks in a loop gets a hundred answers and then five a second, also over other connections; hosts and OBS sources get all', () => {
		const { access } = setup(), ask = (name: string, n: number) => Array.from({ length: n }, () => access.mayAsk(name)).filter(Boolean).length;
		access.arrived('viewer', { who: 'a', link: true, away: true });
		access.arrived('same viewer again', { who: 'a', link: true, away: true });
		access.arrived('another', { who: 'b', link: true, away: true });
		access.arrived('at home', { who: '192.168.1.7', link: false, away: false });
		access.arrived('obs', { who: '127.0.0.1', link: true, away: false });
		access.arrived('host', { who: 'c', link: true, away: true }); access.note('host', 'right');
		expect(ask('viewer', 60) + ask('same viewer again', 2000)).toBe(100);
		expect(['another', 'at home', 'obs', 'host', 'nobody knows'].map((name) => ask(name, 2000))).toEqual([100, 100, 2000, 2000, 100]);
		jest.advanceTimersByTime(1000);
		expect(ask('viewer', 2000)).toBe(5);
		jest.advanceTimersByTime(60 * 60 * 1000);
		expect(ask('viewer', 2000)).toBe(100);
		// A new connection gets everything a page shows: ten questions' worth.
		expect([access.mayAsk('viewer', 10), access.mayAsk('another', 10)]).toEqual([false, true]);
	});

	it('one that is gone holds nobody up', () => {
		const { access, answers, tries } = setup();
		tries('wrong', 'a');
		access.forget(tries('wrong 2', 'b'));
		const mine = tries('right', 'c');
		jest.advanceTimersByTime(1010);
		expect(answers[mine]).toBe(true);
	});

	it('the same wrong one again is no new try, and a huge one is not looked at', () => {
		const { access, tries } = setup();
		const phone = tries('from yesterday', 'a');
		for (let n = 0; n < 50; n++) expect([access.note(phone, ' from yesterday '), access.isWaiting(phone)]).toEqual([false, false]);
		expect(access.isWaiting(tries('x'.repeat(5000), 'a'))).toBe(false);
	});

	it('a device that had access never waits, until the password is another one', () => {
		const { access, answers, tries, change } = setup();
		tries('right', 'venue', id(1));
		tries('wrong', 'venue', id(2));
		expect(answers[tries('right', 'venue', id(1))]).toBe(true);
		expect(answers[tries('right', 'venue', id(2))]).toBeUndefined();
		change('another');
		expect(answers[tries('another', 'venue', id(1))]).toBeUndefined();
		// The one that changes it keeps its access.
		access.arrived('it', { who: 'venue', link: true, away: true });
		access.note('it', 'x', id(3));
		access.knows('it', 'another');
		expect([access.has('it'), access.isWaiting('it')]).toEqual([true, false]);
		expect(answers[tries('another', 'venue', id(3))]).toBe(true);
	});

	it('knows a person by the address the tunnel wrote, not by one they made up', () => {
		const from = (remoteAddress: string, forwarded?: string, host?: string) => visitorOf({ socket: { remoteAddress }, headers: { ...(forwarded && { 'x-forwarded-for': forwarded }), ...(host && { host }) } });
		expect(from('127.0.0.1', '203.0.113.7')).toEqual({ who: '203.0.113.7', link: true, away: true });
		expect(from('::ffff:127.0.0.1', '1.1.1.1, 203.0.113.7')).toEqual({ who: '203.0.113.7', link: true, away: true });
		expect(from('127.0.0.1', '::ffff:203.0.113.7').who).toBe('203.0.113.7');
		expect(from('::1', '2001:db8::1').who).toBe(from('::1', '2001:db8:0:0:ffff::2').who);
		expect(from('::1', '2001:db8:0:1::1').who).not.toBe(from('::1', '2001:db8::1').who);
		expect(from('192.168.1.20', '203.0.113.7')).toEqual({ who: '192.168.1.20', link: false, away: false }); // no tunnel: the header is made up
		expect(from('fe80::1%en0')).toEqual({ who: 'fe80::1%en0', link: false, away: false });
		expect(from('127.0.0.1')).toEqual({ who: '127.0.0.1', link: true, away: true });
		// A browser on this very computer is on the same network. A tunnel always names the address it stands for, or who sent it.
		for (const host of ['localhost:3200', '127.0.0.1:3100', '[::1]:3200']) expect(from('::1', undefined, host).away).toBe(false);
		expect([from('127.0.0.1', undefined, 'my-pc.tail1234.ts.net').away, from('127.0.0.1', '203.0.113.7', 'localhost:3200').away, from('127.0.0.1', undefined, 'localhost.example.com').away]).toEqual([true, true, true]);
	});

	it('a page of another site, open in a browser on this computer, is nobody\'s guest', () => {
		const from = (origin?: string, host = 'localhost:3100', forwarded?: string, remoteAddress = '127.0.0.1') => {
			const request = { socket: { remoteAddress }, headers: { host, ...(origin && { origin }), ...(forwarded && { 'x-forwarded-for': forwarded }) } };
			return isForeign(request, visitorOf(request));
		};
		expect(['https://example.com', 'http://localhost.example.com', 'http://example.com:3200', 'null'].map((site) => from(site))).toEqual([true, true, true, true]);
		// Froggi's own pages here, a program (it names no page), a phone on the Wi-Fi and a guest over the link.
		expect([from('http://localhost:3200'), from('http://127.0.0.1:3200', '127.0.0.1:3100'), from('http://[::1]:5173', '[::1]:3100'), from()]).toEqual([false, false, false, false]);
		expect([from('http://192.168.1.5:3200', '192.168.1.5:3100', undefined, '192.168.1.20'), from('https://my-pc.tail1234.ts.net', 'my-pc.tail1234.ts.net', '203.0.113.7')]).toEqual([false, false]);
	});

	it('a browser makes up its id once', () => {
		const kept = new Map<string, string>(), storage = { getItem: (name: string) => kept.get(name) ?? null, setItem: (name: string, value: string) => void kept.set(name, value) };
		const { id: made } = new DevicePassword(storage);
		expect(made).toMatch(/^[0-9a-f]{32}$/);
		expect(new DevicePassword(storage).id).toBe(made);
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

	it('automation, addresses, folders and pictures of OBS are for hosts only', () => {
		expect(HOST_DATA_TOPICS).toEqual(expect.arrayContaining(['Flows', 'FlowFailures', 'FlowTestResult', 'FlowState', 'WebhookProfiles', 'Secrets', 'RemoteAccessStatus', 'TailscaleStatus', 'NgrokStatus', 'HistoryStatus', 'ObsReplaySaved', 'OBSPreview']));
	});

	it('no password, link to this computer or private address in a log that is sent', () => {
		const log = "server_enabled: true,\n  server_password: 'hun, ter2',\n  server_port: 4455\n tailscaleUrl= https://pc.tail1234.ts.net ngrokUrl= https://a-b.ngrok-free.app/set";
		expect(withoutAccess(log)).toBe("server_enabled: true,\n  server_password: <password>,\n  server_port: 4455\n tailscaleUrl= https://<link> ngrokUrl= https://<link>/set");
		expect(withoutAccess('{"password":"a","port":1}')).toBe('{"password":<password>,"port":1}');
		expect(withoutAccess(`POST https://discord.com/api/webhooks/123/${'aB3xK9mQ7t'.repeat(6)} → 400`)).toBe('POST https://discord.com/api/webhooks/123/<private> → 400');
		expect(withoutAccess('https://pc.tail1234.ts.net/set/station?k=0123456789ab012345678901 "http://192.168.1.4:3200/set/p/2?t=aaaaaaaaaaaa&k=012345"')).toBe('https://<link>/set/station?<private> "http://192.168.1.4:3200/set/p/2?<private>"');
		const useful = 'at https://github.com/SindreVatnaland/Froggi/issues/186, http://localhost:5173/src/lib/utils/initEventListener.svelte?t=1766349000000:12:3';
		expect(withoutAccess(useful)).toBe(useful);
	});

	it('nobody can be recognized in a log that is sent', () => {
		const people = { players: [{ displayName: "Nova O'Hara", connectCode: 'NOVA#123', userId: 'abcDEF123uid', nametag: 'NOVA' }, { displayName: 'The "Kite"', connectCode: 'KITE#7' }] };
		const log = [
			'Game start:\n' + JSON.stringify(people, null, 2), inspect(people), `cannot open ${os.homedir()}/Slippi/Game.slp`,
			'connect ETIMEDOUT 2a02:2121:abc:12::7:443, 2001:db8:1:2:3:4:5:6, 84.12.33.4', `Webhook failed: https://webhook.homey.app/${'3f9a8b7c'.repeat(4)}/froggi`,
		].join('\n');
		const sent = scrub(log);
		for (const word of ['Nova', 'NOVA', 'Hara', 'Kite', 'KITE', 'abcDEF', os.homedir(), '2a02', '2001:db8', '84.12', '3f9a8b7c']) expect(sent).not.toContain(word);
		const useful = '2026-12-23 20:15:33.120 [info] at http://127.0.0.1:3200/x.js:12:345, 1:2:3, displayName is empty, Set started: singles, best of 3';
		expect(scrub(useful)).toBe(useful);
	});

	it('the name of the account is taken out, but not from the middle of another word', () => {
		const spies = [jest.spyOn(os, 'homedir').mockReturnValue('/Users/per'), jest.spyOn(os, 'userInfo').mockReturnValue({ username: 'per' } as os.UserInfo<string>)];
		try {
			expect(scrub('/Users/per/a, D:\\Data\\per\\b, %2FUsers%2Fper%2Fc, per@pc, per_old')).toBe('~/a, D:\\Data\\<user>\\b, %2FUsers%2F<user>%2Fc, <user>@pc, <user>_old');
			const useful = 'The percent of player 1 in every operation, supper, året pers';
			expect(scrub(useful)).toBe(useful);
		} finally {
			spies.forEach((spy) => spy.mockRestore());
		}
	});

	it('Funnel for another app is not Froggi being public', () => {
		const status = (proxy: string) => ({ Web: { 'pc.ts.net:443': { Handlers: { '/': { Proxy: proxy }, '/eb': { Proxy: 'http://127.0.0.1:5080' } } } }, AllowFunnel: { 'pc.ts.net:443': true } });
		expect(isFroggiPublic(status('http://127.0.0.1:3200'))).toBe(true);
		expect(isFroggiPublic(status('http://127.0.0.1:8080'))).toBe(false);
		expect(isFroggiPublic({ ...status('http://127.0.0.1:3200'), AllowFunnel: {} })).toBe(false); // the user's own devices only
		expect(isFroggiPublic(null)).toBe(false);
		expect(FUNNEL_OFF).not.toContain('reset'); // that would clear the other app too
	});

	it('no web server shows folders on its error pages', () => {
		for (const file of ['messageHandler.ts', 'mcp/mcpServerService.ts'])
			expect(fs.readFileSync(path.join(__dirname, '../../../electron/services', file), 'utf8')).toContain("app.set('env', 'production')");
	});

	it('in development no other device opens files in the editor', () => {
		const read = (file: string) => fs.readFileSync(path.join(__dirname, '../../..', file), 'utf8');
		expect(read('electron/services/messageHandler.ts')).toContain('if (/__open-in-editor/i.test(req.path)) return void res.status(403).end();');
		expect(read('frontend/vite.config.js')).toContain("server.middlewares.use('/__open-in-editor', (req, res, next) => (/^(::1$|(::ffff:)?127\\.)/.test(");
	});
});

// The same address opens all of Froggi, whichever page was shared.
describe('where a public link is switched on, copied or shown', () => {
	it.each(['routes/settings/+page.svelte', 'routes/obs/dashboard/+page.svelte', 'lib/components/OtherDevice.svelte', 'lib/components/LiveShareCard.svelte', 'lib/components/HostCode.svelte', 'lib/components/HostSetupModal.svelte', 'lib/content/demoFlows.ts'])('%s says who it is for', (file) => {
		expect(fs.readFileSync(path.join(__dirname, '../../../frontend/src', file), 'utf8')).toMatch(/you trust\./);
	});
});

describe('an overlay\'s address', () => {
	it('stays what it is in OBS and in Froggi\'s window; /edit and /view say which one, on every device', () => {
		for (const [path, inBrowser, inApp] of [['/obs/overlay/a1', false, true], ['/obs/overlay/a1/', false, true], ['/obs/overlay/a1/edit', true, true], ['/obs/overlay/a1/view', false, false], ['/obs/overlay/a1/preview', false, false], ['/obs/overlay/assets', false, false], ['/obs/overlay/deleted', false, false], ['/obs/overlay/inject', false, false], ['/obs/overlay', false, false], ['/obs/overlay/a1/layers/external', false, false]] as const) expect([path, isEditor(path, false), isEditor(path, true)]).toEqual([path, inBrowser, inApp]);
		expect([editorPath('a1', true), editorPath('a1', false)]).toEqual(['/obs/overlay/a1', '/obs/overlay/a1/edit']);
	});

	it('only the editor asks another device for the password', () => {
		expect(['/obs/overlay/a1/edit', '/obs/overlay/a1', '/obs/overlay/a1/view', '/obs/overlay/a1/preview'].map(needsPassword)).toEqual([true, false, false, false]);
		expect(pageTitle('/obs/overlay/a1/edit')).toBe('Overlay editor');
	});
});

describe('the switches of a phone', () => {
	it('cover what changes something, and leave alone what only asks', () => {
		for (const [ability, topics] of [
			['build', ['OverlayCreate', 'OverlayUpdate', 'SceneUpdate', 'LayerNew', 'AssetPackSetSlot', 'FlowSave', 'FlowDelete', 'SharedValueSet', 'ControllerCommandAdd', 'SetWebhookProfile', 'ImportCustomFile', 'InjectOverlay']],
			['obs', ['ObsManualConnect', 'ObsCreateBrowserSource', 'ExecuteCommand', 'EnableReplayBuffer', 'LiveStatsSceneChange']],
			['results', ['StartSet', 'ResetSet', 'BestOfUpdate', 'ReportWinner', 'RecentGamesDelete', 'StrikeStage', 'StrikeEndMatch', 'StartggCorrect', 'SwapSides', 'RecentGamesMock', 'PlayersUpdate']],
			[undefined, ['Ping', 'FlowsRequest', 'FlowStateRequest', 'FlowFailuresRequest', 'StrikePlayerTokensRequest', 'StartggLook', 'StartggFinished', 'HighlightsRequest', 'SubmitFeedback', 'OBSPreviewToggle', 'StartBingo']],
		] as const) for (const topic of topics) expect([topic, abilityOf(topic)]).toEqual([topic, ability]);
	});
});
