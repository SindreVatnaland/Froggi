import 'reflect-metadata';
import { EventEmitter } from 'events';
import { BingoService } from '../../electron/services/bingoService';
import { IronManService } from '../../electron/services/ironmanService';
import { TypedEmitter, type MessageEvents } from '../../frontend/src/lib/utils/customEventEmitter';
import type { BingoSession, BingoSettings, BingoTile } from '../../frontend/src/lib/models/types/bingo';
import type { IronManRoster, IronManSession, IronManSettings } from '../../frontend/src/lib/models/types/ironman';
import type { MinigameMatch } from '../../frontend/src/lib/models/types/minigame';
import { flippedMatch, isMatch, matchChances, minigameOf, newMatch, nextRound, roundNumber, roundWon } from '../../frontend/src/lib/utils/minigame';
import { FakeSocket } from './helpers/peers';

jest.mock('ws', () => require('./helpers/peers').FakeSocket);

const log = { info: jest.fn(), error: jest.fn(), warn: jest.fn(), debug: jest.fn() } as any;
const settle = async () => { await new Promise((done) => setTimeout(done, 10)); for (let i = 0; i < 5; i++) await new Promise((done) => setImmediate(done)); };

type Game = { character?: number; mode?: string; simulated?: boolean; replay?: boolean; id?: string };

/** A whole Froggi's two minigames: its game events (local), its buttons (client) and what it shows (sent). */
function side(name: string, code: string) {
	const local = new TypedEmitter(), client = new TypedEmitter(), sent = jest.fn(), bingo = new EventEmitter(), ironMan = new EventEmitter();
	const settings = {
		getTwitchUsername: () => '', getCurrentPlayerConnectCode: () => code, getBingoLeaderboard: () => ({}), setBingoLeaderboard: jest.fn(),
		getIronManLeaderboard: () => [], setIronManLeaderboard: jest.fn(), getIronManFullRosterLeaderboard: () => [], setIronManFullRosterLeaderboard: jest.fn(),
		getIronManStandardLeaderboard: () => [], setIronManStandardLeaderboard: jest.fn(),
	} as any;
	const twitch = { connect: jest.fn(), connectSecond: jest.fn(), disconnect: jest.fn(), disconnectSecond: jest.fn() } as any;
	const app = { getVersion: () => '2.0.0-beta.1' } as any, messages = { sendMessage: sent, bingoPeerWss: bingo, ironManPeerWss: ironMan } as any;
	const direct = { game: null, socketTo: () => new FakeSocket('friend') } as any;
	const services = { bingo: new BingoService(log, app, local, client, messages, settings, twitch, direct) as any, ironMan: new IronManService(log, app, local, client, messages, settings, direct) as any };
	local.emit('CurrentPlayer', { playerIndex: 0, displayName: name } as any);
	const all = (topic: keyof MessageEvents) => sent.mock.calls.filter(([sentTopic]) => sentTopic === topic).map(([, payload]) => payload);
	const bingoSession = () => (all('BingoState').at(-1)?.session ?? null) as BingoSession | null, ironManSession = () => (all('IronManState').at(-1)?.session ?? null) as IronManSession | null;
	return {
		name, code, local, client, wss: { bingo, ironMan }, services, all, bingoSession, ironManSession,
		minigame: () => minigameOf(bingoSession(), ironManSession()),
		match: () => minigameOf(bingoSession(), ironManSession())?.match,
		toasts: () => all('Notification') as unknown as string[],
		/** One of this player's own games against a stranger. */
		plays(won: boolean, options: Game = {}) {
			this.starts(options);
			this.ends(won, options);
		},
		starts({ character = 2, mode = 'unranked', simulated = false, replay = false, id = `${Math.random()}` }: Game = {}) {
			const players = [{ playerIndex: 0, characterId: 9, connectCode: 'ELSE#9' }, { playerIndex: 1, characterId: character, connectCode: code }];
			local.emit('GameSettings', { gameStartId: id, players, matchInfo: { mode }, isSimulated: simulated, isReplay: replay } as any);
		},
		ends(won: boolean, { character = 2 }: Game = {}) {
			const players = [{ playerIndex: 0, characterId: 9, connectCode: 'ELSE#9' }, { playerIndex: 1, characterId: character, connectCode: code }];
			const post = (playerIndex: number, stocksRemaining: number) => ({ post: { playerIndex, stocksRemaining, percent: 10 } });
			local.emit('PostGameStats', {
				gameEnd: { gameEndMethod: 2, lrasInitiatorIndex: -1, placements: [{ playerIndex: 1, position: won ? 0 : 1 }, { playerIndex: 0, position: won ? 1 : 0 }] },
				postGameStats: { overall: [], stocks: [], actionCounts: [] },
				lastFrame: { players: { 0: post(0, won ? 0 : 2), 1: post(1, won ? 2 : 0) } }, settings: { players, matchInfo: {} },
			} as any);
		},
	};
}
type Side = ReturnType<typeof side>;

