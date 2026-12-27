import 'reflect-metadata';
import fs from 'fs';
import path from 'path';
import { SlpParser, SlpParserEvent } from '@slippi/slippi-js';
import { SlpStream } from '@slippi/slippi-js/node';
import { closeAll, FOX, froggi, game, MARTH, player } from './helpers/setHarness';
import { FlowService } from '../../electron/services/flowService';
import { WebhookService } from '../../electron/services/webhookService';
import { SequenceTracker } from '../../electron/utils/sequenceTracker';
import { HIGHLIGHTS_FLOW, upgradeHighlightsFlow } from '../../frontend/src/lib/content/highlightsFlow';
import type { Flow, FlowNode } from '../../frontend/src/lib/models/types/flow';
import { nulled } from '../../frontend/src/lib/models/types/slippiTypes';
import { compareValues, conditionPasses, SAMPLE_TOKENS } from '../../frontend/src/lib/utils/flowEngine';
import { flattenState } from '../../frontend/src/lib/utils/flowState';
import { evaluateFormula } from '../../frontend/src/lib/utils/formula';

/** What flows get while a game is PLAYED: real replays go through Froggi's own services frame by frame, as from Dolphin. */
jest.mock('electron-store', () => {
	const Real = jest.requireActual('electron-store');
	return class extends Real { constructor(options: object = {}) { super({ cwd: `${process.cwd()}/build_electron/test/flow-live-store`, ...options }); } };
});
const { SlippiGame } = jest.requireActual('@slippi/slippi-js/node');
const DIRECT = 'mode.direct-2026-a';
type Froggi = Awaited<ReturnType<typeof froggi>>;

const none: any = new Proxy({}, { get: (_, key) => (key === 'then' ? undefined : key === 'scope' ? () => none : () => undefined) });
const running: FlowService[] = [];
const node = (id: string, kind: FlowNode['kind'], data: object) => ({ id, kind, position: { x: 0, y: 0 }, data }) as unknown as FlowNode;
const chain = (...nodes: FlowNode[]): Flow => ({ id: 'x', name: 'x', enabled: true, nodes, edges: nodes.slice(1).map((n, i) => ({ id: `e${i}`, source: nodes[i].id, target: n.id })) });

