import 'reflect-metadata';
import { EventEmitter } from 'events';
import { at, closeAll, froggi, game, mango, player, zain, FOX, MARTH, FALCO, SHEIK } from './helpers/setHarness';
import { FakeSocket } from './helpers/peers';
import { BingoService } from '../../electron/services/bingoService';
import { FlowService } from '../../electron/services/flowService';
import { IronManService } from '../../electron/services/ironmanService';
import { MinigameService } from '../../electron/services/minigameService';
import { WebhookService } from '../../electron/services/webhookService';
import { SCENE_SWITCHING_FLOW } from '../../frontend/src/lib/content/sceneFlow';
import { LiveStatsScene } from '../../frontend/src/lib/models/enum';
import type { BingoSession, BingoTile } from '../../frontend/src/lib/models/types/bingo';
import type { IronManSession } from '../../frontend/src/lib/models/types/ironman';

jest.mock('ws', () => require('./helpers/peers').FakeSocket);
/** ElectronCommandStore opens Froggi's own settings: here a file beside the compiled tests. */
jest.mock('electron-store', () => {
	const Real = jest.requireActual('electron-store');
	return class extends Real { constructor(options: object = {}) { super({ cwd: `${process.cwd()}/build_electron/test/command-store`, ...options }); } };
});

/**
 * A match of Bingo or Iron Man on stream: the host is a whole Froggi, from "a game starts" on Slippi to what its overlays,
 * flows and webhooks get. The friend is another one, on the other end of a socket.
 */
const none: any = new Proxy({}, { get: (_, key) => (key === 'then' ? undefined : key === 'scope' ? () => none : () => undefined) });
const settle = async () => { await new Promise((done) => setTimeout(done, 10)); for (let i = 0; i < 5; i++) await new Promise((done) => setImmediate(done)); };
const running: FlowService[] = [];

function minigames(local: EventEmitter, client: EventEmitter, messages: object, code: string) {
	const app = { getVersion: () => '2.0.0-beta.1' } as never, direct = { game: null, socketTo: () => new FakeSocket('friend') } as never;
	const settings = new Proxy({}, { get: (_, key) => (key === 'getCurrentPlayerConnectCode' ? () => code : /Leaderboard/.test(String(key)) ? () => [] : () => undefined) }) as never;
	const bingo = new EventEmitter(), ironMan = new EventEmitter(), handler = Object.assign(Object.create(messages), { bingoPeerWss: bingo, ironManPeerWss: ironMan }) as never;
	return { bingo: new BingoService(none, app, local as never, client as never, handler, settings, none, direct) as any, ironMan: new IronManService(none, app, local as never, client as never, handler, settings, direct) as any, wss: { bingo, ironMan } };
}

/** The host: everything it says, by topic. */
async function host() {
	const f = await froggi(), local = f.set['localEmitter'] as unknown as EventEmitter, client = f.set['clientEmitter'] as unknown as EventEmitter, messages = f.set['messageHandler'] as object;
	const said: [string, any][] = [];
	const emit = local.emit.bind(local);
	const services = minigames(local, client, messages, 'MANG#0');
	new MinigameService(local as never, f.live, f.games, f.players);
	const players = { getCurrentPlayers: () => f.live1() } as never;
	const webhooks = new WebhookService(none, local as never, none, { getEnabled: () => false } as never, players, none, none);
	const flows = new FlowService(none, local as never, none, none, { initializing: new Promise(() => undefined) } as never, Object.assign(Object.create(messages), { getTailscaleUrl: () => null, getNgrokUrl: () => null, getPublicUrl: () => undefined }) as never,
		f.live, players, { getCurrentPlayerConnectCode: () => 'MANG#0' } as never, f.set['strikeStore'], none, webhooks, none, f.games, { liveReplayFile: null } as never, none, { usedNames: [] } as never, { getInfo: () => null } as never, none);
	running.push(flows);
	flows['flows'] = [SCENE_SWITCHING_FLOW];
	flows['lastRun'].get = () => 0; // these games take a few ms, the pause between two runs is 250 ms
	const heard: { type: string; tokens: any }[] = [], scenes: string[] = [];
	const handle = flows['handle'].bind(flows);
	flows['handle'] = (event) => {
		if (/^(set|game)/.test(event.type)) heard.push({ type: event.type, tokens: event.tokens });
		if (event.type === 'sceneChange') scenes.push(event.scene);
		return handle(event);
	};
	local.emit = (topic: string, ...payload: any[]) => (said.push([topic, payload[0]]), emit(topic, ...payload));
	emit('CurrentPlayer', { playerIndex: 0, displayName: 'Nova' });
	const last = (topic: string) => said.filter(([name]) => name === topic).at(-1)?.[1];
	return {
		...f, services, local, client, flows, webhooks, heard, scenes, last,
		/** What the overlays that show a set have now. */
		shown: () => ({ score: last('GameScore'), bestOf: last('GameSettings')?.matchInfo?.bestOf, game: last('GameSettings')?.gameInSet }),
		minigame: () => f.live.getMinigame(),
		state: () => flows.gameStateObject(),
	};
}
type Host = Awaited<ReturnType<typeof host>>;