// ── Bingo ────────────────────────────────────────────────────────────────────

const bingoRules = (extra: Partial<BingoSettings> = {}): BingoSettings => ({
	mode: 'free', boardSize: 3, difficulty: 'easy', winCondition: 1, lines: { rows: true, columns: true, diagonals: true }, requireQueueAfterGame: false,
	timer: { enabled: false, durationMinutes: 60 }, twitchEnabled: false, twitchChannel: '', ...extra,
});
let n = 0;
const tile = (): BingoTile => ({
	instanceId: `t${n++}`, challengeId: 'win_with_character', label: '', description: '', params: { difficulty: 'easy', target: 1, characterId: n % 26 }, progress: 0, target: 1, completed: false, completedBy: null, hasProgress: false,
});
const bingoStart = (settings: BingoSettings, role: BingoSession['role'] = 'host'): BingoSession => ({
	board: { id: `b${n++}`, size: 3, tiles: Array.from({ length: 9 }, tile), difficulty: 'easy', createdAt: 0 }, settings, startedAt: Date.now(), localPlayerIndex: 0, role,
	opponentConnected: true, localName: 'x', opponentName: null,
});
async function join(host: Side, name = 'Toad', game: 'bingo' | 'ironMan' = 'bingo') {
	const guest = side(name, `${name.toUpperCase()}#2`);
	FakeSocket.host = host.wss[game];
	guest.client.emit(game === 'bingo' ? 'BingoPeerConnect' : 'IronManPeerConnect', 'http://host');
	await settle();
	return guest;
}
async function bingo(extra: Partial<BingoSettings> = {}) {
	const host = side('Frog', 'FROG#1'), settings = bingoRules(extra);
	host.client.emit('BingoStartLobby');
	host.client.emit('BingoUpdateLobbySettings', settings);
	const guest = await join(host);
	host.client.emit('StartBingo', bingoStart(settings));
	await settle();
	return { host, guest };
}
/** Tiles 0, 1 and 2 are the first row. */
const does = (who: Side, tiles = [0, 1, 2]) => tiles.forEach((i) => who.client.emit('BingoDevSimulate', who.bingoSession()!.board.tiles[i].instanceId, 'local'));
const seen = ({ match }: Side) => { const m = match(); return m ? { score: m.score, round: m.roundWinner, winner: m.winner } : m; };

// ── Iron Man ─────────────────────────────────────────────────────────────────

const ironManRules = (extra: Partial<IronManSettings> = {}): IronManSettings => ({ variant: 'full_roster', rosterSize: 2, hideOpponent: false, stocksPerChar: 4, charOrder: 'fixed', charSelection: 'pick', randomSync: 'shared', ...extra });
const roster = (...ids: number[]): IronManRoster => ({ slots: ids.map((characterId) => ({ characterId, depleted: false, completed: false, stocksRemaining: 4 })), currentIndex: 0 });
const ironManStart = (role: IronManSession['role'], settings: IronManSettings, chars: number[]): IronManSession => ({
	settings, localRoster: roster(...chars), opponentRoster: null, role, localName: role, opponentName: null, localPlayerIndex: null, opponentConnected: true, startedAt: Date.now(), winner: null, pendingCarryStocks: null,
});
async function ironMan(extra: Partial<IronManSettings> = {}) {
	const host = side('Frog', 'FROG#1'), settings = ironManRules(extra);
	host.client.emit('IronManStartLobby', settings);
	const guest = await join(host, 'Toad', 'ironMan');
	host.client.emit('StartIronMan', ironManStart('host', settings, [2, 20]));
	guest.client.emit('StartIronMan', ironManStart('guest', settings, [9, 0]));
	return { host, guest };
}
/** Wins a game with every character that is left. */
const finishes = (who: Side) => who.ironManSession()!.localRoster.slots.filter((slot) => !slot.completed).forEach((slot) => who.plays(true, { character: slot.characterId }));
const left = (list: IronManRoster | null) => list!.slots.filter((slot) => !slot.completed && !slot.depleted).map((slot) => slot.characterId);

