import 'reflect-metadata';
import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import type { Flow, FlowAction, FlowNode } from '../../frontend/src/lib/models/types/flow';
import { HIGHLIGHTS_FLOW, HIGHLIGHTS_WITH_CLIPS } from '../../frontend/src/lib/content/highlightsFlow';
import { fingerprint, isAsShipped } from '../../electron/utils/shippedHighlights';

const mockStored: Record<string, unknown> = {};
jest.mock('electron', () => ({ app: { getPath: () => '', getVersion: () => '1.0.0' }, dialog: {} }));
jest.mock('electron-store', () => class {
	get = (key: string) => key.split('.').reduce<any>((at, part) => at?.[part], mockStored);
	set = (key: string, value: unknown) => {
		const parts = key.split('.'), last = parts.pop()!;
		parts.reduce<any>((at, part) => (at[part] ??= {}), mockStored)[last] = value;
	};
	delete = () => {};
});
/* eslint-disable @typescript-eslint/no-require-imports */
const { FlowService } = require('../../electron/services/flowService') as typeof import('../../electron/services/flowService');
const { ElectronHighlightStore } = require('../../electron/services/store/storeHighlights') as typeof import('../../electron/services/store/storeHighlights');
const none: any = new Proxy({}, { get: (_, key) => (key === 'then' ? undefined : key === 'scope' ? () => none : () => undefined) });

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'froggi-media-list-'));
afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));
/** An MP4 whose index says how long it is. */
const video = (name: string, seconds = 30) => {
	const box = (type: string, body: Buffer) => {
		const out = Buffer.concat([Buffer.alloc(4), Buffer.from(type, 'latin1'), body]);
		out.writeUInt32BE(out.length, 0);
		return out;
	};
	const mvhd = Buffer.alloc(100);
	mvhd.writeUInt32BE(1000, 12);
	mvhd.writeUInt32BE(seconds * 1000, 16);
	const file = path.join(dir, name);
	fs.writeFileSync(file, Buffer.concat([box('ftyp', Buffer.from('qt  ')), box('mdat', Buffer.alloc(64)), box('moov', box('mvhd', mvhd))]));
	return file;
};
const froggi = (...flows: Flow[]) => {
	const store = new ElectronHighlightStore(none, none, undefined, dir);
	const service = new FlowService(none, none, none, none, { initializing: new Promise(() => undefined) } as never, none, none, none, none, none, none, none, none, none, store, none, { usedNames: [], list: () => [] } as never, none, none);
	service['flows'] = flows;
	const run = (flow: Flow, action: object, tokens = {}) => service['runAction'](flow, action as FlowAction, { type: 'gameEnd', tokens } as never);
	return { store, service, run };
};
const settled = () => new Promise((done) => setTimeout(done, 20));

