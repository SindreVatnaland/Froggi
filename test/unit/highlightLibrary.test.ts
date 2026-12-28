import 'reflect-metadata';
import fs from 'fs';
import os from 'os';
import path from 'path';
import type { Flow, FlowAction, FlowNode } from '../../frontend/src/lib/models/types/flow';
import type { LibraryHighlight, LibraryQuery } from '../../frontend/src/lib/models/types/highlight';
import { DEMO_FLOWS } from '../../frontend/src/lib/content/demoFlows';
import { HIGHLIGHTS_WITH_CLIPS as HIGHLIGHTS_FLOW } from '../../frontend/src/lib/content/highlightsFlow';
import { HOST_DATA_TOPICS, isAllowed } from '../../frontend/src/lib/utils/authTopics';
import { keyOrigins, validateFlow } from '../../frontend/src/lib/utils/flowEngine';
import { replayItems } from '../../frontend/src/lib/utils/highlightReel';
import { best, BEST_OF, bestIn, LOOK_UPS, readyOf } from '../../frontend/src/lib/utils/lookUp';
import { mcpContext } from '../../electron/services/mcp/mcpContext';
import { openHistoryDb, openHistoryReader, runQuery } from '../../electron/services/history/historyDb';
import { HighlightLibrary } from '../../electron/services/highlightLibrary';

jest.mock('electron', () => ({ app: { getPath: () => '', getVersion: () => '1.0.0' }, dialog: {}, shell: { trashItem: (file: string) => mockTrash(file) } }));
jest.mock('electron-store', () => class { get = () => undefined; set = () => {}; delete = () => {}; });
/* eslint-disable @typescript-eslint/no-require-imports */
const { FlowService } = require('../../electron/services/flowService') as typeof import('../../electron/services/flowService');
const { ElectronHighlightStore } = require('../../electron/services/store/storeHighlights') as typeof import('../../electron/services/store/storeHighlights');
const none: any = new Proxy({}, { get: (_, key) => (key === 'then' ? undefined : key === 'scope' ? () => none : () => undefined) });

/** Stands in for the computer's trash. */
let trashed: string[] = [], trashWorks = true;
const mockTrash = async (file: string) => {
	if (!trashWorks || file !== path.resolve(file)) throw new Error('No trash here'); // Windows takes only its own way to write a path
	trashed.push(path.basename(file));
	fs.rmSync(file);
};

let dir: string, now: number;
beforeEach(() => {
	dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'froggi-library-')));
	[trashed, trashWorks, now] = [[], true, new Date().setHours(12, 0, 0, 0)];
	jest.spyOn(Date, 'now').mockImplementation(() => now);
});
afterEach(() => {
	jest.restoreAllMocks();
	fs.rmSync(dir, { recursive: true, force: true });
});
const DAY = 86_400_000;

const moment = (n: number, more: Partial<LibraryHighlight> = {}) => ({ at: new Date(now - n * 60_000).toISOString(), playerName: 'Nova', victimName: 'Kite', character: 'Fox', victimCharacter: 'Marth', stage: 'Battlefield', score: 40, ...more });
const ALL: LibraryQuery = { limit: 1000 };