const GAMES = {
	Bingo: { key: 'bingo', start: (bestOf: 1 | 3 | 5) => bingo({ bestOf }), wins: (who: Side) => does(who), end: 'StopBingo', id: (who: Side) => who.bingoSession()!.board.id, lobby: 'BingoLobbyState' },
	'Iron Man': { key: 'ironMan', start: (bestOf: 1 | 3 | 5) => ironMan({ bestOf }), wins: finishes, end: 'StopIronMan', id: (who: Side) => who.match()!.roundId, lobby: 'IronManLobbyState' },
} as const;

describe('the rounds of a match', () => {
	const round = (match: MinigameMatch, ...winners: ('local' | 'opponent' | 'draw')[]) => winners.reduce((now, winner, i) => nextRound(roundWon(now, winner), `r${i}`), match);

	it('best of 1, 3 and 5: who has more than half of the rounds has won', () => {
		expect(roundWon(newMatch(undefined, 'a'), 'opponent')).toMatchObject({ bestOf: 1, score: [0, 1], roundWinner: 'opponent', winner: 'opponent' });
		expect(roundWon(newMatch(3, 'a'), 'local').winner).toBeNull();
		expect(roundWon(round(newMatch(3, 'a'), 'local', 'opponent'), 'opponent')).toMatchObject({ score: [1, 2], winner: 'opponent' });
		expect(roundWon(round(newMatch(5, 'a'), 'local', 'opponent', 'local'), 'local')).toMatchObject({ score: [3, 1], winner: 'local' });
	});

	it('a draw gives no point, and the round keeps its number', () => {
		const first = newMatch(3, 'a'), draw = roundWon(first, 'draw');
		expect([draw.score, draw.winner, roundNumber(first), roundNumber(draw), roundNumber(nextRound(draw, 'b'))]).toEqual([[0, 0], null, 1, 1, 1]);
		const won = roundWon(nextRound(draw, 'b'), 'local');
		expect([roundNumber(won), roundNumber(nextRound(won, 'c'))]).toEqual([1, 2]);
	});

	it('the friend sees it the other way round, and only what is a match is taken from outside', () => {
		const match = roundWon(newMatch(3, 'a'), 'local');
		expect(flippedMatch(match)).toMatchObject({ score: [0, 1], roundWinner: 'opponent', winner: null });
		expect([isMatch(match), isMatch(JSON.parse(JSON.stringify(flippedMatch(match))))]).toEqual([true, true]);
		for (const wrong of [undefined, null, {}, { bestOf: 7 }, { score: [1] }, { score: [0, -1] }, { score: [0, 'x'] }, { roundWinner: 'x' }, { winner: undefined }, { id: 5 }, { roundId: 'x'.repeat(50) }]) {
			expect(isMatch((wrong && Object.keys(wrong).length ? { ...match, ...wrong } : wrong) as any)).toBe(false);
		}
	});

	it('the chance to win the match follows the rounds, and how far each is in this one', () => {
		const at = (mine: number, theirs: number, match = newMatch(3, 'a')) => Math.round(matchChances({ progress: { mine, theirs, goal: 3, unit: 'lines' }, match })[0] * 100);
		expect([at(0, 0), at(2, 0), at(0, 2), at(3, 0, roundWon(newMatch(3, 'a'), 'local')), at(0, 3, roundWon(newMatch(1, 'a'), 'opponent'))]).toEqual([50, 69, 31, 75, 0]);
		const start = performance.now();
		for (const goal of [16, 25, 26]) expect(matchChances({ progress: { mine: 0, theirs: 0, goal, unit: 'tiles' }, match: newMatch(5, 'a') })[0]).toBeCloseTo(0.5, 6);
		expect(performance.now() - start).toBeLessThan(1000); // it stood still for good at these
	});
});