function friend(h: Host, minigame: 'bingo' | 'ironMan') {
	const local = new EventEmitter(), client = new EventEmitter(), states: Record<string, any> = {};
	const services = minigames(local, client, { sendMessage: (topic: string, payload: any) => (states[topic] = payload) }, 'KITE#2');
	local.emit('CurrentPlayer', { playerIndex: 0, displayName: 'Kite' });
	FakeSocket.host = h.services.wss[minigame];
	client.emit(minigame === 'bingo' ? 'BingoPeerConnect' : 'IronManPeerConnect', 'http://host');
	return { client, services, states };
}

let n = 0;
/** Row 1: a win with Fox, and two that nobody has. Row 2 is a win with Marth. */
const tile = (characterId: number): BingoTile => ({ instanceId: `t${n++}`, challengeId: 'win_with_character', label: '', description: '', params: { difficulty: 'easy', target: 1, characterId }, progress: 0, target: 1, completed: false, completedBy: null, hasProgress: false });
const rules = (bestOf: 1 | 3 | 5) => ({ mode: 'free', boardSize: 3, difficulty: 'easy', winCondition: 1, bestOf, lines: { rows: true, columns: true, diagonals: true }, requireQueueAfterGame: false, timer: { enabled: false, durationMinutes: 60 }, twitchEnabled: false, twitchChannel: '' }) as BingoSession['settings'];
const board = (): BingoSession['board'] => ({ id: `b${n++}`, size: 3, tiles: [FOX, 100, 101, MARTH, 102, 103, 104, 105, 106].map(tile), difficulty: 'easy', createdAt: 0 });
async function bingo(h: Host, bestOf: 1 | 3 | 5) {
	const settings = rules(bestOf);
	h.client.emit('BingoStartLobby');
	h.client.emit('BingoUpdateLobbySettings', settings);
	const them = friend(h, 'bingo');
	await settle();
	h.client.emit('StartBingo', { board: board(), settings, startedAt: Date.now(), localPlayerIndex: 0, role: 'host', opponentConnected: true, localName: 'Nova', opponentName: null } as BingoSession);
	await settle();
	const tiles = (who: { services: any }) => who.services.bingo.session.board.tiles as BingoTile[];
	return {
		them,
		/** The first `count` tiles of the first row. */
		does: async (who: 'me' | 'friend', count = 3) => {
			const side = who === 'me' ? h : them;
			for (const { instanceId } of tiles(side).slice(0, count)) side.client.emit('BingoDevSimulate', instanceId, 'local');
			await settle();
		},
	};
}

/** Unranked games against strangers: every one has a new Slippi match. */
let slippi = 0;
const unranked = (winner: number, character = FOX) => game(winner, { id: `mode.unranked-2026-${++slippi}`, players: [mango(1, character), player(`RAND#${slippi}`, `Random ${slippi}`, 2, FALCO)] });

beforeAll(() => void jest.spyOn(console, 'log').mockImplementation(() => undefined));
afterAll(async () => {
	for (const service of running) service['timers'].forEach((timer) => clearTimeout(timer));
	await closeAll();
});
jest.setTimeout(30000);

