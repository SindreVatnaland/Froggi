import 'reflect-metadata';
import fs from 'fs';
import http from 'http';
import os from 'os';
import path from 'path';
import type { AddressInfo } from 'net';
import type { Flow, FlowAction } from '../../frontend/src/lib/models/types/flow';
import { flowForSharing, ownFilesOnly } from '../../frontend/src/lib/utils/flowEngine';

const home = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'froggi-files-')));
const mockHome = home;
jest.mock('electron', () => ({ app: { getPath: () => mockHome, getVersion: () => '1.0.0' }, dialog: {} }));
jest.mock('electron-store', () => class { get = () => undefined; set = () => {}; delete = () => {}; });
/* eslint-disable @typescript-eslint/no-require-imports */
const { FlowService } = require('../../electron/services/flowService') as typeof import('../../electron/services/flowService');
const { SecretRequest } = require('../../electron/services/secretService') as typeof import('../../electron/services/secretService');
const { ElectronHighlightStore } = require('../../electron/services/store/storeHighlights') as typeof import('../../electron/services/store/storeHighlights');
const none: any = new Proxy({}, { get: (_, key) => (key === 'then' ? undefined : key === 'scope' ? () => none : () => undefined) });

type Request = Extract<FlowAction, { type: 'httpPost' }>;
type Got = { url: string; headers: http.IncomingHttpHeaders; bytes: Buffer };