describe.each(Object.entries(GAMES))('a match of %s against a friend', (_name, game) => {
	it('is a best of 1 when nobody chose: the first round decides it', async () => {
		const { host, guest } = await game.start(1);
		expect([seen(host), seen(guest)]).toEqual([{ score: [0, 0], round: null, winner: null }, { score: [0, 0], round: null, winner: null }]);
		game.wins(guest);
		expect([seen(host), seen(guest)]).toEqual([{ score: [0, 1], round: 'opponent', winner: 'opponent' }, { score: [1, 0], round: 'local', winner: 'local' }]);
		host.client.emit('MinigameNextRound'); // there is none
		expect(seen(host)!.winner).toBe('opponent');
	});

	it('a game of Melee gives no point, a whole round gives one, and both always see the same', async () => {
		const { host, guest } = await game.start(3);
		host.plays(true, { character: 2 });
		expect([seen(host)!.score, seen(guest)!.score]).toEqual([[0, 0], [0, 0]]);
		game.wins(host);
		expect([seen(host), seen(guest)]).toEqual([{ score: [1, 0], round: 'local', winner: null }, { score: [0, 1], round: 'opponent', winner: null }]);
	});

	it('the host goes on: the next round is empty for both, and the last one decides the match', async () => {
		const { host, guest } = await game.start(3), match = host.match()!.id;
		game.wins(host);
		const first = game.id(host);
		guest.client.emit('MinigameNextRound'); // only the host
		expect([game.id(host), game.id(guest)]).toEqual([first, first]);
		host.client.emit('MinigameNextRound');
		await settle();
		expect(game.id(host)).not.toBe(first);
		expect(game.id(guest)).toBe(game.id(host));
		expect([host.minigame()!.progress, guest.minigame()!.progress].map(({ mine, theirs }) => [mine, theirs])).toEqual([[0, 0], [0, 0]]);
		expect([seen(host), seen(guest)]).toEqual([{ score: [1, 0], round: null, winner: null }, { score: [0, 1], round: null, winner: null }]);
		host.client.emit('MinigameNextRound'); // this one is not over
		expect(game.id(guest)).toBe(game.id(host));
		game.wins(guest);
		host.client.emit('MinigameNextRound');
		await settle();
		game.wins(guest);
		expect([seen(host), seen(guest)]).toEqual([{ score: [1, 2], round: 'opponent', winner: 'opponent' }, { score: [2, 1], round: 'local', winner: 'local' }]);
		expect([host.match()!.id, guest.match()!.id]).toEqual([match, match]);
	});

	it('the guest loses the connection and comes back into the next round, with nothing of the old one', async () => {
		const { host, guest } = await game.start(5);
		game.wins(guest);
		guest.services[game.end === 'StopBingo' ? 'bingo' : 'ironMan'].link.socket.close();
		host.client.emit('MinigameNextRound');
		const back = await join(host, 'Toad', game.end === 'StopBingo' ? 'bingo' : 'ironMan');
		expect(seen(back)).toEqual({ score: [1, 0], round: null, winner: null });
		expect([back.minigame()!.progress.mine, back.minigame()!.progress.theirs, game.id(back)]).toEqual([0, 0, game.id(host)]);
		game.wins(back);
		expect([seen(host)!.score, seen(back)!.score]).toEqual([[0, 2], [2, 0]]);
		guest.client.emit(game.end);
	});

	it('a friend who closed Froggi and joins after the round is over sees who won it', async () => {
		const { host, guest } = await game.start(3);
		game.wins(host);
		guest.services[game.key].link.close();
		const back = await join(host, 'Toad', game.key);
		expect(seen(back)).toEqual({ score: [0, 1], round: 'opponent', winner: null });
	});

	it('the friend leaves: the match is over for the host too, who waits for the next one with the same rules', async () => {
		const { host, guest } = await game.start(5);
		game.wins(guest);
		guest.client.emit(game.end);
		await settle();
		expect([host.minigame(), guest.minigame(), host.all(game.lobby).at(-1), host.toasts()]).toEqual([
			null, null, expect.objectContaining({ role: 'host', opponentConnected: false, settings: expect.objectContaining({ bestOf: 5 }) }), ['Toad left the game.'],
		]);
		expect(guest.toasts()).toEqual([]);
		const next = await join(host, 'Reed', game.key);
		expect([host.all(game.lobby).at(-1), next.all(game.lobby).at(-1)]).toEqual([expect.objectContaining({ opponentConnected: true, opponentName: 'Reed' }), expect.objectContaining({ role: 'guest', settings: expect.objectContaining({ bestOf: 5 }) })]);
	});

	it('the friend leaves after the last round: the result stays', async () => {
		const { host, guest } = await game.start(1);
		game.wins(host);
		guest.client.emit(game.end);
		await settle();
		expect([seen(host), host.toasts()]).toEqual([{ score: [1, 0], round: 'local', winner: 'local' }, []]);
	});

	it('somebody else gets no points of the friend who was there before them', async () => {
		const { host, guest } = await game.start(3);
		game.wins(guest);
		guest.services[game.key].link.close(); // lost, or Froggi was closed
		await settle();
		expect(seen(host)).toEqual({ score: [0, 1], round: 'opponent', winner: null });
		const reed = await join(host, 'Reed', game.key);
		expect([host.minigame(), reed.minigame(), host.all(game.lobby).at(-1).opponentName, host.toasts()]).toEqual([null, null, 'Reed', ['Reed joined instead of Toad.']]);
		if (game.key === 'bingo') host.client.emit('StartBingo', bingoStart(bingoRules({ bestOf: 3 })));
		else for (const [who, role] of [[host, 'host'], [reed, 'guest']] as const) who.client.emit('StartIronMan', ironManStart(role, ironManRules({ bestOf: 3 }), [2, 20]));
		await settle();
		expect([seen(host), seen(reed), host.minigame()!.names]).toEqual([{ score: [0, 0], round: null, winner: null }, { score: [0, 0], round: null, winner: null }, ['Frog', 'Reed']]);
	});

	it('leaving or ending leaves nothing behind, and the next one starts at 0-0', async () => {
		for (const who of ['host', 'guest'] as const) {
			const sides = await game.start(3);
			game.wins(sides.host);
			sides[who].client.emit(game.end);
			await settle();
			expect(sides[who].minigame()).toBeNull();
			if (who === 'host') expect(sides.guest.minigame()).toBeNull();
			else expect(sides.host.minigame()).toBeNull();
		}
		const { host, guest } = await game.start(3);
		expect([seen(host)!.score, seen(guest)!.score]).toEqual([[0, 0], [0, 0]]);
	});

	it('only unranked games count, and simulated ones: with a friend and alone', async () => {
		const { host, guest } = await game.start(3);
		for (const mode of ['ranked', 'direct', 'teams', 'local'] as const) { host.plays(true, { character: 2, mode }); guest.plays(true, { character: 9, mode }); }
		const done = ({ bingoSession, ironManSession }: Side) => (bingoSession()?.board.tiles.filter((t) => t.completed) ?? ironManSession()!.localRoster.slots.filter((slot) => slot.completed)).length;
		expect([done(host), done(guest)]).toEqual([0, 0]);
		const character = host.bingoSession()?.board.tiles[0].params.characterId ?? 2;
		host.plays(true, { character, mode: 'local', simulated: true });
		expect(done(host)).toBe(1);

		const alone = side('Frog', 'FROG#1');
		if (game.end === 'StopBingo') alone.client.emit('StartBingo', bingoStart(bingoRules(), 'solo'));
		else alone.client.emit('StartIronMan', ironManStart('solo', ironManRules(), [2, 20]));
		const mine = alone.bingoSession()?.board.tiles[0].params.characterId ?? 2;
		for (const mode of ['ranked', 'direct', 'local'] as const) alone.plays(true, { character: mine, mode });
		expect(done(alone)).toBe(0);
		alone.plays(true, { character: mine });
		expect([done(alone), alone.match() ?? null, alone.minigame()!.progress.theirs]).toEqual([1, null, null]);
	});
});

