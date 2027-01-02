import 'reflect-metadata';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { createHash } from 'crypto';
import { EventEmitter } from 'events';
import type { ChatAi, ChatDevice, ChatMessage, ChatPhone, ChatStatus } from '../../frontend/src/lib/models/types/chat';
import type { ChatEvent, ChatQuestion } from '../../electron/services/chat/engine';
import { mcpContext } from '../../electron/services/mcp/mcpContext';
import { McpTokens } from '../../electron/services/mcp/mcpTokens';
import { fileOf } from '../../electron/services/mcp/tools/chats';
import { SqliteOrm } from '../../electron/services/sqlite/initiSqlite';
import { SqliteChats } from '../../electron/services/sqlite/sqliteChats';
import { DeviceAccess } from '../../electron/utils/deviceAccess';
import { DEVICE_CHAT_TOPICS, HOST_ONLY_TOPICS } from '../../frontend/src/lib/utils/authTopics';

/** Stands in for Electron's pictures: "photo …" is one, 1600 px wide, anything else is none. */
const mockPhoto = (from: string, width = 1600) => ({
	isEmpty: () => !from.startsWith('photo'), getSize: () => ({ width, height: width / 2 }),
	resize: ({ width: to }: { width: number }) => mockPhoto(from, to), toJPEG: () => Buffer.from(`${from}, ${width} wide`),
});
jest.mock('electron', () => ({
	app: { getPath: () => '', getVersion: () => '1.0.0' }, dialog: {}, screen: {}, safeStorage: { isEncryptionAvailable: () => false },
	nativeImage: { createFromBuffer: (data: Buffer) => mockPhoto(data.toString()), createFromDataURL: (url: string) => mockPhoto(Buffer.from(url.split(',')[1], 'base64').toString()) },
}));
jest.mock('electron-store', () => class { get = () => undefined; set = () => {}; delete = () => {}; });
// AIs that do what the test says; `mockReady` = the ones that are set up.
const asked: { ai: ChatAi; question: ChatQuestion; on: (event: ChatEvent) => void; finish: () => void; stopped: boolean }[] = [];
const mockReady = new Set<string>();
const mockLooks: string[] = [];
const mockAi = (ai: ChatAi) => ({
	check: async () => mockLooks.push(ai) && (mockReady.has(ai) ? { setup: 'ready', models: [{ id: 'big', name: 'Big', efforts: ['low'] }, { id: 'small', name: 'Small', efforts: [] }] } : { setup: 'not-installed', models: [] }),
	ask: (question: ChatQuestion, on: (event: ChatEvent) => void) => {
		let finish = () => {};
		const done = new Promise<void>((resolve) => (finish = resolve));
		const run = { ai, question, on, finish, stopped: false };
		asked.push(run);
		return { done, stop: () => { run.stopped = true; finish(); } };
	},
});
jest.mock('../../electron/services/chat/claude', () => ({ claude: mockAi('claude') }));
jest.mock('../../electron/services/chat/chatgpt', () => ({ chatgpt: mockAi('chatgpt') }));
jest.mock('../../electron/services/chat/openCode', () => ({ openCode: mockAi('opencode') }));
jest.mock('../../electron/services/chat/lmStudio', () => ({ lmStudio: mockAi('lm-studio') }));
import { ChatService } from '../../electron/services/chat/chatService';
import { MessageHandler } from '../../electron/services/messageHandler';

const wait = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));
const none: any = new Proxy({}, { get: (_, key) => (key === 'then' ? undefined : () => undefined) });
const folders: string[] = [];
afterAll(() => folders.forEach((folder) => fs.rmSync(folder, { recursive: true, force: true })));
let clock = 0;
beforeEach(() => jest.spyOn(performance, 'now').mockImplementation(() => (clock += 5000))); // passwords are looked at without waiting