/** Froggi's webhook and flow service on top of `f`. `seen` = every event with its values, `said` = the messages of its flows. */
const flows = (f: Froggi, me = '', ...list: Flow[]) => {
	const events = f.set['localEmitter'], messages = f.set['messageHandler'];
	const players = { getCurrentPlayers: () => f.live1() } as never;
	const webhooks = new WebhookService(none, events, none, { getEnabled: () => false } as never, players, none, none);
	const service = new FlowService(none, events, none, none, { initializing: new Promise(() => undefined) } as never, Object.assign(Object.create(messages), { getTailscaleUrl: () => null, getNgrokUrl: () => null, getPublicUrl: () => undefined }) as never,
		f.live, players, { getCurrentPlayerConnectCode: () => me } as never, f.set['strikeStore'], none, webhooks, none, f.games, { liveReplayFile: null } as never, none, { usedNames: [] } as never, { getInfo: () => null } as never, none);
	webhooks['currentPlayerConnectCode'] = me || null;
	running.push(service);
	service['flows'] = list;
	const seen: { type: string; player?: unknown; tokens: Record<string, any> }[] = [], said: string[] = [];
	service['notify'] = ((text: string) => void said.push(text)) as never;
	const handle = service['handle'].bind(service);
	service['handle'] = (event) => {
		seen.push({ type: event.type, player: 'player' in event ? event.player : undefined, tokens: event.tokens ?? {} });
		return handle(event);
	};
	return { service, seen, said, state: () => flattenState(service.gameStateObject(), 'state') };
};
const replay = (file: string) => {
	const g = new SlippiGame(path.join(process.cwd(), 'test/sample-games', file));
	const frames = nulled(g.getFrames()) as any;
	return { settings: nulled(g.getSettings()) as any, frames: Object.keys(frames).map(Number).sort((a, b) => a - b).map((n) => frames[n]) };
};
/** What Dolphin sends while a game is played (a .slp holds just that): the start, then a piece for every frame that is drawn, with the frames played again before it, then the end. */
const sent = (file: string) => {
	const b = fs.readFileSync(path.join(process.cwd(), 'test/sample-games', file));
	const raw = b.subarray(15, 15 + (b.readUInt32BE(11) || b.length - 15)), sizes = new Map<number, number>();
	for (let i = 2; i < 1 + raw[1]; i += 3) sizes.set(raw[i], raw.readUInt16BE(i + 1));
	const drawn: { n: number; parts: Buffer[] }[] = [];
	let start = raw, end = raw, from = 0, newest = -1000, parts: Buffer[] = [];
	for (let at = 0, begin = 0; at < raw.length; begin = at) {
		const command = raw[at], size = command === 0x35 ? raw[at + 1] : sizes.get(command);
		if (size === undefined) break;
		if (command === 0x3a && !from) (start = raw.subarray(0, at)), (from = at);
		at += 1 + size;
		if (command === 0x39) end = raw.subarray(from, at);
		if (command !== 0x3c) continue;
		const n = raw.readInt32BE(begin + 1);
		parts.push(raw.subarray(from, at));
		from = at;
		if (n < newest) continue;
		drawn.push({ n: (newest = n), parts });
		parts = [];
	}
	return { start, drawn, end };
};
/** Froggi's own way from those bytes to its services: one stream and one parser for all games, as in main.ts. */
const dolphin = (f: Froggi, inRealTime = false) => {
	const parser = new SlpParser(), stream = new SlpStream();
	const on = parser.on.bind(parser) as any;
	let newest: any;
	if (!inRealTime) (parser as any).on = (event: string, listener: unknown) => (event === SlpParserEvent.FRAME ? parser : on(event, listener)); // the test shows them
	Object.assign(f.stats, { slpParser: parser, slpStream: stream });
	void f.stats['initStatDisplay']();
	on(SlpParserEvent.FRAME, (now: unknown) => (newest = now));
	const stocks = () => Object.fromEntries(Object.entries<any>(newest?.players ?? {}).filter(([, p]) => p?.post).map(([i, p]) => [i, p.post.stocksRemaining]));
	return { send: (...parts: Buffer[]) => parts.forEach((part) => stream.process(part)), show: () => f.stats.handleGameFrame(nulled(newest)), stocks };
};
const say = (type: string, message: string, id = type) => ({ ...chain(node('t', 'trigger', { type }), node('n', 'action', { type: 'notify', message })), id });
const frame = (n: number, players: [stocks: number, percent: number][]) =>
	({ frame: n, start: null, items: null, followers: {}, players: Object.fromEntries(players.map(([stocksRemaining, percent], i) => [i, { pre: { playerIndex: i, physicalButtons: 0, joystickX: 0, joystickY: 0, cStickX: 0, cStickY: 0, physicalLTrigger: 0, physicalRTrigger: 0 }, post: { playerIndex: i, stocksRemaining, percent, actionStateId: 14, positionX: 0, positionY: 0, lastAttackLanded: null, lastHitBy: null, currentComboCount: 0, actionStateCounter: 1 } }])) }) as never;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

beforeAll(() => void jest.spyOn(console, 'log').mockImplementation(() => undefined));
afterAll(async () => {
	for (const service of running) service['timers'].forEach((timer) => clearTimeout(timer));
	await closeAll();
});
jest.setTimeout(60000);

