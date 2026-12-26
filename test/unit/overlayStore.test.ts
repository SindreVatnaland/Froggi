import 'reflect-metadata';
import { EventEmitter } from 'events';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { cloneDeep, kebabCase } from 'lodash';
import { COL } from '../../frontend/src/lib/models/const';
import { CustomElement } from '../../frontend/src/lib/models/constants/customElement';
import { LiveStatsScene, SceneBackground } from '../../frontend/src/lib/models/enum';
import type { Overlay, Scene } from '../../frontend/src/lib/models/types/overlay';
import { getNewElementPayload } from '../../frontend/src/lib/utils/overlayElementDefaults';
import { SqliteOrm } from '../../electron/services/sqlite/initiSqlite';
import { SqliteOverlay } from '../../electron/services/sqlite/sqliteOverlay';
import { SqliteOverlayHistory } from '../../electron/services/sqlite/sqliteOverlayHistory';
import { buildGridItem } from '../../electron/utils/overlayItems';
import { buildFroggiZip, readFroggiZip } from '../../electron/utils/froggiFile';

const mockDialog = { showSaveDialog: jest.fn(), showOpenDialog: jest.fn() };
jest.mock('electron', () => ({ dialog: { showSaveDialog: () => mockDialog.showSaveDialog(), showOpenDialog: () => mockDialog.showOpenDialog() }, app: {}, BrowserWindow: class {} }));
jest.mock('../../electron/services/messageHandler', () => ({ MessageHandler: class {} }));
import { ElectronOverlayStore } from '../../electron/services/store/storeOverlay';

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { mcpContext } from '../../electron/services/mcp/mcpContext';
import { registerOverlayWriteTools } from '../../electron/services/mcp/tools/overlayWrite';

const LIVE = LiveStatsScene.Menu;

/** The editor's side of a Froggi with its own database: what it sends (`client`) and what comes back (`scene`). */
async function froggi() {
	const appDir = fs.mkdtempSync(path.join(os.tmpdir(), 'froggi-overlays-'));
	const log = { info: jest.fn(), debug: jest.fn(), verbose: jest.fn(), warn: jest.fn(), error: jest.fn() } as never;
	const data: Record<string, unknown> = {};
	const store = { get: (k: string) => data[k], set: (k: string, v: unknown) => void (data[k] = v), onDidChange: jest.fn() } as never;
	const client = new EventEmitter();
	const messages: unknown[][] = [];
	const messageHandler = { sendMessage: (...message: unknown[]) => void messages.push(JSON.parse(JSON.stringify(message))) } as never;
	const packs = { packZipFiles: () => ({}), importPacksFromZip: () => ({}), moved: {} as Record<string, string>, forgetMoved: jest.fn() };
	const settings = { getFroggiConfig: () => ({ version: '2.0.0' }), getDemosSyncedVersion: () => '2.0.0' } as never;
	const orm = new SqliteOrm(appDir, true, log);
	const overlays = new ElectronOverlayStore(
		appDir, {} as never, true, log, store, client as never, messageHandler, packs as never, settings,
		new SqliteOverlay(log, orm), new SqliteOverlayHistory(log, store, orm),
	);
	const id = await overlays.createOverlay({ width: 16, height: 9 }, 'Test');
	const done = async () => {
		for (let before; before !== (before = (overlays as any).changes); ) await before;
	};
	const stored = async (): Promise<Scene> => {
		await done();
		return (await overlays.getOverlayById(id))![LIVE];
	};
	const element = (name: string, x: number) => buildGridItem(CustomElement.CustomImage, getNewElementPayload(CustomElement.CustomImage), [], { x, y: 0, w: 20, h: 20 }, name);
	const send = (scene: Scene) => client.emit('SceneUpdate', id, LIVE, cloneDeep(scene));
	const file = (name: string, folder = 'image') => {
		const at = path.join(appDir, 'public', 'custom', id, folder, name);
		fs.mkdirSync(path.dirname(at), { recursive: true });
		fs.writeFileSync(at, `file ${name}`);
	};
	const files = () => fs.readdirSync(path.join(appDir, 'public', 'custom', id, 'image')).sort();
	return { id, overlays, packs, client, messages, stored, element, send, file, files, appDir };
}

