import 'reflect-metadata';
import vm from 'vm';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { mcpContext } from '../../electron/services/mcp/mcpContext';
import { registerOverlayReadTools } from '../../electron/services/mcp/tools/overlayRead';
import { PREVIEW_HTML } from '../../electron/services/mcp/tools/overlayPreviewView';
import { LiveStatsScene } from '../../frontend/src/lib/models/enum';

const mockDrawn = jest.fn();
// A picture with so much in it that the good qualities are too big.
jest.mock('electron', () => ({ nativeImage: { createFromBuffer: () => ({ toJPEG: (quality: number) => Buffer.alloc(quality * 1500) }) } }));
jest.mock('../../electron/utils/overlayPicture', () => ({ overlayPicture: async (...args: unknown[]) => mockDrawn(...args) }));

type Result = { content: { type: string; text?: string; data?: string }[]; structuredContent: Record<string, unknown> };
const overlay = { id: 'hud', title: 'Nova HUD', aspectRatio: { width: 4, height: 3 }, [LiveStatsScene.InGame]: { active: true, layers: [] as unknown[] } };
const connect = async (caller: 'app' | 'window') => {
	const server = new McpServer({ name: 'froggi', version: '0' });
	registerOverlayReadTools(server, caller);
	const client = new Client({ name: 'test', version: '0' }), [a, b] = InMemoryTransport.createLinkedPair();
	await Promise.all([server.connect(a), client.connect(b)]);
	const about = (await client.listTools()).tools.find((t) => t.name === 'show_overlay_preview')!.description;
	const call = async (args = {}) => (await client.callTool({ name: 'show_overlay_preview', arguments: { overlayId: 'hud', statsScene: LiveStatsScene.InGame, ...args } })) as unknown as Result;
	return Object.assign(call, { about });
};
const image = ({ content }: Result) => content.find((c) => c.type === 'image');

describe('show_overlay_preview in another AI app', () => {
	beforeEach(() => {
		mockDrawn.mockReset().mockResolvedValue({ png: Buffer.from('png') });
		Object.assign(mcpContext, { overlayStore: { getOverlayById: async (id: string) => (id === 'hud' ? overlay : undefined) } });
	});

	it('brings a picture small enough to reach the view, and draws a new one only when something is different', async () => {
		const call = await connect('app');
		const first = await call();
		expect(image(first)!.data!.length).toBeGreaterThan(50_000);
		expect(image(first)!.data!.length).toBeLessThan(125_000);
		expect(first.structuredContent).toMatchObject({ caption: 'Nova HUD, In game', previewUrl: expect.stringContaining('http://127.0.0.1:'), version: expect.any(String) });

		const known = first.structuredContent.version;
		expect(image(await call({ known }))).toBeUndefined();
		expect(mockDrawn).toHaveBeenCalledTimes(1);
		overlay[LiveStatsScene.InGame].layers.push({ items: [] });
		const next = await call({ known });
		expect(image(next)).toBeDefined();
		expect(next.structuredContent.version).not.toBe(known);
	});

	it('gives the links without a picture that could not be drawn, and asks for it again next time', async () => {
		mockDrawn.mockRejectedValue(new Error('The overlay was not drawn in time. Try again.'));
		const result = await (await connect('app'))();
		expect(result.content).toEqual([{ type: 'text', text: expect.stringMatching(/preview\?controls[\s\S]*No picture this time: The overlay was not drawn in time/) }]);
		expect(result.structuredContent.version).toBeUndefined();
	});

	it("draws none for Froggi's own chat, which shows the live page", async () => {
		const own = await connect('window');
		expect(image(await own())).toBeUndefined();
		expect(mockDrawn).not.toHaveBeenCalled();
		expect(own.about).not.toContain('you get the same picture');
		expect((await connect('app')).about).toContain('you get the same picture');
	});
});