describe('how far each is', () => {
	it('Bingo: tiles or lines, by its rules', async () => {
		const { host, guest } = await bingo({ winCondition: 2 });
		does(host); does(guest, [0, 1]);
		expect([host.minigame(), guest.minigame()?.progress]).toEqual([
			expect.objectContaining({ game: 'bingo', names: ['Frog', 'Toad'], progress: { mine: 1, theirs: 0, goal: 2, unit: 'lines' } }), { mine: 0, theirs: 1, goal: 2, unit: 'lines' },
		]);
		const full = await bingo({ winCondition: 'full' });
		does(full.host); does(full.guest, [0, 1]);
		expect(full.guest.minigame()!.progress).toEqual({ mine: 2, theirs: 3, goal: 9, unit: 'tiles' });
	});

	it('Iron Man: characters done, in Standard the ones the other has lost', async () => {
		const race = await ironMan();
		race.host.plays(true, { character: 2 });
		expect([race.host.minigame()!.progress, race.guest.minigame()!.progress]).toEqual([{ mine: 1, theirs: 0, goal: 2, unit: 'characters' }, { mine: 0, theirs: 1, goal: 2, unit: 'characters' }]);
		const crew = await ironMan({ variant: 'standard' });
		crew.host.plays(false, { character: 2 });
		expect([crew.host.minigame()!.progress, crew.guest.minigame()!.progress]).toEqual([{ mine: 0, theirs: 1, goal: 2, unit: 'characters' }, { mine: 1, theirs: 0, goal: 2, unit: 'characters' }]);
	});
});