/** The computer with its window, and devices that send the messages a page sends. The real way in and out (messageHandler). */
async function start(ready: ChatAi[] = ['claude', 'chatgpt'], mcpOn = true) {
	asked.length = 0;
	mockReady.clear();
	ready.forEach((ai) => mockReady.add(ai));
	const data: Record<string, unknown> = { password: 'first' };
	const store = { get: (k: string) => data[k], set: (k: string, v: unknown) => void (data[k] = v), delete: (k: string) => void delete data[k] };
	const [client, local, app] = [new EventEmitter(), new EventEmitter(), new EventEmitter()];
	const log = { info: jest.fn(), warn: jest.fn(), error: jest.fn() };
	const pages = new Map<string, unknown[][]>();
	/** Everything that left the computer or went to its window. */
	const sent: string[] = [];
	/** What a page has, built only from what it is sent. */
	const view = (got: unknown[][]) => {
		const has = { messages: [] as ChatMessage[], phone: undefined as ChatPhone | undefined, devices: [] as ChatDevice[], status: undefined as ChatStatus | undefined, asked: [] as unknown[] };
		for (const [topic, [a, b, c]] of got as [string, any[]][]) {
			if (topic === 'ChatMessages') has.messages = JSON.parse(JSON.stringify(a));
			if (topic === 'ChatPart') has.messages[a].parts[b] = c;
			if (topic === 'ChatPhone') has.phone = a;
			if (topic === 'ChatDevices') has.devices = a;
			if (topic === 'ChatStatus') has.status = a;
			if (topic === 'Notification') has.asked.push(a);
		}
		return has;
	};
	const receive = (to: string[], text: string) => {
		sent.push(text);
		const { socketId, ...message } = JSON.parse(text);
		for (const id of socketId ? [socketId] : to) for (const [topic, value] of Object.entries(message)) pages.get(id)?.push([topic, value]);
	};
	const window: unknown[][] = [];
	const passwords = { getAuthorizationKey: () => data.password as string, setAuthorizationKey: (key: string) => void (data.password = key) };
	const access = new DeviceAccess(passwords.getAuthorizationKey);
	const handler = Object.assign(Object.create(new Proxy(MessageHandler.prototype, { get: (all, key) => (key in all ? all[key as never] : none) })), {
		log, access, clientEmitter: client, localEmitter: local, storeSettings: passwords, expressWsConnections: new Map(),
		webSocketWorker: { postMessage: (text: string) => receive([...pages.keys()], text) },
		mainWindow: { webContents: { send: (_: string, text: string) => { sent.push(text); for (const [topic, value] of Object.entries(JSON.parse(text))) window.push([topic, value]); } } },
	});
	const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'froggi-phones-'));
	folders.push(folder);
	const tokens = new McpTokens(store as never);
	const chats = new SqliteChats(new SqliteOrm(folder, true, log as never));
	const mcp = { on: mcpOn }, settings = { web: false };
	mcpContext.chatService = new ChatService(folder, app as never, Object.assign(new EventEmitter(), { webContents: new EventEmitter(), getMinimumSize: () => [800, 600] }) as never, log as never, store as never, client as never, handler, { getMcpReadEnabled: () => mcp.on, getMcpWriteEnabled: () => mcp.on, getWebWithoutAsking: () => settings.web, setWebWithoutAsking: (on: boolean) => (settings.web = on) } as never, tokens, chats, local as never);
	client.emit('ChatRequest');
	await wait();

	let places = 0;
	/** A page on a device. `id` = the device's own, the same for all of its pages. `link` = over the public link instead of the Wi-Fi. */
	const page = (id: string | undefined, key?: string, link = false) => {
		const place = `page-${++places}`, got: unknown[][] = [];
		pages.set(place, got);
		if (link) handler.expressWsConnections.set(place, { readyState: 1, send: (text: string) => receive([place], text), close: (code: number) => void device.closed.push(code) });
		access.arrived(place, { who: place, link, away: true });
		const device = {
			key, got,
			closed: [] as number[],
			send: async (message: Record<string, unknown>) => {
				handler.fromDevice(place, JSON.stringify({ ...message, ...(device.key === undefined ? {} : { AuthorizationKey: device.key }), ...(id === undefined ? {} : { AuthorizationDevice: id }) }));
				await wait();
				return view(got);
			},
			get sees() { return view(got); },
			gone: () => { pages.delete(place); handler.expressWsConnections.delete(place); handler.deviceGone(place); },
		};
		return device;
	};
	/** A phone that may use the chat. */
	const phone = async (id: string, name: string, link = false) => {
		const one = page(id, data.password as string, link);
		await one.send({ ChatAccessAsk: [name] });
		client.emit('ChatAccessAnswer', view(window).devices.find((d) => d.name === name)!.id, true);
		await one.send({ ChatRequest: [] });
		return one;
	};
	return { data, client, app, log, sent, tokens, chats, mcp, settings, handler, page, phone, get window() { return view(window); } };
}
const NOVA = 'a1'.repeat(16), KITE = 'b2'.repeat(16);
const words = (messages: ChatMessage[]) => messages.map((m) => m.parts.map((p) => ('text' in p ? p.text : p.kind)).join(' '));
const answer = async (run: (typeof asked)[number], text: string, id = 'c1') => {
	run.on({ type: 'conversation', id });
	run.on({ type: 'words', text });
	run.finish();
	await wait();
};