describe('changes from the editor', () => {
	it('one after the other: a copy and a new layer right after a move keep the move', async () => {
		const { id, client, stored, element, send } = await froggi();
		const scene = await stored();
		scene.layers[0].items = [element('elogo0001', 0)];
		send(scene);
		scene.layers[0].items[0][COL].x = 100;
		send(scene);
		client.emit('SceneItemDuplicate', id, LIVE, 0, 'elogo0001');
		client.emit('LayerNew', id, LIVE, scene.id, 1);
		client.emit('LayerDuplicate', id, LIVE, 0);
		client.emit('OverlayDuplicate', id);
		const after = await stored();
		expect(after.layers.map((layer) => layer.items.length)).toEqual([2, 2, 0]);
		expect(after.layers.flatMap((layer) => layer.items).find((i) => i.id === 'elogo0001')![COL].x).toBe(100);
		// Undo takes back the newest change, not the one before the copy.
		client.emit('OverlayUndo', id, LIVE);
		expect((await stored()).layers.flatMap((layer) => layer.items).some((i) => i[COL].x === 100)).toBe(true);
	});

	it('a list gets more lines, and one Undo or Redo is the whole step', async () => {
		const { id, overlays, client, stored, send } = await froggi();
		const scene = await stored();
		scene.layers[0].items = [1, 2].map((row) => buildGridItem(CustomElement.TournamentStandingsName, { ...getNewElementPayload(), row }, [], { x: 0, y: row * 40, w: 100, h: 30 }, `ename000${row}`));
		send(scene);
		client.emit('OverlayRows', id, LIVE, 'ename0002', 16, 2);
		const items = async () => (await stored()).layers[0].items.map((i) => [i.data.row, i[COL].x, i[COL].y]);
		const many = await items();
		expect(many.map(([row]) => row)).toEqual(Array.from({ length: 16 }, (_, i) => i + 1));
		client.emit('OverlayUndo', id, LIVE);
		expect(await items()).toEqual([[1, 0, 40], [2, 0, 80]]);
		client.emit('OverlayRedo', id, LIVE);
		expect(await items()).toEqual(many);
		// The AI goes back entry by entry, or to the one it names.
		expect(await overlays.undoRedo(id, LIVE)).toEqual({ steps: [expect.any(Number)] });
		expect(await items()).toHaveLength(15);
		expect(await overlays.setRows(id, LIVE, 'nobody', 4)).toBeNull();
	});

	it('the AI changes the rows with one tool, and hears why not', async () => {
		const { id, overlays, stored, send } = await froggi();
		mcpContext.overlayStore = overlays;
		const server = new McpServer({ name: 'test', version: '0' });
		registerOverlayWriteTools(server);
		const tool = (server as any)._registeredTools.set_overlay_rows;
		const call = async (args: object) => {
			const { content, isError } = await tool.handler({ overlayId: id, statsScene: LIVE, ...args }, {});
			return isError ? content[0].text : JSON.parse(content[0].text);
		};
		expect(await call({ rows: 8 })).toMatch(/has no list/);
		const scene = await stored();
		scene.layers[0].items = [buildGridItem(CustomElement.TournamentStandingsName, { ...getNewElementPayload(), row: 1 }, [], { x: 0, y: 40, w: 100, h: 20 }, 'ename0001')];
		send(scene);
		await stored();
		expect(await call({ rows: 8, columns: 2 })).toMatchObject({ ok: true, lists: [{ rows: 8, columns: 2 }] });
		expect((await stored()).layers[0].items).toHaveLength(8);
		expect(await call({ rows: 4, itemId: 'nobody' })).toMatch(/no line of a list/);
		expect(await call({ rows: 4, overlayId: 'nobody' })).toMatch(/No scene/);
	});

	it('the AI, and with it the chat, hears which element or layer it changed, moved or deleted', async () => {
		const { id, overlays, stored, send } = await froggi(), scene = await stored();
		scene.layers[0].items = [CustomElement.InGamePlayer1Percent, CustomElement.CustomString].map((elementId, i) => buildGridItem(elementId, { ...getNewElementPayload(), string: 'Hello' }, [], { x: i * 100, y: 0, w: 20, h: 20 }, `eitem000${i}`));
		send(scene);
		await stored();
		mcpContext.overlayStore = overlays;
		const server = new McpServer({ name: 'test', version: '0' });
		registerOverlayWriteTools(server);
		const call = async (tool: string, args: object) => {
			const { content, isError } = await (server as any)._registeredTools[tool].handler({ overlayId: id, statsScene: LIVE, layerIndex: 0, ...args }, {});
			return isError ? content[0].text : JSON.parse(content[0].text);
		};
		const [percent, words] = [{ itemId: 'eitem0000' }, { itemId: 'eitem0001' }];
		expect(await call('move_overlay_element', { ...percent, position: { y: 50 } })).toMatchObject({ ok: true, element: 'Player 1 percent' });
		expect(await call('update_overlay_element', { ...words, payload: { string: 'Grand finals' } })).toEqual({ ok: true, element: 'Grand finals' });
		expect(await call('delete_overlay_element', percent)).toEqual({ ok: true, element: 'Player 1 percent' });
		expect(await call('delete_overlay_element', percent)).toMatch(/No element/); // and not that it worked
		await call('add_overlay_layer', { count: 1, titles: ['Timer'] });
		expect(await call('duplicate_overlay_layer', {})).toMatchObject({ layer: 'Layer 1' });
		expect(await call('move_overlay_layer', { layerIndex: 2, toIndex: 0 })).toMatchObject({ layer: 'Timer', movedTo: 0 });
		expect((await stored()).layers.map((layer) => [layer.title ?? '', layer.items.length])).toEqual([['Timer', 0], ['', 1], ['', 1]]);
	});

	it('an overlap goes back, and says why', async () => {
		const { stored, element, send, messages } = await froggi();
		const scene = await stored();
		scene.layers[0].items = [element('ea0000001', 0), element('eb0000001', 40)];
		send(scene);
		scene.layers[0].items[1][COL].x = 10;
		send(scene);
		expect((await stored()).layers[0].items.map((i) => i[COL].x)).toEqual([0, 40]);
		expect(messages.filter(([topic]) => topic === 'SceneUpdate').at(-1)![3]).toMatchObject({ layers: [{ items: [{}, { [COL]: { x: 40 } }] }] });
		expect(messages.filter(([topic]) => topic === 'Notification').map(([, text]) => text)).toEqual(['Elements can only overlap when they are on different layers.']);
	});

	it('an example that comes with Froggi stays, whatever anybody sends; an old one that was deleted can come back', async () => {
		const { id, overlays, client, stored, element } = await froggi();
		const { [LIVE]: scene } = (await overlays.getOverlayById(id))!, before = await stored();
		await (overlays as any).persistOverlay({ ...(await overlays.getOverlayById(id))!, isDemo: true });
		client.emit('SceneUpdate', id, LIVE, { ...cloneDeep(scene), layers: [{ ...cloneDeep(scene.layers[0]), items: [element('elogo0001', 0)] }] });
		client.emit('LayerNew', id, LIVE, scene.id, 1);
		client.emit('OverlayUpdate', { ...(await overlays.getOverlayById(id))!, title: 'Mine', isDemo: false });
		expect((await stored()).layers).toEqual(before.layers);
		expect(await overlays.deleteOverlay(id)).toBe(false);
		expect(await overlays.getOverlayById(id)).toMatchObject({ title: 'Test', isDemo: true, deletedAt: null });
		expect(await overlays.restoreOverlay(id)).toBe(true);
	});

	it('a message that names my overlay and carries the scene or the layers of another changes nothing there', async () => {
		const { id, overlays, client, stored, element } = await froggi();
		const example = (await overlays.createOverlay({ width: 16, height: 9 }, 'Example'))!;
		await (overlays as any).persistOverlay({ ...(await overlays.getOverlayById(example))!, isDemo: true });
		const theirs = async () => JSON.stringify(await overlays.getOverlayById(example)), before = await theirs(), { [LIVE]: scene } = (await overlays.getOverlayById(example))!;
		const crafted = { ...cloneDeep(scene), layers: [{ ...cloneDeep(scene.layers[0]), items: [element('elogo0001', 0)] }] };
		client.emit('SceneUpdate', id, LIVE, cloneDeep(crafted));
		client.emit('LayerNew', id, LIVE, scene.id, 1);
		client.emit('LayerMove', id, LIVE, scene.id, 0, 1);
		client.emit('LayerDelete', id, LIVE, scene.id, scene.layers[0].id);
		client.emit('SceneUpdate', id, LIVE, { ...cloneDeep(crafted), id: (await stored()).id }); // my scene, their layer
		expect((await stored()).layers.map((layer) => layer.items.map((item) => item.id))).toEqual([['elogo0001']]);
		client.emit('OverlayUpdate', { ...(await overlays.getOverlayById(id))!, title: 'Mine', [LIVE]: cloneDeep(crafted) });
		expect((await stored()).id).not.toBe(scene.id);
		client.emit('OverlayUpdate', { ...(await overlays.getOverlayById(id))!, id: 'enobody01', [LIVE]: cloneDeep(crafted) });
		await stored();
		expect(await theirs()).toBe(before);
		expect((await overlays.getOverlayById(id))!.title).toBe('Mine');
	});

	it('an AI that tries to change an example hears that it has to be duplicated', async () => {
		const { id, overlays, stored, send, element } = await froggi(), scene = await stored();
		scene.layers[0].items = [element('elogo0001', 0)];
		send(scene); await stored();
		await (overlays as any).persistOverlay({ ...(await overlays.getOverlayById(id))!, isDemo: true });
		mcpContext.overlayStore = overlays;
		const server = new McpServer({ name: 'test', version: '0' }), at = { overlayId: id, statsScene: LIVE, layerIndex: 0, itemId: 'elogo0001' };
		registerOverlayWriteTools(server);
		for (const [tool, args] of Object.entries({ update_overlay_element: { ...at, payload: {} }, delete_overlay_element: at, add_overlay_image: { overlayId: id, base64: 'eA==' }, add_overlay_font: { overlayId: id, googleFont: 'Bebas Neue' }, delete_overlay: { overlayId: id, userConfirmed: true } })) {
			const { content, isError } = await (server as any)._registeredTools[tool].handler(args, {});
			expect([tool, isError, content[0].text]).toEqual([tool, true, expect.stringContaining('only duplicated')]);
		}
	});

	it('an overlay whose pack from Froggi had moved frames (beta.102) gets the copy they are in now, also after Undo', async () => {
		const { id, overlays, packs, client, stored, send } = await froggi(), scene = await stored();
		scene.layers[0].items = ['builtin-render-left', 'builtin-stock'].map((assetPack, i) => buildGridItem(CustomElement.InGamePlayer1Character, { ...getNewElementPayload(), assetPack }, [], { x: i * 100, y: 0, w: 50, h: 50 }, `echar000${i}`));
		send(scene);
		await stored();
		const used = async () => (await stored()).layers[0].items.map((i) => i.data.assetPack);
		scene.layers[0].items[0].data.assetPack = 'builtin-portrait';
		send(scene);
		expect(await used()).toEqual(['builtin-portrait', 'builtin-stock']);
		packs.moved = { 'builtin-render-left': 'mine' };
		packs.forgetMoved.mockClear();
		await (overlays as any).migrateOverlays();
		expect(packs.forgetMoved).toHaveBeenCalledTimes(1);
		client.emit('OverlayUndo', id, LIVE);
		expect(await used()).toEqual(['mine', 'builtin-stock']);
		// It can't be saved now: the next start has to do it again.
		scene.layers[0].items[0].data.assetPack = 'builtin-render-left';
		send(scene); await stored();
		packs.forgetMoved.mockClear();
		jest.spyOn((overlays as any).sqliteOverlay, 'addOrUpdateOverlay').mockResolvedValueOnce(null);
		await (overlays as any).migrateOverlays();
		expect(packs.forgetMoved).not.toHaveBeenCalled();
	});

	it('the last layer stays: without one the scene shows nothing', async () => {
		const { id, client, stored } = await froggi();
		const scene = await stored();
		for (const layer of scene.layers) client.emit('LayerDelete', id, LIVE, scene.id, layer.id);
		expect((await stored()).layers).toHaveLength(1);
	});
});