describe('a match against a friend, where a set is shown', () => {
	it('the score is the rounds: no point for a game of Melee, and another stranger is no new set', async () => {
		const h = await host();
		await h.play(unranked(1));
		expect(h.shown()).toMatchObject({ score: [1, 0], bestOf: 3 });
		const { does } = await bingo(h, 5);
		expect(h.shown()).toEqual({ score: [0, 0], bestOf: 5, game: 1 });
		await h.play(unranked(1), unranked(2), unranked(1)); // the Fox tile
		expect([h.shown(), h.minigame()!.progress.mine, h.stream()]).toEqual([{ score: [0, 0], bestOf: 5, game: 1 }, 1, [1, 0]]);
		await does('friend');
		expect(h.shown()).toEqual({ score: [0, 1], bestOf: 5, game: 1 });
		h.client.emit('MinigameNextRound');
		await settle();
		expect(h.shown()).toEqual({ score: [0, 1], bestOf: 5, game: 2 });
		// Player 1 is me, wherever I sit in the game that runs.
		await does('me');
		expect([h.shown().score, h.minigame()!.names]).toEqual([[1, 1], ['Nova', 'Kite']]);
	});

	it('a set on the Dashboard gets nothing of it', async () => {
		const h = await host();
		await h.startSet(3);
		await h.play(game(1, { id: 'mode.direct-2026-a', n: 1, players: [mango(1), zain(2)] }));
		expect([h.score(), h.set.getState().elsewhere]).toEqual([[1, 0], false]);
		const { does } = await bingo(h, 3);
		expect([h.shown().score, h.set.getState().elsewhere]).toEqual([[0, 0], true]); // another match is on stream
		await h.play(unranked(1));
		await does('me');
		expect([h.shown().score, h.score()]).toEqual([[1, 0], [1, 0]]);
		h.client.emit('StopBingo');
		await settle();
		expect([h.score(), h.last('Minigame')]).toEqual([[1, 0], null]);
	});

	it('stage striking of an open set leaves the stream when a match starts', async () => {
		const h = await host();
		await h.startSet(3);
		h.live.setStatsScene(LiveStatsScene.StrikePhase);
		await bingo(h, 3);
		expect(h.live.getStatsScene()).toBe(LiveStatsScene.Menu);
		h.live.setStatsScene(LiveStatsScene.PostGame);
		h.client.emit('StopBingo');
		await bingo(h, 3);
		expect(h.live.getStatsScene()).toBe(LiveStatsScene.PostGame); // only that one
	});

	it('the host starts a set in the middle of it: that one is on stream, and the match goes on without it', async () => {
		const h = await host();
		const { does } = await bingo(h, 5);
		await does('me');
		await h.startSet(3);
		expect([h.shown().score, h.shown().bestOf, h.minigame()!.onStream, h.set.getState().elsewhere]).toEqual([[0, 0], 3, false, false]);
		h.client.emit('MinigameNextRound');
		await settle();
		await does('friend');
		expect([h.shown().score, h.shown().bestOf, h.minigame()!.match!.score, h.minigame()!.onStream]).toEqual([[0, 0], 3, [1, 1], false]);
	});

	it('the result stays until somebody plays on, and everything is as before the match', async () => {
		const h = await host();
		const { does } = await bingo(h, 1);
		await does('me');
		expect(h.shown()).toEqual({ score: [1, 0], bestOf: 1, game: 1 });
		await h.play(unranked(2));
		expect([h.shown(), h.stream(), h.minigame()!.onStream]).toEqual([{ score: [0, 1], bestOf: 3, game: 1 }, [0, 1], false]);
		h.client.emit('StopBingo');
		await settle();
		expect([h.shown().score, h.minigame()]).toEqual([[0, 1], null]);
	});

	it('ended in the middle: nothing of it is left', async () => {
		const h = await host();
		await h.play(unranked(1));
		const { does } = await bingo(h, 5);
		await does('me');
		h.client.emit('StopBingo');
		await settle();
		expect([h.shown(), h.minigame(), h.last('Minigame')]).toEqual([{ score: [1, 0], bestOf: 3, game: 1 }, null, null]);
	});

	it('alone there is no match: the score stays the one of the game, and how far I am is there', async () => {
		const h = await host();
		h.client.emit('StartBingo', { board: board(), settings: rules(5), startedAt: Date.now(), localPlayerIndex: 0, role: 'solo', opponentConnected: false, localName: 'Nova', opponentName: null });
		await h.play(unranked(1));
		expect([h.shown().score, h.minigame()]).toEqual([[1, 0], { game: 'bingo', names: ['Nova', null], progress: { mine: 1, theirs: null, goal: 3, unit: 'tiles' }, match: null, onStream: false }]);
		expect(h.state().minigame).toEqual({ game: 'Bingo', me: 'Nova', friend: null, mine: 1, theirs: null, goal: 3, unit: 'tiles', round: null, roundWinner: null });
	});
});