describe('flows while a game is played', () => {
	it('a real game: percent, stocks and win chance are there, and every lost stock counts', async () => {
		const f = await froggi();
		const flow = flows(f, '', chain(node('t', 'trigger', { type: 'stockLost' }), node('n', 'action', { type: 'notify', message: '{{playerName}} {{stocksLeft}} ({{state.players.1.stocks}}-{{state.players.2.stocks}})' })), chain(node('t', 'trigger', { type: 'sequence', kind: 'any' })));
		const chances: unknown[] = [], deaths: number[] = [];
		f.set['localEmitter'].on('GameEvent', (event) => {
			if (event !== 'StockChange') return;
			const s = flow.state();
			chances.push(s['state.odds.game.1']);
			deaths.push(Number(s['state.players.1.fight.game.deaths']) + Number(s['state.players.2.fight.match.deaths']));
		});
		const g = replay('direct-set-1/Replay 1 [W].slp');
		await f.stats.handleGameStart(g.settings);
		await wait(50);
		const before = flow.state();
		expect([before['state.players.1.percent'], before['state.odds.game.1']]).toEqual([null, null]); // no frame yet
		for (const now of g.frames) {
			await f.stats.handleGameFrame(now);
			if (now.frame % 500) continue;
			const s = flow.state(), post = [0, 1].map((i) => now.players[f.live1()[i].playerIndex].post);
			expect([s['state.players.1.stocks'], s['state.players.2.stocks']]).toEqual(post.map((p) => p.stocksRemaining));
			expect([s['state.players.1.percent'], s['state.players.2.percent']]).toEqual(post.map((p) => Math.round(p.percent * 10) / 10));
			expect(s['state.odds.game.1']).toEqual(expect.any(Number));
			expect(s['state.odds.secondsLeft']).toBeGreaterThan(300);
		}
		f.stats['stopPauseInterval']();
		await wait(20);
		expect(flow.seen.filter((e) => e.type === 'stockLost').map((e) => [e.tokens.playerName, e.tokens.stocksLeft])).toEqual([['old demon', 3], ['MATTY!', 3], ['MATTY!', 2], ['old demon', 2], ['MATTY!', 1], ['MATTY!', 0]]);
		expect(flow.said).toHaveLength(6); // not one is swallowed by the pause between two runs
		// Whoever lost a stock starts the next one at 0 %.
		expect(flow.seen.filter((e) => e.type === 'sequence' && e.tokens.didKill && e.tokens.kind === 'punish').map((e) => e.tokens.winChanceAfter)).toEqual([56, 50, 68, 44, 70, 100]);
		expect(deaths).toEqual([1, 2, 3, 4, 5, 6]); // this one is counted already
		expect(chances).toEqual([56, 50, 32, 44, 30, 0]); // the same for Player 1, in the moment the stock is lost
		const s = flow.state();
		expect([s['state.odds.stockSeconds.count'], s['state.odds.stockSeconds.min'], s['state.odds.stockSeconds.max']]).toEqual([6, 17, 46.1]);
		const lasted: number[] = f.live.fightStats.snapshot().stockSeconds!.match;
		expect(s['state.odds.stockSeconds.avg']).toBe(Math.round((lasted.reduce((a, b) => a + b, 0) / lasted.length) * 10) / 10);
		for (const key of Object.keys(s).filter((k) => k.includes('.fight.'))) expect(String(s[key])).toMatch(/^\d+(\.\d)?$/);
	});

	it('a game that never ended leaves nothing for the next one', async () => {
		const f = await froggi();
		const flow = flows(f);
		await f.start(game(1, { id: DIRECT }));
		await f.stats.handleGameFrame(frame(600, [[1, 80], [4, 0]]));
		expect(flow.state()['state.players.1.stocks']).toBe(1);
		await f.start(game(1, { id: DIRECT, n: 2 }));
		f.stats['stopPauseInterval']();
		expect([flow.state()['state.players.1.stocks'], flow.state()['state.players.1.percent']]).toEqual([null, null]);
	});

	it('doubles: whoever is out stays out, also in the second game', async () => {
		const f = await froggi(), d = dolphin(f), flow = flows(f, '', say('stockLost', '{{player}}'));
		for (const file of ['online-teams-1/Replay 3 [W].slp', 'online-teams-1/Replay 1 [W].slp']) {
			const g = sent(file);
			d.send(g.start);
			await wait(60);
			flow.seen.length = 0;
			let out = 0;
			for (const { n, parts } of g.drawn) {
				d.send(...parts);
				await d.show();
				if (!out && flow.state()['state.players.4.stocks'] === 0) (out = n), (flow.seen.length = 0);
				if (!out || n % 200) continue;
				const s = flow.state();
				expect(s['state.players.4.stocks']).toBe(0);
				expect(s['state.teams.2.stocks']).toBe(s['state.players.2.stocks']);
				expect(conditionPasses({ type: 'compare', left: '{{state.players.4.stocks}}', op: '==', right: '0' }, {} as never, s)).toBe(true);
			}
			expect(out).toBeGreaterThan(0);
			expect(flow.seen.filter((e) => e.tokens.player === 4)).toEqual([]); // no damage and no lost stock any more
			d.send(g.end);
			await wait(60);
			if (file.includes('Replay 3')) expect(f.live['gameState']).toBe('Game End'); // Slippi ends doubles in its own way
		}
		f.stats['stopPauseInterval']();
	});

	it('the sides change in the middle of a game: the lost stocks stay with the right people', async () => {
		const f = await froggi(), flow = flows(f, '', say('stockLost', '{{playerName}} {{stocksLeft}}'));
		const g = replay('direct-set-1/Replay 1 [W].slp');
		await f.stats.handleGameStart(g.settings);
		await wait(50);
		for (const now of g.frames) {
			if (now.frame === 4000) await f.stats['swapSides']('sides'), await wait(260);
			await f.stats.handleGameFrame(now);
		}
		f.stats['stopPauseInterval']();
		await wait(20);
		expect(f.live1()[0].displayName).toBe('old demon'); // MATTY! before
		expect(flow.said).toEqual(['old demon 3', 'MATTY! 3', 'MATTY! 2', 'old demon 2', 'MATTY! 1', 'MATTY! 0']);
	});

	it('online: a stock that is lost again in a rollback counts once', async () => {
		const f = await froggi(), d = dolphin(f), flow = flows(f, '', say('stockLost', '{{player}}: {{stocksLeft}}'));
		const g = sent('direct-doubles-set-1/Replay 1 [W].slp');
		d.send(g.start);
		await wait(60);
		for (const { parts } of g.drawn) {
			const before = d.stocks();
			let isBack = false;
			for (const part of parts) {
				d.send(part);
				// Froggi reads right here: the stock is there again.
				if (!isBack && Object.entries(d.stocks()).some(([i, n]) => n > before[i])) (isBack = true), await d.show();
			}
			await d.show();
		}
		f.stats['stopPauseInterval']();
		await wait(20);
		expect(flow.said).toHaveLength(15);
		expect(new Set(flow.said).size).toBe(15);
	});

	it('Froggi comes in while a game is played: only stocks that are lost from then on', async () => {
		const f = await froggi(), d = dolphin(f), flow = flows(f, '', say('stockLost', '{{playerName}}: {{stocksLeft}}'));
		const g = sent('ranked-set-1/Replay 1 [W].slp');
		d.send(g.start, ...g.drawn.filter((x) => x.n <= 6000).flatMap((x) => x.parts));
		await wait(60);
		await d.show();
		const { 1: one, 2: two } = flow.service.gameStateObject().players;
		expect([one!.stocks, two!.stocks]).toEqual([2, 2]);
		for (const { parts } of g.drawn.filter((x) => x.n > 6000)) d.send(...parts), await d.show();
		f.stats['stopPauseInterval']();
		await wait(20);
		expect(flow.said).toHaveLength(3);
	});

	it('the last stock is lost before the game ends, and nothing of the game stays', async () => {
		const f = await froggi(), d = dolphin(f, true), flow = flows(f, '', say('stockLost', '{{stocksLeft}} left'), say('gameEnd', 'end: {{state.players.1.stocks}} - {{state.players.2.stocks}}'));
		f.stats['findCurrentGameStats'] = (async () => undefined) as never; // no replay
		const g = sent('direct-set-1/Replay 1 [W].slp');
		d.send(g.start, ...g.drawn.slice(0, -20).flatMap((x) => x.parts));
		await wait(100);
		for (const { parts } of g.drawn.slice(-20, -1)) d.send(...parts), await wait(5);
		const later = jest.spyOn(global, 'setTimeout');
		d.send(...g.drawn.at(-1)!.parts, g.end); // in one go, as at a real end
		await wait(50);
		expect(f.live['gameState']).toBe('Game End');
		(later.mock.calls.find(([, ms]) => ms === 5000)![0] as () => void)();
		expect(f.live['gameState']).toBe('Inactive');
		later.mockRestore();
		expect(flow.said).toEqual(['0 left', 'end: 0 - 2']);
		expect([flow.state()['state.players.1.stocks'], flow.state()['state.players.2.percent']]).toEqual([null, null]);
		f.stats['stopPauseInterval']();
	});

	it('Dolphin is closed right after a frame: nothing of the game comes back', async () => {
		const f = await froggi(), d = dolphin(f, true), flow = flows(f, '');
		const g = sent('direct-set-1/Replay 3 [L].slp');
		d.send(g.start, ...g.drawn.slice(0, 3000).flatMap((x) => x.parts));
		await wait(60);
		expect(flow.state()['state.players.1.stocks']).toBe(4);
		d.send(...g.drawn[3000].parts);
		f.set['localEmitter'].emit('DolphinConnectionState', 'Disconnected' as never);
		await wait(30);
		expect(flow.state()['state.players.1.stocks']).toBeNull();
		f.stats['stopPauseInterval']();
	});

	it('doubles: the partners take damage and lose stocks too, and can be you', async () => {
		const f = await froggi();
		const you = chain(node('t', 'trigger', { type: 'stockLost', player: 'current' }), node('n', 'action', { type: 'notify', message: 'you {{stocksLeft}} {{isCurrentPlayer}}' }));
		const team2 = { ...chain(node('t', 'trigger', { type: 'stockLost', player: 'p2' }), node('n', 'action', { type: 'notify', message: 'team 2: {{playerName}}, player {{player}}' })), id: 'y' };
		const flow = flows(f, 'C#1', you, team2);
		await f.start(game(1, { id: 'mode.teams-2026-d', players: [player('A#1', 'Ann', 1, 2, 0), player('B#1', 'Bob', 2, 9, 1), player('C#1', 'Cas', 3, 20, 0), player('D#1', 'Dan', 4, 19, 1)] }));
		const rounds: [number, number][][] = [
			[[4, 0], [4, 0], [4, 0], [4, 0]], [[4, 120], [4, 0], [4, 60], [4, 50]], [[3, 0], [4, 0], [4, 60], [4, 50]],
			[[3, 0], [4, 0], [3, 0], [3, 0]], [[3, 0], [3, 0], [3, 0], [2, 0]],
		];
		for (const [i, players] of rounds.entries()) await f.stats.handleGameFrame(frame(600 + i, players));
		f.stats['stopPauseInterval']();
		await wait(20);
		const hit = (type: string, value: string) => flow.seen.filter((e) => e.type === type).map((e) => [e.player, e.tokens.player, e.tokens.playerName, e.tokens[value], e.tokens.isCurrentPlayer]);
		expect(hit('damageTaken', 'damage')).toEqual([[1, 1, 'Ann', 120, false], [1, 3, 'Cas', 60, true], [2, 4, 'Dan', 50, false]]);
		expect(hit('stockLost', 'stocksLeft')).toEqual([[1, 1, 'Ann', 3, false], [1, 3, 'Cas', 3, true], [2, 4, 'Dan', 3, false], [2, 2, 'Bob', 3, false], [2, 4, 'Dan', 2, false]]);
		// "team 2" runs for both who lost one in the same frame.
		expect(flow.said).toEqual(['you 3 yes', 'team 2: Dan, player 4', 'team 2: Bob, player 2', 'team 2: Dan, player 4']);
		expect([3, 4].map((value) => conditionPasses({ type: 'playerStocks', player: 'current', compare: '==', value }, flow.service['context']()))).toEqual([true, false]);
		const s = flow.state();
		expect([s['state.players.4.stocks'], s['state.teams.2.stocks']]).toEqual([2, 5]);
	});

	it('doubles: a KO is one KO, also when it ends a punish and a combo', () => {
		let checked = 0;
		for (const file of ['direct-doubles-set-1/Replay 1 [W].slp', 'online-teams-1/Replay 1 [W].slp', 'online-teams-1/Replay 2 [W].slp', 'online-teams-1/Replay 3 [W].slp']) {
			const g = replay(file);
			const team = (i: number) => g.settings.players.find((p: any) => p.playerIndex === i)?.teamId;
			let clock = 0;
			const events: any[] = [];
			const tracker = new SequenceTracker((e) => events.push(e), () => clock);
			tracker.start(g.settings);
			for (const now of g.frames) { clock = 1_000_000 + (now.frame * 1000) / 60; tracker.frame(now); }
			const kos: { team: number; victim: number; frame: number }[] = [];
			for (const e of events.filter((x) => x.didKill)) {
				if (!kos.some((k) => k.victim === e.victimIndex && k.team === team(e.attackerIndex) && Math.abs(k.frame - e.endFrame) < 60)) kos.push({ team: team(e.attackerIndex), victim: e.victimIndex, frame: e.endFrame });
				expect(e.teamKills).toBe(kos.filter((k) => k.team === team(e.attackerIndex) && e.endFrame - k.frame <= 300).length);
				checked++;
			}
		}
		expect(checked).toBeGreaterThan(50);
	});

	it('Dream Land is one stage, whether Slippi or stage striking names it', async () => {
		const f = await froggi();
		const flow = flows(f);
		await f.startSet(5);
		await f.strike(FOX, MARTH);
		await f.play(game(1, { id: DIRECT, n: 1, stage: 31 }));
		await f.emit('PickStage', 28);
		for (const side of [1, 2]) await f.emit('SelectCharacter', side, side === 1 ? FOX : MARTH);
		await f.start(game(2, { id: DIRECT, n: 2, stage: 28 }));
		const s = flow.state();
		expect([s['state.stage.name'], s['state.strike.stage']]).toEqual(['Dream Land N64', 'Dream Land']);
		expect(conditionPasses({ type: 'compare', left: '{{state.stage.name}}', op: '==', right: '{{state.strike.stage}}' }, {} as never, s)).toBe(true);
		expect(evaluateFormula('{{state.stage.name}} == "dream land"', s)).toBe(1);
		expect(['N64', 'land n64', 'Dream Land', 'Battlefield'].map((part) => compareValues('Dream Land N64', 'contains', part))).toEqual([true, true, true, false]);
	});

	it('the controller card hands on the buttons by name', async () => {
		const held = { isLPressed: true, isRPressed: true, isDPadUpPressed: true };
		const flow = flows(await froggi(), '', chain(node('t', 'trigger', { type: 'controllerCombo', buttons: held })));
		flow.service['storeCommands'] = { getControllerIndex: () => 0 } as never;
		flow.service['handleController']([{ buttons: { ...held, isAPressed: false } }] as never);
		await wait(600);
		expect(flow.seen.map((e) => e.tokens.buttons)).toEqual(['DPadUp+L+R']);
	});

	it('cards that lead back to each other without a Timer stop by themselves', async () => {
		const flow = chain(node('t', 'trigger', { type: 'gameStart' }), node('a', 'action', { type: 'calculate', key: 'n', formula: '{{n}} + 1' }), node('b', 'action', { type: 'log', message: '{{n}}' }));
		const { service } = flows(await froggi(), '', { ...flow, edges: [...flow.edges, { id: 'back', source: 'b', target: 'a' }] });
		service['handle']({ type: 'gameStart', tokens: {} } as never);
		await wait(100);
		expect(service.getFailures().map((x) => x.message)).toEqual([expect.stringContaining('Put a Timer card between them')]);
	});
});