describe('who may use the chat on a phone', () => {
	it('nobody without the host password: no question, no answer, not even a word about it', async () => {
		const froggi = await start();
		for (const stranger of [froggi.page(NOVA), froggi.page(NOVA, 'wrong'), froggi.page(NOVA, '')]) {
			for (const topic of DEVICE_CHAT_TOPICS) await stranger.send({ [topic]: ['Hello'] });
			expect(stranger.got.filter(([topic]) => String(topic).startsWith('Chat'))).toEqual([]);
		}
		expect([asked.length, froggi.window.devices, froggi.window.asked, froggi.data['chat.devices']]).toEqual([0, [], [], undefined]);
	});

	it('with the password it can only ask, until somebody at the computer says yes', async () => {
		const froggi = await start();
		const nova = froggi.page(NOVA, 'first');
		expect((await nova.send({})).phone).toMatchObject({ access: 'none', name: '' }); // comes by itself with the password
		await nova.send({ ChatSend: ['Hello'] });
		expect((await nova.send({ ChatAccessAsk: ["Nova's phone"] })).phone).toMatchObject({ access: 'asked', name: "Nova's phone", ais: null });
		await nova.send({ ChatSend: ['Hello'], ChatPick: ['chatgpt'], ChatNew: [], ChatStop: [] });
		expect([asked.length, nova.sees.messages]).toEqual([0, []]);
		expect([froggi.window.devices, froggi.window.asked]).toEqual([[{ id: expect.any(String), name: "Nova's phone", since: null }], ["Nova's phone wants to use the chat"]]);

		const [{ id }] = froggi.window.devices;
		froggi.client.emit('ChatAccessAnswer', id, false);
		expect([nova.sees.phone!.access, froggi.window.devices]).toEqual(['no', []]);
		froggi.client.emit('ChatAccessAnswer', id, true); // too late: it was refused
		await nova.send({ ChatSend: ['Hello'] });
		expect([asked.length, nova.sees.phone!.access]).toEqual([0, 'no']);

		await nova.send({ ChatAccessAsk: ['Nova'] });
		expect([nova.sees.phone!.access, froggi.window.devices[0].name, froggi.window.asked.length]).toEqual(['asked', 'Nova', 2]);
		froggi.client.emit('ChatAccessAnswer', froggi.window.devices[0].id, true);
		await nova.send({ ChatRequest: [] });
		expect(nova.sees.phone).toEqual({ access: 'yes', name: 'Nova', ais: ['claude', 'chatgpt'], ai: 'claude', busy: false, waiting: [] });
		expect(froggi.window.devices).toEqual([{ id: expect.any(String), name: 'Nova', since: expect.any(Number) }]);
		await nova.send({ ChatSend: ['Hello'] });
		expect(asked).toHaveLength(1);
		nova.key = undefined; // every message brings the password along
		await nova.send({ ChatStop: [] });
		expect(asked[0].stopped).toBe(false);
	});

	it('asking twice is one question, and its name is one short line', async () => {
		const froggi = await start();
		const nova = froggi.page(NOVA, 'first');
		for (const name of ['', '   ', 5, null, { a: 1 }, ['x']]) await nova.send({ ChatAccessAsk: [name] });
		expect([nova.sees.phone!.access, froggi.window.devices]).toEqual(['none', []]);
		await nova.send({ ChatAccessAsk: ['Nova'] });
		await nova.send({ ChatAccessAsk: [` No\nva\u202e \u0000 ${'x'.repeat(90)}`] });
		expect(froggi.window.devices).toHaveLength(1);
		expect(froggi.window.devices[0].name).toMatch(/^No va x{34}$/);
		expect(froggi.window.asked).toHaveLength(1);
	});

	it('asking again while it waits keeps its place, can correct the name, and the computer hears of it once more', async () => {
		const froggi = await start(), at = Date.now(), clock = jest.spyOn(Date, 'now');
		const nova = froggi.page(NOVA, 'first'), kite = froggi.page(KITE, 'first');
		await nova.send({ ChatAccessAsk: ['Nvoa'] });
		await kite.send({ ChatAccessAsk: ['Kite'] });
		const [{ id }] = froggi.window.devices;
		await nova.send({ ChatAccessAsk: ['Nova'] });
		expect([froggi.window.devices.map((d) => d.name), froggi.window.asked.length]).toEqual([['Nova', 'Kite'], 2]); // its message still stands there
		clock.mockReturnValue(at + 60_000);
		await nova.send({ ChatAccessAsk: ['Nova'] });
		await nova.send({ ChatAccessAsk: ['Nova'] });
		expect([froggi.window.devices[0], froggi.window.asked.length]).toEqual([{ id, name: 'Nova', since: null }, 3]);
		clock.mockRestore();
	});

	it('an allowed phone that arrives without a chat hears so: the one on its screen may have ended with Froggi', async () => {
		const froggi = await start(), nova = await froggi.phone(NOVA, 'Nova');
		const back = froggi.page(NOVA, 'first'), chats = (page: typeof back) => page.got.filter(([topic]) => topic === 'ChatMessages').map(([, value]) => (value as unknown[][])[0].length);
		await back.send({});
		expect(chats(back)).toEqual([0]);
		await nova.send({ ChatSend: ['Hello'] });
		await answer(asked[0], 'Hi');
		const third = froggi.page(NOVA, 'first');
		await third.send({});
		expect(chats(third).filter((n) => !n)).toEqual([]); // there is one: it gets that, or asks for it
		const stranger = froggi.page(KITE, 'first');
		await stranger.send({});
		expect(chats(stranger)).toEqual([]);
	});

	it('a name nobody can see is none', async () => {
		const froggi = await start();
		const nova = froggi.page(NOVA, 'first');
		for (const name of ['\u3164', '\u2800\u2800', '\u200b', '\u00ad \ufe0f', '\u115f\u1160', '\u{e0041}']) await nova.send({ ChatAccessAsk: [name] });
		expect([nova.sees.phone!.access, froggi.window.devices]).toEqual(['none', []]);
	});

	it('one that was refused is a new question, behind the others', async () => {
		const froggi = await start();
		const nova = froggi.page(NOVA, 'first'), kite = froggi.page(KITE, 'first');
		await nova.send({ ChatAccessAsk: ['Nova'] });
		await kite.send({ ChatAccessAsk: ['Kite'] });
		const { id } = froggi.window.devices[0];
		froggi.client.emit('ChatAccessAnswer', id, false);
		await nova.send({ ChatAccessAsk: ['Nova'] });
		expect(froggi.window.devices.map((d) => d.name)).toEqual(['Kite', 'Nova']);
		froggi.client.emit('ChatAccessAnswer', id, true); // the second click of a double click
		expect(froggi.window.devices.map((d) => d.since)).toEqual([null, null]);
	});

	it('taking it away ends its answer and its chat at once; it can ask again', async () => {
		const froggi = await start();
		const nova = await froggi.phone(NOVA, 'Nova');
		await nova.send({ ChatSend: ['Hello'] });
		froggi.client.emit('ChatAccessTake', froggi.window.devices[0].id);
		await wait();
		expect(asked[0].stopped).toBe(true);
		expect(froggi.tokens.use(asked[0].question.token)).toBe(false);
		expect([nova.sees.messages, nova.sees.phone!.access, froggi.window.devices, froggi.data['chat.devices']]).toEqual([[], 'none', [], []]);
		await nova.send({ ChatSend: ['Still here?'] });
		expect(asked).toHaveLength(1);
		expect((await nova.send({ ChatAccessAsk: ['Nova'] })).phone!.access).toBe('asked');
	});

	it('a new host password shuts it out until it has the new one, then its chat goes on', async () => {
		const froggi = await start();
		const nova = await froggi.phone(NOVA, 'Nova');
		await nova.send({ ChatSend: ['Hello'] });
		await answer(asked[0], 'Hi');
		await nova.send({ ChatSend: ['And now?'] });
		const before = nova.got.length;
		froggi.handler.changePassword('second');
		await wait();
		expect(asked[1].stopped).toBe(true); // it doesn't even hear that
		await nova.send({ ChatSend: ['With the old one'], ChatRequest: [] });
		expect([asked.length, nova.got.slice(before).filter(([topic]) => String(topic).startsWith('Chat'))]).toEqual([2, []]);
		nova.key = 'second';
		expect((await nova.send({ ChatRequest: [] })).phone!.access).toBe('yes');
		expect(words(nova.sees.messages).slice(0, 2)).toEqual(['Hello', 'Hi']);
		await nova.send({ ChatSend: ['Again'] });
		expect(asked).toHaveLength(3);
	});

	it('it is that very device: another one with the same name and the password, or one without an id, is nobody', async () => {
		const froggi = await start();
		await froggi.phone(NOVA, 'Nova');
		const others = [froggi.page(KITE, 'first'), froggi.page(undefined, 'first'), froggi.page('short', 'first'), froggi.page(createHash('sha256').update(NOVA).digest('hex').slice(0, 32), 'first')];
		for (const other of others) await other.send({ ChatSend: ['Hello'], ChatRequest: [] });
		expect([asked.length, ...others.map((o) => o.sees.phone?.access)]).toEqual([0, 'none', undefined, undefined, 'none']);
		// Its id alone is worth nothing without the password.
		const thief = froggi.page(NOVA);
		await thief.send({ ChatSend: ['Hello'], ChatRequest: [] });
		expect([asked.length, thief.got.filter(([topic]) => String(topic).startsWith('Chat'))]).toEqual([0, []]);
	});

	it('its id is kept as a hash only, and neither of the two is sent or logged', async () => {
		const froggi = await start();
		const nova = await froggi.phone(NOVA, "Nova's phone");
		await nova.send({ ChatSend: ['A secret plan'] });
		await answer(asked[0], 'Fine');
		froggi.client.emit('ChatAccessTake', froggi.window.devices[0].id);
		await froggi.phone(NOVA, "Nova's phone");
		const hash = createHash('sha256').update(NOVA).digest('hex');
		expect(froggi.data['chat.devices']).toEqual([{ id: expect.any(String), hash, name: "Nova's phone", since: expect.any(Number) }]);
		const [out, logged] = [froggi.sent.join('\n'), JSON.stringify([froggi.log.info, froggi.log.warn, froggi.log.error].map((f) => f.mock.calls))];
		for (const secret of [NOVA, hash]) expect([out.includes(secret), logged.includes(secret)]).toEqual([false, false]);
		expect(logged).not.toMatch(/Nova|secret plan|Fine/); // the log can be sent with a bug report
		expect(logged).toMatch(/on a phone answered/);
	});
});

