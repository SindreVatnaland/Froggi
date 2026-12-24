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
import { readFroggiZip } from '../../electron/utils/froggiFile';

const mockDialog = { showSaveDialog: jest.fn() };
jest.mock('electron', () => ({ dialog: { showSaveDialog: () => mockDialog.showSaveDialog() }, app: {}, BrowserWindow: class {} }));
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
	const settings = { getFroggiConfig: () => ({ version: '2.0.0' }), getDemosSyncedVersion: () => '2.0.0' } as never;
	const orm = new SqliteOrm(appDir, true, log);
	const overlays = new ElectronOverlayStore(
		appDir, {} as never, true, log, store, client as never, messageHandler, { packZipFiles: () => ({}) } as never, settings,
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
	return { id, overlays, client, messages, stored, element, send, file, files, appDir };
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
		Object.assign(from.data, { image: { ...from.data.image, name: `${kebab}.png` }, video: { source: 'file', file: `${kebab}-media.mp4` }, font: { family: from.id, src: `${kebab}.ttf` }, rpsIcons: { rock: `${kebab}-rock.png` } });
		[`${kebab}.png`, `${kebab}-media.mp4`, `${kebab}-rock.png`].forEach((name) => file(name));
		scene.layers[0].items = [from];
		send(scene);
		client.emit('SceneItemDuplicate', id, LIVE, 0, from.id);
		const copy = (await stored()).layers[0].items.find((i) => i.id !== from.id)!, own = kebabCase(copy.id);
		expect(copy.data).toMatchObject({ image: { name: `${own}.png` }, video: { file: `${own}-media.mp4` }, font: { family: copy.id, src: `${own}.ttf` }, rpsIcons: { rock: `${own}-rock.png` } });
		expect(files()).toEqual([`${kebab}.png`, `${kebab}-media.mp4`, `${kebab}-rock.png`, `${own}.png`, `${own}-media.mp4`, `${own}-rock.png`].sort());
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
});