describe('the library of highlights', () => {
	const open = () => new HighlightLibrary(path.join(dir, 'highlights.sqlite'));

	it('one moment is one row: its clip comes later, and neither that nor saving it again takes the star or the clip', () => {
		const library = open();
		library.save(moment(1, { score: 72, replay: 'abcdefabcdef', startFrame: 100, endFrame: 400 }));
		const [{ id }] = library.page(ALL).rows;
		library.star(id, true);
		library.save(moment(1, { score: null, file: '0123456789ab', start: 2, end: 9 }));
		library.save(moment(1, { score: 72, hits: 6 }));
		expect(library.page(ALL).rows).toEqual([expect.objectContaining({ id, starred: 1, score: 72, hits: 6, replay: 'abcdefabcdef', startFrame: 100, file: '0123456789ab', start: 2, end: 9 })]);
		library.save(moment(1, { file: 'ffffffffffff', start: null, end: null }));
		expect(library.page(ALL).rows[0]).toMatchObject({ file: 'ffffffffffff', start: null, end: null }); // another clip, from its beginning to its end
		library.remove(id);
		expect(library.page(ALL)).toMatchObject({ rows: [], total: 0, all: 0 });
	});

	it('finds what is asked for, the newest or the best first, in thousands of them', () => {
		const library = open();
		library['db'].exec('BEGIN');
		for (let n = 0; n < 5000; n++) library.save(moment(n, { score: (n * 37) % 101, character: n % 2 ? 'Fox' : 'Falco', victimCharacter: n % 3 ? 'Marth' : 'Peach', stage: n % 5 ? 'Battlefield' : 'Dream Land N64', didKill: n % 4 ? 0 : 1, isMe: n % 2 }));
		library['db'].exec('COMMIT');
		const since = performance.now(), page = library.page({ limit: 50 }), took = performance.now() - since;
		expect([page.rows.length, page.total, page.all]).toEqual([50, 5000, 5000]);
		expect(took).toBeLessThan(500); // some ms: a slow computer may take longer
		expect(page.rows[0].at > page.rows[49].at).toBe(true);
		expect(page.choices).toMatchObject({ character: ['Falco', 'Fox'], against: ['Marth', 'Peach'], stage: ['Battlefield', 'Dream Land N64'] });
		expect(library.page({ best: true, limit: 3 }).rows.map((h) => h.score)).toEqual([100, 100, 100]);
		const of = (query: LibraryQuery) => library.page({ ...ALL, ...query }).total;
		expect([of({ kos: true }), of({ mine: true }), of({ character: 'Falco' }), of({ character: 'Falco', against: 'Peach', stage: 'Dream Land N64', kos: true }), of({ starred: true })]).toEqual([1250, 2500, 2500, 84, 0]);
		const [day, before] = page.choices.day;
		expect(of({ day })).toBe(12 * 60 + 1); // since midnight here, not in Greenwich
		expect(new Date(`${day}T12:00`).getTime() - new Date(`${before}T12:00`).getTime()).toBeGreaterThan(DAY / 2);
		expect(of({ character: "' OR 1 = 1 --" })).toBe(0);
	});

	it('is still there when the history is made again, and lookups and the AI read both as one', () => {
		const file = path.join(dir, 'history.sqlite'), library = path.join(dir, 'highlights.sqlite');
		openHistoryDb(file).close();
		expect(() => openHistoryReader(file, library).close()).not.toThrow(); // nothing saved yet, and no such file
		open().save(moment(1, { score: 90, game: 'Game_1.slp' }));
		for (const end of ['', '-wal', '-shm']) fs.rmSync(file + end, { force: true });
		const db = openHistoryDb(file);
		db.prepare("INSERT INTO games (path, stage) VALUES ('Game_1.slp', 'Battlefield')").run();
		const reader = openHistoryReader(file, library);
		expect(runQuery(reader, 'SELECT playerName, score, g.stage AS stage FROM highlights h JOIN games g ON g.path = h.game', 10).rows).toEqual([{ playerName: 'Nova', score: 90, stage: 'Battlefield' }]);
		for (const sql of ['DELETE FROM highlights', "UPDATE highlights SET starred = 1", "ATTACH 'other.sqlite' AS other"]) expect(() => runQuery(reader, sql, 10)).toThrow();
		reader.close();
		// A library that is broken takes nothing else with it.
		fs.writeFileSync(path.join(dir, 'broken.sqlite'), 'no database '.repeat(500));
		const without = openHistoryReader(file, path.join(dir, 'broken.sqlite'));
		expect(runQuery(without, 'SELECT count(*) AS games FROM games', 10).rows).toEqual([{ games: 1 }]);
		without.close();
		db.close();
	});

	it('only the computer itself and a device with the host password see it', () => {
		const topics = ['HighlightsRequest', 'HighlightStar', 'HighlightRemove', 'HighlightShowFile'];
		expect(topics.map((topic) => isAllowed(topic, {}, false))).toEqual([false, false, false, false]);
		expect(topics.map((topic) => isAllowed(topic, {}, true))).toEqual([true, true, true, false]); // the last one opens a window on the computer
		expect(HOST_DATA_TOPICS).toEqual(expect.arrayContaining(['Highlights', 'HighlightsChanged']));
	});
});

