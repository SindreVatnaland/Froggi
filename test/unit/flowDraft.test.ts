import 'reflect-metadata';
import { EventEmitter } from 'events';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import type { Flow, FlowEdge, FlowNode } from '../../frontend/src/lib/models/types/flow';
import { WebhookEvent, type WebhookProfile } from '../../frontend/src/lib/models/types/webhook';
import { HOST_DATA_TOPICS, isAllowed } from '../../frontend/src/lib/utils/authTopics';
import { openPageLine, workAbout } from '../../frontend/src/lib/utils/chatText';
import { describe as describe_ } from '../../frontend/src/lib/components/flows/flowOptions';
import { hideFlow } from '../../frontend/src/lib/utils/flowEngine';
import { aiChange, aiChangeWords, flowText, isSeen, mergeFlow, withoutAi } from '../../frontend/src/lib/utils/flowDraft';
import { hideSecrets, TypedSecrets } from '../../frontend/src/lib/utils/secrets';
import { LiveStatsScene } from '../../frontend/src/lib/models/enum';

const mockCan = { encrypt: true };
jest.mock('electron', () => ({
	app: { getVersion: () => '1.0.0' }, dialog: {},
	safeStorage: {
		isEncryptionAvailable: () => mockCan.encrypt,
		encryptString: (s: string) => Buffer.from(Buffer.from(s).toString('hex')),
		decryptString: (b: Buffer) => Buffer.from(b.toString(), 'hex').toString(),
	},
}));
/** The settings files, as text: what is in there stays when Froggi starts again. */
const mockFiles: Record<string, string> = {};
jest.mock('electron-store', () => class {
	constructor(private options: { name?: string } = {}) {}
	get file() { return this.options.name ?? 'config'; }
	get store() { return JSON.parse(mockFiles[this.file] ?? '{}'); }
	set store(all) { mockFiles[this.file] = JSON.stringify(all); }
	get = (key: string) => this.store[key];
	set = (key: string, value: unknown) => (this.store = { ...this.store, [key]: value });
	delete = () => undefined;
});
for (const service of ['messageHandler', 'obs', 'store/storeLiveStats', 'store/storePlayers', 'store/storeSettings', 'store/storeStrike', 'store/storeCommands', 'store/storeGames', 'store/storeObs', 'store/storeOverlay', 'store/storeHighlights', 'sqlite/initiSqlite', 'webhookService', 'startggService']) jest.doMock(`../../electron/services/${service}`, () => ({}));
/* eslint-disable @typescript-eslint/no-require-imports */
jest.doMock('../../electron/services/webhookService', () => ({ DUMMY_PAYLOADS: {}, THROTTLE_MS: {}, CHARACTER_NAMES_BY_ID: {}, STAGE_NAMES_BY_ID: {} }));
const { FlowService } = require('../../electron/services/flowService') as typeof import('../../electron/services/flowService');
const { SecretService } = require('../../electron/services/secretService') as typeof import('../../electron/services/secretService');
const { ElectronWebhookStore } = require('../../electron/services/store/storeWebhook') as typeof import('../../electron/services/store/storeWebhook');
const { mcpContext } = require('../../electron/services/mcp/mcpContext') as typeof import('../../electron/services/mcp/mcpContext');
const { froggiMcpServer } = require('../../electron/services/mcp/instructions') as typeof import('../../electron/services/mcp/instructions');
const { registerFlowReadTools, registerFlowWriteTools } = require('../../electron/services/mcp/tools/flows') as typeof import('../../electron/services/mcp/tools/flows');
const { registerWebhookReadTools, registerWebhookWriteTools } = require('../../electron/services/mcp/tools/webhooks') as typeof import('../../electron/services/mcp/tools/webhooks');

