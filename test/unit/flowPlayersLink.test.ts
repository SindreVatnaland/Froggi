import 'reflect-metadata';
import http from 'http';
import type { AddressInfo } from 'net';
import { closeAll, froggi } from './helpers/setHarness';
import { FlowService } from '../../electron/services/flowService';
import { MessageHandler } from '../../electron/services/messageHandler';
import { SecretService } from '../../electron/services/secretService';
import { WebhookService } from '../../electron/services/webhookService';
import { DEMO_FLOWS } from '../../frontend/src/lib/content/demoFlows';
import type { Flow, FlowAction, FlowTrigger } from '../../frontend/src/lib/models/types/flow';
import { HOST_DATA_TOPICS } from '../../frontend/src/lib/utils/authTopics';
import { validateFlow } from '../../frontend/src/lib/utils/flowEngine';

/** The players' link ({{state.links.players}}) and the example that posts it on Discord: Froggi's own set and flow service, with a
 *  site on this computer in Discord's place. */
jest.mock('electron', () => ({ app: { getVersion: () => '1.0.0' }, dialog: {} }));
// A picture takes a moment; the overlay shows the set as it is by then.
const mockDrawn: { while: () => Promise<unknown>; empty: boolean } = { while: async () => undefined, empty: false };
jest.mock('../../electron/utils/overlayPicture', () => ({ overlayPicture: async () => (await mockDrawn.while(), { png: Buffer.from('png'), empty: mockDrawn.empty }) }));
jest.mock('electron-store', () => {
	const Real = jest.requireActual('electron-store');
	return class extends Real { constructor(options: object = {}) { super({ cwd: `${process.cwd()}/build_electron/test/players-link-store`, ...options }); } };
});

type Addresses = { tailscaleLastStatus?: { funnelActive: boolean }; tailscaleUrl?: string; ngrokUrl?: string };
const TAILSCALE: Addresses = { tailscaleLastStatus: { funnelActive: true }, tailscaleUrl: 'https://my-pc.tail1234.ts.net' };
const NGROK: Addresses = { ngrokUrl: 'https://abc123.ngrok-free.app' };
const { getPublicUrl, getTailscaleUrl, getNgrokUrl } = MessageHandler.prototype;
const none: any = new Proxy({}, { get: (_, key) => (key === 'then' ? undefined : key === 'scope' ? () => none : () => undefined) });
const example = DEMO_FLOWS.find((f) => f.id === 'demo-players-link')!;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const got: { url: string; body: string }[] = [];
let answer = 204, repeats = false;
const server = http.createServer(async (req, res) => {
	const body = Buffer.concat(await req.toArray()).toString();
	got.push({ url: req.url!, body });
	res.writeHead(req.url === '/next' ? 204 : answer, { location: '/next' }).end(repeats ? body : '');
});
beforeAll(() => new Promise<void>((done) => server.listen(0, '127.0.0.1', done)));
beforeEach(() => ((got.length = 0), (answer = 204), (repeats = false)));
afterAll(async () => (server.closeAllConnections(), server.close(), await closeAll()));

/** Froggi with these addresses and this flow turned on. */
const start = async (addresses: Addresses = TAILSCALE, flow: Flow = example) => {
	const f = await froggi();
	const site = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
	const events = f.set['localEmitter'], strikeStore = f.set['strikeStore'];
	const messages = Object.assign(Object.create(f.set['messageHandler']), addresses, { getPublicUrl, getTailscaleUrl, getNgrokUrl });
	f.set['messageHandler'] = messages as never;
	const players = { getCurrentPlayers: () => f.live1() } as never;
	const webhooks = new WebhookService(none, events, none, { getEnabled: () => false } as never, players, none, none);
	const secrets = { usedNames: [], list: () => [], open: () => ({ value: `${site}/channel`, sites: [site], own: undefined }), logins: new Map(), request: SecretService.prototype['request'] };
	const service = new FlowService(none, events, none, none, { initializing: new Promise(() => undefined) } as never, messages as never,
		f.live, players, { getCurrentPlayerConnectCode: () => '' } as never, strikeStore, none, webhooks, none, f.games, { liveReplayFile: null } as never, none, secrets as never, { getInfo: () => null } as never, none);
	service['flows'] = [{ ...flow, enabled: true }];
	service['lastRun'].get = () => 0; // these sets take a few ms, the pause between two runs is 250 ms
	/** What the site got, once this many are there: one too many is noticed. */
	const posts = async (count: number) => {
		for (let i = 0; i < 200 && got.length < count; i++) await wait(20);
		await wait(40);
		return got.splice(0);
	};
	return {
		f, service, events, site, posts, addresses: messages as Addresses, code: () => strikeStore.getKey('set'),
		link: () => service.gameStateObject().links.players,
		set: (one = 'Nova', two = 'Kite', { bestOf = 3, round = '', ruleset = 'singles' } = {}) => f.emit('StartSet', one, two, bestOf, true, ruleset, undefined, round),
		/** What the channel got. */
		said: async (count = 1) => (await posts(count)).map(({ url, body }) => ({ url, ...JSON.parse(body) })),
	};
};
const post = (name: string, bestOf: string, link: string) => ({
	url: '/channel',
	embeds: [{ author: { name }, title: 'Pick stages and characters', url: link, description: bestOf }],
	allowed_mentions: { parse: [] },
});