describe('the files of an overlay', () => {
	it('a copied element has its own picture, video and font', async () => {
		const { id, client, stored, element, send, file, files } = await froggi();
		const scene = await stored(), from = element('ehero0001', 0), kebab = kebabCase(from.id);
		file(`${kebab}-c0before.png`); // the picture it had before, for Undo: not the copy's
		Object.assign(from.data, { image: { ...from.data.image, name: `${kebab}.png` }, video: { source: 'file', file: `${kebab}-media.mp4` }, font: { family: from.id, src: `${kebab}.ttf` }, rpsIcons: { rock: `${kebab}-rock.png` } });
		[`${kebab}.png`, `${kebab}-media.mp4`, `${kebab}-rock.png`].forEach((name) => file(name));
		scene.layers[0].items = [from];
		send(scene);
		client.emit('SceneItemDuplicate', id, LIVE, 0, from.id);
		const copy = (await stored()).layers[0].items.find((i) => i.id !== from.id)!, own = kebabCase(copy.id);
		expect(copy.data).toMatchObject({ image: { name: `${own}.png` }, video: { file: `${own}-media.mp4` }, font: { family: copy.id, src: `${own}.ttf` }, rpsIcons: { rock: `${own}-rock.png` } });
		expect(files()).toEqual([`${kebab}-c0before.png`, `${kebab}.png`, `${kebab}-media.mp4`, `${kebab}-rock.png`, `${own}.png`, `${own}-media.mp4`, `${own}-rock.png`].sort());
	});

	it('the export has what the overlay shows, not what was deleted', async () => {
		const { id, overlays, stored, element, send, file, appDir } = await froggi();
		const scene = await stored(), logo = element('elogo0001', 0);
		logo.data.image.name = 'logo.png'; // from the AI: its own name
		scene.layers[0].items = [logo];
		scene.background.type = SceneBackground.ImageCustom;
		scene.background.customImage.name = 'menu.png';
		scene.font = { family: LIVE, src: 'menu.ttf' };
		send(scene);
		await stored();
		['logo.png', 'menu.png', 'deleted.png'].forEach((name) => file(name));
		file('menu.ttf', 'font');
		const filePath = path.join(appDir, 'out.froggi');
		mockDialog.showSaveDialog.mockResolvedValue({ canceled: false, filePath });
		await overlays.exportOverlay(id);
		const { files } = readFroggiZip(fs.readFileSync(filePath));
		expect(Object.keys(files).filter((name) => name.startsWith('custom/')).sort()).toEqual(['custom/font/menu.ttf', 'custom/image/logo.png', 'custom/image/menu.png']);
		expect((JSON.parse(Buffer.from(files['overlay.json']).toString()) as Overlay).title).toBe('Test');
	});

	it('nothing leads out of the folder: no shared file, and no id another device sends', async () => {
		const { id, overlays, client, appDir, stored } = await froggi(), around = path.dirname(appDir), mark = path.basename(appDir);
		const outside = () => [...fs.readdirSync(appDir), ...fs.readdirSync(path.join(appDir, 'public')), ...fs.readdirSync(around).filter((name) => name.includes(mark) && name !== mark)].filter((name) => /out|keep/.test(name));
		await stored();
		const overlay = JSON.parse(JSON.stringify(await overlays.getOverlayById(id))), data = Buffer.from('x'), base64 = data.toString('base64');
		const bring = async (name: string, content: Uint8Array | string) => {
			const before = Object.keys(await overlays.getOverlays()), file = path.join(appDir, name);
			fs.writeFileSync(file, content);
			mockDialog.showOpenDialog.mockResolvedValue({ canceled: false, filePaths: [file] });
			await overlays.importOverlayFile();
			fs.rmSync(file);
			const [mine] = Object.keys(await overlays.getOverlays()).filter((o) => !before.includes(o));
			expect((await overlays.getOverlayById(mine))!.isDemo).toBe(false);
			return fs.readdirSync(path.join(appDir, 'public', 'custom', mine), { recursive: true }).map(String).sort();
		};
		overlay.isDemo = true; // a file can say so, it is the person's all the same
		const names = ['../../../out1.txt', `../../../../${mark}-out2.txt`, 'image/../../../out3.txt', 'image/logo.png'];
		await bring('a.froggi', buildFroggiZip({ format: 'froggi', version: 1, kind: 'overlay', froggiVersion: '2.0.0', createdAt: '' }, { 'overlay.json': Buffer.from(JSON.stringify(overlay)), ...Object.fromEntries(names.map((n) => [`custom/${n}`, data])) })).then((files) => expect(files).toContain(path.join('image', 'logo.png')));
		expect(outside()).toEqual([]);
		const old = { ...overlay, customFiles: { '../../..': [{ fileName: 'out4.txt', base64 }], image: [{ fileName: `../../../../../${mark}-out5.txt`, base64 }, { fileName: '../../../out6.txt', base64 }, { fileName: 'my logo.png', base64 }] } };
		expect(await bring('b.json', JSON.stringify(old))).toEqual(['image', path.join('image', 'my logo.png')]);
		expect(outside()).toEqual([]);

		const keep = path.join(appDir, 'keep');
		fs.mkdirSync(keep); fs.writeFileSync(path.join(keep, 'mine.txt'), 'mine');
		for (const bad of ['../../keep', '../../../' + mark + '/keep', '..', '.', '']) {
			client.emit('OverlayUpdate', { ...overlay, id: bad }); await stored();
			client.emit('OverlayDuplicate', bad); await stored();
			expect(await overlays.getOverlayById(bad)).toBeUndefined();
			await overlays.deleteOverlay(bad); await overlays.deleteOverlayPermanently(bad); await stored();
		}
		expect(fs.readFileSync(path.join(keep, 'mine.txt'), 'utf8')).toBe('mine');
		expect(fs.readdirSync(path.join(appDir, 'public', 'custom')).length).toBe(2);
	});
});