describe('a game that runs already when a round begins', () => {
	it('Bingo: counts for nothing, and each page knows it', async () => {
		const { host, guest } = await bingo({ bestOf: 3 }), next = bingoStart(bingoRules({ bestOf: 3 })), character = next.board.tiles[0].params.characterId as number;
		expect([host.bingoSession()!.gameBefore, guest.bingoSession()!.gameBefore]).toEqual([undefined, undefined]);
		host.starts({ character, id: 'mine' });
		guest.starts({ character, id: 'theirs' });
		host.client.emit('StartBingo', next);
		await settle();
		expect([host.bingoSession()!.gameBefore, guest.bingoSession()!.gameBefore]).toEqual(['mine', 'theirs']);
		host.ends(true, { character }); guest.ends(true, { character });
		expect(host.bingoSession()!.board.tiles[0].completedBy).toBeNull();
		host.plays(true, { character });
		expect(host.bingoSession()!.board.tiles[0].completedBy).toBe('local');
	});

	it('Iron Man: the same, and when the friend was not ready before it', async () => {
		const host = side('Frog', 'FROG#1'), settings = ironManRules({ bestOf: 3 });
		host.client.emit('IronManStartLobby', settings);
		const guest = await join(host, 'Toad', 'ironMan'), before = (who: Side) => who.ironManSession()!.gameBefore;
		host.client.emit('StartIronMan', ironManStart('host', settings, [2, 20]));
		host.starts({ id: 'early' });
		guest.client.emit('StartIronMan', ironManStart('guest', settings, [9, 0]));
		expect([before(host), before(guest)]).toEqual(['early', undefined]);
		host.ends(true);
		expect(left(host.ironManSession()!.localRoster)).toEqual([2, 20]);
		finishes(host);
		host.starts({ id: 'mine' });
		guest.starts({ character: 9, id: 'theirs' });
		host.client.emit('MinigameNextRound');
		expect([before(host), before(guest)]).toEqual(['mine', 'theirs']);
		host.ends(true); guest.ends(true, { character: 9 });
		expect([left(host.ironManSession()!.localRoster), left(host.ironManSession()!.opponentRoster)]).toEqual([[2, 20], [9, 0]]);
		host.plays(true);
		expect(left(guest.ironManSession()!.opponentRoster)).toEqual([20]);
	});
});