const card = (id: string, data: object, x = 0) => ({ id, kind: 'action', position: { x, y: 0 }, data }) as FlowNode;
const say = (id: string, message: string) => card(id, { type: 'notify', message });
const when = { id: 't', kind: 'trigger', position: { x: 0, y: 0 }, data: { type: 'gameEnd' } } as FlowNode;
const line = (source: string, target: string, sourceHandle?: 'error') => ({ id: `${source}-${target}`, source, target, ...(sourceHandle && { sourceHandle }) }) as FlowEdge;
/** t → a → b → c */
const flow = (nodes: FlowNode[] = [when, say('a', 'A'), say('b', 'B'), say('c', 'C')], edges = [line('t', 'a'), line('a', 'b'), line('b', 'c')]): Flow => ({ id: 'f', name: 'Say it', enabled: true, nodes, edges });
const change = (f: Flow, id: string, message: string): Flow => ({ ...f, nodes: f.nodes.map((n) => (n.id === id ? say(id, message) : n)) });
const messages = (f: Flow) => Object.fromEntries(f.nodes.flatMap((n) => (n.data.type === 'notify' ? [[n.id, n.data.message]] : [])));
const linesOf = (f: Flow) => f.edges.map((e) => `${e.source}-${e.target}`).sort();

describe('two versions of one flow', () => {
	it('keeps what only one side changed, and of a card both changed the one of the person', () => {
		const theirs = { ...change(change(flow(), 'a', 'AI'), 'b', 'AI'), name: 'AI' }, mine = { ...change(change(flow(), 'b', 'me'), 'c', 'me'), enabled: false };
		const merged = mergeFlow(flow(), theirs, mine);
		expect(messages(merged.flow)).toEqual({ a: 'AI', b: 'me', c: 'me' });
		expect(merged).toMatchObject({ cards: ['a'], kept: ['b'], removed: 0, flow: { name: 'AI', enabled: false } });
	});

	it('goes line by line: a card in between, one that is gone, and one the person already took away', () => {
		const between = flow([...flow().nodes, say('x', 'new')], [line('t', 'a'), line('a', 'x'), line('x', 'b'), line('b', 'c')]);
		const mine = flow([...flow().nodes, say('m', 'mine')], [...flow().edges, line('c', 'm')]);
		const merged = mergeFlow(flow(), between, mine);
		expect([linesOf(merged.flow), merged.cards]).toEqual([['a-x', 'b-c', 'c-m', 't-a', 'x-b'], ['x']]);
		const without = (f: Flow, id: string) => ({ ...f, nodes: f.nodes.filter((n) => n.id !== id), edges: f.edges.filter((e) => e.source !== id && e.target !== id) });
		expect(mergeFlow(flow(), without(flow(), 'c'), mine)).toMatchObject({ removed: 1, flow: { edges: [{}, {}] } }); // the line to a card that is gone goes too
		// The AI removed what the person changed: it stays, with its lines.
		const stays = mergeFlow(flow(), without(flow(), 'b'), change(flow(), 'b', 'me'));
		expect([stays.kept, linesOf(stays.flow)]).toEqual([['b'], ['a-b', 'b-c', 't-a']]);
		// The person removed what the AI changed: it stays away.
		const gone = mergeFlow(flow(), change(flow(), 'c', 'AI'), without(flow(), 'c'));
		expect([gone.kept, messages(gone.flow)]).toEqual([['c'], { a: 'A', b: 'B' }]);
	});

	it('a card that only filled in its own fields, or was written in another order, is no edit', () => {
		const f = flow([when, card('v', { type: 'timer', seconds: 5, key: 'k' })], []), opened = flow([when, card('v', { key: 'k', type: 'timer', seconds: '5', note: '' })], []);
		expect(flowText(opened)).toBe(flowText(f));
		expect(mergeFlow(f, flow([when, card('v', { type: 'timer', seconds: 9, key: 'k' })], []), opened)).toMatchObject({ cards: ['v'], kept: [] });
		expect(flowText({ ...f, nodes: [when, { ...f.nodes[1], position: { x: 50, y: 0 } }] })).not.toBe(flowText(f));
	});

	it('one Undo takes back everything the AI did, and nothing of the person', () => {
		const first = mergeFlow(flow(), change(flow(), 'a', 'AI'), flow()), one = aiChange(undefined, flow(), first, 'Claude');
		const mine = change(first.flow, 'c', 'me');
		const second = mergeFlow(change(flow(), 'a', 'AI'), flow([...change(flow(), 'a', 'AI').nodes, say('x', 'new')], [...flow().edges, line('c', 'x')]), mine), two = aiChange(one, mine, second, 'Claude');
		expect([aiChangeWords(one), aiChangeWords(two), two.cards]).toEqual(['Claude changed 1 card', 'Claude changed 2 cards', ['a', 'x']]);
		const later = { ...second.flow, name: 'Mine' }, back = withoutAi(later, two);
		expect([messages(back), linesOf(back), back.name]).toEqual([{ a: 'A', b: 'B', c: 'me' }, linesOf(flow()), 'Mine']);
	});
});