/** What the flow's own cards make of a punish. */
const cardsSay = async (flow: Flow, tokens: Record<string, unknown>, message = '{{total}}') => {
	const cards = flow.nodes.slice(0, flow.nodes.findIndex((n) => n.id === 'calc-total') + 1).filter((n) => n.id.startsWith('calc-'));
	const run = flows(await froggi(), '', chain(node('t', 'trigger', { type: 'sequence', kind: 'punish' }), ...cards, node('n', 'action', { type: 'notify', message })));
	run.service['handle']({ type: 'sequence', kind: 'punish', tokens: { ...SAMPLE_TOKENS, ...tokens } } as never);
	await wait(20);
	return run.said[0];
};

describe('the points of the Highlights flow', () => {
	const points = (rule: string, punishes: Record<string, number>[]) => Promise.all(punishes.map(async (tokens) => Number(await cardsSay(HIGHLIGHTS_FLOW, tokens, `{{${rule}}}`))));
	it('damage: half of it, up to 60, so a long combo without a KO gets in (40)', async () => {
		expect(await points('damagePoints', [{ damage: 20 }, { damage: 80 }, { damage: 120 }, { damage: 200 }])).toEqual([10, 40, 60, 60]);
	});
	it('speed: from three hits on, one quick hit is no combo', async () => {
		expect(await points('speed', [1, 2, 3, 6].map((hits) => ({ hits, hitsPerSecond: 2 })))).toEqual([0, 0, 16, 16]);
	});
	it('slow ones lose 3 a second after 8 s, a combo with many hits after 2 s a hit', async () => {
		expect((await points('long', [[2, 8], [2, 12], [4, 12], [6, 12], [6, 14]].map(([hits, seconds]) => ({ hits, seconds })))).map((n) => n || 0)).toEqual([0, -12, -12, 0, -6]);
	});
});