describe('Bingo', () => {
	it('both have a line in the same moment (a swap of the chat): a draw, no point, and the round is played again', async () => {
		const { host, guest } = await bingo({ bestOf: 3 });
		does(guest);
		host.client.emit('MinigameNextRound');
		await settle();
		const { bingo: service } = host.services, first = service.session.board.id;
		for (const i of [0, 1, 2]) {
			service.session.board.tiles[i].progress = service.session.board.tiles[i].target;
			service.theirTiles.add(service.session.board.tiles[i + 3].instanceId);
		}
		service.updateOwners();
		expect([seen(host), seen(guest)]).toEqual([{ score: [0, 1], round: 'draw', winner: null }, { score: [1, 0], round: 'draw', winner: null }]);
		host.client.emit('MinigameNextRound');
		await settle();
		expect([seen(host), seen(guest), roundNumber(host.match()!)]).toEqual([{ score: [0, 1], round: null, winner: null }, { score: [1, 0], round: null, winner: null }, 2]);
		expect([guest.bingoSession()!.board.id === first, guest.bingoSession()!.board.id === host.bingoSession()!.board.id]).toEqual([false, true]);
	});

	it('a tile that the host had first is no win, and the clock goes on', async () => {
		const { host, guest } = await bingo({ winCondition: 'lockout', bestOf: 3 });
		does(guest, [0, 1, 2, 3]);
		const { session } = guest.services.bingo as { session: BingoSession };
		const last = session.board.tiles[4], board = JSON.parse(JSON.stringify(session.board));
		does(host, [4]);
		Object.assign(session.board, board); // the guest's Froggi has not heard of it yet
		guest.services.bingo.theirTiles.delete(last.instanceId);
		guest.client.emit('BingoDevSimulate', last.instanceId, 'local');
		expect([seen(host)!.round, seen(guest)!.round, guest.bingoSession()!.winState!.hasWon, guest.bingoSession()!.endedAt]).toEqual([null, null, false, undefined]);
	});

	it('a new game in the middle is a new match', async () => {
		const { host, guest } = await bingo({ bestOf: 3 });
		does(host);
		const { id } = host.match()!;
		host.client.emit('StartBingo', bingoStart(bingoRules({ bestOf: 5 })));
		await settle();
		expect(host.match()!.id).not.toBe(id);
		expect([host.match()!.bestOf, guest.match()!.bestOf, seen(host)!.score, seen(guest)!.score]).toEqual([5, 5, [0, 0], [0, 0]]);
	});
});

describe('Iron Man', () => {
	it('the next round has the same characters, all of them, and what comes too late does not count for it', async () => {
		const { host, guest } = await ironMan({ bestOf: 3 });
		host.plays(true, { character: 2 });
		finishes(guest);
		const late = { type: 'IronManRosterUpdate', roster: guest.ironManSession()!.localRoster, roundId: guest.match()!.roundId };
		host.client.emit('MinigameNextRound');
		expect([left(host.ironManSession()!.localRoster), left(host.ironManSession()!.opponentRoster), left(guest.ironManSession()!.localRoster), left(guest.ironManSession()!.opponentRoster)]).toEqual([[2, 20], [9, 0], [9, 0], [2, 20]]);
		guest.services.ironMan.link.send(late);
		expect([left(host.ironManSession()!.opponentRoster), seen(host)!.score, host.ironManSession()!.winner]).toEqual([[9, 0], [0, 1], null]);
	});

	it('the host decides: a guest who is done while the line is cut wins when they are back', async () => {
		const { host, guest } = await ironMan({ bestOf: 3 });
		const { link } = guest.services.ironMan;
		link.socket.close();
		finishes(guest);
		expect([seen(guest)!.round, guest.ironManSession()!.winner]).toEqual([null, null]);
		guest.plays(true, { character: 9 }); // everybody is done: nothing to say about it
		expect(guest.all('Notification')).toEqual([]);
		link.connect(() => new FakeSocket('friend') as any, { type: 'IronManJoin', playerName: 'Toad' });
		await settle();
		expect([seen(host), seen(guest), guest.ironManSession()!.winner]).toEqual([{ score: [0, 1], round: 'opponent', winner: null }, { score: [1, 0], round: 'local', winner: null }, 'local']);
	});

	it('two at one computer have rounds too, in their offline games and no others', () => {
		const here = side('Frog', 'FROG#1');
		here.client.emit('StartIronMan', { ...ironManStart('local', ironManRules({ bestOf: 3 }), [9]), opponentRoster: roster(2) }); // port 1 is P1
		for (const mode of ['ranked', 'unranked', 'direct']) here.plays(true, { mode }); // one of them plays a stranger in between
		here.plays(true, { mode: 'local', replay: true }); // they watch an old game
		expect(here.minigame()!.progress).toMatchObject({ mine: 0, theirs: 0 });
		here.plays(true, { character: 2, mode: 'local' });
		expect(seen(here)).toEqual({ score: [0, 1], round: 'opponent', winner: null });
		here.client.emit('MinigameNextRound');
		expect([seen(here), left(here.ironManSession()!.opponentRoster)]).toEqual([{ score: [0, 1], round: null, winner: null }, [2]]);
	});
});

