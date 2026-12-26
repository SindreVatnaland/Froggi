import 'reflect-metadata';
import { EventEmitter } from 'events';
import { BingoService } from '../../electron/services/bingoService';
import { TypedEmitter } from '../../frontend/src/lib/utils/customEventEmitter';
import type { BingoChallengeId, BingoSession, BingoSettings, BingoTile } from '../../frontend/src/lib/models/types/bingo';
import { FakeSocket } from './helpers/peers';

jest.mock('ws', () => require('./helpers/peers').FakeSocket);

/** A whole Froggi's Bingo: its game events (local), its buttons (client) and what it shows (sent). */
function side(name: string, code: string, version = '2.0.0-beta.1') {
	const local = new TypedEmitter(), client = new TypedEmitter(), sent = jest.fn(), wss = new EventEmitter();
	const twitch = { connect: jest.fn(), connectSecond: jest.fn(), disconnect: jest.fn(), disconnectSecond: jest.fn() };
	const records = jest.fn();
	const service = new BingoService(
		{ info: jest.fn(), error: jest.fn(), warn: jest.fn(), debug: jest.fn() } as any,
		{ getVersion: () => version } as any, local, client,
		{ sendMessage: sent, bingoPeerWss: wss } as any,
		{ getTwitchUsername: () => name.toLowerCase(), getCurrentPlayerConnectCode: () => code, getBingoLeaderboard: () => ({}), setBingoLeaderboard: records } as any,
		twitch as any,
		{ game: null, socketTo: () => new FakeSocket('friend') } as any,
	);
	local.emit('CurrentPlayer', { playerIndex: 0, displayName: name } as any);
	const last = (topic: string) => sent.mock.calls.filter((c: any[]) => c[0] === topic).at(-1)?.[1];
	const session = () => last('BingoState')?.session as BingoSession | null;
	return {
		service: service as any, local, client, wss, sent, twitch, code, records, last, session,
		lobby: () => last('BingoLobbyState'),
		owners: () => session()!.board.tiles.map((t) => t.completedBy),
		/** A game of this player against a stranger. */
		plays(won: boolean, { quits = false, character = 2, mode = 'unranked' } = {}) {
			const players = [{ playerIndex: 0, characterId: character, connectCode: code }, { playerIndex: 1, characterId: 9, connectCode: 'ELSE#9' }];
			local.emit('GameSettings', { players, matchInfo: { mode } } as any);
			this.ends(won, quits, players);
		},
		ends(won: boolean, quits = false, players: any[] = [{ playerIndex: 0, characterId: 2 }, { playerIndex: 1, characterId: 9 }]) {
			local.emit('PostGameStats', {
				gameEnd: quits ? { gameEndMethod: 7, lrasInitiatorIndex: 0, placements: [] } : { gameEndMethod: 2, lrasInitiatorIndex: -1, placements: [{ playerIndex: 0, position: won ? 0 : 1 }, { playerIndex: 1, position: won ? 1 : 0 }] },
				postGameStats: { overall: [], stocks: [], actionCounts: [] },
				lastFrame: { players: { 0: { post: { playerIndex: 0, stocksRemaining: quits ? 2 : won ? 2 : 0 } }, 1: { post: { playerIndex: 1, stocksRemaining: quits ? 2 : won ? 0 : 2 } } } },
				settings: { players, matchInfo: {} },
			} as any);
		},
	};
}
type Side = ReturnType<typeof side>;

let n = 0;
const tile = (challengeId: BingoChallengeId, target = 1, params: object = {}): BingoTile => ({
	instanceId: `t${n++}`, challengeId, label: challengeId, description: '', params: { difficulty: 'easy', target, ...params },
	progress: 0, target, completed: false, completedBy: null, hasProgress: true,
});
const wins = (target: number) => tile('win_games_total', target);
const never = () => tile('star_ko', 99);
const rules = (winCondition: BingoSettings['winCondition'], extra: Partial<BingoSettings> = {}): BingoSettings => ({
	mode: 'lockout', boardSize: 3, difficulty: 'easy', winCondition, lines: { rows: true, columns: true, diagonals: true },
	requireQueueAfterGame: false, timer: { enabled: false, durationMinutes: 60 }, twitchEnabled: false, twitchChannel: '', ...extra,
});
const board = (first: BingoTile[]) => ({ id: `b${n++}`, size: 3, tiles: [...first, ...Array.from({ length: 9 - first.length }, never)], difficulty: 'easy' as const, createdAt: 0 });
const newSession = (settings: BingoSettings, tiles: BingoTile[], role: BingoSession['role'] = 'host'): BingoSession => ({
	board: board(tiles), settings, startedAt: Date.now(), localPlayerIndex: 0, role, opponentConnected: role !== 'solo', localName: 'x', opponentName: null,
});
// The rounds after the wait let through what is due already: on a busy computer the 10 ms can be over first.
const settle = async () => { await new Promise((done) => setTimeout(done, 10)); for (let i = 0; i < 5; i++) await new Promise((done) => setImmediate(done)); };

