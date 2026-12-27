import 'reflect-metadata';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import fs from 'fs';
import { cloneDeep } from 'lodash';
import path from 'path';
import { COL, ROW } from '../../frontend/src/lib/models/const';
import { CustomElement } from '../../frontend/src/lib/models/constants/customElement';
import { Animation, LiveStatsScene } from '../../frontend/src/lib/models/enum';
import { getDefaultElementPayload } from '../../frontend/src/lib/utils/overlayElementDefaults';
import { mcpContext } from '../../electron/services/mcp/mcpContext';
import { registerOverlayWriteTools } from '../../electron/services/mcp/tools/overlayWrite';
import { paintOver, PLACES } from '../../electron/services/mcp/windowPicture';
import { getNewOverlay } from '../../electron/utils/overlayHandler';
import { buildGridItem, focusOn } from '../../electron/utils/overlayItems';
import { getPreviewOption } from '../../electron/utils/previewStates';

jest.mock('electron', () => ({}));

const overlay = getNewOverlay();
const layer = overlay[LiveStatsScene.InGame].layers[0];
layer.items = [buildGridItem(CustomElement.CustomString, getDefaultElementPayload(), [], { x: 100, y: 200, w: 40, h: 20 }, 'score')];
const before = cloneDeep(overlay);

const show = async (options: unknown[], more = {}) => {
	mcpContext.overlayStore = { getOverlayById: async (id: string) => (id === overlay.id ? overlay : undefined) } as never;
	const server = new McpServer({ name: 'froggi', version: '0' });
	registerOverlayWriteTools(server);
	const client = new Client({ name: 'test', version: '0' });
	const [a, b] = InMemoryTransport.createLinkedPair();
	await Promise.all([server.connect(a), client.connect(b)]);
	const result = (await client.callTool({ name: 'preview_overlay_options', arguments: { overlayId: overlay.id, statsScene: LiveStatsScene.InGame, options, ...more } })) as { content: { text: string }[]; isError?: boolean };
	return { text: result.content[0].text, isError: !!result.isError };
};

