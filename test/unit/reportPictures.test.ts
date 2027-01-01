import 'reflect-metadata';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';

/** Stands in for Electron's pictures: "WxH:words" is one, anything else is none. */
const mockImage = (from: string) => {
	const [, width, height] = /^(\d+)x(\d+):/.exec(from) ?? [];
	const image = (w: number, h: number) => ({
		isEmpty: () => !width,
		getSize: () => ({ width: w, height: h }),
		resize: ({ width: to, height: high }: { width?: number; height?: number }) => (to ? image(to, Math.round((h * to) / w)) : image(Math.round((w * high!) / h), high!)),
		toPNG: () => Buffer.from(from.includes('photo') ? 'x'.repeat(2_000_000) : `png ${w}x${h} ${from}`),
		toJPEG: () => Buffer.from(`jpeg ${w}x${h}`),
	});
	return image(Number(width), Number(height));
};
/** The hidden window of a sketch: what it was made with, what was loaded into it and what ran in it. */
const mockWindows: { made: { webPreferences: { session: Record<string, any> } }; pages: string[]; ran: string[]; closed: boolean }[] = [];
const mockSketch: { drawn: unknown; memory: number } = { drawn: '', memory: 0 };
jest.mock('electron', () => ({
	app: { getAppMetrics: () => [{ pid: 7, memory: { workingSetSize: mockSketch.memory } }] },
	session: {
		fromPartition: (name: string) => {
			const own: Record<string, any> = { name, webRequest: { onBeforeRequest: (run: unknown) => (own.request = run) }, setPermissionRequestHandler: (run: unknown) => (own.permission = run) };
			own.removeAllListeners = () => ({ on: (event: string, run: unknown) => (own[event] = run) });
			return own;
		},
	},
	BrowserWindow: class {
		window: (typeof mockWindows)[number];
		webContents = {
			getOSProcessId: () => 7,
			executeJavaScript: async (code: string) => {
				this.window.ran.push(code);
				return mockSketch.drawn;
			},
		};
		constructor(made: (typeof mockWindows)[number]['made']) {
			mockWindows.push((this.window = { made, pages: [], ran: [], closed: false }));
		}
		loadURL = async (page: string) => void this.window.pages.push(page);
		destroy = () => void (this.window.closed = true);
		isDestroyed = () => this.window.closed;
	},
	nativeImage: { createFromBuffer: (b: Buffer) => mockImage(b.toString()), createFromPath: (file: string) => mockImage(file), createFromDataURL: (url: string) => mockImage(url) },
}));
const mockDrawn: string[] = [];
jest.mock('../../electron/utils/sketchPicture', () => ({
	sketchPicture: async (page: string, width: number, height: number) => {
		mockDrawn.push(page);
		return mockImage(`${width}x${height}:sketch`);
	},
}));
jest.mock('../../electron/services/mcp/windowPicture', () => ({ windowPicture: async () => ({ png: Buffer.from('1280x800:window').toString('base64') }) }));

type Sent = { embeds: { title: string; description?: string; image?: { url: string } }[]; files: Record<string, string> };
type Answer = { content: { type: string; text?: string; data?: string; mimeType?: string }[]; isError?: boolean };