describe('the Highlights flow up to beta.100', () => {
	const old = (more: Partial<FlowNode['data']> = {}): Flow => {
		const back = JSON.parse(JSON.stringify(HIGHLIGHTS_FLOW).replace(/damagePoints/g, 'damage')) as Flow;
		Object.assign(back.nodes.find((n) => n.data.type === 'calculate' && n.data.key === 'damage')!.data, more);
		return back;
	};
	const score = async (flow: Flow, damage: number) => Number(await cardsSay(flow, { damage }));
	it('damage counts for the score (it did not)', async () => {
		expect((await score(HIGHLIGHTS_FLOW, 100)) - (await score(HIGHLIGHTS_FLOW, 0))).toBeGreaterThan(5);
		expect((await score(old(), 100)) - (await score(old(), 0))).toBe(0);
	});
	it('the card is renamed where it is still as shipped, and nothing else', () => {
		const fixed = upgradeHighlightsFlow(old());
		expect(fixed.nodes.map((n) => n.data)).toEqual(HIGHLIGHTS_FLOW.nodes.map((n) => n.data));
		const mine = old({ formula: '10' } as never);
		expect(upgradeHighlightsFlow(mine)).toBe(mine);
		expect(upgradeHighlightsFlow(HIGHLIGHTS_FLOW)).toBe(HIGHLIGHTS_FLOW);
	});
	it('a copy, plain names and a card that clears it too', async () => {
		const mine = { ...old(), id: 'my-own' }, total = mine.nodes.find((n) => n.id === 'calc-total')!.data as { formula: string };
		mine.nodes.push(node('clear', 'action', { type: 'clearValues', keys: 'kill, damage' }));
		total.formula = '(kill + damage + max(damage,speed)) * depth + (openingType == "damage")';
		const fixed = upgradeHighlightsFlow(mine), data = (id: string) => fixed.nodes.find((n) => n.id === id)!.data as unknown as { formula: string; keys: string };
		expect(data('calc-total').formula).toBe('(kill + damagePoints + max(damagePoints,speed)) * depth + (openingType == "damage")');
		expect(data('clear').keys).toBe('kill, damagePoints');
		const copy = { ...old(), id: 'my-own' };
		expect(await score(upgradeHighlightsFlow(copy), 100)).toBe(await score(HIGHLIGHTS_FLOW, 100));
		const more = upgradeHighlightsFlow(old({ formula: 'min({{damage}}, 150) / 1.5' } as never)); // other numbers in it
		expect((await score(more, 100)) - (await score(more, 0))).toBeGreaterThan(await score(HIGHLIGHTS_FLOW, 100) - await score(HIGHLIGHTS_FLOW, 0));
	});
});