describe('every phone has a chat of its own', () => {
	it('two phones and the window: nobody sees, stops or changes what the others do', async () => {
		const froggi = await start();
		const nova = await froggi.phone(NOVA, 'Nova');
		const kite = await froggi.phone(KITE, 'Kite', true);
		froggi.client.emit('ChatSend', 'From the window');
		await nova.send({ ChatSend: ['From Nova'] });
		await kite.send({ ChatSend: ['From Kite'] });
		const [ofWindow, ofNova, ofKite] = asked;
		expect(asked.map((a) => [a.question.text, !!a.question.phone])).toEqual([['From the window', false], ['From Nova', true], ['From Kite', true]]);
		expect([nova.sees.phone!.busy, kite.sees.phone!.busy, froggi.window.status!.busy]).toEqual([true, true, true]);

		await nova.send({ ChatStop: [] });
		expect(asked.map((a) => a.stopped)).toEqual([false, true, false]);
		await nova.send({ ChatNew: [] });
		await answer(ofKite, 'For Kite');
		await answer(ofWindow, 'For the window');
		expect([words(nova.sees.messages), words(kite.sees.messages), words(froggi.window.messages)]).toEqual([[], ['From Kite', 'For Kite'], ['From the window', 'For the window']]);

		await kite.send({ ChatSend: ['More'] });
		froggi.client.emit('ChatNew'); // the window starts over
		froggi.client.emit('ChatAccessTake', froggi.window.devices.find((d) => d.name === 'Nova')!.id);
		expect([asked.at(-1)!.stopped, asked.at(-1)!.question.conversation, kite.sees.phone!.busy]).toEqual([false, 'c1', true]);
		expect(ofNova.question.token).not.toBe(ofKite.question.token);
		expect(nova.got.concat(froggi.window.messages as never).flat().map((x) => JSON.stringify(x)).join()).not.toMatch(/Kite/);
		// Only the window's own chat is kept.
		froggi.client.emit('ChatHistoryRequest');
		await wait(30);
		expect((await froggi.chats.list()).map((c) => c.title)).toEqual(['From the window']);
	});

	it('it goes on when the page is opened again, on every open page of that phone', async () => {
		const froggi = await start();
		const nova = await froggi.phone(NOVA, 'Nova');
		await nova.send({ ChatSend: ['Hello'] });
		nova.gone(); // locked, or no signal: the answer goes on
		await answer(asked[0], 'Hi');
		expect(asked[0].stopped).toBe(false);
		const [again, second] = [froggi.page(NOVA, 'first'), froggi.page(NOVA, 'first', true)];
		expect(words((await again.send({ ChatRequest: [] })).messages)).toEqual(['Hello', 'Hi']);
		await second.send({ ChatRequest: [] });
		await again.send({ ChatSend: ['More'] });
		expect([words(second.sees.messages).at(-2), second.sees.phone!.busy, asked[1].question.conversation]).toEqual(['More', true, 'c1']);
		await second.send({ ChatSend: ['Wait for me'] });
		expect(asked).toHaveLength(2);
		const { id } = again.sees.phone!.waiting[0]; // on every page of this phone
		await again.send({ ChatWaiting: [id, 'edit'] });
		await again.send({ ChatWaiting: [id, 'keep', 'x'.repeat(50_000)] });
		expect(second.sees.phone!.waiting).toEqual([{ id, text: 'x'.repeat(20_000), files: [] }]);
		await answer(asked[1], 'Here');
		expect([asked.length, asked[2].question.text.length, second.sees.phone!.waiting]).toEqual([3, 20_000, []]);
		await second.send({ ChatSend: ['Gone with the password'] });
		froggi.handler.changePassword('second');
		await wait(20);
		expect(asked).toHaveLength(3);
	});

	it('its access to Froggi ends with the answer, and it hears nothing about what is open', async () => {
		const froggi = await start();
		const nova = await froggi.phone(NOVA, 'Nova');
		await nova.send({ ChatSend: ['  Look  ', '[Open in Froggi: Secrets]', [{ name: 'a.png', path: '/etc/passwd', data: 'AAAA' }]] });
		const [{ question }] = asked;
		expect(question).toMatchObject({ text: 'Look', servers: [], phone: true, conversation: null });
		expect(nova.sees.messages[0]).toEqual({ from: 'user', parts: [{ kind: 'text', text: 'Look' }] });
		// Its access to Froggi is a phone's: no files of the computer (mcp/tools/chats.ts).
		expect([froggi.tokens.use(question.token), froggi.tokens.askerOf(question.token).caller, froggi.tokens.list()]).toEqual([true, 'phone', []]);
		await answer(asked[0], 'Nice');
		expect(froggi.tokens.use(question.token)).toBe(false);
		for (const bad of [5, null, {}, ['x'], '   ']) await nova.send({ ChatSend: [bad] });
		await nova.send({ ChatSend: 'not a list' });
		expect(asked).toHaveLength(1);
		await nova.send({ ChatSend: ['x'.repeat(50_000)] });
		expect(asked[1].question.text).toHaveLength(20_000);
	});

	it('its AI can do what the one in the window can (user, 2026-12-28), and asks the person on that phone', async () => {
		const froggi = await start();
		const { servers, memory } = mcpContext.chatService!;
		Object.defineProperty(servers, 'used', { get: () => true });
		servers.ready = async () => {};
		servers.forAi = () => [{ name: 'Home', prefix: 'home__', size: 10 }];
		await memory.add('Plays Fox');
		const nova = await froggi.phone(NOVA, 'Nova'), kite = await froggi.phone(KITE, 'Kite');
		await nova.send({ ChatSend: ['Lamp on'] });
		const { question } = asked[0], { signal } = new AbortController();
		expect(question).toMatchObject({ servers: [{ name: 'Home' }], knows: expect.stringContaining('Plays Fox') });
		const { chat } = froggi.tokens.askerOf(question.token);
		const waits = (on = nova) => on.sees.messages.at(-1)?.parts.filter((p) => p.kind === 'ask') as Extract<ChatMessage['parts'][number], { kind: 'ask' }>[];
		const step = chat!.askPerson({ server: 'Home', step: 'Turn on', input: { lamp: 'desk' } }, signal);
		await wait(60);
		expect(waits()).toMatchObject([{ server: 'Home', step: 'Turn on', state: 'open' }]);
		expect(froggi.window.messages).toEqual([]); // only that phone sees it
		await kite.send({ ChatAllow: [waits()[0].id, true] }); // and only that phone answers it
		await wait(30);
		expect(waits()[0].state).toBe('open');
		await nova.send({ ChatAllow: [waits()[0].id, true, true] });
		expect(await step).toBe(true);
		expect(froggi.settings.web).toBe(false); // "Always" is only for the web
		const link = chat!.pictureBehind('https://example.com/a.png', signal);
		await wait(60);
		await nova.send({ ChatAllow: [waits()[1].id, false] });
		expect(await link).toBeNull();
		const search = chat!.searchWeb('Versus screen', signal); // No counts for the whole answer
		expect(await search).toBeNull();
	});

	it('"In this chat" for the web counts on that phone until a new chat, and changes no setting', async () => {
		const froggi = await start();
		const nova = await froggi.phone(NOVA, 'Nova'), { signal } = new AbortController();
		const open = () => nova.sees.messages.at(-1)!.parts.flatMap((p) => (p.kind === 'ask' && p.state === 'open' ? [p.id] : []));
		await nova.send({ ChatSend: ['Look it up'] });
		const { chat } = froggi.tokens.askerOf(asked[0].question.token);
		const first = chat!.searchWeb('Versus screen', signal);
		await wait(60);
		await nova.send({ ChatAllow: [open()[0], true, true] });
		await wait(30);
		asked[1].on({ type: 'start', kind: 'text' });
		await answer(asked[1], 'Two halves');
		expect(await first).toContain('Two halves');
		const second = chat!.searchWeb('And in Brawl?', signal);
		await wait(60);
		expect(open()).toEqual([]);
		asked[2].on({ type: 'start', kind: 'text' });
		await answer(asked[2], 'Frames');
		expect(await second).toContain('Frames');
		expect(froggi.settings.web).toBe(false);
		await answer(asked[0], 'Done');
		await nova.send({ ChatNew: [] });
		await nova.send({ ChatSend: ['Again'] });
		void froggi.tokens.askerOf(asked[3].question.token).chat!.searchWeb('Once more', signal);
		await wait(60);
		expect(open()).toHaveLength(1);
	});

	it('the switches in Settings: a new phone has everything, and what is off is off for its AI and for its buttons', async () => {
		const froggi = await start(), heard: string[] = [];
		for (const topic of ['OverlayDelete', 'FlowDelete', 'ObsProcessRefresh', 'BestOfUpdate', 'StrikeStage', 'FlowsRequest']) froggi.client.on(topic, () => heard.push(topic));
		const nova = await froggi.phone(NOVA, 'Nova'), kite = await froggi.phone(KITE, 'Kite');
		const press = async (from: typeof nova) => {
			heard.length = 0;
			for (const message of [{ OverlayDelete: ['a'] }, { FlowDelete: ['a'] }, { ObsProcessRefresh: [] }, { BestOfUpdate: [5] }, { StrikeStage: [2] }, { FlowsRequest: [] }]) await from.send(message);
			return [...heard];
		};
		const all = ['OverlayDelete', 'FlowDelete', 'ObsProcessRefresh', 'BestOfUpdate', 'StrikeStage', 'FlowsRequest'];
		expect(await press(nova)).toEqual(all);
		expect(froggi.window.devices.map((d) => d.without)).toEqual([undefined, undefined]);
		const id = froggi.window.devices.find((d) => d.name === 'Nova')!.id;
		await nova.send({ ChatAccessSwitch: [id, 'build', false] }); // no phone can do it, not even with the password
		expect(await press(nova)).toEqual(all);

		await nova.send({ ChatSend: ['Build me a HUD'] });
		const { chat } = froggi.tokens.askerOf(asked[0].question.token);
		expect([chat!.may('build'), asked[0].question.without]).toEqual([true, undefined]);
		froggi.client.emit('ChatAccessSwitch', id, 'build', false);
		froggi.client.emit('ChatAccessSwitch', id, 'results', false);
		froggi.client.emit('ChatAccessSwitch', id, 'everything', false); // there is no such switch
		expect([chat!.may('build'), chat!.may('results'), chat!.may('obs')]).toEqual([false, false, true]); // at once, also in the answer that is being written
		expect([froggi.window.devices.find((d) => d.id === id)!.without, nova.sees.phone!.without]).toEqual([['build', 'results'], ['build', 'results']]);
		expect(await press(nova)).toEqual(['ObsProcessRefresh', 'FlowsRequest']); // what only asks goes on
		expect(nova.sees.asked).toContain('Switched off for this phone at the computer: Overlays and flows');
		expect(await press(kite)).toEqual(all);
		await answer(asked[0], 'Done');
		await nova.send({ ChatSend: ['And now?'] });
		expect(asked[1].question.without).toEqual(['build', 'results']);

		// taken away: the buttons stay as they were, and so does the chat when it is allowed again
		froggi.client.emit('ChatAccessTake', id);
		expect([await press(nova), chat!.may('build')]).toEqual([['ObsProcessRefresh', 'FlowsRequest'], false]);
		await nova.send({ ChatAccessAsk: ['Nova'] });
		const again = froggi.window.devices.find((d) => d.name === 'Nova')!.id;
		froggi.client.emit('ChatAccessAnswer', again, true);
		expect(froggi.window.devices.find((d) => d.id === again)!.without).toEqual(['build', 'results']);
		froggi.client.emit('ChatAccessSwitch', again, 'build', true);
		froggi.client.emit('ChatAccessSwitch', again, 'results', true);
		expect([await press(nova), chat!.may('build')]).toEqual([all, true]);
	});

	it('a yes to a question that was still open counts only while the switch is on', async () => {
		const froggi = await start(), nova = await froggi.phone(NOVA, 'Nova'), { signal } = new AbortController();
		await nova.send({ ChatSend: ['Look it up'] });
		const { chat } = froggi.tokens.askerOf(asked[0].question.token), found = chat!.searchWeb('Versus screen', signal);
		await wait(60);
		froggi.client.emit('ChatAccessSwitch', froggi.window.devices[0].id, 'web', false);
		await nova.send({ ChatAllow: [nova.sees.messages.at(-1)!.parts.flatMap((p) => (p.kind === 'ask' && p.state === 'open' ? [p.id] : []))[0], true, false] });
		expect(await found).toBeNull();
		expect(asked).toHaveLength(1);
	});

	describe('photos and files from a phone', () => {
		const file = (name: string, data: string) => ({ name, data: Buffer.from(data).toString('base64'), about: 'whatever', picture: 'https://x.example/a.png' });
		const url = (words: string) => `data:image/jpeg;base64,${Buffer.from(words).toString('base64')}`;

		it('its AI hears what they are and finds them by name; the phone gets a small picture back', async () => {
			const froggi = await start();
			const nova = await froggi.phone(NOVA, 'Nova');
			await nova.send({ ChatSend: ['What is wrong here?', null, [file('image.jpg', 'photo of the TV'), file('image.jpg', 'photo of OBS'), file('Game "1".slp', 'every frame'), file('run.exe', 'code')]] });
			const [{ question }] = asked;
			expect(question.text).toBe('[Attached: "image.jpg" (image, 1600×800); "image-2.jpg" (image, 1600×800); "Game__1_.slp" (replay, 1 KB). Look at one with get_attached_file.]\n\nWhat is wrong here?');
			expect(nova.sees.messages[0].parts).toEqual([
				{ kind: 'file', name: 'image.jpg', about: 'image, 1600×800', picture: url('photo of the TV, 1600 wide, 640 wide') },
				{ kind: 'file', name: 'image-2.jpg', about: 'image, 1600×800', picture: url('photo of OBS, 1600 wide, 640 wide') },
				{ kind: 'file', name: 'Game__1_.slp', about: 'replay, 1 KB' },
				{ kind: 'text', text: 'What is wrong here?' },
			]);
			const { attached } = froggi.tokens.askerOf(question.token);
			expect(attached('image-2.jpg')!.picture).toBe(url('photo of OBS, 1600 wide')); // what the AI looks at is the large one, drawn anew
			expect([attached('Game__1_.slp')!.read().toString(), attached('Game__1_.slp')!.picture]).toEqual(['every frame', undefined]);
			expect(['run.exe', 'Game "1".slp', '../image.jpg', ''].map(attached)).toEqual([null, null, null, null]);
			// An overlay can take it: it lies on the disk under its own name for a moment.
			const { filePath } = fileOf(froggi.tokens.askerOf(question.token), 'image.jpg') as { filePath: string };
			expect([path.basename(filePath), fs.readFileSync(filePath, 'utf8')]).toEqual(['image.jpg', 'photo of the TV, 1600 wide']);
		});

		it('without words too; only that phone\'s chat has them, until it ends', async () => {
			const froggi = await start();
			const nova = await froggi.phone(NOVA, 'Nova'), kite = await froggi.phone(KITE, 'Kite');
			await nova.send({ ChatSend: ['', null, [file('image.jpg', 'photo')]] });
			await kite.send({ ChatSend: ['Hello'] });
			const [mine, theirs] = asked.map(({ question }) => froggi.tokens.askerOf(question.token).attached);
			expect([!!mine('image.jpg'), theirs('image.jpg')]).toEqual([true, null]);
			await answer(asked[0], 'Nice');
			await nova.send({ ChatSend: ['And now?'] });
			expect(froggi.tokens.askerOf(asked[2].question.token).attached('image.jpg')).not.toBeNull(); // still in this chat
			await answer(asked[2], 'Yes');
			await nova.send({ ChatNew: [] });
			await nova.send({ ChatSend: ['Something else'] });
			expect(froggi.tokens.askerOf(asked[3].question.token).attached('image.jpg')).toBeNull();
			// Nothing that can be used, or not a list: like an empty message.
			await answer(asked[3], 'Yes');
			for (const odd of [[file('run.exe', 'code')], [null, 5, {}, []], {}, 'a.png', [file('empty.txt', '')]]) await nova.send({ ChatSend: ['', null, odd] });
			expect(asked).toHaveLength(4);
		});

		it('four at once, and not more than 40 MB in one chat: the oldest go first', async () => {
			const froggi = await start();
			const nova = await froggi.phone(NOVA, 'Nova');
			await nova.send({ ChatSend: ['', null, Array.from({ length: 6 }, (_, i) => file(`${i}.txt`, 'x'))] });
			expect(nova.sees.messages[0].parts.map((part) => (part as { name: string }).name)).toEqual(['0.txt', '1.txt', '2.txt', '3.txt']);
			const large = 'x'.repeat(9 * 1024 * 1024);
			for (let i = 0; i < 5; i++) {
				await answer(asked.at(-1)!, 'Yes');
				await nova.send({ ChatSend: ['', null, [file(`large-${i}.log`, large)]] });
			}
			const { attached } = froggi.tokens.askerOf(asked.at(-1)!.question.token);
			expect(['0.txt', 'large-0.log', 'large-1.log', 'large-4.log'].map((name) => !!attached(name))).toEqual([false, false, true, true]);
			await answer(asked.at(-1)!, 'Yes');
			await nova.send({ ChatSend: ['', null, [file('huge.log', large + large)]] });
			expect(asked).toHaveLength(6);
		});
	});

	it('nothing else of the chat can be reached from a phone', async () => {
		const froggi = await start();
		const nova = await froggi.phone(NOVA, 'Nova');
		const before = JSON.parse(JSON.stringify(froggi.data));
		const heard: string[] = [];
		const emit = froggi.client.emit.bind(froggi.client);
		froggi.client.emit = (topic, ...payload) => (heard.push(String(topic)), emit(topic, ...payload));
		for (const topic of HOST_ONLY_TOPICS) await nova.send({ [topic]: ['claude', true, 'x'] });
		expect(heard.filter((topic) => HOST_ONLY_TOPICS.includes(topic))).toEqual([]);
		expect(froggi.window.messages).toEqual([]);
		// What did get through is its own: the message "claude", and that pick.
		expect(asked.map((a) => [a.question.text, a.question.phone])).toEqual([['claude', true]]);
		before['chat.devices'][0].ai = 'claude';
		expect(froggi.data).toEqual(before);
	});
});