/** A Froggi that was just started, with its real sender and an AI connected to it. Nothing leaves this test. */
async function froggi(caller: 'window' | 'phone' | 'app' = 'window') {
	jest.resetModules();
	mockDrawn.length = mockWindows.length = 0;
	Object.assign(mockSketch, { drawn: '640x360:drawn', memory: 0 });
	process.env.DISCORD_USER_FEATURE_REPORT_WEBHOOK = 'https://discord.example/features';
	process.env.DISCORD_USER_CRASH_REPORT_WEBHOOK = 'https://discord.example/bugs';
	const sent: Sent[] = [];
	global.fetch = jest.fn(async (_to: string, { body }: { body: FormData }) => {
		const files: Sent['files'] = {};
		for (const [name, value] of body as unknown as Iterable<[string, string | File]>) if (typeof value !== 'string') files[`${name} ${value.name}`] = await value.text();
		sent.push({ embeds: JSON.parse(String(body.get('payload_json'))).embeds, files });
		return { ok: true };
	}) as never;
	const { ErrorReporter } = require('../../electron/services/errorReporter');
	const { mcpContext } = require('../../electron/services/mcp/mcpContext');
	const { froggiMcpServer } = require('../../electron/services/mcp/instructions');
	const heard: Record<string, (data: object) => void> = {}, answers: unknown[] = [];
	const quiet = { info() {}, warn() {}, error() {}, catchErrors() {}, transports: { file: { getFile: () => null } } };
	const reporter = new ErrorReporter(quiet, { getVersion: () => '2.0.0', on() {} }, { get: () => false }, { on: (topic: string, run: (data: object) => void) => (heard[topic] = run) }, { sendMessage: (topic: string, ...told: unknown[]) => topic === 'FeedbackSent' && answers.push(told) });
	reporter.readLogSessions = () => '[2026-12-24 10:00:00.000] [info] Starting app\n[2026-12-24 10:00:01.000] [error] Something new broke';
	mcpContext.errorReporter = reporter;
	mcpContext.froggiStore = { getErrorFlags: () => ({}), setErrorFlags() {} };
	/** What they attached to this chat. */
	const files: Record<string, { is: string; picture?: string; large?: string }> = {
		'mine.png': { is: '3200x1600:mine' }, 'photo.jpg': { is: '4000x3000:photo' }, 'moving.gif': { is: 'gif', picture: '768x400:look' },
		'on its side.jpg': { is: '4000x3000:photo', picture: '576x768:small', large: '1200x1600:upright' },
		'Game 1.slp': { is: 'every frame' }, 'notes.txt': { is: 'It says 2-1' }, 'empty.log': { is: '' }, 'long.log': { is: `first${'.'.repeat(50_000)}last` },
	};
	const attached = (name: string) => (Object.hasOwn(files, name) ? { read: () => Buffer.from(files[name].is), picture: files[name].picture, large: files[name].large } : null);
	/** As in mcpServerService: every answer has a server of its own, which knows when the person wrote. */
	const answer = async () => {
		const asker = { caller, askedAt: caller === 'app' ? Infinity : Date.now(), attached };
		await new Promise((done) => setTimeout(done, 3));
		const server = froggiMcpServer('0'), client = new Client({ name: 'test', version: '0' }), [a, b] = InMemoryTransport.createLinkedPair();
		require('../../electron/services/mcp/tools/featureRequest').registerFeatureRequestWriteTools(server, asker);
		require('../../electron/services/mcp/tools/crashDiagnosis').registerCrashDiagnosisWriteTools(server, asker);
		require('../../electron/services/mcp/tools/reportPicture').registerReportPictureTools(server, asker);
		require('../../electron/services/mcp/tools/chats').registerAttachedFileTool(server, asker);
		await Promise.all([server.connect(a), client.connect(b)]);
		return client;
	};
	let ai = await answer();
	const call = async (name: string, input: object) => (await ai.callTool({ name, arguments: { ...input } })) as Answer;
	/** Shows a picture: its id, and what they saw. */
	const show = async (input: object) => {
		const { content, isError } = await call('show_report_picture', input);
		return { failed: isError ? content[0].text : undefined, said: content[1]?.text, seen: content[0].data && Buffer.from(content[0].data, 'base64').toString(), type: content[0].mimeType, id: /picture-[\da-f]{8}/.exec(content[1]?.text ?? '')?.[0] ?? '' };
	};
	const theyWrite = async () => void (ai = await answer());
	const wish = (more: object = {}) => call('submit_feature_request', { title: 'Show where players are from', text: 'I want a flag beside each name.', userConfirmed: true, ...more });
	const bug = (more: object = {}) => call('submit_crash_report', { summary: 'The button is cut off on the right.', userConfirmed: true, ...more });
	const look = async (name: string) => (await call('get_attached_file', { name })).content[0];
	return { ai, sent, answers, show, theyWrite, wish, bug, look, byHand: (data: object) => heard.SubmitFeedback(data) };
}