/** The host opens a lobby, a friend joins, the host starts. */
async function online(settings: BingoSettings, tiles: BingoTile[]): Promise<{ host: Side; guest: Side }> {
	const host = side('Frog', 'FROG#1'), guest = side('Toad', 'TOAD#2');
	FakeSocket.host = host.wss;
	host.client.emit('BingoStartLobby');
	host.client.emit('BingoUpdateLobbySettings', settings);
	guest.client.emit('BingoPeerConnect', 'http://host');
	await settle();
	host.client.emit('StartBingo', newSession(settings, tiles));
	await settle();
	return { host, guest };
}

describe('Bingo with a friend', () => {
	it('the lobby knows both names, and both stay connected when the game starts', async () => {
		const { host, guest } = await online(rules(3), [wins(1)]);
		expect([host.session()!.opponentName, guest.session()!.opponentName]).toEqual(['Toad', 'Frog']);
		expect([host.session()!.opponentConnected, guest.session()!.opponentConnected]).toEqual([true, true]);
	});

	it('each sees the tiles of the other', async () => {
		const { host, guest } = await online(rules(3), [wins(1), tile('win_with_character', 1, { characterId: 20 })]);
		host.plays(true);
		expect([host.owners().slice(0, 2), guest.owners().slice(0, 2)]).toEqual([['local', null], ['opponent', null]]);
		guest.plays(true, { character: 20 });
		expect([host.owners().slice(0, 2), guest.owners().slice(0, 2)]).toEqual([['both', 'opponent'], ['both', 'local']]);
	});

	it('Lockout: a taken tile stays taken', async () => {
		const { host, guest } = await online(rules('lockout'), [wins(1)]);
		guest.plays(true);
		host.plays(true);
		expect([host.owners()[0], guest.owners()[0]]).toEqual(['opponent', 'local']);
	});

	it('Lockout: both finish a tile in the same moment: the host decides, both see the same', async () => {
		const { host, guest } = await online(rules('lockout'), [wins(1)]);
		// The guest's Froggi has not heard yet that the host was first.
		const board = guest.service.session.board;
		host.plays(true);
		guest.service.session.board = { ...board, tiles: board.tiles.map((t: BingoTile) => ({ ...t, completed: false, completedBy: null })) };
		guest.plays(true);
		expect([host.owners()[0], guest.owners()[0]]).toEqual(['local', 'opponent']);
	});

	it('a friend who closed Froggi and joins again has the tiles and the time they had, and only those', async () => {
		for (const rule of [1, 'lockout'] as const) {
			const fox = (id: number) => tile('win_with_character', 1, { characterId: id });
			const { host, guest } = await online(rules(rule), [fox(2), fox(20), fox(9)]);
			host.service.session.startedAt -= 60_000;
			host.plays(true, { character: 2 }); host.plays(true, { character: 20 });
			if (rule === 'lockout') guest.plays(true, { character: 9 });
			guest.client.emit('StopBingo');
			const back = side('Toad', 'TOAD#2');
			back.client.emit('BingoPeerConnect', 'http://host');
			await settle();
			const mine = rule === 'lockout' ? 'local' : null, theirs = rule === 'lockout' ? 'opponent' : null;
			expect(back.owners().slice(0, 3)).toEqual(['opponent', 'opponent', mine]);
			expect(Math.round((Date.now() - back.session()!.startedAt) / 1000)).toBe(60);
			back.plays(true, { character: 9 }); // the third of the row: theirs alone wins nothing
			expect([host.owners().slice(0, 3), back.owners().slice(0, 3)]).toEqual([['local', 'local', 'opponent'], ['opponent', 'opponent', 'local']]);
			expect([host.session()!.winState?.hasWon ?? false, back.session()!.winState?.hasWon ?? false]).toEqual([false, false]);
			expect(theirs === 'opponent' ? host.owners()[2] : 'opponent').toBe('opponent');
		}
	});

	it('a friend who is away for long is back as soon as they can', async () => {
		const { host, guest } = await online(rules(3), [wins(1)]);
		const away = new EventEmitter();
		away.on('connection', (ws) => ws.close());
		jest.useFakeTimers({ doNotFake: ['setImmediate'] });
		const pass = async (seconds: number) => {
			for (let i = 0; i < seconds; i++) {
				jest.advanceTimersByTime(1000);
				await new Promise((done) => setImmediate(done));
			}
		};
		FakeSocket.host = away;
		guest.service.link.socket.close();
		await pass(600);
		expect([host.session()!.opponentConnected, guest.session()!.opponentConnected]).toEqual([false, false]);
		expect(guest.sent.mock.calls.filter(([topic]: string[]) => topic === 'Notification')).toEqual([]);
		FakeSocket.host = host.wss;
		await pass(16);
		expect([host.session()!.opponentConnected, guest.session()!.opponentConnected]).toEqual([true, true]);
		guest.client.emit('StopBingo');
		jest.useRealTimers();
	});

	it('takes nothing from a stranger that would stop Froggi later', async () => {
		const host = side('Frog', 'FROG#1'), stranger = new FakeSocket();
		host.client.emit('BingoStartLobby');
		host.wss.emit('connection', stranger);
		stranger.emit('message', JSON.stringify({ type: 'BingoJoin', version: '2.0.0-beta.1', playerName: 5, twitchUsername: ['x'] }));
		expect(host.lobby()).toMatchObject({ opponentConnected: true, opponentName: 'Player 2' });
		stranger.emit('message', '5');
		stranger.emit('message', 'null');

		const guest = side('Toad', 'TOAD#2'), theirs = new EventEmitter();
		theirs.on('connection', (ws) => setImmediate(() => {
			const tell = (message: object) => ws.other.emit('message', JSON.stringify({ version: '2.0.0-beta.1', ...message }));
			tell({ type: 'BingoWelcome', playerName: 'x'.repeat(5000), settings: { boardSize: 3 } });
			for (const settings of [5, {}, { ...rules(3), timer: null }, { ...rules(3), winCondition: 'x' }]) tell({ type: 'BingoStart', board: board([wins(1)]), settings });
			for (const broken of [{ params: null }, { target: 'x' }, { challengeId: 'x' }]) tell({ type: 'BingoStart', board: board([{ ...wins(1), ...broken } as BingoTile]), settings: rules(3) });
		}));
		FakeSocket.host = theirs;
		guest.client.emit('BingoPeerConnect', 'http://host');
		await settle();
		expect(guest.session() ?? null).toBeNull();
		expect(guest.lobby()).toMatchObject({ opponentConnected: true, opponentName: 'x'.repeat(40) });
		expect(guest.lobby().settings).toBeUndefined();
		guest.plays(true);
	});

	it("the percent on a tile counts for both, also when the friend was first", async () => {
		const { host, guest } = await online(rules(3), [tile('lcancel_rate', 1, { percent: 40 }), tile('stocks_under_percent', 1, { percent: 20 })]);
		for (const { instanceId } of guest.session()!.board.tiles.slice(0, 2)) guest.client.emit('BingoDevSimulate', instanceId, 'local');
		expect(host.owners().slice(0, 2)).toEqual(['opponent', 'opponent']);
		expect([host.service.getLCancelRateRequired(), host.service.getStocksUnderPercentThreshold()]).toEqual([0.4, 20]);
	});

	it('progress is your own: a tile of the friend does not change it', async () => {
		const { host, guest } = await online(rules(3), [wins(5), wins(1)]);
		guest.plays(false);
		host.plays(true); host.plays(true); host.plays(true);
		expect([host.session()!.board.tiles[0].progress, guest.session()!.board.tiles[0].progress]).toEqual([3, 0]);
		guest.plays(true);
		expect([host.session()!.board.tiles[0].progress, guest.session()!.board.tiles[0].progress]).toEqual([3, 1]);
	});

	it('quitting takes back the tiles of that game, for both to see', async () => {
		for (const who of ['host', 'guest'] as const) {
			const sides = await online(rules(3), [tile('kill_nair')]);
			const me = sides[who], friend = who === 'host' ? sides.guest : sides.host;
			const frame = (f: number, stocks: number) => ({ frame: f, players: { 0: { post: { stocksRemaining: 4, percent: 0, lastAttackLanded: 13 } }, 1: { post: { stocksRemaining: stocks, percent: 90, lastHitBy: 0, actionStateId: 1 } } } }) as any;
			me.local.emit('GameSettings', { players: [{ playerIndex: 0, characterId: 2, connectCode: me.code }, { playerIndex: 1, characterId: 9 }], matchInfo: { mode: 'unranked' } } as any);
			me.local.emit('GameFrame', frame(1, 4)); me.local.emit('GameFrame', frame(2, 3));
			expect([me.owners()[0], friend.owners()[0]]).toEqual(['local', 'opponent']);
			me.ends(false, true);
			expect([me.owners()[0], friend.owners()[0]]).toEqual([null, null]);
		}
	});

	it('the first to reach the goal wins, and the board is final', async () => {
		for (const first of ['host', 'guest'] as const) {
			const sides = await online(rules(1), [wins(1), wins(2), wins(3)]);
			const winner = sides[first], loser = first === 'host' ? sides.guest : sides.host;
			loser.plays(true); loser.plays(true);
			winner.plays(true); winner.plays(true); winner.plays(true);
			loser.plays(true); loser.plays(true);
			expect([winner.session()!.winState!.localWinner, winner.session()!.winState!.oppWinner]).toEqual([true, false]);
			expect([loser.session()!.winState!.localWinner, loser.session()!.winState!.oppWinner]).toEqual([false, true]);
		}
	});

	it('Full Board: the first to complete every tile wins', async () => {
		const { host, guest } = await online(rules('full'), Array.from({ length: 9 }, () => wins(1)).map((t, i) => (i < 8 ? t : { ...t, target: 2 })));
		host.plays(true);
		guest.plays(true);
		expect(host.session()!.winState!.hasWon).toBe(false);
		guest.plays(true);
		expect([host.session()!.winState!.oppWinner, guest.session()!.winState!.localWinner]).toEqual([true, true]);
	});

	it('a new game keeps the friend, with a new board for both', async () => {
		const { host, guest } = await online(rules(3), [wins(1)]);
		host.plays(true);
		host.client.emit('BingoRestart', newSession(rules(2), [wins(2)]));
		await settle();
		expect([host.owners()[0], guest.owners()[0], guest.session()!.settings.winCondition, guest.session()!.opponentName]).toEqual([null, null, 2, 'Frog']);
		guest.plays(true); guest.plays(true);
		expect([host.owners()[0], guest.owners()[0]]).toEqual(['opponent', 'local']);
	});

	it('the host goes back to the lobby: the guest too, and the next game reaches them', async () => {
		const { host, guest } = await online(rules(3), [wins(1)]);
		host.client.emit('BingoEndToLobby');
		await settle();
		expect([host.session(), guest.session()]).toEqual([null, null]);
		expect([host.lobby().opponentConnected, guest.lobby().opponentName]).toEqual([true, 'Frog']);
		host.client.emit('StartBingo', newSession(rules(3), [wins(1)]));
		await settle();
		host.plays(true);
		expect(guest.owners()[0]).toBe('opponent');
	});

	it('the host stops: the guest is not left with a dead board', async () => {
		const { host, guest } = await online(rules(3), [wins(1)]);
		host.client.emit('StopBingo');
		await settle();
		expect([guest.session(), guest.lobby()]).toEqual([null, null]);
	});

	it('a lost connection: both see it, and the guest gets back in with everything both did', async () => {
		const { host, guest } = await online(rules(3), [wins(1), wins(2)]);
		host.plays(true);
		guest.service.link.socket.close();
		expect([host.session()!.opponentConnected, guest.session()!.opponentConnected]).toEqual([false, false]);
		host.plays(true); // host: both tiles
		guest.plays(true); // guest: the first tile, while offline
		guest.client.emit('BingoPeerConnect', 'http://host');
		await settle();
		expect([host.session()!.opponentConnected, guest.session()!.opponentConnected]).toEqual([true, true]);
		expect([host.owners().slice(0, 2), guest.owners().slice(0, 2)]).toEqual([['both', 'local'], ['both', 'opponent']]);
		guest.plays(true);
		expect(host.owners()[1]).toBe('both');
	});

	it('a cut line is noticed, and the guest comes back by itself', async () => {
		const { host, guest } = await online(rules(3), [wins(1), wins(2)]);
		jest.useFakeTimers();
		try {
			// The connection was made before the fake clock: a new one gets a ping we can turn off.
			guest.client.emit('BingoPeerConnect', 'http://host');
			await jest.advanceTimersByTimeAsync(10);
			expect([host.session()!.opponentConnected, guest.session()!.opponentConnected]).toEqual([true, true]);
			FakeSocket.dead = true;
			await jest.advanceTimersByTimeAsync(11000);
			FakeSocket.dead = false;
			host.plays(true);
			await jest.advanceTimersByTimeAsync(4000);
			expect([host.session()!.opponentConnected, guest.session()!.opponentConnected]).toEqual([true, true]);
			expect(guest.owners()[0]).toBe('opponent');
			expect(guest.sent.mock.calls.filter((c: any[]) => c[0] === 'Notification')).toEqual([]);
		} finally {
			FakeSocket.dead = false;
			jest.useRealTimers();
		}
	});

	it("another version: the friend is told why it doesn't work", async () => {
		const host = side('Frog', 'FROG#1'), guest = side('Toad', 'TOAD#2', '2.0.0-beta.2');
		FakeSocket.host = host.wss;
		host.client.emit('BingoStartLobby');
		guest.client.emit('BingoPeerConnect', 'http://host');
		await settle();
		expect(guest.sent.mock.calls.filter((c: any[]) => c[0] === 'Notification').map((c: any[]) => c[1])).toEqual([expect.stringContaining('2.0.0-beta.1')]);
		expect(host.lobby().opponentConnected).toBe(false);
	});
});

