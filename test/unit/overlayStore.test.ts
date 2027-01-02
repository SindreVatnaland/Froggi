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
import { registerOverlayCopyTools } from '../../electron/services/mcp/tools/overlayCopy';
import { registerOverlayHistoryWriteTools } from '../../electron/services/mcp/tools/overlayHistory';
import { registerOverlayReadTools } from '../../electron/services/mcp/tools/overlayRead';
import { registerOverlayWriteTools } from '../../electron/services/mcp/tools/overlayWrite';
import { changeContext } from '../../electron/utils/overlayHistory';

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
		client.emit('SceneItemDuplicate', id, LIVE, ['elogo0001']);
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
		const grid = 'in line, nothing is off';
		const [percent, words] = [{ itemId: 'eitem0000' }, { itemId: 'eitem0001' }];
		expect(await call('move_overlay_element', { ...percent, position: { y: 50 } })).toMatchObject({ ok: true, element: 'Player 1 percent' });
		expect(await call('update_overlay_element', { ...words, payload: { string: 'Grand finals' } })).toEqual({ ok: true, element: 'Grand finals', layer: 0, grid });
		expect(await call('delete_overlay_element', percent)).toEqual({ ok: true, element: 'Player 1 percent' });
		expect(await call('delete_overlay_element', percent)).toMatch(/No element/); // and not that it worked
		await call('add_overlay_layer', { count: 1, titles: ['Timer'] });
		expect(await call('duplicate_overlay_layer', {})).toMatchObject({ layer: 'Layer 1' });
		expect(await call('move_overlay_layer', { layerIndex: 2, toIndex: 0 })).toMatchObject({ layer: 'Timer', movedTo: 0 });
		expect((await stored()).layers.map((layer) => [layer.title ?? '', layer.items.length])).toEqual([['Timer', 0], ['', 1], ['', 1]]);
	});

	describe('an AI at work on a scene', () => {
		const at = async (...boxes: [name: string, x: number, y: number, w?: number, h?: number][]) => {
			const it = await froggi();
			mcpContext.overlayStore = it.overlays;
			mcpContext.overlayHistory = (it.overlays as any).history;
			const server = new McpServer({ name: 'test', version: '0' });
			for (const register of [registerOverlayCopyTools, registerOverlayWriteTools, registerOverlayHistoryWriteTools]) register(server);
			const scene = await it.stored();
			scene.layers[0].items = boxes.map(([name, x, y, w = 40, h = 20]) => buildGridItem(CustomElement.CustomString, { ...getNewElementPayload(), string: name }, [], { x, y, w, h }, name));
			it.send(scene);
			await it.stored();
			const call = (tool: string, args: object) => changeContext.run({ source: 'ai' }, async () => {
				const { content, isError } = await (server as any)._registeredTools[tool].handler({ overlayId: it.id, statsScene: LIVE, ...args }, {});
				return isError ? { refused: content[0].text } : /^{/.test(content[0].text) ? JSON.parse(content[0].text) : content[0].text;
			});
			const where = async () => (await it.stored()).layers.map((l) => l.items.map((i) => `${i.id}@${i[COL].x},${i[COL].y} ${i[COL].w}x${i[COL].h}`).sort().join(' '));
			return { ...it, call, where };
		};

		it('several steps at once, and the person moving something meanwhile: nothing gets lost', async () => {
			const { call, where, stored, send } = await at(['nova', 0, 0], ['kite', 100, 0], ['echo', 200, 0], ['moss', 300, 0]);
			const mine = await stored();
			mine.layers[0].items.find((i) => i.id === 'moss')![COL].y = 200;
			send(mine);
			const moves = ['nova', 'kite', 'echo'].map((itemId, n) => call('move_overlay_element', { itemId, position: { x: n * 100, y: 100 } }));
			const added = call('add_overlay_element', { elementId: CustomElement.CustomString, layerIndex: 0, position: { x: 400, y: 0, w: 40, h: 20 } });
			await Promise.all([...moves, added]);
			const [layer] = await where();
			expect(layer).toContain('echo@200,100 40x20');
			expect(layer).toContain('kite@100,100 40x20');
			expect(layer).toContain('nova@0,100 40x20');
			expect(layer.split(' ').filter((w) => w.includes('@'))).toHaveLength(5);
			expect(layer).toContain('moss@300,200 40x20');
		});

		it('put on a layer where something lies already: it gets a free one, as with every move', async () => {
			const { call, where } = await at(['nova', 0, 0], ['kite', 100, 0]);
			await call('add_overlay_element', { elementId: CustomElement.CustomBox, layerIndex: 0, position: { x: 0, y: 0, w: 200, h: 40 } });
			expect(await where()).toHaveLength(2);
			expect(await call('move_overlay_element', { itemId: 'nova', toLayer: 1 })).toMatchObject({ ok: true, layer: 0, moved: expect.stringContaining('because it lies on') });
		});

		it('a layer that stands past the edge keeps its size when it is only moved', async () => {
			const { call, where, overlays, id, stored } = await at(['nova', 0, 20], ['kite', 400, 20]);
			const scene = await stored();
			scene.layers[0].items.forEach((i) => (i[COL].x += i.id === 'nova' ? -20 : 100)); // in overlays from people's disks
			await overlays.setScene(id, LIVE, scene);
			await call('move_overlay_layer', { layerIndex: 0, by: { x: 0, y: 10 } });
			expect(await where()).toEqual(['kite@500,30 40x20 nova@-20,30 40x20']);
		});

		it('tidied, and back with Undo: every element is on its layer again', async () => {
			const { call, where, client, id } = await at(['nova', 0, 0], ['kite', 100, 0]);
			await call('add_overlay_layer', { count: 1, titles: ['Scores'], notes: ['Both scores'] });
			await call('add_overlay_elements', { elements: [{ elementId: CustomElement.CustomString, layerIndex: 1, position: { x: 200, y: 0, w: 40, h: 20 } }, { elementId: CustomElement.CustomBox, layerIndex: 1, position: { x: 300, y: 0, w: 40, h: 20 } }] });
			const before = await where();
			expect(before).toHaveLength(2);
			await call('tidy_overlay_layers', {});
			expect(await where()).toEqual(before); // "Scores" holds only the scores
			await call('tidy_overlay_layers', { named: true });
			expect(await where()).toHaveLength(1);
			client.emit('OverlayUndo', id, LIVE);
			expect(await where()).toEqual(before);
			client.emit('OverlayRedo', id, LIVE);
			expect(await where()).toHaveLength(1);
		});

		it('what the person sends from a page that has not heard of the AI\'s steps yet: both count', async () => {
			const { call, where, stored, client, id, messages } = await at(['nova', 0, 0], ['kite', 100, 0], ['echo', 200, 0], ['moss', 300, 0]);
			const had = cloneDeep(await stored()), mine = cloneDeep(had); // what the editor shows
			const steps = [
				call('move_overlay_element', { itemId: 'nova', position: { y: 100 } }),
				call('add_overlay_element', { elementId: CustomElement.CustomBox, layerIndex: 0, position: { x: 90, y: 0, w: 120, h: 40 } }), // behind kite and echo: a layer more
				call('delete_overlay_element', { itemId: 'echo' }),
				call('update_overlay_element', { itemId: 'moss', payload: { string: 'Grand finals' } }),
			];
			const answers = await Promise.all(steps);
			mine.layers[0].items.find((i) => i.id === 'moss')![COL].y = 200; // dragged, and let go in this moment
			mine.layers[0].items.push(buildGridItem(CustomElement.CustomString, getNewElementPayload(), [], { x: 400, y: 100, w: 40, h: 20 }, 'round'));
			mine.layers[0].items = mine.layers[0].items.filter((i) => i.id !== 'kite');
			mine.active = false;
			for (let twice = 0; twice < 2; twice++) client.emit('SceneUpdate', id, LIVE, cloneDeep(mine), cloneDeep(had));
			expect(answers.filter((a) => a.refused)).toEqual([]);
			expect(await where()).toEqual(['moss@300,200 40x20 nova@0,100 40x20 round@400,100 40x20', expect.stringMatching(/^\S+@90,0 120x40$/)]);
			expect((await stored()).layers[0].items.find((i) => i.id === 'moss')!.data.string).toBe('Grand finals');
			expect((await stored()).active).toBe(false);
			// Something selected that is gone by now, moved all the same: nothing comes back.
			mine.layers[0].items.push({ ...cloneDeep(had.layers[0].items.find((i) => i.id === 'echo')!) });
			client.emit('SceneUpdate', id, LIVE, cloneDeep(mine), cloneDeep(had));
			expect((await where()).join()).not.toContain('echo');
			expect(messages.filter(([topic]) => topic === 'Notification')).toEqual([]);
		});

		it('moved to a new layer by hand while the AI works: one new layer, with that element', async () => {
			const { call, where, stored, client, id } = await at(['nova', 0, 0], ['kite', 100, 0]);
			const had = cloneDeep(await stored()), mine = cloneDeep(had), [nova, kite] = mine.layers[0].items;
			await call('move_overlay_element', { itemId: 'kite', position: { y: 50 } });
			mine.layers = [{ id: undefined, index: 0, items: [nova], preview: true }, { ...mine.layers[0], items: [kite] }];
			for (let twice = 0; twice < 2; twice++) client.emit('SceneUpdate', id, LIVE, cloneDeep(mine), cloneDeep(had));
			expect(await where()).toEqual(['nova@0,0 40x20', 'kite@100,50 40x20']);
		});

		it('the overlay gets another name while the AI works: its steps stay', async () => {
			const { call, where, overlays, client, id, stored } = await at(['nova', 0, 0]);
			const had = (await overlays.getOverlayById(id))!;
			await call('move_overlay_element', { itemId: 'nova', position: { y: 50 } });
			client.emit('OverlayUpdate', { ...cloneDeep(had), title: 'Finals' });
			await stored();
			expect([(await overlays.getOverlayById(id))!.title, await where()]).toEqual(['Finals', ['nova@0,50 40x20']]);
		});

		it('a layer that got another number in the same moment is still the one that was meant', async () => {
			const { call, client, id, stored } = await at(['nova', 0, 0]);
			await call('add_overlay_layer', { count: 1, titles: ['Timer', 'Plates'] });
			const names = async () => (await stored()).layers.map((l) => `${l.title ?? ''}:${l.items.length}`);
			const [, timer, plates] = (await stored()).layers;
			const text = { elementId: CustomElement.CustomString, position: { x: 200, y: 0, w: 40, h: 20 } };
			const [, one, many, name] = await Promise.all([
				call('add_overlay_layer', { count: 1, atIndex: 0, titles: ['New'] }),
				call('add_overlay_element', { ...text, layerIndex: 1 }),
				call('add_overlay_elements', { elements: [{ ...text, layerIndex: 2 }] }),
				call('rename_overlay_layer', { layerIndex: 1, note: 'The clock' }),
			]);
			expect(await names()).toEqual(['New:0', ':1', 'Timer:1', 'Plates:1']);
			expect([one.layer, one.moved, many.layer, name]).toEqual([2, undefined, 3, { ok: true, layerIndex: 2, title: 'Timer' }]);
			// Two at once at the back: each hears its own number.
			const [a, b] = await Promise.all([call('add_overlay_layer', { count: 1, titles: ['A'] }), call('add_overlay_layer', { count: 1, titles: ['B'] })]);
			expect(await names()).toEqual(['New:0', ':1', 'Timer:1', 'Plates:1', 'A:0', 'B:0']);
			expect([a.addedLayerIndexes, b.addedLayerIndexes]).toEqual([[4], [5]]);
			// The person's hand too: the layer menu and a paste.
			client.emit('OverlayCopy', id, LIVE, [(await stored()).layers[1].items[0].id], false);
			client.emit('LayerDuplicate', id, LIVE, 1, timer.id);
			client.emit('OverlayPaste', id, LIVE, 1, undefined, plates.id);
			client.emit('LayerMove', id, LIVE, (await stored()).id, 0, 1, plates.id);
			expect(await names()).toEqual(['New:0', ':1', 'Timer:1', 'Timer:1', 'A:0', 'Plates:2', 'B:0']);
		});

		it('added to a layer that goes in the same moment: an answer that says so, and nothing that is only said to be there', async () => {
			const { call, where } = await at(['nova', 0, 0]);
			await call('add_overlay_layer', { count: 1 });
			const [, added] = await Promise.all([call('tidy_overlay_layers', {}), call('add_overlay_element', { elementId: CustomElement.CustomString, layerIndex: 1, position: { x: 200, y: 0, w: 40, h: 20 } })].map((step) => step.catch((e: Error) => ({ refused: e.message }))));
			expect(added).toEqual({ refused: expect.stringContaining('That layer went away') });
			expect(await where()).toEqual(['nova@0,0 40x20']);
			// No layer named: on top, whichever layer that is by then.
			await call('add_overlay_layer', { count: 1, atIndex: 0 });
			const [, , one, many] = await Promise.all([call('tidy_overlay_layers', {}), call('delete_overlay_element', { itemId: 'nothing' }), call('add_overlay_element', { elementId: CustomElement.CustomString, position: { x: 200, y: 0, w: 40, h: 20 } }), call('add_overlay_elements', { elements: [{ elementId: CustomElement.CustomString, position: { x: 300, y: 0, w: 40, h: 20 } }] })].map((step) => step.catch((e: Error) => ({ refused: e.message }))));
			expect([one.refused, many.refused, await where()]).toEqual([undefined, undefined, [expect.stringMatching(/^(\S+ 40x20 ?){3}$/)]]);
			// A new layer above one that goes: at its number, not at the back.
			await call('add_overlay_layer', { count: 1, atIndex: 0 });
			const [, top] = await Promise.all([call('tidy_overlay_layers', {}), call('add_overlay_layer', { count: 1, atIndex: 0, titles: ['Top'] })]);
			expect(top.addedLayerIndexes).toEqual([0]);
			await call('tidy_overlay_layers', { named: true });
			const [, changed] = await Promise.all([call('delete_overlay_element', { itemId: 'nova' }), call('update_overlay_element', { itemId: 'nova', payload: { string: 'x' } })].map((step) => step.catch((e: Error) => ({ refused: e.message }))));
			expect(changed).toEqual({ refused: expect.stringContaining('read the scene again') });
		});

		it('one Undo of the AI is its whole last step: what it deleted is back, not only its empty layer', async () => {
			const { call, where } = await at(['nova', 0, 0], ['kite', 100, 0]);
			await call('add_overlay_element', { elementId: CustomElement.CustomBox, layerIndex: 0, position: { x: 0, y: 0, w: 200, h: 40 } });
			const before = await where(), box = before[1].split('@')[0];
			expect(before).toHaveLength(2);
			await call('delete_overlay_element', { itemId: box });
			expect(await where()).toHaveLength(1);
			await call('undo_overlay_change', {});
			expect(await where()).toEqual(before);
			await call('undo_overlay_change', { redo: true });
			expect(await where()).toHaveLength(1);
			await call('undo_overlay_change', { count: 2 });
			expect(await where()).toEqual(['kite@100,0 40x20 nova@0,0 40x20']); // and no empty layer stays of the plate
		});

		it('deleted, brought back and copied at the same time as it changes: nothing is lost', async () => {
			const { call, where, overlays, id, stored } = await at(['nova', 0, 0]);
			const [, , copy] = await Promise.all([call('move_overlay_element', { itemId: 'nova', position: { y: 50 } }), call('delete_overlay', { userConfirmed: true }), call('duplicate_overlay', {}), call('move_overlay_element', { itemId: 'nova', position: { x: 70 } })]);
			await stored();
			expect((await overlays.getOverlayById(id))!.deletedAt).toBeTruthy();
			expect(await where()).toEqual(['nova@70,50 40x20']);
			expect((await overlays.getOverlayById(copy.overlayId))![LIVE].layers[0].items[0][COL].y).toBe(50);
		});
	});

	// Every move onto something was refused with "make a new layer": 8 of 24 steps failed, and every answer left more layers (user, 2026-12-29).
	it('a weak model\'s session of 20 moves, 8 onto other elements: nothing is refused, no extra layers stay, and it hears where things went', async () => {
		const { id, overlays, stored } = await froggi();
		mcpContext.overlayStore = overlays;
		mcpContext.overlayHistory = (overlays as any).history;
		const server = new McpServer({ name: 'test', version: '0' });
		registerOverlayWriteTools(server);
		registerOverlayReadTools(server);
		const call = (tool: string, args: object) => changeContext.run({ source: 'ai' }, async () => {
			const { content, isError } = await (server as any)._registeredTools[tool].handler({ overlayId: id, statsScene: LIVE, ...args }, {});
			if (isError) throw new Error(`${tool}: ${content[0].text}`);
			return JSON.parse(content[0].text);
		});
		const names = ['Nova', 'Kite', 'Score', 'Round', 'Echo', 'Moss'];
		const { addedItemIds: ids } = await call('add_overlay_elements', { elements: names.map((string, i) => ({ elementId: CustomElement.CustomString, payload: { string }, position: { x: (i % 3) * 120, y: i < 3 ? 20 : 120, w: 100, h: 24 }, layerIndex: 0 })) });
		expect((await stored()).layers).toHaveLength(1);
		let told = 0;
		for (let n = 0; n < 20; n++) {
			const onto = n % 5 < 2, other = ids[(n + 1) % 6];
			const box = (await stored()).layers.flatMap((l) => l.items).find((i) => i.id === other)![COL];
			const { moved, layer, grid } = await call('move_overlay_element', { itemId: ids[n % 6], position: onto ? { x: box.x + 5, y: box.y + 5 } : { x: (n % 4) * 125, y: 40 + n * 10 } });
			expect([typeof layer, !!grid]).toEqual(['number', true]);
			if (moved) told++;
		}
		expect(told).toBeGreaterThan(3);
		// At the end everything stands where it began: one layer is enough, and nobody had to tidy by hand but once.
		for (const [i, itemId] of ids.entries()) await call('move_overlay_element', { itemId, position: { x: (i % 3) * 120, y: i < 3 ? 20 : 120 } });
		expect((await stored()).layers.every((layer) => layer.items.length)).toBe(true);
		expect(await call('tidy_overlay_layers', {})).toMatchObject({ ok: true, layersNow: 1 });
		expect((await stored()).layers.map((l) => l.items.map((i) => i.id).sort())).toEqual([[...ids].sort()]);

		// A plate behind two of them, then the whole layer a little lower, in one call.
		expect(await call('add_overlay_element', { elementId: CustomElement.CustomBox, layerIndex: 0, position: { x: 0, y: 10, w: 340, h: 44 } })).toMatchObject({ layer: 1, moved: expect.stringContaining('Box went to layer 1, because it lies on ') });
		await call('rename_overlay_layer', { layerIndex: 1, title: 'Plates', note: 'The dark plate behind the names' });
		expect(await call('move_overlay_layer', { layerIndex: 0, by: { y: 3 } })).toMatchObject({ box: { x: 0, y: 23, w: 340, h: 124 } });
		// Like folders: first the list, then one of them.
		const { scenes } = await call('get_overlay', { statsScene: LIVE });
		expect(scenes[LIVE].layers).toEqual([{ layer: 0, elements: 6, holds: expect.stringContaining('Nova'), box: [0, 23, 340, 124] }, { layer: 1, name: 'Plates', note: 'The dark plate behind the names', elements: 1, holds: 'Box', box: [0, 10, 340, 44] }]);
		expect((await call('get_overlay', { layerIndex: 1 })).items).toHaveLength(1);
		// The note is part of the history, and it can be taken away.
		await overlays.undoRedo(id, LIVE, {}); await overlays.undoRedo(id, LIVE, {});
		expect((await stored()).layers.map((l) => l.note ?? null)).toEqual([null, 'The dark plate behind the names'].slice(0, (await stored()).layers.length));
		await call('rename_overlay_layer', { layerIndex: 1, note: '' });
		expect((await stored()).layers.map((l) => l.note ?? null)).toEqual([null, null]);
	});

	it('what the person drags while the AI works, from a page that has not heard of its steps yet: both count', async () => {
		const { id, client, overlays, stored, element, send, messages } = await froggi(), scene = await stored();
		scene.layers[0].items = [element('ea0000001', 0), element('eb0000001', 40), element('ec0000001', 80)];
		send(scene);
		mcpContext.overlayStore = overlays;
		const server = new McpServer({ name: 'test', version: '0' });
		registerOverlayWriteTools(server);
		const call = (tool: string, args: object) => (server as any)._registeredTools[tool].handler({ overlayId: id, statsScene: LIVE, layerIndex: 0, ...args }, {});
		const where = async () => (await stored()).layers.flatMap((layer) => layer.items.map((i) => `${i.id.slice(0, 2)}@${i[COL].x},${i[COL].y}`)).sort();
		const had = cloneDeep(await stored()), mine = cloneDeep(had); // what the editor shows
		const drag = (x: number) => {
			mine.layers[0].items.find((i) => i.id === 'ea0000001')![COL].x = x;
			client.emit('SceneUpdate', id, LIVE, cloneDeep(mine), cloneDeep(had), 'nr1');
		};
		// Let go before, between and after the AI's steps, none of which the page knows.
		const answers: Promise<{ isError?: boolean }>[] = [];
		for (let i = 0; i < 6; i++) {
			answers.push(call('add_overlay_element', { elementId: CustomElement.CustomImage, position: { x: 200 + i * 20, y: 100, w: 20, h: 20 } }));
			if (i % 2) await answers.at(-1); // saved already, the page just doesn't know
			drag(200 + i);
		}
		answers.push(call('move_overlay_element', { itemId: 'eb0000001', position: { y: 50 } }), call('delete_overlay_element', { itemId: 'ec0000001' }));
		drag(220);
		expect((await Promise.all(answers)).filter((a) => a.isError)).toEqual([]);
		const now = await where();
		expect(now.filter((at) => at.endsWith(',100')).map((at) => at.split('@')[1])).toEqual(expect.arrayContaining([200, 220, 240, 260, 280, 300].map((x) => `${x},100`)));
		expect(now.filter((at) => !at.endsWith(',100'))).toEqual(['ea@220,0', 'eb@40,50']);
		expect(messages.filter(([topic, , , , , sent]) => topic === 'SceneUpdate' && sent === 'nr1')).toHaveLength(7); // the page hears which change of its own is in there
		// The overlay gets another name from a page that is behind: the scenes stay.
		client.emit('OverlayUpdate', { ...(await overlays.getOverlayById(id))!, title: 'Finals', [LIVE]: had });
		expect(await where()).toEqual(now);
		expect((await overlays.getOverlayById(id))!.title).toBe('Finals');
	});

	it('an element moved onto another goes to a free layer, the other stays; undo is one step', async () => {
		const { stored, element, send, messages } = await froggi();
		const scene = await stored();
		scene.layers[0].items = [element('ea0000001', 0), element('eb0000001', 40)];
		send(scene);
		scene.layers[0].items[1][COL].x = 10;
		send(scene);
		expect((await stored()).layers.slice(0, 2).map((layer) => layer.items.map((i) => [i.id, i[COL].x]))).toEqual([[['eb0000001', 10]], [['ea0000001', 0]]]);
		expect(messages.filter(([topic]) => topic === 'Notification')).toEqual([]);
	});

	it('several are duplicated as they stand to each other and to their layers, in one step', async () => {
		const { id, client, stored, element, send } = await froggi();
		const scene = await stored(), at = (name: string, x: number, y: number, size = {}) => { const item = element(name, x); Object.assign(item[COL], { y, ...size }); return item; };
		scene.layers = [{ ...scene.layers[0], id: undefined, items: [at('eabove001', 110, 60)] }, { ...scene.layers[0], index: 1, items: [at('eone00001', 100, 50, { w: 40, h: 40 }), at('etwo00001', 160, 70), at('eother001', 0, 0, { w: 512, h: 40 })] }] as never;
		send(scene);
		const before = await stored(), ids = ['eabove001', 'eone00001', 'etwo00001'], known = new Set(before.layers.flatMap((layer) => layer.items.map((item) => item.id)));
		client.emit('SceneItemDuplicate', id, LIVE, ids);
		const copies = (await stored()).layers.map((layer) => layer.items.filter((item) => !known.has(item.id)).map(({ [COL]: { x, y, w, h } }) => [x, y, w, h]));
		expect(copies).toEqual([[[10, 50, 20, 20]], [[0, 40, 40, 40], [60, 60, 20, 20]]]);
		client.emit('OverlayUndo', id, LIVE);
		expect((await stored()).layers.map((layer) => layer.items.map((item) => item.id))).toEqual(before.layers.map((layer) => layer.items.map((item) => item.id)));
	});

	it('seventy dragged onto seventy others go on a layer above, all of them', async () => {
		const { stored, element, send, messages } = await froggi();
		const scene = await stored(), at = (name: string, i: number, y: number) => { const item = element(name + i, (i % 10) * 20); Object.assign(item[COL], { y: y + Math.floor(i / 10) * 10, w: 16, h: 8 }); return item; };
		scene.layers[0].items = [...Array.from({ length: 70 }, (_, i) => at('elow', i, 0)), ...Array.from({ length: 70 }, (_, i) => at('emoved', i, 100))];
		send(scene);
		const now = await stored();
		now.layers[0].items.forEach((item) => { if (item.id.startsWith('emoved')) item[COL].y -= 100; });
		send(now);
		expect([(await stored()).layers.map((layer) => layer.items.length), messages.filter(([topic]) => topic === 'Notification')]).toEqual([[70, 70], []]);
	});

	it('no room for them all: the copies lie a little beside, on a layer above with the same name, also in the corner', async () => {
		const { id, client, stored, element, send } = await froggi();
		const scene = await stored(), all = element('ewide0001', 12), corner = element('ecorner01', 492);
		Object.assign(all[COL], { y: 8, w: 480, h: 200 });
		Object.assign(corner[COL], { y: 268 });
		const folder = { title: 'Names', note: 'Who plays' };
		Object.assign(scene.layers[0], folder, { items: [all, corner] });
		send(scene);
		client.emit('SceneItemDuplicate', id, LIVE, ['ewide0001', 'ecorner01']);
		const after = await stored();
		expect(after.layers.map((layer) => layer.items.map(({ [COL]: { x, y } }) => [x, y]))).toEqual([[[4, 0], [484, 260]], [[12, 8], [492, 268]]]);
		expect(after.layers).toMatchObject([folder, folder]);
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
		client.emit('SceneItemDuplicate', id, LIVE, [from.id]);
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

describe('cut, copy and paste', () => {
	const ids = (scene: Scene) => scene.layers.map((layer) => layer.items.map((i) => i.id));
	const spots = (scene: Scene) => scene.layers.map((layer) => layer.items.map((i) => i[COL].x));

	it('into the same scene: the same spot on a free layer, the order stays, one Undo takes all away', async () => {
		const { id, client, stored, element, send } = await froggi(), scene = await stored();
		client.emit('LayerNew', id, LIVE, scene.id, 1);
		const two = await stored();
		two.layers[0].items = [element('eabove001', 0), element('ealone001', 100)];
		two.layers[1].items = [element('ebelow001', 0)];
		send(two);
		client.emit('OverlayCopy', id, LIVE, ['eabove001', 'ebelow001', 'ealone001'], false);
		client.emit('OverlayPaste', id, LIVE, 1);
		const after = await stored();
		expect(spots(after)).toEqual([[0, 100], [0], [0], [0, 100]]);
		expect(new Set(ids(after).flat()).size).toBe(6);
		expect([ids(after)[0], ids(after)[3][0]]).toEqual([['eabove001', 'ealone001'], 'ebelow001']);
		client.emit('OverlayUndo', id, LIVE);
		expect(ids(await stored())).toEqual([['eabove001', 'ealone001'], ['ebelow001']]);
		client.emit('OverlayRedo', id, LIVE);
		expect(spots(await stored())).toEqual(spots(after));
	});

	it('what was cut comes back as itself, and a second time as a copy', async () => {
		const { id, client, stored, element, send } = await froggi(), scene = await stored();
		scene.layers[0].items = [element('ewatched1', 0), element('ewatcher1', 50), element('estays001', 100)];
		scene.layers[0].items[1].data.animationTrigger.elementTriggers = [{ source: 'ewatched1', when: 'change' }];
		send(scene);
		client.emit('OverlayCopy', id, LIVE, ['ewatched1', 'ewatcher1'], true);
		expect(ids(await stored())).toEqual([['estays001']]);
		client.emit('OverlayPaste', id, LIVE, 0);
		expect(ids(await stored())).toEqual([['estays001', 'ewatched1', 'ewatcher1']]);
		client.emit('OverlayPaste', id, LIVE, 0);
		const again = (await stored()).layers[0].items;
		expect(again.map((i) => i[COL].x)).toEqual([0, 50]);
		expect(again.map((i) => i.id)).not.toContain('ewatched1');
		// The copy watches the copy.
		expect(again[1].data.animationTrigger.elementTriggers).toEqual([{ source: again[0].id, when: 'change' }]);
	});

	it('into another overlay its files come along, also when the first one is gone and after a restart', async () => {
		const { id, overlays, client, messages, stored, element, send, file, appDir } = await froggi(), scene = await stored();
		file('elogo-0001-Logo.png');
		file('shared.png');
		scene.layers[0].items = [element('elogo0001', 0), element('eplain001', 50)];
		scene.layers[0].items[0].data.image.name = 'elogo-0001-Logo.png';
		scene.layers[0].items[1].data.image.name = 'shared.png';
		send(scene);
		client.emit('OverlayCopy', id, LIVE, ['elogo0001', 'eplain001'], false);
		await stored();
		expect(messages.filter(([topic]) => topic === 'OverlayClips').pop()![1]).toMatchObject([{ name: 'Image and 1 more', cut: false }]);
		const other = await overlays.createOverlay({ width: 4, height: 3 }, 'Other');
		const taken = path.join(appDir, 'public', 'custom', other, 'image');
		fs.mkdirSync(taken, { recursive: true });
		fs.writeFileSync(path.join(taken, 'shared.png'), 'another picture');
		fs.rmSync(path.join(appDir, 'public', 'custom', id), { recursive: true });
		overlays.clips = JSON.parse(fs.readFileSync(path.join(appDir, 'overlay-clips.json'), 'utf8'));
		client.emit('OverlayPaste', other, LiveStatsScene.InGame, 0);
		await stored();
		const [logo, plain] = (await overlays.getOverlayById(other))![LiveStatsScene.InGame].layers[0].items;
		expect(logo.data.image.name).toBe(`${kebabCase(logo.id)}-Logo.png`);
		expect(plain.data.image.name).toMatch(/^shared-e\w+\.png$/);
		const read = (name: string) => fs.readFileSync(path.join(taken, name), 'utf8');
		expect([read(logo.data.image.name!), read(plain.data.image.name!), read('shared.png')]).toEqual(['file elogo-0001-Logo.png', 'file shared.png', 'another picture']);
	});

	it('an old overlay with elements on top of each other and a file that is gone: nothing is lost on the way', async () => {
		const { id, client, overlays, stored, element } = await froggi(), scene = await stored();
		const old = ['0b9c1f2e-77aa-4c55-9d1e-000000000001', '0b9c1f2e-77aa-4c55-9d1e-000000000002', 'estays001'].map((name, i) => element(name, [0, 5, 100][i]));
		old[0].data.image.name = `${old[0].id}-Gone.png`;
		scene.layers[0].items = old;
		await (overlays as any).sqliteOverlay.addOrUpdateScene(scene); // past the rule of today
		client.emit('OverlayCopy', id, LIVE, old.slice(0, 2).map((i) => i.id), true);
		expect(ids(await stored())).toEqual([['estays001']]);
		client.emit('OverlayPaste', id, LIVE, 99);
		const after = await stored();
		expect(ids(after).flat().sort()).toEqual(old.map((i) => i.id).sort());
		expect(after.layers.flatMap((layer) => layer.items).find((i) => i.id === old[0].id)).toEqual(JSON.parse(JSON.stringify(old[0])));
		for (let i = 0; i < 2; i++) client.emit('OverlayUndo', id, LIVE);
		expect(ids(await stored())).toEqual([old.map((i) => i.id)]);
	});

	it('keeps the last ten, the same one once, and no files of older ones', async () => {
		const { id, overlays, client, stored, element, send, file, appDir } = await froggi(), scene = await stored();
		file('a.png');
		scene.layers[0].items = Array.from({ length: 12 }, (_, i) => element(`eitem${String(i).padStart(4, '0')}`, i * 20));
		for (const item of scene.layers[0].items) item.data.image.name = 'a.png';
		send(scene);
		for (const at of [0, ...Array.from({ length: 12 }, (_, i) => i), 11]) client.emit('OverlayCopy', id, LIVE, [`eitem${String(at).padStart(4, '0')}`], false);
		client.emit('OverlayCopy', id, LIVE, ['nobody'], false);
		await stored();
		expect(overlays.clips.map((clip) => clip.layers[0][0].id)).toEqual(Array.from({ length: 10 }, (_, i) => `eitem${String(11 - i).padStart(4, '0')}`));
		expect(fs.readdirSync(path.join(appDir, 'public', 'custom')).filter((name) => name.startsWith('clip-')).sort()).toEqual(overlays.clips.map((clip) => `clip-${clip.id}`).sort());
		client.emit('OverlayPaste', id, LIVE, 0, overlays.clips[9].id);
		expect((await stored()).layers[0].items[0][COL].x).toBe(40);
	});

	it('the AI copies and moves with one tool, and pastes what the person copied', async () => {
		const { id, overlays, client, stored, element, send } = await froggi(), scene = await stored();
		scene.layers[0].items = [element('elogo0001', 0), element('eother001', 50)];
		send(scene);
		client.emit('OverlayCopy', id, LIVE, ['eother001'], false);
		await stored();
		mcpContext.overlayStore = overlays;
		const server = new McpServer({ name: 'test', version: '0' });
		registerOverlayCopyTools(server);
		const call = async (args: object) => {
			const { content, isError } = await (server as any)._registeredTools.copy_overlay_elements.handler({ overlayId: id, statsScene: LIVE, ...args }, {});
			return isError ? content[0].text : JSON.parse(content[0].text);
		};
		const { clips } = await call({});
		expect(clips).toEqual([{ clipId: overlays.clips[0].id, name: 'Image', elements: 1 }]);
		// To another scene, moved: the same element there, gone here.
		expect(await call({ itemIds: ['elogo0001'], toScene: LiveStatsScene.InGame, move: true })).toEqual({ ok: true, elements: [{ itemId: 'elogo0001', element: 'Image' }], layer: 0, grid: 'in line, nothing is off' });
		expect(ids(await stored()).flat()).toEqual(['eother001']);
		expect(ids((await overlays.getOverlayById(id))![LiveStatsScene.InGame]).flat()).toEqual(['elogo0001']);
		expect(await call({ clipId: clips[0].clipId })).toMatchObject({ ok: true, elements: [{ copyOf: 'eother001' }], layer: 0, moved: expect.stringContaining('because it lies on Image') });
		expect(spots(await stored())).toEqual([[50], [50]]);
		expect(overlays.clips).toHaveLength(1);
		expect(await call({ itemIds: ['elogo0001'] })).toMatch(/No element "elogo0001"/);
		expect(await call({ itemIds: ['eother001'], toLayerIndex: 9 })).toMatch(/No layer at index 9/);
		expect(await call({ itemIds: ['eother001'], toOverlayId: 'nobody' })).toMatch(/No scene/);
		expect(await call({ clipId: 'nobody' })).toMatch(/No clip/);
		const [demo] = Object.values(await overlays.getOverlays()).filter((overlay) => overlay.isDemo);
		if (demo) expect(await call({ itemIds: ['eother001'], toOverlayId: demo.id })).toMatch(/comes with Froggi/);
	});

	/** The tools of an AI, all at the same time if need be. */
	const tools = (overlays: ElectronOverlayStore, id: string) => {
		mcpContext.overlayStore = overlays;
		const server = new McpServer({ name: 'test', version: '0' });
		for (const register of [registerOverlayCopyTools, registerOverlayWriteTools, registerOverlayHistoryWriteTools]) register(server);
		return (tool: string, args: object) => changeContext.run({ source: 'ai' }, async () => {
			const { content, isError } = await (server as any)._registeredTools[tool].handler({ overlayId: id, statsScene: LIVE, ...args }, {});
			if (isError) throw new Error(`${tool}: ${content[0].text}`);
			return JSON.parse(content[0].text);
		});
	};

	it('the AI copies, makes a list longer, duplicates a layer and undoes at the same time as it moves: every step counts', async () => {
		const { id, overlays, stored, element, send } = await froggi(), scene = await stored(), call = tools(overlays, id);
		const line = buildGridItem(CustomElement.TournamentStandingsName, { ...getNewElementPayload(), row: 1 }, [], { x: 300, y: 40, w: 100, h: 20 }, 'ename0001');
		scene.layers = [{ ...scene.layers[0], items: [element('elogo0001', 0), element('eother001', 50), line] }];
		send(scene);
		await stored();
		await Promise.all([
			call('move_overlay_element', { itemId: 'eother001', position: { y: 100 } }),
			call('copy_overlay_elements', { itemIds: ['elogo0001'] }),
			call('set_overlay_rows', { rows: 4 }),
			call('duplicate_overlay_layer', { layerIndex: 0 }),
			call('move_overlay_element', { itemId: 'elogo0001', position: { y: 200 } }),
		]);
		const items = (await stored()).layers.flatMap((layer) => layer.items), kind = (elementId: number) => items.filter((i) => i.elementId === elementId).length;
		expect([kind(CustomElement.CustomImage), kind(CustomElement.TournamentStandingsName)]).toEqual([5, 8]); // the two, the copy, and the two once more
		expect(items.filter((i) => i.id === 'eother001' || i.id === 'elogo0001').map((i) => [i.id, i[COL].y]).sort()).toEqual([['elogo0001', 200], ['eother001', 100]]);
		// Undo waits for the move before it, and the move after it reads what Undo left.
		await Promise.all([call('move_overlay_element', { itemId: 'eother001', position: { y: 150 } }), call('undo_overlay_change', {}), call('move_overlay_element', { itemId: 'elogo0001', position: { x: 10 } })]);
		const now = (await stored()).layers.flatMap((layer) => layer.items), at = (name: string) => now.find((i) => i.id === name)![COL];
		expect([at('eother001').y, at('elogo0001').x, at('elogo0001').y]).toEqual([100, 10, 200]);
	});

	it('the AI copies a plate and its text onto other things: the plate goes behind, and emptied layers go', async () => {
		const { id, overlays, stored, element, send } = await froggi(), scene = await stored(), call = tools(overlays, id);
		const big = (name: string) => buildGridItem(CustomElement.CustomBox, getNewElementPayload(), [], { x: 0, y: 0, w: 200, h: 60 }, name);
		scene.layers[0].items = [element('etext0001', 10)];
		scene.layers.push({ index: 1, items: [big('eplate001')], id: undefined, preview: true });
		send(scene);
		await stored();
		const goal = (await overlays.getOverlayById(id))![LiveStatsScene.InGame];
		goal.layers[0].items = [element('ethere001', 100)];
		await overlays.setScene(id, LiveStatsScene.InGame, goal);
		const { elements, layers, moved } = await call('copy_overlay_elements', { itemIds: ['eplate001', 'etext0001'], toScene: LiveStatsScene.InGame, move: true });
		expect(elements.map((e: { itemId: string }) => e.itemId)).toEqual(['etext0001', 'eplate001']);
		expect([layers, moved]).toEqual([[0, 1], expect.stringContaining('Box went to layer 1, because it lies on Image')]);
		expect(ids((await overlays.getOverlayById(id))![LiveStatsScene.InGame])).toEqual([['ethere001', 'etext0001'], ['eplate001']]);
		expect(ids(await stored())).toEqual([[]]); // a scene keeps one
	});

	it('a whole layer brings its name and what it is for: pasted, duplicated, copied with the overlay and in the .froggi file', async () => {
		const { id, overlays, client, stored, element, send } = await froggi(), scene = await stored(), folder = { title: 'Timer', note: 'The clock over the game' };
		scene.layers[0] = { ...scene.layers[0], ...folder, items: [element('eclock001', 0), element('ebox00001', 50)] };
		send(scene);
		client.emit('OverlayCopy', id, LIVE, ['eclock001', 'ebox00001'], false);
		client.emit('OverlayPaste', id, LiveStatsScene.InGame, 0);
		client.emit('OverlayPaste', id, LiveStatsScene.InGame, 0);
		client.emit('OverlayCopy', id, LIVE, ['eclock001'], false); // not all of it
		client.emit('OverlayPaste', id, LiveStatsScene.PostGame, 0);
		client.emit('LayerDuplicate', id, LIVE, 0);
		await stored();
		const folders = (overlay: Overlay, live: LiveStatsScene) => overlay[live].layers.map(({ title, note }) => ({ title, note }));
		const overlay = (await overlays.getOverlayById(id))!;
		expect([LiveStatsScene.InGame, LIVE].map((live) => folders(overlay, live))).toEqual([[folder, folder], [folder, folder]]);
		expect(folders(overlay, LiveStatsScene.PostGame)).toEqual([{ title: null, note: null }]);
		client.emit('OverlayUndo', id, LiveStatsScene.InGame);
		client.emit('OverlayRedo', id, LiveStatsScene.InGame);
		await stored();
		const copy = (await overlays.copyOverlay(id))!, file = path.join(os.tmpdir(), `${id}.froggi`);
		expect(folders((await overlays.getOverlayById(copy))!, LiveStatsScene.InGame)).toEqual([folder, folder]);
		fs.writeFileSync(file, overlays.overlayFile(overlay));
		mockDialog.showOpenDialog.mockResolvedValue({ canceled: false, filePaths: [file] });
		const before = Object.keys(await overlays.getOverlays());
		await overlays.importOverlayFile();
		fs.rmSync(file);
		const [mine] = Object.keys(await overlays.getOverlays()).filter((o) => !before.includes(o));
		expect(folders((await overlays.getOverlayById(mine))!, LIVE)).toEqual([folder, folder]);
	});
});