describe('the view of show_overlay_preview', () => {
	/** The view's own script with as much of a browser as it needs, and the app around it. */
	const open = async (hostCapabilities: object, first: string | undefined = 'one') => {
		const parts: Record<string, any> = {}, frames: any[] = [], sent: any[] = [], app = { postMessage: (m: unknown) => sent.push(m) };
		let hear = (_event: object) => {};
		class Observer { constructor(private seen: (entries: object[]) => void) {} observe() { this.seen([{ isIntersecting: true }]); } }
		vm.runInNewContext(PREVIEW_HTML.match(/<script>([\s\S]*)<\/script>/)![1], {
			window: { parent: app, addEventListener: (_: string, f: typeof hear) => (hear = f) },
			document: {
				hidden: false,
				body: { getBoundingClientRect: () => ({ height: 99.5 }) },
				documentElement: { style: { setProperty() {} } },
				getElementById: (id: string) => (parts[id] ??= { style: {}, append: (frame: object) => frames.push(frame) }),
				createElement: () => { const frame = { contentWindow: {}, remove: () => frames.splice(frames.indexOf(frame), 1) }; return frame; },
			},
			IntersectionObserver: Observer, ResizeObserver: Observer, innerWidth: 700, URL, setTimeout, clearTimeout,
		});
		const say = async (data: object, source: object = app) => { hear({ source, data: 'jsonrpc' in data ? data : { jsonrpc: '2.0', ...data } }); await jest.advanceTimersByTimeAsync(0); };
		const answer = (result: object) => say({ id: sent.filter((m) => m.method && m.id).at(-1).id, result });
		await answer({ hostCapabilities });
		const result = (data: string | undefined, version = 'v1') => ({ content: data ? [{ type: 'image', mimeType: 'image/jpeg', data }] : [], structuredContent: { overlayId: 'hud', caption: 'Nova HUD, In game', previewUrl: 'http://127.0.0.1:3200/obs/overlay/hud/preview?controls', editUrl: 'http://127.0.0.1:3200/obs/overlay/hud?edit', version } });
		await say({ method: 'ui/notifications/tool-result', params: result(first || undefined) });
		return { parts, frames, sent, say, answer, result, live: async (frame: { contentWindow: object }) => { hear({ source: frame.contentWindow, data: 'froggi-preview' }); }, calls: () => sent.filter((m) => m.method === 'tools/call').map((m) => m.params.arguments) };
	};
	beforeEach(() => void jest.useFakeTimers());
	afterEach(() => void jest.useRealTimers());

	it('shows the picture where the app blocks the live page, and keeps it up to date', async () => {
		const { parts, frames, sent, answer, result, calls } = await open({ sandbox: { csp: { frameDomains: [] } } });
		expect(sent.map((m) => m.method)).toEqual(['ui/initialize', 'ui/notifications/initialized', 'ui/notifications/size-changed']);
		expect(frames).toEqual([]);
		expect(parts.picture).toMatchObject({ hidden: false, src: 'data:image/jpeg;base64,one' });

		await jest.advanceTimersByTimeAsync(5000);
		expect(calls()).toEqual([{ overlayId: 'hud', known: 'v1' }]);
		await answer(result(undefined)); // nothing is different
		expect(parts.picture.src).toBe('data:image/jpeg;base64,one');
		await jest.advanceTimersByTimeAsync(5000);
		await answer(result('two', 'v2'));
		expect(parts.picture.src).toBe('data:image/jpeg;base64,two');

		parts.refresh.onclick(); // by hand: in any case
		expect(calls()).toEqual([{ overlayId: 'hud', known: 'v1' }, { overlayId: 'hud', known: 'v1' }, { overlayId: 'hud' }]);
		await answer({ isError: true, content: [{ type: 'text', text: 'Froggi is not reachable.' }] });
		expect(parts.note).toMatchObject({ hidden: false, textContent: 'Froggi is not reachable.' });
		expect(parts.picture.src).toBe('data:image/jpeg;base64,two');

		parts.live.onclick();
		expect(sent.at(-1)).toMatchObject({ method: 'ui/open-link', params: { url: 'http://127.0.0.1:3200/obs/overlay/hud/preview?controls' } });
		await answer({ isError: true });
		expect(parts.note.textContent).toContain('http://127.0.0.1:3200/obs/overlay/hud/preview');
	});

	it('Froggi closed and open again: the words about it go with the next picture that comes by itself, the address of a link stays', async () => {
		const { parts, answer, result } = await open({ sandbox: { csp: { frameDomains: [] } } });
		parts.refresh.onclick();
		await answer({ isError: true, content: [{ type: 'text', text: 'Froggi is not reachable.' }] });
		await jest.advanceTimersByTimeAsync(5000);
		await answer({ isError: true, content: [{ type: 'text', text: 'Froggi is not reachable.' }] });
		expect(parts.note).toMatchObject({ hidden: false, textContent: 'Froggi is not reachable.' });
		await jest.advanceTimersByTimeAsync(5000);
		await answer(result(undefined));
		expect(parts.note.hidden).toBe(true);

		parts.live.onclick();
		await answer({ isError: true });
		await jest.advanceTimersByTimeAsync(5000);
		await answer(result('two', 'v2'));
		expect(parts.note).toMatchObject({ hidden: false, textContent: expect.stringContaining('http://127.0.0.1:3200/obs/overlay/hud/preview') });
	});

	it('gets the picture by itself where the app leaves it out', async () => {
		const { parts, answer, result, calls } = await open({ sandbox: { csp: { frameDomains: [] } } }, '');
		expect(calls()).toEqual([{ overlayId: 'hud' }]);
		await answer(result('one'));
		expect(parts.picture).toMatchObject({ hidden: false, src: 'data:image/jpeg;base64,one' });
	});

	it('shows the live page only once it answers', async () => {
		const dead = await open({});
		expect(dead.frames).toHaveLength(1);
		await jest.advanceTimersByTimeAsync(5000);
		expect(dead.frames).toEqual([]);

		const { frames, live, calls } = await open({ sandbox: { csp: { frameDomains: ['http://127.0.0.1:3200'] } } });
		await live({ contentWindow: {} }); // somebody else says so
		expect(frames[0].className).toBeUndefined();
		await live(frames[0]);
		await jest.advanceTimersByTimeAsync(20_000);
		expect(frames[0].className).toBe('on');
		expect(calls()).toEqual([]);
	});
});