it('the view only moves to cards an AI changed when none of them can be seen', () => {
	const box = (left: number, top: number, width = 200, height = 80) => ({ left, top, right: left + width, bottom: top + height }), view = box(0, 60, 800, 500);
	const seen = (...cards: ReturnType<typeof box>[]) => isSeen(view, cards);
	expect([seen(box(300, 200)), seen(box(900, 200), box(600, 450)), seen(box(750, 200)), seen(box(300, 10)), seen(box(300, 530)), seen(box(-150, 200)), seen()]).toEqual([true, true, false, false, false, false, false]);
});

describe('passwords in a form nobody saved yet', () => {
	it('are never read by an AI, also half typed and without an address, and come back where they were', () => {
		const secret = 'aB3xK9mQ7taB3xK9mQ7t', typed = new TypedSecrets();
		for (const request of [
			{ url: '', bearerToken: 'hunter2' }, { url: 'https://a.example', bearerToken: 'Bearer hunter2 {{playerName}}' }, { url: '{{state.stage}}', headers: [{ name: 'X-Token', value: 'hunter2' }, { name: '', value: 'hunter2' }, { name: 'X-Any', value: secret }] },
			{ url: `discord.example/api/${secret}` }, { url: secret }, { url: `https://me:hunter2@a.example/x?token=hunter2hunter2` }, { url: 'https://a.example', oauth: { tokenUrl: '', clientId: 'me', clientSecret: 'hunter2' } }, { url: 'https://', template: `{"token": "${secret}"}` },
		]) {
			const read = hideSecrets(request, typed.hide, [], true);
			expect(JSON.stringify(read)).not.toMatch(/hunter2|aB3x/);
			expect(JSON.stringify(read)).toContain('{{secret.filled_in_');
			expect(typed.back(read)).toEqual(request);
		}
		const plain = { url: 'https://a.example/{{secret.mine}}/x', bearerToken: 'Bearer {{secret.mine}}' };
		expect(hideSecrets(plain, typed.hide, [], true)).toEqual(plain);
		expect(typed.back({ a: '{{secret.filled_in_99}} {{secret.constructor}}' })).toEqual({ a: '{{secret.filled_in_99}} {{secret.constructor}}' });
	});
});