const card = (id: string, data: object) => ({ id, kind: 'action', position: { x: 0, y: 0 }, data }) as unknown as FlowNode;
const flowOf = (id: string, ...cards: FlowNode[]): Flow => ({ id, name: id, enabled: true, nodes: cards, edges: [] });
const froggi = (...flows: Flow[]) => {
	const warned: string[] = [], log = { ...none, scope: () => log, info: () => {}, debug: () => {}, error: () => {}, warn: (text: string) => warned.push(text) } as never;
	const store = new ElectronHighlightStore(log, none, undefined, dir), library = store.library!;
	const service = new FlowService(log, none, none, none, { initializing: new Promise(() => undefined) } as never, none, none, none, none, none, none, none, none, none, store, none, { usedNames: [], list: () => [] } as never, none, none);
	service['flows'] = flows;
	/** `steps`: the flow runs. Without it is a "Test". */
	const run = (flow: Flow, action: object, tokens = {}, event = { steps: { count: 0 }, at: now }) => service['runAction'](flow, action as FlowAction, { type: 'gameEnd', tokens, ...event } as never);
	const playing = (replay: string) => jest.spyOn(store, 'liveReplayFile', 'get').mockReturnValue(replay);
	/** OBS wrote this `before` ms ago, in `folder` of the one it records into; a card of `flow` asked for it, or nobody. */
	const clip = (name: string, before: number, flow: string | null = 'f', folder = '') => {
		const file = path.join(dir, 'videos', folder, name), today = now;
		fs.mkdirSync(path.dirname(file), { recursive: true });
		fs.writeFileSync(file, 'x');
		now = today - before;
		fs.utimesSync(file, now / 1000, now / 1000);
		store.saved(file);
		store.savedIn(file, path.join(dir, 'videos'));
		const id = store.register(file);
		if (flow) library.askedBy(id, flow);
		now = today;
		return { file, id, there: () => fs.existsSync(file) };
	};
	return { store, library, service, run, clip, playing, warned };
};