describe('the AIs a phone can pick', () => {
	it('those that are ready at the computer, the pick counts for this phone only', async () => {
		const froggi = await start(['chatgpt', 'opencode']);
		const nova = await froggi.phone(NOVA, 'Nova');
		const kite = await froggi.phone(KITE, 'Kite');
		expect(nova.sees.phone).toMatchObject({ ais: ['chatgpt', 'opencode'], ai: 'chatgpt' }); // the computer's own (Claude) isn't ready
		await nova.send({ ChatPick: ['opencode'] });
		for (const wrong of ['claude', 'nope', '__proto__', 5]) await nova.send({ ChatPick: [wrong] });
		expect([nova.sees.phone!.ai, kite.sees.phone!.ai, froggi.window.status!.ai, froggi.data['chat.ai']]).toEqual(['opencode', 'chatgpt', 'claude', undefined]);
		await nova.send({ ChatSend: ['Hello'] });
		await nova.send({ ChatPick: ['chatgpt'] }); // not while it writes
		expect([asked[0].ai, nova.sees.phone!.ai]).toEqual(['opencode', 'opencode']);
		await answer(asked[0], 'Hi');
		await nova.send({ ChatPick: ['chatgpt'] });
		await nova.send({ ChatSend: ['And you?'] });
		expect(asked[1].ai).toBe('chatgpt'); // the other AI is told what was said
		expect(asked[1].question).toMatchObject({ conversation: null, text: expect.stringMatching(/Earlier in this chat:[\s\S]*Hello[\s\S]*Hi[\s\S]*And you\?$/) });
	});

	it('with the model and effort that are picked for it at the computer', async () => {
		const froggi = await start();
		Object.assign(froggi.data, { 'chat.models.chatgpt': 'big', 'chat.efforts.chatgpt': 'low' });
		const nova = await froggi.phone(NOVA, 'Nova');
		await nova.send({ ChatPick: ['chatgpt'], ChatSend: ['Hello'] });
		expect(asked[0]).toMatchObject({ ai: 'chatgpt', question: { model: 'big', effort: 'low' } });
	});

	it('none is ready, or the AI assistant is off in Settings: it says so and asks nobody', async () => {
		for (const [ready, mcpOn] of [[[], true], [['claude'], false]] as [ChatAi[], boolean][]) {
			const froggi = await start(ready, mcpOn);
			const nova = await froggi.phone(NOVA, 'Nova');
			expect(nova.sees.phone).toMatchObject({ access: 'yes', ais: [], ai: null });
			expect(nova.sees.phone!.off).toBe(mcpOn ? undefined : true);
			await nova.send({ ChatSend: ['Hello'] });
			expect(asked).toHaveLength(0);
		}
	});

	it('switched off in Settings while it answers: the answer ends, its words stay, and the phone says why. On again it goes on', async () => {
		const froggi = await start();
		const nova = await froggi.phone(NOVA, 'Nova');
		await nova.send({ ChatSend: ['Hello'] });
		asked[0].on({ type: 'words', text: 'Half an answer' });
		froggi.mcp.on = false;
		froggi.client.emit('SetMcpReadEnabled', false);
		await wait(60);
		expect([asked[0].stopped, froggi.tokens.use(asked[0].question.token)]).toEqual([true, false]);
		expect(words(nova.sees.messages)).toEqual(['Hello', 'Half an answer Stopped']);
		expect(nova.sees.phone).toMatchObject({ access: 'yes', off: true, ai: null, busy: false });
		froggi.mcp.on = true;
		froggi.client.emit('SetMcpReadEnabled', true);
		expect(nova.sees.phone).toMatchObject({ ai: 'claude' });
		expect(nova.sees.phone!.off).toBeUndefined();
	});

	it('without one that is ready, a page that stays open starts their programs once a minute', async () => {
		const froggi = await start([]);
		const nova = await froggi.phone(NOVA, 'Nova');
		const now = Date.now(), clock = jest.spyOn(Date, 'now');
		mockLooks.length = 0;
		for (const seconds of [10, 20, 50, 61, 70]) {
			clock.mockReturnValue(now + seconds * 1000);
			await nova.send({ ChatRequest: [] });
		}
		clock.mockRestore();
		expect(mockLooks).toHaveLength(4);
	});

	it('one that is set up at the computer meanwhile is there at once', async () => {
		const froggi = await start(['chatgpt']);
		const nova = await froggi.phone(NOVA, 'Nova');
		expect(nova.sees.phone).toMatchObject({ ais: ['chatgpt'], ai: 'chatgpt' });
		mockReady.add('claude');
		froggi.client.emit('ChatRequest'); // the chat in the window looks: somebody signed in
		await wait();
		expect(nova.sees.phone).toMatchObject({ ais: ['claude', 'chatgpt'], ai: 'claude' });
	});

	it('one that fails is looked at again, so a phone sees when it is signed out', async () => {
		const froggi = await start();
		const nova = await froggi.phone(NOVA, 'Nova');
		await nova.send({ ChatSend: ['Hello'] });
		mockReady.delete('claude');
		asked[0].on({ type: 'error', text: 'Signed out' });
		asked[0].finish();
		await wait(20);
		expect(nova.sees.phone).toMatchObject({ ais: ['chatgpt'], ai: 'chatgpt', busy: false });
	});
});