describe('"Set media" with a whole list', () => {
	const add = (key: string, file: string, more: Record<string, string> = {}) => ({ type: 'list', op: 'add', key, fields: Object.entries({ file, ...more }).map(([name, value]) => ({ name, value })) });
	const card = (id: string, data: object) => ({ id, kind: 'action', position: { x: 0, y: 0 }, data }) as unknown as FlowNode;
	const flow: Flow = { id: 'f', name: 'Clips', enabled: true, nodes: [card('a', add('clips, all', '')), card('c', { type: 'calculate', key: 'clip', formula: '1' })], edges: [] };
	const show = (key: string, more = {}) => ({ type: 'setHighlightVideo', key, path: '{{clips}}', ...more });

	it('plays its items in order, each from its start to its end; what can\'t play is left out', async () => {
		const { store } = froggi();
		const [a, b, image] = [video('a.mp4', 12), video('b.mp4'), path.join(dir, 'pic.png')];
		fs.writeFileSync(image, 'x');
		const reel = await store.setMediaList('game', [{ file: store.register(a) }, { file: b, start: 2, end: '9.5' }, { file: path.join(dir, 'gone.mp4') }, { file: image, end: 3 }, { score: 4 }, { file: 'https://example.com/c.mp4', start: '', end: 4 }, { file: 'https://example.com/d.mp4' }]);
		// The length of every one is known: a player can't start before it is.
		expect(reel).toMatchObject({ key: 'game', kind: 'video', startedAt: null, clips: [{ start: 0, end: 12 }, { start: 2, end: 9.5 }, { url: 'https://example.com/c.mp4', start: 0, end: 4 }] });
		expect(store.current().game).toBe(reel);
	});

	it('an empty list shows nothing, and one without anything to play says why', async () => {
		const { store } = froggi();
		await store.setMediaList('game', [{ file: video('a.mp4') }]);
		expect(await store.setMediaList('game', [])).toBeNull();
		expect(store.current()).toEqual({});
		await expect(store.setMediaList('game', [{ replay: 'x' }])).rejects.toThrow('The items of this list have no "file"');
		await expect(store.setMediaList('game', [{ file: path.join(dir, 'gone.mp4') }])).rejects.toThrow('No file "gone.mp4" at that place');
		await expect(store.setMediaList('game', [{ file: 'https://example.com/d.mp4' }])).rejects.toThrow('Give the items an "end"');
	});

	it('one that grows keeps its videos and plays on where it is; any other change starts over', async () => {
		const { store } = froggi();
		const [a, b, c] = ['a', 'b', 'c'].map((name) => ({ file: video(`${name}.mp4`, 10) }));
		const first = (await store.setMediaList('game', [a, b]))!;
		store.started('game', first.id);
		jest.spyOn(Date, 'now').mockReturnValue(store.current().game.startedAt! + 33_000); // the second round, 13 s in: 3 s into b
		const longer = (await store.setMediaList('game', [a, b, c]))!;
		expect([longer.id, longer.clips.length, Date.now() - longer.startedAt!]).toEqual([first.id, 3, 13_000]);
		expect(await store.setMediaList('game', [a, b, c])).toBe(longer);
		jest.restoreAllMocks();
		expect((await store.setMediaList('game', [b, a, c]))!.id).not.toBe(first.id);
	});

	it('the last change counts, also when an earlier one takes longer', async () => {
		const { store } = froggi();
		const files = [video('a.mp4'), video('b.mp4')];
		const slow = store.setMediaList('game', files.map((file) => ({ file })));
		await store.setMedia('game', '');
		await slow;
		expect(store.current()).toEqual({});
	});

	it('several names show the same, and follow the list until something else is put on them', async () => {
		const { store, run } = froggi(flow);
		const clips = () => Object.fromEntries(Object.entries(store.current()).filter(([key]) => !key.includes(',')).map(([key, reel]) => [key, reel.clips.length]));
		await run(flow, add('clips, all', video('a.mp4')));
		expect(await run(flow, show('game, set'))).toBe('Media "game, set": 1 clip of clips');
		const { id } = store.current().game;
		await run(flow, add('clips', video('late.mp4'), { start: '1', end: '4' }));
		await settled();
		expect([clips(), store.current().game.id]).toEqual([{ game: 2, set: 2 }, id]);
		await run(flow, { type: 'setHighlightVideo', key: 'set', path: video('one.mp4') });
		await run(flow, add('all, clips', video('later.mp4')));
		await settled();
		expect(clips()).toEqual({ game: 3, set: 1 });
		await run(flow, { type: 'clearValues', keys: 'clips' });
		await settled();
		expect(clips()).toEqual({ set: 1 });
		expect(await run(flow, show('game, set'))).toBe('Media "game, set": nothing to play in clips');
		expect(clips()).toEqual({});
		await run(flow, { type: 'setHighlightVideo', key: 'game, set', path: '' });
		await run(flow, add('clips', video('a.mp4')));
		await settled();
		expect(store.current()).toEqual({});
	});

	it('several names are empty together when nothing in the list can play', async () => {
		const { store, run } = froggi(flow);
		await run(flow, { type: 'setHighlightVideo', key: 'game, set', path: video('one.mp4') });
		await run(flow, add('clips', path.join(dir, 'gone.mp4')));
		await expect(run(flow, show('game, set'))).rejects.toThrow('No file "gone.mp4" at that place');
		expect(store.current()).toEqual({});
		await run(flow, add('clips', video('late.mp4')));
		await settled();
		expect(Object.keys(store.current())).toEqual(expect.arrayContaining(['game', 'set']));
	});

	it('a file that can\'t be shown leaves the list there, and the element goes on following it', async () => {
		const { store, run } = froggi(flow);
		await run(flow, add('clips', video('a.mp4')));
		await run(flow, show('game'));
		await expect(run(flow, { type: 'setHighlightVideo', key: 'game', path: path.join(dir, 'gone.mp4') })).rejects.toThrow('No file "gone.mp4"');
		await run(flow, { type: 'clearValues', keys: 'clips' });
		await settled();
		expect(store.current()).toEqual({});
	});

	it('plays a file whose id looks like a number', async () => {
		const { store, run } = froggi(flow), idOf = (name: string) => crypto.createHash('sha1').update(path.join(dir, name)).digest('hex').slice(0, 12);
		const [name] = Array.from({ length: 1e5 }, (_, i) => `${i}.mp4`).filter((n) => /^\d+e\d+$/.test(idOf(n)));
		await run(flow, { ...add('clips', '{{file}}') }, { file: store.register(video(name)) });
		await run(flow, show('game'));
		expect(store.current().game.clips).toEqual([{ url: `/media/${idOf(name)}`, start: 0, end: 30 }]);
	});

	it('one thing works as before, on a name with a comma in it too', async () => {
		const { store, run } = froggi(flow);
		const file = video('one.mp4');
		expect(await run(flow, { type: 'setHighlightVideo', key: 'Top, best', path: file, start: '2', end: '' })).toBe(`Media "Top, best": video ${file}`);
		expect(store.current()['Top, best'].clips).toEqual([{ url: `/media/${store.register(file)}`, start: 2, end: null }]);
		await run(flow, add('clips', file));
		expect(await run(flow, { type: 'setHighlightVideo', path: '{{clips[0].file}}' }, { 'clips.count': 1, 'clips.1.file': file })).toBe(`Media "game": video ${file}`);
	});

	it('a card from away shows only what Froggi and OBS made, in a list too', async () => {
		const { store, run } = froggi(flow), mine = video('mine.mp4'), made = video('made.mp4');
		store.made(made);
		await run(flow, add('clips', mine));
		await expect(run(flow, show('game', { onlyOwn: true }))).rejects.toThrow('This card shows only what Froggi or OBS made');
		await run(flow, add('clips', made));
		await settled();
		expect(store.current().game.clips.map((c) => c.url)).toEqual([`/media/${store.register(made)}`]);
	});
});