describe('flows and webhooks during a match', () => {
	it('a match starts and is over like a set, once, and stage striking never comes on stream', async () => {
		const h = await host();
		const { does } = await bingo(h, 3);
		await h.play(unranked(1), unranked(2));
		await does('me');
		h.client.emit('MinigameNextRound');
		await settle();
		await h.play(unranked(1));
		await does('me');
		expect(h.heard.filter(({ type }) => /^set/.test(type))).toEqual([
			{ type: 'setStart', tokens: { p1Name: 'Nova', p2Name: 'Kite', bestOf: 3, ruleset: 'singles', newSet: true } },
			{ type: 'setEnd', tokens: { p1Name: 'Nova', p2Name: 'Kite', score: '2-0', winner: 'Nova', cancelled: false } },
		]);
		expect(h.scenes).not.toContain(LiveStatsScene.StrikePhase);
	});

	it('"A game starts" and "Game ends" have the round and its score, and only the first game is of a new set', async () => {
		const h = await host();
		const { does } = await bingo(h, 3);
		await h.play(unranked(1), unranked(2));
		await does('friend');
		h.client.emit('MinigameNextRound');
		await settle();
		await h.play(unranked(1));
		const of = (type: string, keys: string[]) => h.heard.filter((event) => event.type === type).map(({ tokens }) => keys.map((key) => tokens[key]));
		expect(of('gameStart', ['newSet', 'gameNumber', 'bestOf', 'mode'])).toEqual([[true, 1, 3, 'unranked'], [false, 1, 3, 'unranked'], [false, 2, 3, 'unranked']]);
		expect(of('gameEnd', ['score'])).toEqual([['0-0'], ['0-0'], ['0-1']]);
		expect(h.webhooks.getLatestPayload('GameEnd' as never)).toMatchObject({ score: [0, 1] });
	});

	it('the game that decides the round: "Game ends" has its point, and the finished set is on stream', async () => {
		const h = await host();
		const { does } = await bingo(h, 1);
		const { board: now } = h.services.bingo.session as BingoSession;
		h.client.emit('BingoDevSimulate', now.tiles[1].instanceId, 'local');
		h.client.emit('BingoDevSimulate', now.tiles[2].instanceId, 'local');
		void does;
		await h.play(unranked(1)); // Fox wins: the third one of the row
		expect(h.heard.map(({ type, tokens }) => [type, tokens.score ?? null])).toEqual([['setStart', null], ['gameStart', null], ['setEnd', '1-0'], ['gameEnd', '1-0']]);
		expect([h.live.getStatsScene(), h.state().set]).toEqual([LiveStatsScene.PostSet, { isActive: false, isComplete: true }]);
	});

	it('the values a flow reads: the same score, how far each is, and the chance to win the match', async () => {
		const h = await host();
		const { does } = await bingo(h, 3);
		await does('me');
		const over = h.state();
		expect([over.score, over.match.bestOf, over.set, over.minigame!.round, over.minigame!.roundWinner, over.odds.set]).toEqual([{ 1: 1, 2: 0 }, 3, { isActive: true, isComplete: false }, 1, 'Nova', { 1: 75, 2: 25 }]);
		h.client.emit('MinigameNextRound');
		await settle();
		await does('friend', 2);
		expect(h.state().minigame).toEqual({ game: 'Bingo', me: 'Nova', friend: 'Kite', mine: 0, theirs: 2, goal: 3, unit: 'tiles', round: 2, roundWinner: null }); // one line wins: the tiles of the fullest one
		await does('friend');
		h.client.emit('MinigameNextRound');
		await settle();
		await does('friend');
		expect([h.state().score, h.state().set, h.state().minigame!.roundWinner, h.state().odds.set]).toEqual([{ 1: 1, 2: 2 }, { isActive: false, isComplete: true }, 'Kite', { 1: 0, 2: 100 }]);
	});

	it('one that is ended, or that the host starts anew, is cancelled', async () => {
		const h = await host();
		const { does } = await bingo(h, 3);
		await does('friend');
		h.client.emit('StartBingo', { ...h.services.bingo.session, board: board(), settings: rules(1), winState: undefined, endedAt: undefined });
		await settle();
		h.client.emit('StopBingo');
		await settle();
		expect(h.heard.map(({ type, tokens: { bestOf, score, winner, cancelled } }) => [type, bestOf ?? score, winner, cancelled])).toEqual([
			['setStart', 3, undefined, undefined], ['setEnd', '0-1', null, true], ['setStart', 1, undefined, undefined], ['setEnd', '0-0', null, true],
		]);
	});
});