describe("the players' link as a value for flows", () => {
	it('is the QR code of the dashboard, while a set runs and an address works from outside', async () => {
		const { f, addresses, code, link, set } = await start({});
		await set();
		expect(link()).toBeNull(); // only this network
		Object.assign(addresses, { ...TAILSCALE, tailscaleLastStatus: { funnelActive: false } });
		expect(link()).toBeNull(); // Tailscale without its public link: only the host's own devices
		Object.assign(addresses, NGROK);
		expect(link()).toBe(`https://abc123.ngrok-free.app/set/station?k=${code()}`);
		Object.assign(addresses, TAILSCALE);
		expect(link()).toBe(`https://my-pc.tail1234.ts.net/set/station?k=${code()}`);
		expect(code()).toMatch(/^[\da-f]{24}$/);
		await f.emit('StrikeEndMatch', 1);
		expect(link()).toBeNull();
		await set('Echo', 'Moss');
		expect(link()).not.toBeNull();
		await f.emit('ResetSet');
		expect(link()).toBeNull();
	});

	it('goes nowhere by itself: not with the state, the trigger or a webhook payload, and to hosts only', async () => {
		const bodies = ['gameState', 'trigger', 'GameStart'] as const;
		const triggers: FlowTrigger[] = [{ type: 'setStart' }, { type: 'setEnd' }, { type: 'sceneChange' }];
		const flow: Flow = {
			id: 'x', name: 'x', enabled: true,
			nodes: [
				...triggers.map((data, i) => ({ id: `t${i}`, kind: 'trigger' as const, position: { x: 0, y: 0 }, data })),
				...bodies.map((body, i) => ({ id: `a${i}`, kind: 'action' as const, position: { x: 0, y: 0 }, data: { type: 'httpPost', url: '{{secret.x}}', body } as FlowAction })),
			],
			edges: triggers.flatMap((_, t) => bodies.map((_, a) => ({ id: `e${t}${a}`, source: `t${t}`, target: `a${a}` }))),
		};
		const { events, code, link, set, posts } = await start(TAILSCALE, flow);
		await set();
		events.emit('LiveStatsSceneChange', 'menu' as never);
		expect(link()).toContain(code());
		const sent = await posts(2 * bodies.length);
		expect(sent).toHaveLength(2 * bodies.length);
		for (const { body } of sent) {
			expect(body).not.toContain(code());
			expect(JSON.parse(body).tokens).toMatchObject({ 'state.links.tailscale': TAILSCALE.tailscaleUrl, 'state.strike.p1.name': 'Nova' });
		}
		expect(sent.map(({ body }) => JSON.parse(body).payload).find((p) => p?.links)).toMatchObject({ links: { tailscale: TAILSCALE.tailscaleUrl, ngrok: null }, players: {} });
		expect(HOST_DATA_TOPICS).toContain('FlowState');
	});

	it('goes to no other site: one that sends on to the next is not followed', async () => {
		answer = 307;
		const { service, set, posts } = await start();
		await set();
		expect((await posts(1)).map(({ url }) => url)).toEqual(['/channel']);
		expect(service.getFailures()).toMatchObject([{ message: expect.stringContaining('sends on to another one') }]);
	});

	it('comes back from no site: one that says no and repeats what it got', async () => {
		[answer, repeats] = [400, true];
		const next = { id: 'z', kind: 'action' as const, position: { x: 0, y: 0 }, data: { type: 'httpPost', url: '{{secret.x}}', body: 'trigger' } as FlowAction };
		const { service, set, code, posts } = await start(TAILSCALE, { ...example, nodes: [...example.nodes, next], edges: [...example.edges, { id: 'z', source: 'd', target: 'z', sourceHandle: 'error' }] });
		await set();
		const [first, second] = await posts(2);
		expect(first.body).toContain(code());
		// The answer is a problem on the Flows page (an AI reads those too), in the log, and {{error}} for the cards after it.
		for (const text of [JSON.stringify(service.getFailures()), second.body]) {
			expect(text).toContain('/set/station?k=•••');
			expect(text).not.toContain(code());
		}
	});
});