describe('one List card for several lists', () => {
	it('does the same to each: the item, the order, how many', async () => {
		const { service, run } = froggi(), lists = (flow: Flow) => service['values'].get(flow.id) as Record<string, { n: number; added: number }[]>;
		const flow: Flow = { id: 'f', name: 'x', enabled: true, nodes: [], edges: [] };
		for (const n of [1, 3, 2]) await run(flow, { type: 'list', op: 'add', key: 'a, b', fields: [{ name: 'n', value: String(n) }] });
		await run(flow, { type: 'list', op: 'add', key: 'b', fields: [{ name: 'n', value: '4' }] });
		expect(lists(flow).a).toEqual(lists(flow).b.slice(0, 3));
		expect(await run(flow, { type: 'list', op: 'sort', key: 'a, b', formula: '{{item.n}}', order: 'high' })).toBe('a has 3 items, b has 4 items');
		expect(await run(flow, { type: 'list', op: 'limit', key: 'a,b', count: '2' })).toBe('a has 2 items, b has 2 items');
		expect([lists(flow).a.map((i) => i.n), lists(flow).b.map((i) => i.n)]).toEqual([[3, 2], [4, 3]]);
	});
});

describe('the Highlights flow of an earlier Froggi', () => {
	const old = (change: (flow: Flow) => void = () => {}): Flow => {
		const flow = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'test/fixtures/highlights-beta105.json'), 'utf8')) as Flow;
		change(flow);
		return flow;
	};
	/** What Froggi has after its start: 36 = the new one, 51 = the one with OBS's clips, 88 = the one from before. */
	const afterStart = async (mine: Flow | undefined, had: string[] = ['highlightsFlowInstalledV6']) => {
		mockStored.migrations = Object.fromEntries(had.map((name) => [name, true]));
		const { service } = froggi(...(mine ? [mine] : []));
		service.saveFlow = (async (flow: Flow) => ((service['flows'] = [flow]), { ok: true, flow })) as never;
		for (let start = 0; start < 2; start++) await service['seedHighlightsFlow']();
		const [flow] = service.getFlows();
		return flow && [flow.nodes.filter((n) => n.kind !== 'note').length, flow.enabled];
	};
	const data = (flow: Flow, id: string) => flow.nodes.find((n) => n.id === id)!.data as unknown as Record<string, unknown>;

	it('a new version takes the place of one that is off and as it came', async () => {
		expect(await afterStart(old())).toEqual([36, true]);
		expect(await afterStart(old(({ nodes }) => nodes.reverse()))).toEqual([36, true]);
		expect(await afterStart(old((f) => Object.assign(data(f, 'wait-save'), { seconds: '1.5' })))).toEqual([36, true]); // the panel makes a text of a number
		expect(await afterStart(undefined, [])).toEqual([36, true]);
	});

	it('the one that had OBS\'s clips and was off becomes the one from the replays, on; one that was on keeps its clips', async () => {
		expect(await afterStart(HIGHLIGHTS_WITH_CLIPS, ['highlightsFlowInstalledV7'])).toEqual([36, true]);
		expect(await afterStart({ ...HIGHLIGHTS_WITH_CLIPS, enabled: true }, ['highlightsFlowInstalledV7'])).toEqual([51, true]);
		expect(JSON.stringify(HIGHLIGHTS_FLOW)).not.toMatch(/replayBuffer|"obs|setHighlightVideo|cleanUpClips/);
	});

	it('one that is on, was changed or was deleted stays as it is', async () => {
		expect(await afterStart(old((f) => (f.enabled = true)))).toEqual([88, true]);
		const changes: ((flow: Flow) => void)[] = [
			(f) => Object.assign(data(f, 'gate'), { right: '55' }),
			(f) => (f.nodes[5].position.x += 1),
			(f) => (f.name = 'My highlights'),
			(f) => f.edges.pop(),
			(f) => (f.nodes = f.nodes.filter((n) => n.id !== 'about')),
			(f) => (f.aiNote = 'They want longer clips'),
		];
		for (const change of changes) expect(await afterStart(old(change))).toEqual([88, false]);
		expect(await afterStart(undefined)).toBeUndefined();
	});

	it('the one Froggi has now is known too: the next version can take its place', () => {
		// Its cards changed? Add this fingerprint to SHIPPED in shippedHighlights.ts (keep the ones of releases) and give HIGHLIGHTS_FLOW_SEEDED a new number.
		expect([fingerprint(HIGHLIGHTS_FLOW), isAsShipped(HIGHLIGHTS_FLOW)]).toEqual([expect.any(String), true]);
	});

	it('comes once: who changes the new one keeps that', async () => {
		expect(await afterStart({ ...HIGHLIGHTS_FLOW, nodes: HIGHLIGHTS_FLOW.nodes.slice(0, 10), enabled: false }, ['highlightsFlowInstalledV8'])).toEqual([expect.any(Number), false]);
		expect((await afterStart({ ...HIGHLIGHTS_FLOW, nodes: [] }, ['highlightsFlowInstalledV8']))![0]).toBe(0);
	});
});