describe('pictures with a wish or a bug report', () => {
	const { fetch } = global;
	afterAll(() => void (global.fetch = fetch));

	it('the picture they saw goes along, that one and no other, with what it is', async () => {
		const { show, theyWrite, wish, sent } = await froggi();
		const sketch = await show({ from: 'sketch', html: '<p>Nova</p>', width: 800, height: 400 }), other = await show({ from: 'screen' });
		expect(sketch).toMatchObject({ seen: 'png 800x400 800x400:sketch', type: 'image/png' });
		expect(sent).toEqual([]); // showing sends nothing
		await theyWrite();
		expect((await wish({ pictures: [sketch.id] })).content[0].text).toBe("Sent to Froggi's developer.");
		expect(sent[0].embeds).toEqual([expect.objectContaining({ title: expect.stringContaining('Feature request') }), { title: 'Sketch by the AI', image: { url: 'attachment://picture-1.png' } }]);
		expect(sent[0].files).toEqual({ 'files[1] picture-1.png': sketch.seen });
		expect(JSON.stringify(sent)).not.toContain(other.id);
	});

	it.each(['window', 'phone'] as const)("not before they have written something after it, in Froggi's own chat (%s)", async (caller) => {
		const { show, theyWrite, wish, bug, sent } = await froggi(caller);
		const { id } = await show({ from: 'sketch', html: '<p>Nova</p>' });
		for (const early of [await wish({ pictures: [id] }), await bug({ pictures: [id] })]) expect(early).toMatchObject({ isError: true, content: [{ text: expect.stringMatching(/^Nothing was sent.*wait for their yes/) }] });
		expect(sent).toEqual([]);
		await theyWrite();
		await wish({ pictures: [id] });
		expect(sent).toHaveLength(1);
	});

	it('an id that is not there sends nothing', async () => {
		const { show, theyWrite, wish, sent } = await froggi();
		const { id } = await show({ from: 'screen' });
		await theyWrite();
		expect(await wish({ pictures: [id, 'picture-1'] })).toMatchObject({ isError: true, content: [{ text: expect.stringContaining('no picture picture-1 (any more)') }] });
		expect(sent).toEqual([]);
		// Only the last twelve are kept.
		for (let i = 0; i < 12; i++) await show({ from: 'screen' });
		await theyWrite();
		expect((await wish({ pictures: [id] })).isError).toBe(true);
	});

	it('an attached image: large ones get smaller, a photo is a JPEG, and what Electron cannot read is taken as the chat shows it', async () => {
		const { show } = await froggi();
		expect(await show({ from: 'attached', name: 'mine.png' })).toMatchObject({ seen: 'png 1600x800 3200x1600:mine', type: 'image/png' });
		expect(await show({ from: 'attached', name: 'photo.jpg' })).toMatchObject({ seen: 'jpeg 1600x1200', type: 'image/jpeg' });
		expect(await show({ from: 'attached', name: 'moving.gif' })).toMatchObject({ seen: 'png 768x400 768x400:look' });
		expect(await show({ from: 'attached', name: 'on its side.jpg' })).toMatchObject({ seen: expect.stringContaining(' 1200x1600') });
		expect((await show({ from: 'attached', name: '../secret.png' })).failed).toContain('Nothing called');
	});

	it('something that only looks wrong can be reported: no error in the log is needed', async () => {
		const { show, theyWrite, bug, sent } = await froggi();
		const { id } = await show({ from: 'screen' });
		await theyWrite();
		expect((await bug({ pictures: [id] })).content[0].text).toBe("Bug report sent to Froggi's developer.");
		expect(sent[0].embeds.map(({ title }) => title)).toEqual([expect.stringContaining('Bug report'), "Froggi's window"]);
		expect(sent[0].files).toEqual({ 'files[0] froggi-log.txt': expect.stringContaining('Something new broke'), 'files[1] picture-1.png': 'png 1280x800 1280x800:window' });
		expect((await bug({ errorIds: ['00000000'] })).content[0].text).toContain('None of those error ids were found');
		expect(sent).toHaveLength(1);
		for (let i = 1; i < 10; i++) await bug();
		expect((await bug()).content[0].text).toMatch(/^Nothing was sent: 10 bug reports/);
		expect(sent).toHaveLength(10);
	});

	it('a drawing can neither run nor load nor start anything', async () => {
		const { show } = await froggi();
		await show({ from: 'sketch', html: '<p title="a & b">"Nova"</p>' });
		expect(mockDrawn).toEqual([expect.stringMatching(/^<!doctype html>.*background: #fbf0e5.*<\/style><p title="a & b">"Nova"<\/p>$/)]);
		expect((await show({ from: 'sketch' })).failed).toContain('as html');
		const { sketchPicture } = jest.requireActual('../../electron/utils/sketchPicture');
		const html = '<iframe src="mailto:a@x.example"></iframe><!-- -- a -- --><p>50 % & "more"</p>\u2028';
		expect((await sketchPicture(html, 640, 360)).toPNG().toString()).toBe('png 640x360 640x360:drawn');
		const [{ made, pages, ran, closed }] = mockWindows, sealed = made.webPreferences.session;
		// The hidden page is Froggi's own and empty, and stays so. The drawing is only handed to a function there, as words, made into a picture and painted on a
		// canvas in that page's own memory: the process that paints Froggi's window has nothing to do with it.
		expect(pages).toEqual(['data:text/html,']);
		expect(ran).toHaveLength(1);
		expect(ran[0].endsWith(`)(${JSON.stringify(html)}, 640, 360)`)).toBe(true);
		const run = ran[0].slice(0, -`(${JSON.stringify(html)}, 640, 360)`.length);
		expect(run).toMatch(/new DOMParser\(\)\.parseFromString\([\s\S]*picture\.src = 'data:image\/svg\+xml,'[\s\S]*willReadFrequently: true \}\)\.drawImage\(picture/);
		expect(run).not.toMatch(/innerHTML|srcdoc|document\.(write|body|documentElement)|importNode|adoptNode|append/);
		expect(closed).toBe(true);
		// The second lock: its own session says no to everything.
		expect(sealed.name).toBe('sketch');
		const answer = (ask: (reply: (said: any) => void) => void) => { let said: any; ask((x) => (said = x)); return said; };
		for (const url of ['http://x.example/a', 'https://x.example', 'ws://x.example', 'file:///Users/me/a.png', 'app://froggi/x']) expect(answer((reply) => sealed.request({ url }, reply))).toEqual({ cancel: true });
		expect(answer((reply) => sealed.request({ url: 'data:image/png;base64,AAAA' }, reply))).toEqual({ cancel: false });
		expect(answer((reply) => sealed.permission(null, 'openExternal', reply))).toBe(false);
		const preventDefault = jest.fn();
		sealed['will-download']({ preventDefault });
		expect(preventDefault).toHaveBeenCalled();
	});

	it('a drawing that fills the memory is stopped at once', async () => {
		await froggi();
		const { sketchPicture } = jest.requireActual('../../electron/utils/sketchPicture');
		Object.assign(mockSketch, { drawn: new Promise(() => {}), memory: 2_000_000 });
		const start = Date.now();
		await expect(sketchPicture('<svg/>', 640, 360)).rejects.toThrow('Nothing was drawn. Try something simpler.');
		expect(Date.now() - start).toBeLessThan(1000);
		expect(mockWindows.at(-1)!.closed).toBe(true);
	});

	it.each(['window', 'phone'] as const)('other files they attached go along as they are, by name (%s)', async (caller) => {
		const { bug, wish, sent } = await froggi(caller);
		await bug({ files: ['Game 1.slp', 'notes.txt', 'notes.txt'] });
		expect(Object.keys(sent[0].files)).toEqual(['files[1] Game_1.slp', 'files[2] notes.txt', 'files[0] froggi-log.txt']);
		expect(sent[0].files['files[1] Game_1.slp']).toBe('every frame');
		expect(sent[0].embeds).toHaveLength(1); // nothing to show of them
		await wish({ files: ['notes.txt'] });
		expect(sent[1].files).toEqual({ 'files[1] notes.txt': 'It says 2-1' });
		// Not there, nothing in it, or a picture (that goes out as they saw it): then nothing goes out.
		for (const name of ['Other.slp', '../Game 1.slp', 'empty.log', 'mine.png']) {
			expect(await bug({ files: ['Game 1.slp', name] })).toMatchObject({ isError: true, content: [{ text: expect.stringMatching(/^Nothing was sent: .* can't go along as a file/) }] });
		}
		expect(sent).toHaveLength(2);
	});

	it('what is in a file: a picture, the words of a text, or only what it is', async () => {
		const { look } = await froggi('phone');
		expect(await look('notes.txt')).toEqual({ type: 'text', text: 'What stands in "notes.txt":\n\nIt says 2-1' });
		const { text } = await look('long.log');
		expect(text).toMatch(/^What stands in "long\.log":\n\nfirst\.+\n\n\[10009 characters left out here\]\n\n\.+last$/);
		expect((await look('Game 1.slp')).text).toMatch(/^"Game 1\.slp": replay\. It can go along with submit_crash_report/);
		expect((await look('Other.slp')).text).toContain('Nothing called "Other.slp"');
	});

	it('only the computer shows its window: a phone can draw and has its own photos, another AI app has no attached files', async () => {
		const ways = async (caller: 'window' | 'phone' | 'app') => {
			const { ai, show } = await froggi(caller);
			const tool = (await ai.listTools()).tools.find(({ name }) => name === 'show_report_picture')!;
			const { from, ...rest } = tool.inputSchema.properties as Record<string, { enum?: string[] }>;
			expect(tool.description!.match(/^- "\w+"/gm)).toEqual(from.enum!.map((way) => `- "${way}"`)); // it isn't told about the others
			expect('name' in rest).toBe(caller !== 'app');
			if (caller === 'phone') expect((await show({ from: 'screen' })).failed).toMatch(/invalid/i);
			const about = Object.fromEntries((await ai.listTools()).tools.map(({ name, description }) => [name, description!]));
			expect(/with "screen"/.test(about.submit_crash_report)).toBe(caller !== 'phone');
			expect([about.submit_crash_report, about.submit_feature_request].map((words) => /they attached/.test(words))).toEqual(Array(2).fill(caller !== 'app'));
			for (const { name, inputSchema } of (await ai.listTools()).tools) if (name.startsWith('submit_')) expect('files' in inputSchema.properties!).toBe(caller !== 'app');
			expect((await show({ from: 'sketch', html: '<p>x</p>' })).said).toMatch(caller === 'app' ? /^Not every app shows people a tool's pictures: ask whether they see it/ : /^They see this picture now\./);
			return from.enum;
		};
		expect(await ways('window')).toEqual(['sketch', 'screen', 'attached']);
		expect(await ways('app')).toEqual(['sketch', 'screen']);
		expect(await ways('phone')).toEqual(['sketch', 'attached']);
	});

	const file = (name: string, data: string) => ({ name, data: Buffer.from(data).toString('base64') });

	it('the form in Settings: photos drawn anew, a replay or a text as it is, up to four', async () => {
		const { byHand, sent } = await froggi();
		byHand({ type: 'feature', message: 'Like this', includeLogs: false, files: [file('image.jpg', '600x400:a'), file('Game 1.slp', 'every frame'), file('run.exe', 'no picture'), file('a.png', '600x400:b'), file('b.png', '600x400:c')] });
		await new Promise((done) => setTimeout(done, 20));
		byHand({ type: 'bug', message: 'Without one', includeLogs: false });
		await new Promise((done) => setTimeout(done, 20));
		expect(sent[0].embeds.map(({ title, image }) => [title, image?.url])).toEqual([[expect.stringContaining('Feature request'), undefined], ['Added by the person', 'attachment://picture-1.png'], ['Added by the person', 'attachment://picture-3.png']]);
		expect(sent[0].files).toEqual({ 'files[1] picture-1.png': 'png 600x400 600x400:a', 'files[2] Game_1.slp': 'every frame', 'files[3] picture-3.png': 'png 600x400 600x400:b' });
		expect(sent[1].embeds).toHaveLength(1);
	});

	it('their Discord name goes along when they gave it: by hand and through the AI, as they wrote it', async () => {
		const { byHand, sent, wish, bug } = await froggi();
		for (const discord of ['_nova_', ' @no`va\n', '', undefined, null, { a: 1 }, 'n'.repeat(500)]) await byHand({ id: 0.5, type: 'feature', message: 'Nova', includeLogs: false, discord });
		await wish({ discord: '_kite_' });
		await bug({ discord: 'nova.kite' });
		await bug();
		const names = sent.map(({ embeds }) => (embeds[0] as unknown as { fields: { name: string; value: string }[] }).fields.filter(({ name }) => name === 'Discord').map(({ value }) => value).join());
		expect(names).toEqual(['`_nova_`', '`@no va`', '', '', '', '`[object Object]`', `\`${'n'.repeat(64)}\``, '`_kite_`', '`nova.kite`', '']);
	});

	it('an overlay goes along when its id is given, without codes, folders and private addresses', async () => {
		const { bug, sent } = await froggi(), { mcpContext } = require('../../electron/services/mcp/mcpContext');
		const given: [string, boolean][] = [];
		let size = 10;
		mcpContext.overlayStore = {
			getOverlayById: async (id: string) => (id === 'mine' ? { id, title: 'My HUD', note: 'NOVA#123', embed: 'https://alerts.example/box/Zk3Jx8Qw2Lm9Pv7Rt5Yb' } : undefined),
			overlayFile: (overlay: object, assets: boolean) => (given.push([JSON.stringify(overlay), assets]), Buffer.alloc(assets ? size : 10, 'o')),
		};
		expect(await bug({ overlayId: 'other' })).toMatchObject({ isError: true, content: [{ text: expect.stringContaining('no overlay with that id') }] });
		expect(sent).toEqual([]);
		await bug({ overlayId: 'mine' });
		expect(sent[0].files).toMatchObject({ 'files[1] My_HUD.froggi': 'o'.repeat(10) });
		expect(given[0][0]).toContain('My HUD');
		expect(given[0][0]).not.toMatch(/NOVA#123|Zk3Jx8/);
		size = 11 * 1024 * 1024; // its pictures are too big: how it is built goes out alone
		await bug({ overlayId: 'mine' });
		expect([given.map(([, assets]) => assets), sent[1].files['files[1] My_HUD.froggi']]).toEqual([[true, true, false], 'o'.repeat(10)]);
	});

	it('Discord says who they are: offered in the window of Froggi, and to nobody else', async () => {
		for (const [caller, offered] of [['window', true], ['phone', false], ['app', false]] as const) {
			const { ai, theyWrite } = await froggi(caller);
			require('../../electron/services/mcp/mcpContext').mcpContext.messageHandler = { discordName: 'nova' };
			await theyWrite();
			expect([caller, JSON.stringify((await ai.listTools()).tools).includes('Discord says')]).toEqual([caller, false]); // made before the name was there
			const { registerCrashDiagnosisWriteTools } = require('../../electron/services/mcp/tools/crashDiagnosis');
			let schema: any;
			registerCrashDiagnosisWriteTools({ registerTool: (_name: string, config: any) => (schema = config.inputSchema) }, { caller, askedAt: 0, attached: () => null });
			expect(schema.discord.description.includes('"nova"')).toBe(offered);
		}
	});

	it('whatever a device sends, it gets an answer', async () => {
		const { sent, answers, byHand } = await froggi();
		for (const files of [null, 7, {}, 'words', [null, 7, {}, { name: {}, data: [] }], [{ name: 'a.txt' }]]) await byHand({ id: 0.5, type: 'feature', message: 'Nova', includeLogs: false, files });
		await byHand({ id: 0.6, type: 'feature', message: { a: 1 }, includeLogs: false });
		await byHand({ id: 0.7, type: 'feature', message: null, includeLogs: false });
		// With whose it is: every device hears it.
		expect(answers).toEqual([...Array(6).fill([true, 0.5]), [true, 0.6], [false, 0.7]]);
		expect(sent.map(({ files }) => files)).toEqual(Array(7).fill({}));
	});

	it('the AI hears that a picture helps', async () => {
		const { ai } = await froggi();
		const about = Object.fromEntries((await ai.listTools()).tools.map(({ name, description }) => [name, description]));
		expect(about.submit_feature_request).toMatch(/Draw how it could look with show_report_picture[\s\S]*the title, the text and the pictures and ask/);
		expect(about.submit_crash_report).toMatch(/anything else that looks or works wrong[\s\S]*show_report_picture with "screen"[\s\S]*ONLY after their yes/);
		expect(ai.getInstructions()).toMatch(/submit_feature_request, with a sketch of it[\s\S]*submit_crash_report takes pictures/);
	});
});