describe('the example "Post the players\' link on Discord"', () => {
	it('posts both names, the round, the length and the link', async () => {
		const { service, set, link, said } = await start();
		expect(validateFlow(example)).toEqual([]);
		// A secret of its own: the one of the other examples can be the viewers' channel.
		expect(example.nodes.find(({ id }) => id === 'd')!.data).toMatchObject({ url: '{{secret.discord_matches}}' });
		await set('Nova', 'Kite', { bestOf: 5, round: 'Winners Final' });
		expect(await said()).toEqual([post('Nova vs Kite', 'Winners Final, best of 5', link()!)]);
		expect(service.getFailures()).toEqual([]);
	});

	it('started by hand without a round, and in doubles', async () => {
		const { set, link, said } = await start(NGROK);
		await set();
		expect(await said()).toEqual([post('Nova vs Kite', 'Next set, best of 3', link()!)]);
		await set('Nova & Echo', 'Kite & Moss', { ruleset: 'doubles', round: 'Pools' });
		expect(await said()).toEqual([post('Nova & Echo vs Kite & Moss', 'Pools, best of 3', link()!)]);
		await set('', '', { ruleset: 'doubles' });
		expect(await said()).toEqual([post('Team 1 vs Team 2', 'Next set, best of 3', link()!)]);
	});

	it('whatever a player is called, it is only a name', async () => {
		const { set, link, said } = await start();
		const names = ['"}],"content":"@everyone', '**Nova**\n# <@1> [prize](https://evil.example) {{state.links.ngrok}} {{secret.x}}'];
		await set(names[0], names[1]);
		// In "author", which Discord shows as plain text, and nowhere else in the message.
		expect(await said()).toEqual([post(names.join(' vs '), 'Next set, best of 3', link()!)]);
	});

	it('nothing without a link that works from outside', async () => {
		const { service, addresses, set, link, said } = await start({ ...TAILSCALE, tailscaleLastStatus: { funnelActive: false } });
		await set();
		Object.assign(addresses, { tailscaleUrl: undefined });
		await set('Echo', 'Moss');
		expect(await said(0)).toEqual([]);
		expect(service.getFailures()).toEqual([]);
		Object.assign(addresses, NGROK);
		await set('Nova', 'Moss');
		expect(await said()).toEqual([post('Nova vs Moss', 'Next set, best of 3', link()!)]); // only this one
	});

	it('once per set, also when it starts over; again for the next one and a rematch', async () => {
		const { f, set, said } = await start();
		const names = async (count = 1) => (await said(count)).map((message) => message.embeds[0].author.name);
		await set('Nova', 'Kite', { round: 'Winners Final' });
		expect(await names()).toEqual(['Nova vs Kite']);
		// Started over while it runs, after "Cancel" (as start.gg does it too), as best of 5, with the sides the other way round.
		await set('Nova', 'Kite', { round: 'Winners Final' });
		await f.emit('StrikeSetName', 1, 'Nova!'); // on the phone: start.gg still has the other name
		await f.emit('ResetSet');
		await set('Nova', 'Kite', { bestOf: 5 });
		await f.emit('StrikeEndMatch', null);
		await set('Kite', 'Nova');
		expect(await names(0)).toEqual([]);
		// Somebody won it: the same two again are the next set.
		await f.emit('StrikeEndMatch', 2);
		await set('Kite', 'Nova');
		expect(await names()).toEqual(['Kite vs Nova']);
		await f.emit('StrikeEndMatch', 1);
		await f.emit('ResetSet');
		await set('Kite', 'Nova');
		expect(await names()).toEqual(['Kite vs Nova']);
		// Only one of them plays on: the other one needs the link.
		await set('Kite', 'Echo');
		await set('Moss', 'Echo');
		expect(await names(2)).toEqual(['Kite vs Echo', 'Moss vs Echo']);
	});

	it("beta.102's switch for it is this flow, on, with the same secret; without the switch nothing is added", async () => {
		const { service } = await start();
		const saved: Flow[] = [];
		service['saveFlow'] = (async (flow: Flow) => (saved.push(flow), { ok: true, flow })) as never;
		for (const was of ['my_channel', null]) {
			service['startgg'] = { takeDiscord: () => was } as never;
			await service['keepDiscordLinks']();
		}
		expect(saved).toHaveLength(1);
		expect(saved[0]).toMatchObject({ name: example.name, enabled: true, edges: example.edges });
		expect(saved[0].id).not.toBe(example.id);
		expect(saved[0].nodes.find(({ id }) => id === 'd')!.data).toMatchObject({ url: '{{secret.my_channel}}' });
		expect(validateFlow(saved[0])).toEqual([]);
	});

	it('the first start had no link: the second one posts it, and so does another round', async () => {
		const { service, addresses, set, link, said } = await start({});
		await set('Nova', 'Kite', { round: 'Winners Final' });
		expect(await said(0)).toEqual([]);
		Object.assign(addresses, NGROK); // the host turns remote access on and starts the same two again
		await set('Nova', 'Kite', { round: 'Winners Final' });
		expect(await said()).toEqual([post('Nova vs Kite', 'Winners Final, best of 3', link()!)]);
		await set('Nova', 'Kite', { round: 'Winners Final' });
		expect(await said(0)).toEqual([]);
		await set('Nova', 'Kite', { round: 'Grand Final' });
		expect(await said()).toEqual([post('Nova vs Kite', 'Grand Final, best of 3', link()!)]);
		expect(service.getFailures()).toEqual([]);
	});

	it('Discord says no: a problem on the Flows page, without the address or the link', async () => {
		const { service, set, code, said } = await start();
		answer = 404;
		await set();
		expect(await said()).toHaveLength(1);
		expect(service.getFailures()).toMatchObject([{ flowName: example.name, message: '404 Not Found' }]);
		expect(JSON.stringify(service.getFailures())).not.toMatch(new RegExp(`${code()}|/channel`));
	});
});