describe('chat votes with a friend', () => {
	const twitchRules = rules(3, { twitchEnabled: true, twitchChannel: 'frog' });

	it("the host's Froggi reads both chats, the guest's reads none", async () => {
		const { host, guest } = await online(twitchRules, [wins(1)]);
		expect([host.twitch.connect.mock.calls, host.twitch.connectSecond.mock.calls]).toEqual([[['frog']], [['toad']]]);
		expect(guest.twitch.connect).not.toHaveBeenCalled();
		host.client.emit('StopBingo');
	});

	it('both see the votes and the same board after them', async () => {
		const { host, guest } = await online(twitchRules, [wins(1), wins(2)]);
		host.client.emit('BingoDevStartVote');
		expect(guest.last('BingoVoteState').host.options).toEqual(host.last('BingoVoteState').host.options);
		host.service.executeSwap(); host.service.executeShuffle();
		const ids = (s: Side) => s.session()!.board.tiles.map((t) => t.instanceId);
		expect(ids(guest)).toEqual(ids(host));
		expect(guest.last('BingoTilesShuffled')).toEqual(host.last('BingoTilesShuffled'));
		host.client.emit('StopBingo');
	});

	it("a frozen tile only stops the one whose friend's chat froze it", async () => {
		for (const chat of ['host', 'guest'] as const) {
			const { host, guest } = await online(rules('full'), Array.from({ length: 9 }, () => wins(1)));
			host.service.executeFreeze(chat);
			const frozen = host.session()!.board.tiles.findIndex((t) => t.frozen);
			const [free, stopped] = chat === 'host' ? [host, guest] : [guest, host];
			stopped.plays(true);
			expect(stopped.owners()[frozen]).toBeNull();
			free.plays(true);
			expect(free.owners()[frozen]).toBe('local');
			host.client.emit('StopBingo');
		}
	});

	it('playing alone: the chat freezes your own tiles', () => {
		const me = side('Frog', 'FROG#1');
		me.client.emit('StartBingo', newSession(rules('full'), Array.from({ length: 9 }, () => wins(1)), 'solo'));
		me.service.executeFreeze('host');
		me.plays(true);
		expect(me.owners().filter((owner) => owner === 'local').length).toBeLessThan(9);
		me.client.emit('StopBingo');
	});
});

describe('best times', () => {
	it('a solo win is saved once by Froggi itself, with the page closed', () => {
		const me = side('Frog', 'FROG#1');
		me.client.emit('StartBingo', newSession(rules(1), [wins(1), wins(1), wins(1)], 'solo'));
		me.plays(true); me.plays(true);
		expect(me.records).toHaveBeenCalledTimes(1);
		expect(Object.keys(me.records.mock.calls[0][0])).toEqual(['3_1_easy']);
	});
});