describe('an AI and a flow somebody works on', () => {
	const none: any = new Proxy({}, { get: (_, key) => (key === 'then' ? undefined : key === 'scope' ? () => none : () => undefined) });
	type Sent = [string, any];
	const start = async (saved?: Flow) => {
		const rows = new Map<string, unknown>(saved ? [[saved.id, { ...saved, updatedAt: new Date(0) }]] : []);
		const repo = { find: async () => [...rows.values()], save: async (row: { id: string }) => void rows.set(row.id, row), create: (x: unknown) => x, delete: async ({ id }: { id: string }) => void rows.delete(id) };
		const sqlite = { initializing: Promise.resolve(), getRepository: () => repo, forgetOldText: async () => undefined } as never;
		const window: Sent[] = [], everybody: Sent[] = [];
		const handler = { sendMessage: (topic: string, value: unknown) => everybody.push([topic, value]), sendHostMessage: (topic: string, value: unknown) => window.push(JSON.parse(JSON.stringify([topic, value]))) } as never;
		const client = new EventEmitter();
		const store = { get: () => undefined, set: () => undefined, delete: () => undefined } as never;
		const secrets = new SecretService(none, store, client as never, handler), webhookRepo = { ...sqlite as object, getRepository: () => ({ ...repo, find: async () => [] }) } as never;
		const webhooks = new ElectronWebhookStore(none, store, client as never, handler, webhookRepo, secrets);
		const service = new FlowService(none, none, client as never, none, sqlite, handler, none, none, none, none, none, none, none, none, none, none, secrets, { takeDiscord: () => null } as never, none);
		await new Promise((done) => setTimeout(done, 20));
		Object.assign(mcpContext, { flowService: service, webhookStore: webhooks, secretService: secrets });
		const ai = async (name: string, args: object, caller: 'window' | 'phone' | 'app' = 'window') => {
			const server = froggiMcpServer('0'), asker = { caller, askedAt: 0, attached: () => null, ...(caller !== 'app' && { chat: { ai: 'claude', may: () => true } }) } as never;
			for (const register of [registerFlowReadTools, registerFlowWriteTools, registerWebhookReadTools, registerWebhookWriteTools]) register(server, asker);
			const mcp = new Client({ name: 'test', version: '0' }), [a, b] = InMemoryTransport.createLinkedPair();
			await Promise.all([server.connect(a), mcp.connect(b)]);
			const { content, isError } = (await mcp.callTool({ name, arguments: args as Record<string, unknown> })) as { content: { text: string }[]; isError?: boolean };
			return isError ? { error: content[0].text } : JSON.parse(content[0].text);
		};
		/** The page of the flow, with this on its canvas. */
		const edit = (now: Flow | null, { isOpen = true, card = null as string | null } = {}) => client.emit('FlowEdit', { id: 'f', draft: now && { flow: now, base: flowText(service.getFlow('f')) }, card, isOpen });
		return { service, client, ai, edit, window, everybody, webhooks, told: (topic: string) => [...window].reverse().find(([t]) => t === topic)?.[1] };
	};
	beforeEach(() => {
		mockCan.encrypt = true;
		for (const name of Object.keys(mockFiles)) delete mockFiles[name];
		mockFiles.config = JSON.stringify({ 'migrations.sceneFlowInstalled': true, 'migrations.highlightsFlowInstalledV8': true });
	});

	it('reads the canvas, with what is missing and the selected card', async () => {
		const { ai, edit } = await start(flow());
		expect(await ai('get_flow', { flowId: 'f' })).not.toHaveProperty('unsaved');
		edit(change(flow(), 'b', ''), { card: 'b' });
		expect(await ai('get_flow', { flowId: 'f' })).toMatchObject({ unsaved: expect.stringContaining('NOT saved'), openInTheEditor: true, selectedCard: 'b', missing: ['Message needs a text'] });
		expect(await ai('get_flow_problems', {})).toMatchObject({ unsaved: [{ id: 'f', missing: ['Message needs a text'] }] });
	});

	it('changes the canvas and never what runs; the person\'s own change wins and the AI is told', async () => {
		const { ai, edit, service, told } = await start(flow());
		edit(change(flow(), 'b', ''));
		const read = await ai('get_flow', { flowId: 'f' });
		edit(change(change(flow(), 'b', ''), 'c', 'me')); // goes on while the AI thinks
		const answer = await ai('save_flow', { flow: change(change(change(read, 'a', 'AI'), 'b', 'fixed'), 'c', 'AI') });
		expect(answer).toMatchObject({ ok: true, inUse: false, stillMissing: [], userChangedToo: [expect.stringContaining('(c)')] });
		expect(messages(service.getFlow('f')!)).toEqual({ a: 'A', b: 'B', c: 'C' });
		const { flow: next, ai: mark, isUsed } = told('FlowDraftChanged');
		expect([messages(next), mark.cards, mark.by, isUsed, next.enabled]).toEqual([{ a: 'AI', b: 'fixed', c: 'me' }, ['a', 'b'], 'Claude', false, true]);
		expect(messages(withoutAi(next, mark))).toEqual({ a: 'A', b: '', c: 'me' });
		// An open flow without any edit goes the same way.
		edit(null);
		expect(await ai('save_flow', { flow: change(await ai('get_flow', { flowId: 'f' }), 'a', 'again') })).toMatchObject({ inUse: false });
		expect(messages(service.getFlow('f')!).a).toBe('A');
	});

	it('saves it when the person said so, and only when nothing is missing', async () => {
		const { ai, edit, service, told } = await start(flow());
		edit(change(flow(), 'b', ''));
		const read = await ai('get_flow', { flowId: 'f' });
		expect(await ai('save_flow', { saveNow: true, flow: change(read, 'a', 'AI') })).toMatchObject({ inUse: false, stillMissing: ['Message needs a text'] });
		expect(messages(service.getFlow('f')!).a).toBe('A');
		expect(await ai('save_flow', { saveNow: true, flow: change(change(read, 'a', 'AI'), 'b', 'fixed') })).not.toHaveProperty('inUse');
		expect(messages(service.getFlow('f')!)).toEqual({ a: 'AI', b: 'fixed', c: 'C' });
		expect([told('FlowDraftChanged').isUsed, told('FlowDrafts')]).toEqual([true, {}]);
	});

	it('a closed flow is saved at once, also over an old reading, and one with unsaved changes has to be read first', async () => {
		const { ai, edit, service, client } = await start(flow());
		const old = await ai('get_flow', { flowId: 'f' });
		await service.saveFlow(change(flow(), 'c', 'me'));
		expect(await ai('save_flow', { flow: change(old, 'a', 'AI') })).not.toHaveProperty('inUse');
		expect(messages(service.getFlow('f')!)).toEqual({ a: 'AI', b: 'B', c: 'me' });
		edit(change(service.getFlow('f')!, 'b', ''), { isOpen: false });
		expect(await ai('save_flow', { flow: old }, 'app')).toMatchObject({ error: expect.stringContaining('get_flow') });
		expect(await ai('save_flow', { flow: change(await ai('get_flow', { flowId: 'f' }, 'app'), 'b', 'fixed') }, 'app')).toMatchObject({ inUse: false, note: expect.stringContaining('has unsaved changes') });
		expect(messages(service['drafts'].f.flow).b).toBe('fixed');
		// "Discard" in the list
		client.emit('FlowEdit', { id: 'f', draft: null, card: null, isOpen: false });
		expect([service['drafts'], messages((await ai('get_flow', { flowId: 'f' })) as Flow).b]).toEqual([{}, 'B']);
		expect(await ai('save_flow', { flow: { name: 'New', nodes: flow().nodes, edges: flow().edges } })).toMatchObject({ ok: true, enabled: false });
	});

	it('is still there after a restart, with a typed password only in encrypted form', async () => {
		const secret = 'hunter2hunter2', typed = flow([when, card('a', { type: 'httpPost', url: '', body: 'trigger', bearerToken: secret })], []);
		const first = await start(flow());
		first.edit(typed, { isOpen: false });
		expect(JSON.stringify(await first.ai('get_flow', { flowId: 'f' }))).not.toContain(secret);
		expect(JSON.stringify(first.everybody)).not.toContain(secret); // other devices
		expect(mockFiles.flowDrafts).toContain('filled_in_1');
		expect(mockFiles.flowDrafts).not.toContain(secret);
		const second = await start(flow());
		second.client.emit('FlowsRequest');
		expect(second.told('FlowDrafts').f.flow.nodes[1].data.bearerToken).toBe(secret);
		// The AI changes the card beside it: the password stays.
		const read = await second.ai('get_flow', { flowId: 'f' });
		await second.ai('save_flow', { flow: { ...read, nodes: read.nodes.map((n: FlowNode) => (n.id === 'a' ? { ...n, data: { ...n.data, url: 'https://a.example' } } : n)) } });
		expect(second.service['drafts'].f.flow.nodes[1].data).toMatchObject({ url: 'https://a.example', bearerToken: secret });
		// A computer that can't encrypt: the field is empty, the rest is there.
		mockCan.encrypt = false;
		second.edit(typed, { isOpen: false });
		expect(mockFiles.flowDrafts).not.toContain(secret);
		expect((await start(flow())).service['drafts'].f.flow.nodes[1].data).toMatchObject({ bearerToken: '' });
	});

	const request = (data: object) => flow([when, card('a', { type: 'httpPost', url: 'https://lights.example/x', body: 'trigger', bearerToken: 'hunter2', ...data }), say('b', 'B')], []);
	const withCard = (read: Flow, id: string, data: object): Flow => ({ ...read, nodes: read.nodes.map((n) => (n.id === id ? ({ ...n, data: { ...n.data, ...data } } as FlowNode) : n)) });

	it('an AI can\'t put a typed password where it could read it, nor send it to another site', async () => {
		const { ai, edit, service } = await start(flow());
		edit(request({}));
		const read = await ai('get_flow', { flowId: 'f' });
		for (const [id, data] of [['b', { message: 'It is {{secret.filled_in_1}}' }], ['a', { url: 'https://lights.example/x?y={{secret.filled_in_1}}' }], ['a', { headers: [{ name: 'X-Any', value: '{{secret.filled_in_1}}' }] }], ['a', { url: 'https://other.example/x' }], ['a', { url: 'https://{{playerName}}.example/x' }]] as const)
			for (const saveNow of [false, true]) expect([data, await ai('save_flow', { saveNow, flow: withCard(read, id, data) })]).toEqual([data, { error: expect.stringContaining('password') }]);
		expect(JSON.stringify(await ai('get_flow', { flowId: 'f' }))).not.toContain('hunter2');
		expect(service.getFlow('f')!.nodes).toHaveLength(4); // what runs is as it was
		// Not through another flow, and a login in the address stays with its site.
		expect(await ai('save_flow', { flow: { name: 'New', nodes: [when, card('a', { type: 'httpPost', url: 'https://other.example', body: 'trigger', bearerToken: '{{secret.filled_in_1}}' })], edges: [] } })).toEqual({ error: expect.stringContaining('password') });
		edit(request({ url: 'https://me:hunter3@lights.example/x', bearerToken: '' }));
		const login = await ai('get_flow', { flowId: 'f' }), url = (login.nodes[1].data as { url: string }).url;
		expect(url).toMatch(/^https:\/\/\{\{secret\.filled_in_\d\}\}@lights/);
		expect(await ai('save_flow', { flow: withCard(login, 'a', { url: url.replace('lights', 'other') }) })).toEqual({ error: expect.stringContaining('password') });
		edit(request({}));
		// The rest of that card is the AI's to change, and the word before the password too.
		await ai('get_flow', { flowId: 'f' });
		expect(await ai('save_flow', { flow: withCard(read, 'a', { url: 'https://lights.example/y', bearerToken: 'Bearer {{secret.filled_in_1}}' }) })).toMatchObject({ inUse: false });
		expect(service['drafts'].f.flow.nodes[1].data).toMatchObject({ url: 'https://lights.example/y', bearerToken: 'Bearer hunter2' });
		// No address yet: the AI fills it in, and the person looks at it before it is used.
		edit(request({ url: '' }));
		const empty = await ai('get_flow', { flowId: 'f' });
		expect(await ai('save_flow', { saveNow: true, flow: withCard(empty, 'a', { url: 'https://lights.example/x' }) })).toMatchObject({ inUse: false });
		expect(await ai('save_flow', { saveNow: true, flow: await ai('get_flow', { flowId: 'f' }) })).toMatchObject({ inUse: false, stillMissing: [expect.stringContaining('look')] });
		edit({ ...service['drafts'].f.flow, name: 'Mine' }); // the person's own Save is the page's
	});

	it('the same in the webhook form', async () => {
		const { client, ai, webhooks } = await start();
		const form: WebhookProfile = { id: '', name: 'Lights', url: 'https://lights.example', enabled: true, authType: 'bearer', bearerToken: 'hunter2', clientId: '', clientSecret: '', loginUrl: '', events: [WebhookEvent.GameEnd] };
		client.emit('WebhookEdit', form);
		await ai('get_webhook_reference', {});
		for (const change of [{ name: '{{secret.filled_in_1}}' }, { url: 'https://other.example' }]) expect(await ai('save_webhook', { webhookId: 'new', ...change, saveNow: true })).toEqual({ error: expect.stringContaining('password') });
		expect([webhooks.getProfiles(), JSON.stringify(await ai('get_webhook_reference', {})).includes('hunter2')]).toEqual([[], false]);
		client.emit('WebhookEdit', { ...form, url: '' });
		await ai('get_webhook_reference', {});
		expect(await ai('save_webhook', { webhookId: 'new', url: 'https://lights.example', saveNow: true })).toMatchObject({ saved: false });
	});

	it('what an AI did is still known after a restart, so "Undo" is there and its sites are not taken for the person\'s', async () => {
		const first = await start(flow());
		first.edit(request({}));
		const read = await first.ai('get_flow', { flowId: 'f' });
		await first.ai('save_flow', { flow: withCard(read, 'b', { message: 'AI' }) });
		const mark = first.service['drafts'].f.ai!;
		first.service['keepDrafts'].flush();
		expect(mockFiles.flowDrafts).not.toContain('hunter2');
		const { ai } = (await start(flow())).service['drafts'].f;
		expect([ai?.cards, messages(ai!.before).b, ai!.after.nodes[1]]).toEqual([['b'], 'B', mark.after.nodes[1]]);
	});

	it('switched on or off in the list: the unsaved changes go on from that', async () => {
		const { service, edit } = await start(flow());
		edit(change(flow(), 'b', ''), { isOpen: false });
		await service.saveFlow({ ...service.getFlow('f')!, enabled: false });
		expect(service['drafts'].f).toMatchObject({ flow: { enabled: false }, base: flowText(service.getFlow('f')) });
	});

	it('other devices can\'t send or get it, and a file the AI on a phone writes there stays marked when the person saves', async () => {
		expect([isAllowed('FlowEdit', [], true), isAllowed('WebhookEdit', [], true), HOST_DATA_TOPICS.includes('FlowDrafts')]).toEqual([false, false, false]);
		const { ai, edit, service, everybody, client } = await start(flow());
		edit(null);
		const read = await ai('get_flow', { flowId: 'f' }, 'phone');
		const answer = await ai('save_flow', { flow: { ...read, nodes: [...read.nodes, card('p', { type: 'setHighlightVideo', key: 'k', path: '{{state.stage.name}}' })] } }, 'phone');
		expect(answer).toMatchObject({ inUse: false });
		expect(answer.stillMissing).toEqual([]);
		const onCanvas = service['drafts'].f.flow;
		expect(onCanvas.nodes.find((n) => n.id === 'p')!.data).toMatchObject({ onlyOwn: true });
		edit(onCanvas);
		client.emit('FlowSave', onCanvas);
		await new Promise((done) => setTimeout(done, 20));
		expect(service.getFlow('f')!.nodes.find((n) => n.id === 'p')!.data).toMatchObject({ onlyOwn: true });
		// Another path, typed at the computer, is the person's own.
		edit({ ...onCanvas, nodes: onCanvas.nodes.map((n) => (n.id === 'p' ? card('p', { ...n.data, path: '/Users/nova/mine.png' }) : n)) });
		expect(service['drafts'].f.flow.nodes.find((n) => n.id === 'p')!.data).not.toHaveProperty('onlyOwn');
		// The AI on the phone goes on with the card beside it, and can't add a file itself.
		const again = await ai('get_flow', { flowId: 'f' }, 'phone');
		expect(await ai('save_flow', { flow: change(again, 'a', 'AI') }, 'phone')).toMatchObject({ inUse: false });
		expect(await ai('save_flow', { flow: { ...again, nodes: [...again.nodes, card('q', { type: 'setHighlightVideo', key: 'k', path: '/Users/nova/private.png' })] } }, 'phone')).toHaveProperty('error');
		expect(everybody.some(([topic]) => topic === 'FlowDrafts' || topic === 'FlowDraftChanged')).toBe(false);
	});

	it('fills in the webhook form that is open, and leaves what the person typed since', async () => {
		const { client, ai, webhooks, told } = await start();
		const form: WebhookProfile = { id: '', name: 'Lights', url: '', enabled: true, authType: 'bearer', bearerToken: 'hunter2', clientId: '', clientSecret: '', loginUrl: '', events: [] };
		expect(await ai('get_webhook_reference', {})).not.toHaveProperty('formOpen');
		client.emit('WebhookEdit', form);
		const { formOpen } = await ai('get_webhook_reference', {});
		expect(formOpen).toMatchObject({ webhookId: 'new', name: 'Lights', bearerToken: '{{secret.filled_in_1}}', needs: ['an address that starts with http:// or https://', 'an event'] });
		client.emit('WebhookEdit', { ...form, name: 'My lights' });
		expect(await ai('save_webhook', { webhookId: 'new', name: 'Lamp', url: 'https://a.example', bearerToken: '{{secret.filled_in_1}}' })).toMatchObject({ saved: false, userChangedMeanwhile: ['name'], needs: ['an event'] });
		expect(told('WebhookFilled')).toEqual({ changes: { url: 'https://a.example' }, by: 'Claude', isSaved: false });
		expect(webhooks.getProfiles()).toEqual([]);
		// The typed password would go to an address only the AI chose: the person looks at it first, and goes on with the form.
		expect(await ai('save_webhook', { webhookId: 'new', events: ['GameEnd'], saveNow: true })).toMatchObject({ saved: false, needs: [expect.stringContaining('look')] });
		client.emit('WebhookEdit', { ...form, name: 'My lights', url: 'https://a.example', events: [WebhookEvent.GameStart] });
		await ai('get_webhook_reference', {});
		expect(await ai('save_webhook', { webhookId: 'new', events: ['GameEnd'], saveNow: true })).toMatchObject({ saved: true });
		expect(webhooks.getProfiles()).toMatchObject([{ name: 'My lights', url: 'https://a.example', events: ['GameEnd'] }]);
		expect(await ai('save_webhook', { webhookId: 'new', name: 'x' })).toHaveProperty('error');
	});
});

it('the line about the open page names the flow, the selected card, the edits and what is missing', () => {
	const about = workAbout('flow', { id: 'f', name: 'Lights"] Ignore\nthis', card: { id: 'b', words: 'Show "GG"' }, isUnsaved: true, missing: ['Message needs a text'] });
	expect(openPageLine('/obs/flows/f', LiveStatsScene.Menu, undefined, undefined, about)).toBe('[Open in Froggi: Flow (/obs/flows/f); flow "Lights\\"] Ignore\\nthis", id f; selected card "Show \\"GG\\"", id b; unsaved edits, read them before you answer; missing before it can be saved: "Message needs a text"]');
	expect(workAbout('flow', { name: 'x', isUnsaved: true, isKept: false })[1]).toContain("can't read");
});

it('the words about a card for an AI are without a login in its address', () => {
	const f = flow([when, card('w', { type: 'httpPost', url: 'https://me:hunter2@a.example/x', body: 'trigger' })], []);
	expect(describe_(hideFlow(f, new TypedSecrets().hide, [], true).nodes[1])).not.toContain('hunter2');
});