describe('what a page without the host password can cost', () => {
	it('nothing large is read, and above the limit it has to connect again', async () => {
		const froggi = await start(), big = { Ping: ['x'.repeat(70_000)] };
		const stranger = froggi.page(undefined, undefined, true), host = froggi.page(NOVA, 'first', true);
		for (const one of [stranger, host]) await one.send({ Ping: [] });
		const had = [stranger.got.length, host.got.length];
		for (const one of [stranger, host]) await one.send(big);
		expect([stranger.got.length === had[0], host.got.length > had[1]]).toEqual([true, true]);

		jest.spyOn(performance, 'now').mockReturnValue(clock += 60_000);
		const loop = async (message: Record<string, unknown>, times: number) => {
			const one = froggi.page(undefined, undefined, true);
			for (let i = 0; i < times; i++) await one.send(message);
			return one.closed;
		};
		expect(await Promise.all([loop({ Ping: [] }, 100), loop({ Ping: [] }, 101), loop(big, 101)])).toEqual([[], [1013], [1013]]);
		// A whole replay is read for the frames of a highlight.
		expect(await Promise.all([loop({ HighlightFramesRequest: ['x', 0, 9] }, 10), loop({ HighlightFramesRequest: ['x', 0, 9] }, 11)])).toEqual([[], [1013]]);
	});

	it("the answer about a player's place says what was asked: a late one isn't taken for the next question's", async () => {
		const { handler, page } = await start(), [secret, code] = ['a'.repeat(16), 'b'.repeat(16)];
		Object.assign(handler, { storeStrike: { seatOf: () => null, takeSeat: () => null, isCode: () => false, getStrikeState: () => null } });
		const phone = page(undefined);
		await phone.send({ StrikePlayerConnect: [1, secret] });
		await phone.send({ StationSeat: [0, code] });
		expect(phone.got.filter(([topic]) => topic === 'StrikeSeat').map(([, value]) => value)).toEqual([[null, secret], [null, code]]);
	});
});