/** The field "File" of "Send a web request", against a site on this computer. */
describe('a web request with a file', () => {
	const appDir = path.join(home, 'app');
	const inPublic = path.join(appDir, 'public', 'custom', 'cup', 'image', 'logo.png');
	const write = (file: string, data: string | Buffer) => (fs.mkdirSync(path.dirname(file), { recursive: true }), fs.writeFileSync(file, data), file);
	const got: Got[] = [];
	let answer = { status: 200, headers: {} as Record<string, string> };
	const server = http.createServer(async (req, res) => {
		got.push({ url: req.url!, headers: req.headers, bytes: Buffer.concat(await req.toArray()) });
		res.writeHead(answer.status, answer.headers).end('ok');
	});
	let site = '';
	const store = new ElectronHighlightStore(none, none, undefined, appDir);
	const secret = () => ({ value: 'hush-123', sites: [site], own: undefined }) as never;
	const flow: Flow = { id: 'f', name: 'Files', enabled: true, nodes: [], edges: [] };
	const service = new FlowService(none, none, none, none, { initializing: new Promise(() => undefined) } as never, none, none, none, none, none, none, none, none, none, store, { picture: async () => ({ png: Buffer.from([137, 80, 78, 71, 0, 13, 10, 255]), name: 'Cam' }) } as never, { usedNames: [], request: () => new SecretRequest(secret, new Map()) } as never, none, none);
	const send = async (request: Partial<Request>, tokens: Record<string, unknown> = {}) => {
		got.length = 0;
		const said = await service['runAction'](flow, { type: 'httpPost', url: `${site}/hook`, body: 'custom', template: '{}', ...request } as Request, { type: 'gameStart', tokens } as never).catch((err: Error) => err.message);
		return { said, sent: got[0] };
	};
	/** The parts, read by hand: what is on the wire counts, not what our own reader makes of it. */
	const parts = ({ headers, bytes }: Got) => {
		const edge = headers['content-type']!.match(/^multipart\/form-data; boundary=(.+)$/)![1];
		return bytes.toString('latin1').split(`--${edge}`).slice(1, -1).map((part) => {
			const [head, ...rest] = part.slice(2, -2).split('\r\n\r\n');
			return { name: head.match(/ name="([^"]*)"/)![1], file: head.match(/filename="([^"]*)"/)?.[1], type: head.match(/Content-Type: (.*)/i)?.[1], value: Buffer.from(rest.join('\r\n\r\n'), 'latin1') };
		});
	};

	beforeAll(async () => {
		await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
		site = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
		write(inPublic, 'logo');
	});
	beforeEach(() => (answer = { status: 200, headers: {} }));
	afterAll(() => (server.closeAllConnections(), server.close(), fs.rmSync(home, { recursive: true, force: true })));

	it('sends the picture of the card before under "file", with the values of the body beside it', async () => {
		const event = { type: 'gameStart', tokens: {} as Record<string, unknown> };
		await service['runAction'](flow, { type: 'obsPicture', source: '' }, event as never);
		const { said, sent } = await send({ file: '{{picturePath}}', template: '{"content":"{{who}} \\"x\\"\\nå","count":3,"flags":{"a":[1]},"none":null}' }, { ...event.tokens, who: 'Nova' });
		expect(said).toBe('200 OK: ok');
		const all = parts(sent);
		expect(all.slice(0, -1).map((p) => [p.name, p.value.toString(), p.file])).toEqual([['content', 'Nova "x"\r\nå', undefined], ['count', '3', undefined], ['flags', '{"a":[1]}', undefined], ['none', 'null', undefined]]);
		expect(all.at(-1)).toMatchObject({ name: 'file', type: 'image/png', value: Buffer.from([137, 80, 78, 71, 0, 13, 10, 255]) });
		expect(all.at(-1)!.file).toMatch(/^Cam .*\.png$/);
		// By its id too, as Set media takes it.
		expect(parts((await send({ file: '{{picture}}' }, event.tokens)).sent).map((p) => p.name)).toEqual(['file']);
	});

	it('without a file nothing changes', async () => {
		for (const file of [undefined, '', '  ']) {
			const { sent } = await send({ file, template: '{"a":1}' });
			expect(sent.headers['content-type']).toBe('application/json');
			expect(sent.bytes.toString()).toBe('{"a":1}');
		}
		// A request that has no body has no file either.
		expect((await send({ method: 'GET', file: '/etc/hosts' })).sent.bytes.length).toBe(0);
	});

	it('Froggi\'s own body goes as fields too, and a Content-Type of the card doesn\'t break the form', async () => {
		store.made(write(path.join(home, 'clip.mp4'), 'clip'));
		const { sent } = await send({ body: 'trigger', file: path.join(home, 'clip.mp4'), headers: [{ name: 'content-type', value: 'application/json' }, { name: 'X-Mine', value: 'yes' }] });
		const all = parts(sent);
		expect(all.map((p) => p.name)).toEqual(['flow', 'trigger', 'timestamp', 'tokens', 'payload', 'file']);
		expect(all[0].value.toString()).toBe('Files');
		expect(all.at(-1)!.type).toBe('video/mp4');
		expect(sent.headers['x-mine']).toBe('yes');
	});

	it('only what Froggi or OBS made, and what is in the public folder', async () => {
		const only = 'Only pictures, clips and recordings that Froggi or OBS just made can be sent, not other files';
		const mine = write(path.join(home, 'Documents', 'tax.png'), 'private');
		const settings = write(path.join(appDir, 'config.json'), '{}');
		const beside = write(path.join(appDir, 'public-not', 'x.png'), 'x');
		for (const file of [mine, settings, beside, '/etc/hosts', '/no/such/file', path.join(appDir, 'public', '..', 'config.json'), path.join(appDir, 'public'), 'package.json']) {
			const { said, sent } = await send({ file });
			expect([file, said, sent]).toEqual([file, file.endsWith('public') ? 'The file "public" is gone' : only, undefined]);
		}
		// "Set media" can show any file of this computer: showing one is no yes to sending it.
		await store.setMedia('logo', mine);
		expect((await send({ file: store.register(mine) })).said).toBe(only);
		// A link in the public folder, or in the place of a picture, leads nowhere.
		fs.symlinkSync(mine, path.join(appDir, 'public', 'link.png'));
		expect((await send({ file: path.join(appDir, 'public', 'link.png') })).said).toBe(only);
		const made = write(path.join(home, 'made.png'), 'made');
		store.made(made);
		expect((await send({ file: made })).said).toBe('200 OK: ok');
		fs.rmSync(made);
		expect((await send({ file: made })).said).toBe('The file "made.png" is gone');
		fs.symlinkSync(mine, made);
		expect((await send({ file: made })).said).toBe(only);
		expect(parts((await send({ file: inPublic })).sent)[0]).toMatchObject({ file: 'logo.png', value: Buffer.from('logo') });
	});

	it('what OBS saved may go, asked for or not', async () => {
		const clip = write(path.join(home, 'Replay 1.mkv'), 'replay');
		store.saved(clip);
		expect(parts((await send({ file: '{{path}}' }, { path: clip })).sent)[0].type).toBe('video/x-matroska');
	});

	it('says what is wrong: too big, empty, a body that has no fields', async () => {
		const big = write(path.join(home, 'big.mp4'), '');
		fs.truncateSync(big, 25_000_001);
		store.made(big);
		expect((await send({ file: big })).said).toBe('"big.mp4" is too big to send: 26 MB, at most 25 MB');
		fs.truncateSync(big, 25_000_000);
		expect((await send({ file: big })).sent.bytes.length).toBeGreaterThan(25_000_000);
		expect((await send({ file: '{{picturePath}}' }, { picturePath: null })).said).toBe('There is no file to send: the value on the card is empty');
		for (const template of ['Hello', '[1]', '"x"']) expect(await send({ file: inPublic, template })).toEqual({ said: 'With a file, the body has to be JSON like { "content": "Hello" }', sent: undefined });
		expect(parts((await send({ file: inPublic, template: ' ' })).sent).map((p) => p.name)).toEqual(['file']);
	});

	it('doesn\'t go along to another address', async () => {
		answer = { status: 307, headers: { location: `${site}/elsewhere` } };
		expect((await send({ file: inPublic })).said).toMatch(/^307 .*sends on to another one/);
		expect(got.map((g) => g.url)).toEqual(['/hook']);
	});

	it('a secret in the body is filled in, and only its own site gets it', async () => {
		expect(parts((await send({ file: inPublic, template: '{"key":"{{secret.mine}}"}' })).sent)[0].value.toString()).toBe('hush-123');
	});

	it('a path somebody typed isn\'t in a shared flow, a value is', () => {
		const shared = (file: string) => (flowForSharing({ ...flow, nodes: [{ id: 'a', kind: 'action', position: { x: 0, y: 0 }, data: { type: 'httpPost', url: 'https://x.test', body: 'custom', template: '{}', file } }] }).nodes[0].data as Request).file;
		expect(shared('/Users/somebody/x.png')).toBeUndefined();
		expect(shared('{{picturePath}}')).toBe('{{picturePath}}');
	});

	it('"Set media" from away, from the AI on a phone or in a shared flow, shows no other file of this computer', async () => {
		const mine = write(path.join(home, 'Pictures', 'me.png'), 'private'), made = store.made(write(path.join(home, 'shot.png'), 'shot'));
		const card = (id: string, path: string) => ({ id, kind: 'action' as const, position: { x: 0, y: 0 }, data: { type: 'setHighlightVideo' as const, key: id, path } });
		const saved = (before: Flow | undefined, away: boolean, ...cards: ReturnType<typeof card>[]) => ownFilesOnly({ ...flow, nodes: cards }, before, away);
		const shows = async (of: Flow, id: string, tokens = {}) => service['runAction'](of, of.nodes.find((n) => n.id === id)!.data as FlowAction, { type: 'gameStart', tokens } as never).catch((err: Error) => err.message);
		const no = expect.stringMatching(/^This card shows only what Froggi or OBS made/), yes = expect.stringMatching(/^Media "/);
		const phone = saved(undefined, true, card('a', mine), card('b', '{{body.file}}'), card('c', '{{file}}'), card('d', 'https://example.com/x.png'), card('e', inPublic));
		expect([await shows(phone, 'a'), await shows(phone, 'b', { body: { file: mine }, 'body.file': mine }), await shows(phone, 'c', { file: made }), await shows(phone, 'd'), await shows(phone, 'e')]).toEqual([no, no, yes, yes, yes]);
		// By its id too, when somebody at this computer has shown it before.
		await store.setMedia('mine', mine);
		expect(await shows(phone, 'c', { file: store.register(mine) })).toEqual(no);
		// What a person put there stays theirs when the phone changes the flow, but not a value: that can be anything now.
		const person = saved(undefined, false, card('a', mine), card('b', '{{body.file}}')), changed = saved(person, true, card('a', mine), card('b', '{{body.file}}'), card('x', path.join(home, 'Pictures', 'me2.png')));
		expect(changed.nodes.map((n) => 'onlyOwn' in n.data)).toEqual([false, true, true]);
		expect(await shows(changed, 'a')).toEqual(yes);
		// Turning it on by hand is no yes to its files, and a page can't say it is one; another path typed here is.
		const on = saved(phone, false, ...(phone.nodes.map((n) => card(n.id, (n.data as { path: string }).path))));
		expect(on.nodes.map((n) => 'onlyOwn' in n.data)).toEqual([true, true, true, true, true]);
		expect('onlyOwn' in saved(phone, false, card('a', path.join(home, 'Pictures', 'me3.png'))).nodes[0].data).toBe(false);
	});
});