describe('the card "Save highlight"', () => {
	const punish = { player: 2, playerName: 'Nova', character: 'Fox', isCurrentPlayer: true, victim: 1, victimName: 'Kite', victimCharacter: 'Marth', damage: 62.5, hits: 7, didKill: true, winChanceSwing: 18, moves: 'Up throw, Up air', startTime: 1_750_000_000_000, startFrame: 900, endFrame: 1200, total: 71.234567, 'state.stage.name': 'Battlefield', 'state.players.2.connectCode': 'NOVA#1' };

	it('keeps the moment, and its clip when there is one', async () => {
		const { run, library, playing, clip } = froggi(), flow = flowOf('f'), replay = 'abcdefabcdef';
		playing(replay);
		await run(flow, { type: 'saveHighlight', score: '{{total}}', from: '{{startFrame}} - 150', to: '{{endFrame}} + 60' }, punish);
		const { id } = clip('Replay 1.mp4', 0);
		expect(await run(flow, { type: 'saveHighlight', file: '{{file}}', start: '{{from}}', end: '10' }, { ...punish, file: id, from: 2.5 })).toBe('Saved to the highlights, with its clip');
		expect(library.page(ALL).rows).toEqual([expect.objectContaining({
			at: new Date(1_750_000_000_000).toISOString(), playerName: 'Nova', playerCode: 'NOVA#1', character: 'Fox', isMe: 1, victimName: 'Kite', victimCharacter: 'Marth', stage: 'Battlefield',
			damage: 62.5, hits: 7, didKill: 1, winChanceSwing: 18, moves: 'Up throw, Up air', score: 71.235, replay, startFrame: 750, endFrame: 1260, file: id, start: 2.5, end: 10,
		})]);
	});

	it('keeps who and where when its clip comes after the next game began', async () => {
		const { run, library, playing, clip } = froggi(), flow = flowOf('f'), { id } = clip('a.mp4', 0);
		playing('abcdefabcdef');
		await run(flow, { type: 'saveHighlight', from: 0, to: 300 }, punish); // from the first moment on
		playing('ffffffffffff');
		await run(flow, { type: 'saveHighlight', file: '{{file}}', from: 0, to: 300 }, { ...punish, file: id, 'state.stage.name': 'Dream Land N64', 'state.players.1.connectCode': 'ECHO#3', 'state.players.2.connectCode': 'MOSS#4' });
		expect(library.page(ALL).rows).toEqual([expect.objectContaining({ stage: 'Battlefield', playerCode: 'NOVA#1', replay: 'abcdefabcdef', startFrame: 0, file: id })]);
	});

	it('in the shipped flow a game without a replay gets its points with the clip', async () => {
		const { run, library, clip } = froggi(), flow = flowOf('f'), { id } = clip('a.mp4', 0), tokens = { ...punish, fromFrame: 750, toFrame: 1260, file: id, clipStart: 1, clipEnd: 9 };
		const [atOnce, withClip] = ['library', 'library-clip'].map((card) => HIGHLIGHTS_FLOW.nodes.find((n) => n.id === card)!.data);
		await expect(run(flow, atOnce, tokens)).rejects.toThrow('no replay and no clip');
		await run(flow, withClip, tokens);
		expect(library.page(ALL).rows).toEqual([expect.objectContaining({ score: 71.235, replay: null, file: id, start: 1, end: 9 })]);
	});

	it('after any other When card it is the two who play, now', async () => {
		const { run, library, playing } = froggi();
		playing('abcdefabcdef');
		await run(flowOf('f'), { type: 'saveHighlight', from: 1, to: 300 }, { victims: 2, 'state.players.1.name': 'Nova', 'state.players.2.name': 'Kite', 'state.players.2.character': 'Marth' });
		expect(library.page(ALL).rows).toEqual([expect.objectContaining({ at: new Date(now).toISOString(), playerName: 'Nova', victimName: 'Kite', victimCharacter: 'Marth', damage: null, score: null, startFrame: 1, endFrame: 300 })]);
	});

	it('takes no file that OBS did not make, nothing in a test, and nothing without a replay and a clip', async () => {
		const { run, library } = froggi(), flow = flowOf('f'), mine = path.join(dir, 'mine.mp4');
		fs.writeFileSync(mine, 'x');
		await expect(run(flow, { type: 'saveHighlight', file: mine }, punish)).rejects.toThrow('Only a clip that OBS made');
		await expect(run(flow, { type: 'saveHighlight', from: 1, to: 2 }, punish)).rejects.toThrow('no replay and no clip');
		expect(await run(flow, { type: 'saveHighlight', from: 1, to: 2 }, punish, {} as never)).toBe('Nova goes into the highlights when the flow runs');
		expect(library.page(ALL).all).toBe(0);
	});
});