describe('versions to choose from', () => {
	it('each gets only its own changes, and the overlay stays as it is', async () => {
		const { text, isError } = await show([
			{ title: 'Pop', changes: [{ itemId: 'score', payload: { animationTrigger: { in: { type: Animation.Scale } } } }] },
			{ title: 'Lower', changes: [{ itemId: 'score', payload: { css: { color: '#ff0000' } }, position: { y: 250 } }], add: [{ elementId: CustomElement.CustomBox, payload: {}, position: { x: 90, y: 240, w: 60, h: 40 } }] },
		]);
		expect(isError).toBe(false);
		const { shown, shape } = JSON.parse(text);
		const [pop, lower] = shown.map((s: { id: string }) => getPreviewOption(s.id)!);
		const items = (option: typeof pop) => option.overlay[LiveStatsScene.InGame].layers.flatMap((l: typeof layer) => l.items);
		expect(items(pop)[0]).toMatchObject({ id: 'score', data: { animationTrigger: { in: { type: Animation.Scale } } }, [COL]: { x: 100, y: 200, w: 40, h: 20 } });
		expect(items(pop)[0].data.css.color).toBe(before[LiveStatsScene.InGame].layers[0].items[0].data.css.color);
		expect(items(lower)[0]).toMatchObject({ data: { css: { color: '#ff0000' } }, [COL]: { x: 100, y: 250, w: 40, h: 20 } });
		expect(items(lower)).toHaveLength(2);
		expect(pop.items).toEqual(['score']);
		expect(lower.items).toEqual(['score', items(lower)[1].id]);
		expect(pop.focus).toEqual(lower.focus); // seen from the same place, or you can't compare
		expect(shape).toBeCloseTo((pop.focus.w * 16) / (pop.focus.h * 9));
		expect(shown[0].link).toContain(`/obs/overlay/${overlay.id}/preview?controls&option=${shown[0].id}`);
		expect(overlay).toEqual(before);
	});

	it('examples on their own start from an empty overlay', async () => {
		const add = [{ elementId: CustomElement.CustomString, payload: { string: 'Hi' }, position: { x: 200, y: 100, w: 100, h: 60 } }];
		const { text } = await show([{ title: 'A', add }, { title: 'B', add }], { overlayId: undefined });
		const { shown } = JSON.parse(text);
		expect(getPreviewOption(shown[0].id)!.overlay[LiveStatsScene.InGame].layers.flatMap((l) => l.items)).toHaveLength(1);
	});

	it('says what is wrong instead of showing half of it', async () => {
		const good = { title: 'A', changes: [{ itemId: 'score', payload: {} }] };
		const wrong = async (options: unknown[], more = {}) => { const r = await show(options, more); expect(r.isError).toBe(true); return r.text; };
		expect(await wrong([good, { title: 'B', changes: [{ itemId: 'gone', payload: {} }] }])).toContain('gone');
		expect(await wrong([good, { title: 'B', add: [{ elementId: CustomElement.CustomString, payload: {}, position: {}, layerIndex: 7 }] }])).toContain('layer');
		expect(await wrong([good, good], { overlayId: 'nope' })).toContain('nope');
		expect(await wrong([good, good], { background: 'nope' })).toContain('nope');
		expect(await wrong([good, { title: 'B' }])).toContain('changes');
		expect(await wrong([good])).toBeTruthy();
	});

	it('blur is a number the slider has, the stage behind a game is on or off, and a new game view has it on', async () => {
		const good = { title: 'A', changes: [{ itemId: 'score', payload: { blur: 12.5, string: 'other fields pass' } }] };
		const ownTrigger = { animationTrigger: { in: { type: Animation.Scale } } };
		const add = [CustomElement.InGameLiveCamera, CustomElement.HighlightReplay, CustomElement.CustomString].map((elementId, i) => ({ elementId, payload: ownTrigger, position: { x: i * 100, y: 0, w: 90, h: 60 } }));
		const { shown } = JSON.parse((await show([good, { title: 'B', add }])).text);
		const [a, b] = shown.map((s: { id: string }) => getPreviewOption(s.id)!.overlay[LiveStatsScene.InGame].layers.flatMap((l) => l.items.map((i) => i.data)));
		expect(a[0]).toMatchObject({ blur: 12.5, string: 'other fields pass' });
		expect(b.slice(1).map((data: { stageBehind?: boolean }) => data.stageBehind)).toEqual([true, true, undefined]);
		expect(b[1].animationTrigger.in.type).toBe(Animation.Scale);
		for (const payload of [{ blur: 51 }, { blur: -1 }, { blur: 'a lot' }, { blur: null }, { stageBehind: 'yes' }, { dotSize: 'large' }, { dotSize: 100 }, { camera: 'static' }]) {
			const r = await show([good, { title: 'B', changes: [{ itemId: 'score', payload }] }]);
			expect([payload, r.isError, r.text.includes(Object.keys(payload)[0])]).toEqual([payload, true, true]);
		}
	});

	it('zooms in on what differs, never outside the overlay, never a thin strip', () => {
		for (const ratio of [16 / 9, 4 / 3, 9 / 16]) {
			for (const box of [{ x: 0, y: 0, w: 10, h: 5 }, { x: 250, y: 140, w: 20, h: 10 }, { x: 0, y: ROW - 8, w: COL, h: 8 }, { x: 500, y: 0, w: 12, h: ROW }, { x: 0, y: 0, w: COL, h: COL }]) {
				const { x, y, w, h } = focusOn([box], ratio);
				for (const n of [x, y, x + w, y + h]) expect(n >= 0 && n <= 1 + 1e-9).toBe(true);
				expect(x <= box.x / COL + 1e-9 && x + w >= Math.min(1, (box.x + box.w) / COL) - 1e-9).toBe(true);
				expect(y <= box.y / ROW + 1e-9 && y + h >= Math.min(1, (box.y + box.h) / ROW) - 1e-9).toBe(true);
				expect((w * ratio) / h).toBeLessThanOrEqual(2.2 + 1e-9);
				if (w < 1) expect((w * ratio) / h).toBeGreaterThanOrEqual(1.5 - 1e-9);
			}
		}
		expect(focusOn([{ x: 250, y: 140, w: 20, h: 10 }], 16 / 9).w).toBeLessThan(0.3);
	});
});