describe('Iron Man', () => {
	it('two at this computer: their names, and their offline games are not the ones of an open set', async () => {
		const h = await host(), settings = { variant: 'full_roster', rosterSize: 2, hideOpponent: false, stocksPerChar: 4, charOrder: 'free', charSelection: 'pick', randomSync: 'shared', bestOf: 1 } as IronManSession['settings'];
		const roster = (...ids: number[]) => ({ slots: ids.map((characterId) => ({ characterId, depleted: false, completed: false, stocksRemaining: 4 })), currentIndex: 0 });
		await h.startSet(3); // Mango and Zain, as the host typed them
		await h.play(game(1));
		h.client.emit('StartIronMan', { settings, localRoster: roster(FOX, SHEIK), opponentRoster: roster(MARTH, FALCO), role: 'local', localName: 'P1', opponentName: 'P2', localPlayerIndex: null, opponentConnected: false, startedAt: 0, winner: null, pendingCarryStocks: null } as IronManSession);
		await h.play(game(1));
		expect([h.score(), h.shown().score, h.minigame()!.progress.mine, h.minigame()!.names]).toEqual([[1, 0], [0, 0], 1, ['Mango', 'Zain']]);
		await h.play(unranked(1, SHEIK)); // one of them plays a stranger in between
		expect([h.minigame()!.progress.mine, h.minigame()!.names, h.shown().score]).toEqual([1, ['Mango', 'Zain'], [0, 0]]);
		await h.play(game(1, { players: [at(1, SHEIK), at(2, MARTH)] }), unranked(1)); // the last character, and a stranger after it
		expect([h.minigame()!.match!.winner, h.minigame()!.names]).toEqual(['local', ['Mango', 'Zain']]);
		h.client.emit('StopIronMan');
		await h.play(game(2));
		expect([h.score(), h.shown().score]).toEqual([[1, 1], [1, 1]]);
	});

	it('is the same: a character gives no point, the whole roster does', async () => {
		const h = await host(), settings = { variant: 'full_roster', rosterSize: 2, hideOpponent: false, stocksPerChar: 4, charOrder: 'fixed', charSelection: 'pick', randomSync: 'shared', bestOf: 3 } as IronManSession['settings'];
		const session = (role: 'host' | 'guest', ...ids: number[]) => ({
			settings, localRoster: { slots: ids.map((characterId) => ({ characterId, depleted: false, completed: false, stocksRemaining: 4 })), currentIndex: 0 }, opponentRoster: null, role, localName: 'Nova', opponentName: null, localPlayerIndex: null, opponentConnected: true, startedAt: 0, winner: null, pendingCarryStocks: null,
		}) as IronManSession;
		h.client.emit('IronManStartLobby', settings);
		const them = friend(h, 'ironMan');
		await settle();
		await h.play(unranked(1));
		h.client.emit('StartIronMan', session('host', FOX, MARTH));
		expect([h.minigame()!.match, h.shown().score, h.heard.map(({ type }) => type)]).toEqual([null, [1, 0], ['gameStart', 'gameEnd']]); // the friend still chooses
		them.client.emit('StartIronMan', session('guest', FALCO, FOX));
		expect(h.shown()).toEqual({ score: [0, 0], bestOf: 3, game: 1 });
		await h.play(unranked(1, FOX));
		expect([h.shown().score, h.minigame()!.progress]).toEqual([[0, 0], { mine: 1, theirs: 0, goal: 2, unit: 'characters' }]);
		await h.play(unranked(2, MARTH), unranked(1, MARTH));
		expect([h.shown().score, h.minigame()!.progress.mine, h.heard.filter(({ type }) => type === 'gameEnd').at(-1)!.tokens.score]).toEqual([[1, 0], 2, '1-0']);
		h.client.emit('MinigameNextRound');
		expect([h.shown(), h.minigame()!.progress]).toEqual([{ score: [1, 0], bestOf: 3, game: 2 }, { mine: 0, theirs: 0, goal: 2, unit: 'characters' }]);
	});
});