describe.each([['Bingo', bingo, 'StopBingo'], ['Iron Man', ironMan, 'StopIronMan']] as const)("the friend's running game in %s", (_name, start, stop) => {
	const frame = (number: number, stocks = 4) => ({ frame: number, players: { 0: { post: { playerIndex: 0, stocksRemaining: 4, percent: 0 } }, 1: { post: { playerIndex: 1, stocksRemaining: stocks, percent: 12 } } } }) as any;
	const starts = (who: Side, character = 20) => {
		who.local.emit('CurrentPlayers', [{ playerIndex: 1 }, { playerIndex: 0 }] as any);
		who.local.emit('RecentGames', [{ score: [2, 1] }] as any);
		who.local.emit('GameSettings', { gameStartId: `${Math.random()}`, stageId: 31, players: [{ playerIndex: 0, characterId: 9, connectCode: 'ELSE#9' }, { playerIndex: 1, characterId: character, characterColor: 3, connectCode: who.code }], matchInfo: { mode: 'unranked' } } as any);
	};
	const shown = (who: Side) => who.all('OpponentGameState').at(-1);

	it('each sees it while it is played, and it stops when the game is over', async () => {
		const { host, guest } = await start();
		for (const [me, friend] of [[host, guest], [guest, host]]) {
			starts(me);
			me.local.emit('GameFrame', frame(1));
			expect(shown(friend)).toMatchObject({ playerIndex: 1, score: [2, 1], settings: { stageId: 31, players: [{ playerIndex: 1, characterId: 20, characterColor: 3 }, { playerIndex: 0, characterId: 9 }] }, frame: { frame: 1 } });
			me.local.emit('GameState', 'Running' as any);
			me.local.emit('GameState', 'Paused' as any);
			expect(shown(friend).frame).not.toBeNull();
			me.local.emit('GameState', 'Game End' as any);
			expect(shown(friend)).toMatchObject({ playerIndex: 1, frame: null }); // who they are stays for the overlays
			const before = friend.all('OpponentGameState').length;
			me.local.emit('GameState', 'Inactive' as any);
			expect(friend.all('OpponentGameState').length).toBe(before);
		}
	});

	it('stops when the friend leaves, and when I do', async () => {
		for (const leaves of ['host', 'guest'] as const) {
			const sides = await start();
			for (const who of [sides.host, sides.guest]) { starts(who); who.local.emit('GameFrame', frame(1)); }
			sides[leaves].client.emit(stop);
			await settle();
			expect([shown(sides.host), shown(sides.guest)]).toEqual([null, null]);
		}
	});

	it('takes nothing from a stranger that would stop an overlay', async () => {
		const { host, guest } = await start();
		const { link } = guest.services[stop === 'StopBingo' ? 'bingo' : 'ironMan'];
		const good = { settings: { stageId: 31, players: [{ playerIndex: 0, characterId: 2, characterColor: 0 }] }, frame: { players: {} }, score: [0, 0], playerIndex: 0 };
		for (const wrong of [null, 5, {}, { ...good, score: 'x' }, { ...good, frame: 5 }, { ...good, settings: { players: 'x' } }, { ...good, settings: { players: [null] } }, { ...good, settings: { players: [{ playerIndex: 0, characterId: '../x' }] } }]) link.send({ type: 'OpponentFrame', opponent: wrong });
		expect(shown(host)).toBeUndefined();
		link.send({ type: 'OpponentFrame', opponent: good });
		expect(shown(host)).toEqual(good);
	});
});

describe('who the friend plays in Iron Man', () => {
	it('is their own character, not the one of the stranger I play', async () => {
		const { host, guest } = await ironMan();
		const now = () => host.all('IronManCurrentChar').at(-1);
		host.local.emit('GameSettings', { gameStartId: 'x', players: [{ playerIndex: 0, characterId: 0, connectCode: 'ELSE#9' }, { playerIndex: 1, characterId: 2, connectCode: 'FROG#1' }], matchInfo: { mode: 'unranked' } } as any);
		expect(now()).toEqual({ localCharId: 2, oppCharId: null });
		guest.local.emit('GameSettings', { gameStartId: 'y', players: [{ playerIndex: 0, characterId: 9, connectCode: 'TOAD#2' }, { playerIndex: 1, characterId: 7, connectCode: 'ELSE#8' }], matchInfo: { mode: 'unranked' } } as any);
		guest.local.emit('GameFrame', { frame: 1, players: { 0: { post: { playerIndex: 0 } } } } as any);
		expect(now()).toEqual({ localCharId: 2, oppCharId: 9 });
		guest.local.emit('GameState', 'Game End' as any);
		expect(now()).toEqual({ localCharId: 2, oppCharId: null });
	});
});