describe('a picture of Froggi’s window', () => {
	it('secrets are painted over, on any screen, also when they are half outside', () => {
		const [width, height, scale] = [8, 6, 2];
		const bitmap = Buffer.alloc(width * height * 4, 7);
		paintOver(bitmap, width, height, [{ x: 1, y: 1, width: 1, height: 1 }, { x: 3.5, y: -1, width: 5, height: 1.5 }, { x: 0, y: 9, width: 2, height: 2 }], scale);
		const rows = Array.from({ length: height }, (_, y) => Array.from({ length: width }, (_, x) => (bitmap[(y * width + x) * 4] === 128 ? '#' : '.')).join(''));
		expect(rows).toEqual(['.......#', '........', '..##....', '..##....', '........', '........']);
	});

	it('they are found where they are in the window, also when the page is scrolled and the chat is open beside it', () => {
		const at = (x: number, y: number) => ({ getBoundingClientRect: () => ({ x, y, width: 100, height: 30 }) });
		const page = { querySelector: () => at(320, -500), querySelectorAll: () => [at(400, 60), at(330, -40)], body: null };
		expect(new Function('document', 'innerHeight', `return ${PLACES}`)(page, 700)).toEqual({
			page: { x: 320, y: 0, width: 100, height: 700 },
			secrets: [{ x: 80, y: 60, width: 100, height: 30 }, { x: 10, y: -40, width: 100, height: 30 }],
		});
	});

	it('every place with a password, a link to this computer, an invite code or a webhook address is marked', () => {
		const source = (file: string) => fs.readFileSync(path.join(process.cwd(), 'frontend/src', file), 'utf8');
		const places: [string, string][] = [
			['lib/components/SecretUrl.svelte', '>{value}'], ['lib/components/QrReveal.svelte', 'class="qr"'], ['lib/components/HostCode.svelte', '>{code}'],
			['routes/settings/+page.svelte', 'bind:value={authKey}'], ['routes/settings/+page.svelte', 'bind:value={ngrokAuthtoken}'],
			['routes/obs/webhook/+page.svelte', '>{@html keyHtml(profile.url)}'], ['routes/obs/webhook/+page.svelte', 'bind:value={editingProfile.url}'],
			['routes/minigames/+page.svelte', 'bind:value={joinHash}'],
			['lib/components/flows/KeyField.svelte', 'class="key-field"'], ['lib/components/flows/FlowNodeConfig.svelte', 'bind:value={d.url}'], ['lib/components/flows/FlowNodeConfig.svelte', 'bind:value={h.value}'],
			['lib/components/secrets/SecretDialog.svelte', 'placeholder="A password, token or private address" bind:value'], ['lib/components/secrets/SecretInput.svelte', '{placeholder} bind:value'],
			['lib/components/obs/overlays/selector/StylingSelect.svelte', 'bind:value={payload.url}'],
		];
		const open = places.filter(([file, words]) => {
			const text = source(file);
			const at = text.indexOf(words);
			return at < 0 || !text.slice(text.slice(0, at + words.length).search(/<\w[^<]*$/), text.indexOf('\n', at)).match(/\s(data-)?secret\b/);
		});
		expect(open).toEqual([]);
		// Its links go through SecretUrl, which is marked.
		expect(source('lib/components/LiveShareCard.svelte')).toContain('<SecretUrl class="note" value={link.url} />');
	});
});