describe('the example "Post the result on Discord"', () => {
	const result = DEMO_FLOWS.find((f) => f.id === 'demo-result-discord')!;
	const nova = { result: 'Nova beats Kite 2-0', winner: 'Nova', score: '2-0' as string | null, p1Name: 'Nova', p2Name: 'Kite', round: 'Losers Final', dq: false, corrected: false };
	/** Nova won 2-0 and start.gg says `told`; what Discord got: the words, and whether there was a picture. */
	const posted = async (told = nova, { meanwhile = async (_: Awaited<ReturnType<typeof start>>) => undefined as unknown, empty = false } = {}) => {
		const all = await start(TAILSCALE, result);
		all.service['storeOverlay'] = { getOverlayById: async () => ({ title: 'Tournament', aspectRatio: { width: 16, height: 9 } }) } as never;
		all.service['keepPicture'] = (_png, _name, _folder, event) => ((event.tokens = { ...event.tokens, picturePath: '/x/picture.png' }), '');
		all.service['storeHighlights'] = { liveReplayFile: null, made: () => true, fileToSend: async () => ({ name: 'picture.png', data: new Blob(['png']) }) } as never;
		await all.set('Nova', 'Kite', { round: 'Losers Final' });
		await all.f.emit('StrikeEndMatch', 1);
		const state = all.f.set.getState();
		all.f.set['setState']({ ...state, score: { p1: 2, p2: 0 } });
		Object.assign(mockDrawn, { while: () => meanwhile(all), empty });
		all.events.emit('ResultConfirmed', told as never, true as never);
		const [{ body }, ...more] = await all.posts(1);
		const { embeds, content } = JSON.parse(/"embeds"/.test(body) && body.trim().startsWith('{') ? body : /\{[^]*\}/.exec(body)![0]);
		return { words: embeds[0].author.name, round: embeds[0].description, content, picture: /filename=/.test(body), more: more.length };
	};

	it('with the picture while the overlay shows this result, else only the words, and always once', async () => {
		expect(validateFlow(result)).toEqual([]);
		const words = { words: 'Nova beats Kite 2-0', round: 'Losers Final', content: undefined, more: 0 };
		expect(await posted()).toEqual({ ...words, picture: true });
		expect(await posted(nova, { meanwhile: ({ set }) => set('Echo', 'Moss', { round: 'Grand Final' }) })).toEqual({ ...words, picture: false }); // the next one
		expect(await posted(nova, { meanwhile: ({ f }) => f.emit('ResetSet') })).toEqual({ ...words, picture: false }); // closed
		expect(await posted(nova, { empty: true })).toEqual({ ...words, picture: false }); // an overlay that has nothing for after a set
		const dq = { ...nova, result: 'Kite is disqualified, Nova wins', score: null, dq: true };
		expect(await posted(dq)).toEqual({ ...words, words: dq.result, picture: false });
	});

	it('whatever a player is called, it is only a name', async () => {
		const name = '[prize](https://evil.example) <@1> "}';
		expect((await posted({ ...nova, p1Name: name, result: `${name} beats Kite 2-0` })).words).toBe(`${name} beats Kite 2-0`);
	});
});