describe('the card "Clean up clips"', () => {
	const cleanUp = { type: 'cleanUpClips', days: 1 };
	/** A replay that is where it was. */
	const replayOf = (store: ReturnType<typeof froggi>['store']) => {
		fs.writeFileSync(path.join(dir, 'Game_9.slp'), 'x');
		return store.register(path.join(dir, 'Game_9.slp'));
	};

	it('puts the clips of earlier days that nobody uses in the trash, and only those', async () => {
		const list = { type: 'list', op: 'add', key: 'clips', fields: [{ name: 'file', value: '{{file}}' }] };
		const flow = flowOf('f', card('l', list)), { run, library, store, clip } = froggi(flow, flowOf('g'));
		const gone = clip('old.mp4', DAY);
		const stays = {
			today: clip('today.mp4', 60_000), notAsked: clip('hotkey.mp4', 3 * DAY, null), another: clip('other flow.mp4', 2 * DAY, 'g'), both: clip('both.mp4', 2 * DAY + 60_000), starred: clip('starred.mp4', 4 * DAY),
			inList: clip('list.mp4', 5 * DAY), shown: clip('shown.mp4', 6 * DAY), onCard: clip('card.mp4', 7 * DAY), replay: clip('Game.slp', 8 * DAY), changed: clip('edited.mp4', 9 * DAY),
			besideHotkey: clip('close.mp4', 3 * DAY - 5000), // which of the two is whose nobody can tell
		};
		library.askedBy(stays.both.id, 'g');
		library.save(moment(1, { file: stays.starred.id }));
		library.star(library.page(ALL).rows[0].id, true);
		const replay = replayOf(store);
		library.save(moment(2, { file: gone.id, start: 1, end: 9, replay }));
		await run(flow, list, { file: stays.inList.id });
		await store.setMedia('game', stays.shown.id);
		flow.nodes.push(card('m', { type: 'setHighlightVideo', key: 'intro', path: stays.onCard.file }));
		fs.writeFileSync(stays.changed.file, 'cut by hand'); // now
		const recording = path.join(dir, 'videos', '2026-01-01 20-00-00.mp4'); // OBS's, but nothing a card asked for
		fs.writeFileSync(recording, 'x');

		expect(await run(flow, cleanUp, {}, {} as never)).toBe('Clips nobody uses go to the trash when the flow runs'); // a test
		expect(trashed).toEqual([]);
		expect(await run(flow, cleanUp)).toBe('1 clip went to the trash');
		expect([trashed, gone.there(), Object.entries(stays).filter(([, c]) => !c.there()), fs.existsSync(recording)]).toEqual([['old.mp4'], false, [], true]);
		// Its highlight stays, and is drawn.
		expect(library.page(ALL).rows.find((h) => h.replay)).toMatchObject({ file: null, start: null, end: null, replay });

		// Nothing wants it any more.
		await run(flow, { type: 'clearValues', keys: 'clips' });
		await store.setMedia('game', '');
		expect(await run(flow, cleanUp)).toBe('2 clips went to the trash');
		expect(trashed.sort()).toEqual(['list.mp4', 'old.mp4', 'shown.mp4']);
	});

	it('keeps the only picture there is of a highlight: no replay to draw it from, or that is gone', async () => {
		const flow = flowOf('f'), { run, library, store, clip } = froggi(flow), clips = ['only.mp4', 'replay gone.mp4', 'drawn.mp4'].map((name, n) => clip(name, DAY + n * 60_000));
		[null, store.register(path.join(dir, 'gone.slp')), replayOf(store)].forEach((replay, n) => library.save(moment(n, { file: clips[n].id, replay })));
		await run(flow, cleanUp);
		expect(trashed).toEqual(['drawn.mp4']);
	});

	it('knows a clip on a card however its path is written there', async () => {
		const flow = flowOf('f'), { run, clip } = froggi(flow), [one, two] = [clip('one.mp4', DAY), clip('two.mp4', 2 * DAY)];
		flow.nodes.push(card('m', { type: 'setHighlightVideo', key: 'intro', path: one.file.replace(/\//g, '\\') })); // OBS writes C:/Videos, people paste C:\Videos
		await run(flow, cleanUp);
		expect([one.there(), two.there()]).toEqual([true, false]);
	});

	it('keeps one that a shared value names: a flow or an overlay plays it', async () => {
		const flow = flowOf('f'), { run, clip } = froggi(flow), [best, other] = [clip('best.mp4', DAY), clip('other.mp4', 2 * DAY)];
		mcpContext.sharedValues = { own: { Best_clip: best.id } } as never;
		await run(flow, cleanUp).finally(() => delete mcpContext.sharedValues);
		expect([best.there(), other.there()]).toEqual([true, false]);
	});

	it('keeps them as many days as it says', async () => {
		const flow = flowOf('f'), { run, clip } = froggi(flow), [one, three] = [clip('one.mp4', DAY), clip('three.mp4', 3 * DAY)];
		await run(flow, { ...cleanUp, days: 3 });
		expect([one.there(), three.there()]).toEqual([true, false]);
	});

	it('takes the folder with the last clip in it, never the one OBS records into', async () => {
		const flow = flowOf('f'), { run, clip } = froggi(flow), folder = (name: string) => path.join(dir, 'videos', name);
		clip('a.mp4', DAY, 'f', 'Replays/Monday');
		clip('b.mp4', DAY, 'f', 'Kept');
		fs.writeFileSync(folder('Replays/Monday/.DS_Store'), 'x');
		fs.writeFileSync(folder('Kept/notes.txt'), 'x');
		clip('c.mp4', DAY);
		await run(flow, cleanUp);
		expect([trashed.length, fs.readdirSync(folder('')), fs.readdirSync(folder('Kept'))]).toEqual([3, ['Kept'], ['notes.txt']]);
		clip('d.mp4', DAY);
		fs.rmSync(folder('Kept'), { recursive: true });
		await run(flow, cleanUp);
		expect(fs.readdirSync(folder(''))).toEqual([]);
	});

	it('leaves them where they are when the trash does not work, with one line in the log, and tries again', async () => {
		const flow = flowOf('f'), { run, clip, library, store, warned } = froggi(flow), clips = [clip('a.mp4', DAY), clip('b.mp4', DAY + 60_000)];
		library.save(moment(1, { file: clips[0].id, replay: replayOf(store) }));
		trashWorks = false;
		expect(await run(flow, cleanUp)).toBe('0 clips went to the trash');
		expect([clips.map((c) => c.there()), warned, library.page(ALL).rows[0].file]).toEqual([[true, true], ['2 clips could not go to the trash and stay where they are:'], clips[0].id]);
		trashWorks = true;
		expect(await run(flow, cleanUp)).toBe('2 clips went to the trash');
	});

	it('knows its clips after a restart too', async () => {
		const flow = flowOf('f'), { clip } = froggi(flow), { file, id } = clip('a.mp4', DAY);
		const { run, store } = froggi(flow);
		expect(await store.ownVideo(file)).toBe(id);
		expect(await run(flow, cleanUp)).toBe('1 clip went to the trash');
	});
});

describe('highlights on an overlay', () => {
	it('the ready lookup says which of them it wants, and Set media and Highlight Replay play what it finds', async () => {
		expect(BEST_OF.map((of) => bestIn(best(of).sql))).toEqual(BEST_OF);
		expect(BEST_OF.map((of) => LOOK_UPS[readyOf(best(of).sql)]?.label)).toEqual(BEST_OF.map(() => 'Best highlights'));
		openHistoryDb(path.join(dir, 'history.sqlite')).close();
		const demo = DEMO_FLOWS.find((f) => f.id === 'demo-best-highlights')!, flow = { ...demo, enabled: true }, { library, service, store, clip } = froggi(flow);
		expect(validateFlow(demo)).toEqual([]);
		const [a, b] = [clip('a.mp4', 0), clip('b.mp4', 0)], replay = 'abcdefabcdef';
		library.save(moment(1, { score: 50, file: a.id, start: 1, end: 9, replay, startFrame: 1, endFrame: 200 }));
		library.save(moment(2, { score: 80, file: b.id, start: 2, end: 7, replay, startFrame: 300, endFrame: 500 }));
		library.save(moment(3, { score: 99, replay, startFrame: 600, endFrame: 700 })); // no clip
		library.save(moment(24 * 60 * 10, { score: 100, file: a.id, start: 0, end: 3, starred: 1 }));
		const found = (of: (typeof BEST_OF)[number]) => {
			const reader = openHistoryReader(path.join(dir, 'history.sqlite'), path.join(dir, 'highlights.sqlite'));
			try { return runQuery(reader, best(of).sql.replace(/'now'/g, `'${new Date(now).toISOString()}'`), 50).rows; } finally { reader.close(); }
		};
		expect(BEST_OF.map((of) => found(of).map((h) => h.score))).toEqual([[99, 80, 50], [99, 80, 50], [100, 99, 80, 50], [100]]);

		const [, look, show] = demo.nodes.map((n) => n.data as FlowAction);
		expect(Object.keys(keyOrigins(demo, 'm'))).toEqual(expect.arrayContaining(['playerName', 'bestHighlights', 'bestHighlights.count']));
		service['rowsOf'] = (async () => found('This week')) as never;
		await service['runAction'](flow, look, { type: 'every', tokens: {}, steps: { count: 0 }, at: now } as never);
		await service['runAction'](flow, show, { type: 'every', tokens: {}, steps: { count: 0 }, at: now } as never);
		expect(store.current().best.clips).toEqual([{ url: `/media/${b.id}`, start: 2, end: 7 }, { url: `/media/${a.id}`, start: 1, end: 9 }]);
		expect(replayItems(service['values'].get(flow.id)!.bestHighlights as never)).toEqual([{ replay, startFrame: 600, endFrame: 700 }, { replay, startFrame: 300, endFrame: 500 }, { replay, startFrame: 1, endFrame: 200 }]);
	});

	it('the same ones found again play on where they are, and none with a clip is no failure', async () => {
		const flow = flowOf('f'), { run, service, store } = froggi(flow), look = { type: 'lookUp', key: 'best', about: '', sql: '' };
		let rows: object[] = [{ replay: 'abcdefabcdef', startFrame: 1, endFrame: 200, file: null }];
		service['rowsOf'] = (async () => rows) as never;
		await run(flow, look);
		const since = service['listChanged'].get('best')!.at;
		now += 300_000;
		await run(flow, look);
		expect(service['listChanged'].get('best')!.at).toBe(since);
		await expect(run(flow, { type: 'setHighlightVideo', key: 'best', path: '{{best}}' })).resolves.toBeDefined();
		expect(store.current().best).toBeUndefined();
		rows = [{ ...rows[0], endFrame: 300 }];
		await run(flow, look);
		expect(service['listChanged'].get('best')!.at).toBe(now);
	});

	it('"This week" is seven days', () => {
		openHistoryDb(path.join(dir, 'history.sqlite')).close();
		const { library } = froggi(), hours = (n: number) => moment(n * 60, { score: n });
		[1, 7 * 24 - 1, 7 * 24 + 1].forEach((n) => library.save(hours(n)));
		const reader = openHistoryReader(path.join(dir, 'history.sqlite'), path.join(dir, 'highlights.sqlite'));
		expect(runQuery(reader, best('This week').sql.replace(/'now'/g, `'${new Date(now).toISOString()}'`), 50).rows.map((h) => h.score)).toEqual([167, 1]);
		reader.close();
	});

	it('the Highlights flow saves the moment before OBS is asked and its clip after, and cleans up at the end', () => {
		const at = (id: string) => HIGHLIGHTS_FLOW.nodes.findIndex((n) => n.id === id);
		expect([at('library') > at('calc-from'), at('library') < at('save'), at('library-clip') > at('calc-start')]).toEqual([true, true, true]);
		expect(HIGHLIGHTS_FLOW.nodes.filter((n) => n.kind === 'action').at(-1)!.data).toEqual({ type: 'cleanUpClips', days: 1 });
		expect(HIGHLIGHTS_FLOW.enabled).toBe(false);
	});
});
