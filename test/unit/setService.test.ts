import "reflect-metadata";
import { EventEmitter } from 'events';
import { ElectronSetService, DEFAULT_COUNTERPICKS, DEFAULT_STARTERS, setSlotResult } from '../../electron/services/setService';
import { ElectronStrikeStore } from '../../electron/services/store/storeStrike';
import type { StrikeState } from '../../frontend/src/lib/models/types/stageStriking';
import type { GameStats } from '../../frontend/src/lib/models/types/slippiData';
import { bansLeft, finalScore, handsShown, mustAct, setWinnerOf, stageStatus, timerText } from '../../frontend/src/lib/utils/strikeStageStatus';
import { isAllowedUnauthenticated } from '../../frontend/src/lib/utils/authTopics';
import { LiveStatsScene } from '../../frontend/src/lib/models/enum';
import { nulled } from '../../frontend/src/lib/models/types/slippiTypes';
import { storeFrom } from './helpers/storeFrom';
import { svelteRuntime } from './helpers/svelteRuntime';

const log = { info: jest.fn(), debug: jest.fn(), warn: jest.fn(), error: jest.fn() };

function setup(persisted?: StrikeState, gameSettings?: unknown) {
	const clientEmitter = new EventEmitter();
	const localEmitter = new EventEmitter();
	const strikeStore = new ElectronStrikeStore(log as never, new Map<string, unknown>([['strike.state', persisted], ['strike.tokens', { 1: 'a'.repeat(24), 2: 'b'.repeat(24) }]]) as never, { sendMessage: () => undefined } as never);
	/** The set's own list is the one on stream. */
	let onStream = true;
	const storeGames = { getSetList: () => 'set', getRecentGameId: () => 'set', isSetList: () => onStream, toSetList: jest.fn(), newList: jest.fn(async () => { onStream = true; }), turnNamed: jest.fn(), hideMatch: jest.fn(), showList: () => localEmitter.emit('RecentGames', games) };
	let games: GameStats[] = [];
	let scene = LiveStatsScene.Menu;
	const setStatsScene = jest.fn((x) => { scene = x; });
	const storeLiveStats = { playing: undefined as GameStats['settings'] | undefined, setStatsScene, autoScene: setStatsScene, getStatsScene: () => scene, getGameSettings: () => gameSettings, setBestOf: jest.fn(), getMatch: () => null };
	const messageHandler = { sendMessage: jest.fn(), getPublicUrl: () => undefined };
	const service = new ElectronSetService(log as never, clientEmitter as never, localEmitter as never, strikeStore as never, storeGames as never, storeLiveStats as never, messageHandler as never, { tagOf: () => undefined } as never);
	return { service, clientEmitter, localEmitter, state: () => service.getState(), scene: () => scene, setScene: (x: LiveStatsScene) => { scene = x; }, setBestOf: storeLiveStats.setBestOf, storeLiveStats, messageHandler, strikeStore, storeGames, tokens: () => strikeStore.getPlayerTokens()!,
		/** The list on stream has exactly these games now. */
		list: (...now: GameStats[]) => { games = now; localEmitter.emit('RecentGames', games); },
		otherList: () => { onStream = false; } };
}

/** Play game 1 through to 'playing': chars → RPS (P1 wins) → P1 strikes first. */
function toGame1(service: ElectronSetService, bestOf: 3 | 5 = 3, allowAgreement = true, names: [string, string] = ['A', 'B']) {
	service.startSet(names[0], names[1], bestOf, allowAgreement);
	service.playerConnect(1);
	service.playerConnect(2);
	service.selectCharacter(1, 2);
	service.selectCharacter(2, 20);
	service.rpsChoice(1, 'rock');
	service.rpsChoice(2, 'scissors');
	service.rpsWinnerOrder(1);
	const [a, b, c, d] = DEFAULT_STARTERS;
	service.strikeStage(a); // P1 strikes 1
	service.strikeStage(b); // P2 strikes 2
	service.strikeStage(c);
	service.strikeStage(d); // P1 strikes 1 → 1 left
}

const slippiGame = (winnerPort: number, stageId = 31, ports: [number, number] = [0, 1]): GameStats => ({
	gameEnd: { gameEndMethod: 2, lrasInitiatorIndex: -1, placements: ports.map((p) => ({ playerIndex: p, position: p === winnerPort ? 0 : 1 })) },
	isMock: false, isReplay: false, postGameStats: null, score: [0, 0], timestamp: null,
	lastFrame: { frame: 1, players: Object.fromEntries(ports.map((p, i) => [p, { post: { stocksRemaining: i + 1, percent: i * 10 } }])) },
	settings: { stageId, players: ports.map((p) => ({ playerIndex: p, port: p + 1, connectCode: '' })), matchInfo: {} },
} as unknown as GameStats);

const P1 = 'a'.repeat(24);
const P2 = 'b'.repeat(24);

afterEach(() => jest.useRealTimers());

describe('Stage striking — ruleset', () => {
	it('uses the current singles stage list', () => {
		expect(DEFAULT_STARTERS).toEqual([2, 8, 28, 31, 32]);
		expect(DEFAULT_COUNTERPICKS).toEqual([3]);
	});

	it('game 1: characters first, then RPS, then the winner chooses strike order', () => {
		const { service, state } = setup();
		service.startSet('A', 'B', 3);
		expect(state().phase).toBe('charSelect');
		service.selectCharacter(1, 2);
		expect(state().phase).toBe('charSelect');
		service.selectCharacter(2, 20);
		expect(state().phase).toBe('rps');
		service.rpsChoice(1, 'paper');
		service.rpsChoice(2, 'scissors');
		expect(state().phase).toBe('rpsResult');
		expect(state().currentStriker).toBe(2);
		service.rpsWinnerOrder(1); // P2 won RPS and lets P1 strike first
		expect(state().phase).toBe('striking');
		expect(state().currentStriker).toBe(1);
		expect(state().strikeOrder).toEqual([[1, 1], [2, 2], [1, 1]]);
	});

	it('striking 1-2-1 leaves one starter and goes straight to playing', () => {
		const { service, state } = setup();
		toGame1(service);
		expect(state().phase).toBe('playing');
		expect(state().finalStageId).toBe(DEFAULT_STARTERS[4]);
		expect(state().characters).toEqual({ p1: 2, p2: 20 });
	});

	it('game 2 (Bo3): winner bans 1, loser picks (minus DSR), winner then loser pick characters', () => {
		const { service, state } = setup();
		toGame1(service);
		service.reportWinner(1);
		expect(state().phase).toBe('stageBan');
		expect(state().currentStriker).toBe(1);
		expect(state().stages.sort()).toEqual([...DEFAULT_STARTERS, ...DEFAULT_COUNTERPICKS].sort());
		service.strikeStage(3);
		expect(state().phase).toBe('stagePick');
		expect(state().currentStriker).toBe(2);
		expect(state().stages).not.toContain(3);
		service.pickStage(31);
		expect(state().phase).toBe('charLock');
		service.selectCharacter(2, 9); // loser can't lock first
		expect(state().phase).toBe('charLock');
		service.selectCharacter(1, 2);
		service.selectCharacter(2, 9);
		expect(state().phase).toBe('playing');
	});

	it('DSR: the loser cannot pick a stage they already won on', () => {
		const { service, state } = setup();
		toGame1(service);
		service.reportWinner(2); // P2 wins on the struck stage
		service.strikeStage(8);
		service.pickStage(31);
		service.selectCharacter(2, 20);
		service.selectCharacter(1, 2);
		service.reportWinner(1); // P1 wins on Battlefield → P2 (loser) may not pick their win stage
		expect(state().stages).not.toContain(DEFAULT_STARTERS[4]);
		expect(state().stages).toContain(31);
	});

	it('Bo5: no winner ban — loser picks straight away', () => {
		const { service, state } = setup();
		toGame1(service, 5);
		service.reportWinner(1);
		expect(state().phase).toBe('stagePick');
		expect(state().currentStriker).toBe(2);
	});

	it('set completes at the required wins', () => {
		const { service, state } = setup();
		toGame1(service);
		service.reportWinner(1);
		service.strikeStage(3);
		service.pickStage(31);
		service.selectCharacter(1, 2);
		service.selectCharacter(2, 20);
		service.reportWinner(1);
		expect(state().phase).toBe('setComplete');
		expect(state().score).toEqual({ p1: 2, p2: 0 });
	});

	it('warmup on game 1 re-picks characters on the same stage without re-striking', () => {
		const { service, state } = setup();
		toGame1(service);
		const stage = state().finalStageId;
		service.markWarmup();
		expect(state().phase).toBe('charSelect');
		service.selectCharacter(1, 9);
		service.selectCharacter(2, 9);
		expect(state().phase).toBe('playing');
		expect(state().finalStageId).toBe(stage);
	});

	it('undo goes back to before the last action, but never past a game that counts', () => {
		const { service, state, clientEmitter, list } = setup();
		toGame1(service);
		clientEmitter.emit('StrikeRestartStep'); // changes nothing while it is played
		expect(state().canUndo).toBe(false);
		clientEmitter.emit('ResetSet');
		service.startSet('A', 'B', 3);
		clientEmitter.emit('SelectCharacter', 1, 2);
		expect(state().canUndo).toBe(true);
		list(slippiGame(0));
		expect([state().score, state().phase, state().canUndo]).toEqual([{ p1: 1, p2: 0 }, 'stageBan', false]);
		clientEmitter.emit('StrikeUndoAction');
		expect([state().score, state().phase]).toEqual([{ p1: 1, p2: 0 }, 'stageBan']);
	});
});

describe('Stage striking — games Slippi played', () => {
	it('reports the winner by slot (ports 1 + 3) and records the played stage for DSR', async () => {
		const { service, state, list } = setup();
		toGame1(service);
		list(slippiGame(2, 8, [0, 2]));
		expect(state().score).toEqual({ p1: 0, p2: 1 });
		expect(state().dsrStages.p2).toEqual([8]);
	});

	it('counts without the phones too, a tie does not', () => {
		const { service, state, list } = setup();
		service.startSet('A', 'B', 3);
		list(slippiGame(-1));
		expect([state().score, state().phase]).toEqual([{ p1: 0, p2: 0 }, 'charSelect']);
		list(slippiGame(-1), slippiGame(0));
		expect([state().score, state().phase]).toEqual([{ p1: 1, p2: 0 }, 'stageBan']);
	});

	it('a manual report after the auto-report does not double count', async () => {
		const { service, state, list } = setup();
		toGame1(service);
		list(slippiGame(0));
		service.reportWinner(1);
		expect(state().score).toEqual({ p1: 1, p2: 0 });
	});
});

describe('Stage striking — the timer', () => {
	const S = 1000;
	/** Two phones that are connected, a clock that only moves when it is told to, and the timer. */
	const timed = (seconds: number, persisted?: StrikeState) => {
		if (!persisted?.deadline) jest.useFakeTimers(); // else the clock of before the restart goes on
		const f = setup(persisted);
		const { clientEmitter, localEmitter, service, state, tokens } = f;
		const on = (player: 1 | 2, device = `phone${player}`) => clientEmitter.emit('StrikePlayerConnect', player, tokens()[player], device);
		const off = (player: 1 | 2) => localEmitter.emit('DeviceGone', `phone${player}`);
		if (!persisted) {
			clientEmitter.emit('StrikeTimer', seconds);
			service.startSet('A', 'B', 3);
			on(1);
			on(2);
		}
		/** Seconds left as a phone hears them, null = no timer runs. */
		const left = () => (state().deadline === null ? null : f.strikeStore.getStrikeState()!.timeLeft! / S);
		const pass = (seconds: number) => jest.advanceTimersByTime(seconds * S);
		return { ...f, on, off, left, pass };
	};

	it('a length another device made up is best of 3', async () => {
		const { service, clientEmitter } = setup();
		for (const length of [5, 7, NaN, 1e9, null, 'x']) {
			clientEmitter.emit('StartSet', 'A', 'B', length as never);
			await new Promise((ok) => setImmediate(ok));
			expect(service.getState().bestOf).toBe(length === 5 ? 5 : 3);
		}
	});

	it('is off until the host chooses it, also in rock-paper-scissors, and stays for the next sets', () => {
		const { service, clientEmitter, state, left, pass } = timed(0);
		service.selectCharacter(1, 2);
		service.selectCharacter(2, 20);
		pass(3600);
		expect([state().phase, state().rps.p1, left()]).toEqual(['rps', null, null]);
		clientEmitter.emit('StrikeTimer', 60); // in the middle of the step
		expect(left()).toBe(60);
		for (const wrong of [45, '30', null, -1]) clientEmitter.emit('StrikeTimer', wrong);
		expect(state().timer).toBe(60);
		clientEmitter.emit('ResetSet');
		clientEmitter.emit('StartSet', 'C', 'D', 3);
		expect(state().timer).toBe(60);
		clientEmitter.emit('StrikeTimer', 0);
		expect([state().timer, state().deadline]).toEqual([0, null]);
	});

	it('only the host may choose it', () => {
		expect(isAllowedUnauthenticated('StrikeTimer', [30, P1])).toBe(false);
	});

	it('starts over with every step and every turn, not with every stage of a turn', () => {
		const { service, left, pass, state } = timed(30);
		const step = (act: () => void) => { pass(10); act(); return left(); };
		expect(left()).toBe(30);
		expect(step(() => service.selectCharacter(1, 2))).toBe(20); // the other one still has to choose
		expect(step(() => service.selectCharacter(2, 20))).toBe(30);
		service.rpsChoice(1, 'rock');
		expect(step(() => service.rpsChoice(2, 'rock'))).toBe(30); // a tie: again
		service.rpsChoice(1, 'rock');
		expect(step(() => service.rpsChoice(2, 'scissors'))).toBe(30);
		expect(step(() => service.rpsWinnerOrder(1))).toBe(30);
		expect(step(() => service.strikeStage(2))).toBe(30);
		expect(step(() => service.strikeStage(8))).toBe(20); // their second stage
		expect(step(() => service.strikeStage(28))).toBe(30);
		expect(step(() => service.strikeStage(31))).toBe(null); // the game is played
		service.reportWinner(1);
		expect(left()).toBe(30);
		expect(step(() => service.strikeStage(3))).toBe(30);
		expect(step(() => service.pickStage(31))).toBe(30);
		expect(step(() => service.selectCharacter(1, 2))).toBe(30);
		expect([step(() => service.selectCharacter(2, 20)), state().phase]).toEqual([null, 'playing']);
	});

	it('runs only while whoever has to act has a phone here, and dropping out gives nobody more time', () => {
		const { service, on, off, left, pass } = timed(60);
		pass(10);
		off(2);
		expect(left()).toBe(null);
		pass(300);
		on(2);
		expect(left()).toBe(50);
		service.selectCharacter(1, 2);
		off(1); // has chosen: nobody waits for them
		pass(5);
		expect(left()).toBe(45);
		service.selectCharacter(2, 20);
		expect(left()).toBe(null); // both again
		on(1);
		expect(left()).toBe(60);
	});

	it('stands still in a pause and starts over after it', () => {
		const { clientEmitter, left, pass } = timed(30);
		pass(20);
		clientEmitter.emit('StrikePause', true);
		expect(left()).toBe(null);
		clientEmitter.emit('StrikePause', false);
		expect(left()).toBe(30);
	});

	it('time is up: Froggi picks a hand at random, nothing else, and the host acts for the player', () => {
		const { service, clientEmitter, state, left, pass } = timed(30);
		pass(100);
		expect([state().phase, state().characters, left()]).toEqual(['charSelect', { p1: null, p2: null }, 0]);
		clientEmitter.emit('SelectCharacter', 1, 2);
		clientEmitter.emit('SelectCharacter', 2, 20);
		service.rpsChoice(1, 'rock');
		jest.spyOn(Math, 'random').mockReturnValue(0.99); // scissors
		pass(30);
		jest.restoreAllMocks();
		expect([state().phase, state().rps, left()]).toEqual(['rpsResult', { p1: 'rock', p2: 'scissors', winner: 1 }, 30]);
		pass(100);
		service.rpsWinnerOrder(1);
		pass(100);
		expect([state().phase, state().strikes, left()]).toEqual(['striking', [], 0]);
	});

	it('goes on after a restart as soon as the phones are back', () => {
		const first = timed(30);
		first.service.selectCharacter(1, 2);
		first.service.selectCharacter(2, 20);
		first.pass(12);
		const again = timed(30, JSON.parse(JSON.stringify(first.state())));
		jest.clearAllTimers(); // that Froggi is closed: its clock would go on here, and take the hands below when it had two ties
		jest.advanceTimersByTime(40 * S); // … for longer than there was left
		expect([again.left(), again.state().connectedPlayers]).toEqual([null, []]);
		again.on(1);
		again.pass(60);
		expect(again.state().phase).toBe('rps'); // the other one can't choose yet
		again.on(2);
		expect(again.left()).toBe(30); // nobody could act meanwhile
		jest.spyOn(Math, 'random').mockReturnValueOnce(0).mockReturnValueOnce(0.99); // rock, scissors
		again.pass(30);
		jest.restoreAllMocks();
		expect(again.state()).toMatchObject({ phase: 'rpsResult', rps: { p1: 'rock', p2: 'scissors', winner: 1 } });
	});

	it('a state from before the timer still loads: its 30 seconds are gone, the hands stay', () => {
		const { deadline, timeLeft, timer, ...before } = setup().service.getState();
		const old = { ...before, phase: 'rps', rpsDeadline: Date.now() - S, rps: { p1: 'rock', p2: null, winner: null }, connectedPlayers: [1, 2] };
		const { state, on, pass, left } = timed(0, old as never);
		on(1);
		on(2);
		pass(60);
		expect([state().phase, state().rps.p1, state().rps.p2, state().timer, left()]).toEqual(['rps', 'rock', null, 0, null]);
	});

	it('sends the time that is left at that moment: a clock can be wrong', () => {
		const { strikeStore, pass, state } = timed(30);
		pass(7);
		expect(strikeStore.getStrikeState()!.timeLeft).toBe(23 * S);
		expect(state().timeLeft).toBe(30 * S); // as it started
	});

	it('reads as minutes from one minute on', () => {
		expect([120, 61, 60, 59, 5, 0].map(timerText)).toEqual(['2:00', '1:01', '1:00', '59', '5', '0']);
	});
});


describe('Stage striking — phone tokens', () => {
	it('unauthenticated clients may only send striking actions that carry a token', () => {
		expect(isAllowedUnauthenticated('StrikeStage', [31, P1])).toBe(true);
		expect(isAllowedUnauthenticated('StrikeStage', [31])).toBe(false);
		expect(isAllowedUnauthenticated('ReportWinner', [1, P1])).toBe(false);
		expect(isAllowedUnauthenticated('ResetSet', [])).toBe(false);
		expect(isAllowedUnauthenticated('Ping', [])).toBe(true);
	});

	it('a phone may act only as its own player and only on its turn; the host may do anything', () => {
		const { clientEmitter, state, service } = setup();
		service.startSet('A', 'B', 3);
		clientEmitter.emit('SelectCharacter', 1, 2, P2); // P2's token picking for P1 → rejected
		expect(state().characters.p1).toBeNull();
		clientEmitter.emit('SelectCharacter', 1, 2, P1);
		clientEmitter.emit('SelectCharacter', 2, 20, P2);
		clientEmitter.emit('RpsChoice', 1, 'rock', P1);
		clientEmitter.emit('RpsChoice', 2, 'scissors', P2);
		clientEmitter.emit('RpsWinnerOrder', 2, P2); // only the RPS winner (P1) chooses
		expect(state().phase).toBe('rpsResult');
		clientEmitter.emit('RpsWinnerOrder', 1, P1);
		clientEmitter.emit('StrikeStage', 2, P2); // not P2's turn
		expect(state().strikes).toEqual([]);
		clientEmitter.emit('StrikeStage', 2, 'x'.repeat(24)); // unknown token
		expect(state().strikes).toEqual([]);
		clientEmitter.emit('StrikeStage', 2, P1);
		expect(state().strikes).toEqual([2]);
		clientEmitter.emit('StrikeStage', 8); // host (no token) may strike for anyone
		expect(state().strikes).toEqual([2, 8]);
	});

	it('reset makes new links', () => {
		const { clientEmitter, tokens, messageHandler, strikeStore } = setup();
		const before = tokens()[1];
		clientEmitter.emit('ResetSet');
		expect(tokens()[1]).not.toBe(before);
		expect(messageHandler.sendMessage).toHaveBeenCalledWith('StrikePlayerTokens', { ...tokens(), station: strikeStore.getKey('station'), set: strikeStore.getKey('set') });
	});

	it('the next pair gets new links, a rematch and a set that starts over keep theirs. One new name is a new pair', () => {
		const { clientEmitter, service, state, tokens } = setup();
		const before = tokens()[1];
		service.playerConnect(1); // scanned before the set starts
		clientEmitter.emit('StartSet', 'A', 'B', 3);
		clientEmitter.emit('StartSet', 'A', 'B', 5); // starts over: the phones are in already
		service.endMatch(1);
		clientEmitter.emit('StartSet', 'A', 'B', 3);
		expect([tokens()[1], state().connectedPlayers]).toEqual([before, [1]]);
		clientEmitter.emit('StartSet', 'C', 'B', 3); // C plays B before anybody ended the set: A's phone must not be C's
		expect([tokens()[1] !== before, state().connectedPlayers]).toEqual([true, []]);
		service.endMatch(2);
		clientEmitter.emit('StartSet', 'D', 'E', 3);
		const next = tokens()[1];
		expect([before, null]).not.toContain(next);
		expect([state().p1Name, state().connectedPlayers]).toEqual(['D', []]);
		// Ended without a result: it is over for these two as well.
		service.playerConnect(1);
		service.endMatch(null);
		clientEmitter.emit('StartSet', 'F', 'G', 3);
		const third = tokens()[1];
		expect(third).not.toBe(next);
		expect(state().connectedPlayers).toEqual([]);
		// "New set" for two others while it still runs: nobody ended it. A set without names keeps them when it gets some.
		service.playerConnect(1);
		clientEmitter.emit('StartSet', '', '', 3);
		const fourth = tokens()[1];
		expect([fourth !== third, state().connectedPlayers]).toEqual([true, []]);
		service.playerConnect(1);
		clientEmitter.emit('StartSet', 'H', 'I', 3);
		expect([tokens()[1], state().connectedPlayers]).toEqual([fourth, [1]]);
	});

	it('a phone without the host password gets through a whole set-up, and never passes for the host', () => {
		const { clientEmitter, state, service } = setup();
		/** The way a phone's message arrives: as JSON, past the rule for devices without the password. */
		const phone = (topic: string, ...args: unknown[]) => {
			const sent = JSON.parse(JSON.stringify(args));
			if (isAllowedUnauthenticated(topic, sent)) clientEmitter.emit(topic, ...sent);
		};
		service.startSet('A', 'B', 3);
		const long = 'x'.repeat(24);
		phone('StrikeSetName', 1, long);
		phone('StrikeSetName', 2, 'Bo', P2);
		phone('SelectCharacter', 1, 2, null, long);
		expect([state().p1Name, state().p2Name, state().characters.p1]).toEqual(['A', 'Bo', null]);
		phone('SelectCharacter', 1, 2, P1, undefined); // singles: no partner, null in the message
		phone('SelectCharacter', 2, 20, P2, undefined);
		expect(state().phase).toBe('rps');
		phone('RpsChoice', 1, long);
		expect(state().rps.p1).toBeNull();
		phone('RpsChoice', 1, 'rock', P1);
		phone('RpsChoice', 2, 'scissors', P2);
		phone('RpsWinnerOrder', long);
		expect(state().phase).toBe('rpsResult');
		phone('RpsWinnerOrder', 1, P1);
		phone('StrikeStage', DEFAULT_STARTERS[0], P1);
		expect(state().strikes).toEqual([DEFAULT_STARTERS[0]]);
		// Doubles: the partner's character comes after the token.
		service.startSet('A', 'B', 3, true, 'doubles');
		phone('SelectCharacter', 1, 2, P1, 9);
		expect([state().characters.p1, state().partnerCharacters?.p1]).toEqual([2, 9]);
	});

	it('the winner the host names counts, whatever the games say', () => {
		const { service, state } = setup();
		service.startSet('A', 'B', 3);
		service.endMatch(1);
		expect([state().score, setWinnerOf(state())]).toEqual([{ p1: 0, p2: 0 }, 1]);
	});
});

describe('Stage striking — stage status (overlay conditions)', () => {
	it('game 1: starters available, counterpick locked, struck → struck, last → picked', () => {
		const { service, state } = setup();
		service.startSet('A', 'B', 3);
		expect(stageStatus(state(), 3)).toBe('locked');
		expect(stageStatus(state(), 31)).toBe('available');
		expect(stageStatus(state(), 999)).toBe('locked');
		toGame1(service);
		expect(stageStatus(state(), DEFAULT_STARTERS[0])).toBe('struck');
		expect(stageStatus(state(), DEFAULT_STARTERS[4])).toBe('picked');
	});

	it('game 2: winner ban → struck (kept for the game), loser DSR → dsr, picked → picked', () => {
		const { service, state } = setup();
		toGame1(service);
		const won = DEFAULT_STARTERS[4];
		service.reportWinner(2); // P2 wins on the struck-to stage → P1 picks next, P2's DSR is irrelevant to P1
		expect(stageStatus(state(), 3)).toBe('available'); // counterpick unlocked
		service.strikeStage(31); // P2 bans BF
		expect(stageStatus(state(), 31)).toBe('struck');
		service.pickStage(8);
		expect(stageStatus(state(), 8)).toBe('picked');
		expect(stageStatus(state(), 31)).toBe('struck');
		service.selectCharacter(2, 20);
		service.selectCharacter(1, 2);
		service.reportWinner(1); // P1 wins on YS → P2 picks; P2 already won on `won`
		expect(stageStatus(state(), won)).toBe('dsr');
		expect(stageStatus(state(), 31)).toBe('available'); // last game's ban is gone
	});
});

describe('Stage striking — agreement on a DSR stage', () => {
	const toDsrPick = (service: ElectronSetService, allowAgreement = true) => {
		toGame1(service, 3, allowAgreement);
		service.reportWinner(2); // P2 wins game 1 on the last starter
		service.strikeStage(31);
		service.pickStage(8);
		service.selectCharacter(2, 20);
		service.selectCharacter(1, 2);
		service.reportWinner(1); // P2 lost → P2 picks after P1 bans; P2's won stage is DSR for P2
		service.strikeStage(28);
	};

	it('both confirm → the blocked stage is played', () => {
		const { service, state } = setup();
		toDsrPick(service);
		const blocked = DEFAULT_STARTERS[4];
		expect(state().phase).toBe('stagePick');
		service.requestAgreement(2, blocked);
		expect(state().agreement).toEqual({ stageId: blocked, requestedBy: 2 });
		service.answerAgreement(2, true); // requester can't accept their own request
		expect(state().phase).toBe('stagePick');
		service.answerAgreement(1, true);
		expect(state().finalStageId).toBe(blocked);
		expect(state().phase).toBe('charLock');
	});

	it('decline, or the option turned off, keeps DSR', () => {
		const { service, state } = setup();
		toDsrPick(service);
		service.requestAgreement(2, DEFAULT_STARTERS[4]);
		service.answerAgreement(1, false);
		expect(state().agreement).toBeNull();
		expect(state().phase).toBe('stagePick');

		const off = setup();
		toDsrPick(off.service, false);
		off.service.requestAgreement(2, DEFAULT_STARTERS[4]);
		expect(off.state().agreement ?? null).toBeNull();
	});
});

describe('Stage striking — set rules', () => {
	it('end match with a winner completes the set with that result; without one it cancels', () => {
		const { service, state } = setup();
		toGame1(service);
		service.endMatch(2);
		expect(state().phase).toBe('setComplete');
		expect(state().setWinner).toBe(2);
		service.endMatch(null);
		expect(state().phase).toBe('lobby');
	});

	it('ranked, unranked and other players are no games of the set; a cancelled one does not count', () => {
		const settings = { gameStartId: 'one' };
		const { service, state, list, clientEmitter } = setup(undefined, settings);
		const by = (codes: [string, string], mode?: string) => ({ ...settings, matchInfo: { matchId: mode ? `mode.${mode}-1` : null }, players: codes.map((connectCode, playerIndex) => ({ playerIndex, connectCode })) }) as never;
		expect(service.takes(by(['AAA#1', 'BBB#2']))).toBe(false); // no set
		toGame1(service);
		expect([undefined, 'direct', 'ranked', 'unranked'].map((mode) => service.takes(by(['AAA#1', 'BBB#2'], mode)))).toEqual([true, true, false, false]);
		const g1 = slippiGame(0);
		g1.settings!.players.forEach((p, i) => (p!.connectCode = ['AAA#1', 'BBB#2'][i]));
		list(g1);
		expect(state().score).toEqual({ p1: 1, p2: 0 });
		expect([service.takes(by(['BBB#2', 'AAA#1'])), service.takes(by(['AAA#1', 'ZZZ#9']))]).toEqual([true, false]);
		service.strikeStage(31); service.pickStage(8); service.selectCharacter(1, 2); service.selectCharacter(2, 20);
		clientEmitter.emit('MarkWarmup');
		expect([service.isPlaying(by(['AAA#1', 'BBB#2'])), service.takes(by(['AAA#1', 'BBB#2']))]).toEqual([true, false]);
		settings.gameStartId = 'two';
		expect(service.takes(by(['AAA#1', 'BBB#2']))).toBe(true);
		service.endMatch(1);
		expect(service.takes(by(['AAA#1', 'BBB#2']))).toBe(false);
	});

	it('the winner the host named stays when a game is corrected, loading games starts over', () => {
		const { service, state, list } = setup();
		service.startSet('A', 'B', 5);
		list(slippiGame(0));
		service.endMatch(2);
		list(slippiGame(0, 8));
		expect([state().phase, state().setWinner, state().score, state().games[0].stageId]).toEqual(['setComplete', 2, { p1: 1, p2: 0 }, 8]);
		service.loadGames([slippiGame(0), slippiGame(1, 8)]);
		expect([state().phase, state().setWinner, state().score]).toEqual(['stagePick', null, { p1: 1, p2: 1 }]);
		service.endMatch(2);
		list(slippiGame(0), slippiGame(0, 8), slippiGame(0, 3)); // the games decide it themselves
		expect([state().phase, state().setWinner, setWinnerOf(state())]).toEqual(['setComplete', null, 1]);
	});

	it('a set idle for over 3 hours ends on startup', () => {
		const old = { ...setup().service.getState(), phase: 'stageBan', updatedAt: Date.now() - 4 * 3600_000 } as StrikeState;
		const ended = setup(old);
		expect([ended.state().phase, ended.tokens()[1] === P1]).toEqual(['lobby', false]); // and its phones are out
		const recent = { ...old, updatedAt: Date.now() - 60_000 } as StrikeState;
		expect(setup(recent).state().phase).toBe('stageBan');
	});

	it('striking actions on a phone are announced to flows (the scene flow shows Stage Striking); rejected ones are not', () => {
		const { service, state, clientEmitter, localEmitter } = setup();
		const actions: unknown[] = [];
		localEmitter.on('StrikePlayerAction', (a: unknown) => actions.push(a));
		toGame1(service);
		service.reportWinner(1);
		clientEmitter.emit('StrikeStage', 31, P1); // P1 (winner) bans
		expect(state().bans).toEqual([31]);
		expect(actions).toEqual([{ event: 'ban', player: 1, playerName: 'A', phase: 'stagePick', stage: 'Battlefield', character: null, rps: null }]);
		clientEmitter.emit('StrikeStage', 32, P1); // not P1's turn any more → rejected
		expect(actions).toHaveLength(1);
		// the set's stage log: the ban, by the winner, in game 2
		expect(state().stageLog?.at(-1)).toEqual({ game: 2, action: 'ban', stageId: 31, player: 1 });
	});

	it('changes that are no player\'s choice (a reported game…) reach flows once, as event "change"', async () => {
		const { service, localEmitter } = setup();
		const events: string[] = [];
		localEmitter.on('StrikePlayerAction', (a: { event: string }) => events.push(a.event));
		toGame1(service);
		await Promise.resolve();
		events.length = 0;
		service.reportWinner(1);
		await Promise.resolve();
		expect(events).toEqual(['change']);
	});

	it('starting a set from the Dashboard is announced to flows', async () => {
		const { clientEmitter, localEmitter } = setup();
		const started = new Promise((resolve) => localEmitter.on('SetStarted', resolve));
		clientEmitter.emit('StartSet', 'A', 'B', 3);
		expect(await started).toMatchObject({ p1Name: 'A', p2Name: 'B', bestOf: 3, ruleset: 'singles' });
	});
});

describe('Stage striking — names and agreement cancel', () => {
	it('default names take the players\' tags from the first game', async () => {
		const { service, state, list } = setup();
		toGame1(service, 3, true, ['', '']); // empty → 'Player 1' / 'Player 2'
		const g = slippiGame(0);
		(g.settings as any).players = [{ playerIndex: 0, displayName: 'Mango', connectCode: 'MANG#0' }, { playerIndex: 1, displayName: '', connectCode: 'ZAIN#1' }];
		list(g);
		expect(state().p1Name).toBe('Mango');
		expect(state().p2Name).toBe('ZAIN#1');
	});

	it('names typed by the host are kept', async () => {
		const { service, state, list } = setup();
		toGame1(service); // starts as 'A' vs 'B'
		const g = slippiGame(0);
		(g.settings as any).players = [{ playerIndex: 0, displayName: 'Mango' }, { playerIndex: 1, displayName: 'Zain' }];
		list(g);
		expect([state().p1Name, state().p2Name]).toEqual(['A', 'B']);
	});

	it('the requester can withdraw a request', () => {
		const { service, state } = setup();
		toGame1(service);
		service.reportWinner(2);
		service.strikeStage(31); service.pickStage(8); service.selectCharacter(2, 20); service.selectCharacter(1, 2);
		service.reportWinner(1);
		service.strikeStage(28);
		service.requestAgreement(2, DEFAULT_STARTERS[4]);
		service.answerAgreement(2, false);
		expect(state().agreement).toBeNull();
		expect(state().phase).toBe('stagePick');
	});
});

describe('Stage striking — host controls', () => {
	it('undo steps back one real action; rejected actions are not recorded', () => {
		const { clientEmitter, state, service } = setup();
		service.startSet('A', 'B', 3);
		clientEmitter.emit('SelectCharacter', 1, 2, P1);
		clientEmitter.emit('SelectCharacter', 1, 9, P2); // rejected (wrong player) — not recorded
		clientEmitter.emit('SelectCharacter', 2, 20, P2);
		expect(state().phase).toBe('rps');
		clientEmitter.emit('StrikeUndoAction');
		expect(state().characters).toEqual({ p1: 2, p2: null });
		expect(state().phase).toBe('charSelect');
		clientEmitter.emit('StrikeUndoAction');
		expect(state().characters).toEqual({ p1: null, p2: null });
	});

	it('restart step: game 1 strikes start over; game 2 ban + pick start over', () => {
		const { service, state, clientEmitter } = setup();
		service.startSet('A', 'B', 3);
		service.selectCharacter(1, 2); service.selectCharacter(2, 20);
		service.rpsChoice(1, 'rock'); service.rpsChoice(2, 'scissors'); service.rpsWinnerOrder(1);
		service.strikeStage(2); service.strikeStage(8);
		clientEmitter.emit('StrikeRestartStep');
		expect(state().strikes).toEqual([]);
		expect(state().currentStriker).toBe(1);
		clientEmitter.emit('StrikeUndoAction'); // undo the restart
		expect(state().strikes).toEqual([2, 8]);

		toGame1(service);
		service.reportWinner(1);
		service.strikeStage(31); service.pickStage(8);
		clientEmitter.emit('StrikeRestartStep');
		expect(state().phase).toBe('stageBan');
		expect(state().bans).toEqual([]);
		expect(state().stages).toContain(31);
	});

	it('pause blocks phones but not the host', () => {
		const { clientEmitter, state, service } = setup();
		service.startSet('A', 'B', 3);
		clientEmitter.emit('StrikePause', true);
		clientEmitter.emit('SelectCharacter', 1, 2, P1);
		expect(state().characters.p1).toBeNull();
		clientEmitter.emit('SelectCharacter', 1, 2); // host
		expect(state().characters.p1).toBe(2);
		clientEmitter.emit('StrikePause', false);
		clientEmitter.emit('SelectCharacter', 2, 20, P2);
		expect(state().characters.p2).toBe(20);
	});
});

describe('Stage striking — doubles ruleset', () => {
	it('doubles: BF, DL, FD, PS, YS starters, no counterpicks, FoD locked, team names default', () => {
		const { service, state } = setup();
		service.startSet('', '', 3, true, 'doubles');
		expect([...state().starters].sort((a, b) => a - b)).toEqual([3, 8, 28, 31, 32]);
		expect(state().counterpicks).toEqual([]);
		expect([state().p1Name, state().p2Name]).toEqual(['Team 1', 'Team 2']);
		expect(stageStatus(state(), 2)).toBe('locked'); // Fountain of Dreams is not in doubles
		expect(stageStatus(state(), 3)).toBe('available'); // Pokémon Stadium is a starter
	});
});

describe('Stage striking — doubles teams', () => {
	// ports 1-4: blue, red, red, blue → Team 1 = red (ports 2+3), Team 2 = blue (ports 1+4)
	const teamsSettings = {
		isTeams: true,
		players: [
			{ playerIndex: 0, port: 1, teamId: 1, connectCode: '', displayName: 'Cody' },
			{ playerIndex: 1, port: 2, teamId: 0, connectCode: '', displayName: 'Mango' },
			{ playerIndex: 2, port: 3, teamId: 0, connectCode: '', displayName: '' },
			{ playerIndex: 3, port: 4, teamId: 1, connectCode: '', displayName: 'aMSa' },
		],
	};

	it('phones show each team\'s players by tag, else "Port N", lower port first', () => {
		const { service, state } = setup(undefined, teamsSettings);
		service.startSet('', '', 3, true, 'doubles');
		expect(state().teamMembers).toEqual({ p1: ['Cody', 'aMSa'], p2: ['Mango', 'Port 3'] }); // Team 1 = the team with port 1
	});

	it('a team picks both characters at once; one pick alone is rejected', () => {
		const { service, state } = setup(undefined, teamsSettings);
		service.startSet('', '', 3, true, 'doubles');
		service.selectCharacter(1, 2);
		expect(state().characters.p1).toBeNull();
		service.selectCharacter(1, 2, 20);
		service.selectCharacter(2, 9, 15);
		expect(state().characters).toEqual({ p1: 2, p2: 9 });
		expect(state().partnerCharacters).toEqual({ p1: 20, p2: 15 });
		expect(state().phase).toBe('rps');
	});

	it('the doubles game winner is reported by team', () => {
		const { service, state, list } = setup(undefined, teamsSettings);
		service.startSet('', '', 3, true, 'doubles');
		service.playerConnect(1);
		service.playerConnect(2);
		service.selectCharacter(1, 2, 20);
		service.selectCharacter(2, 9, 15);
		service.rpsChoice(1, 'rock');
		service.rpsChoice(2, 'scissors');
		service.rpsWinnerOrder(1);
		for (const id of state().starters.slice(0, 4)) service.strikeStage(id);
		expect(state().phase).toBe('playing');
		const game = {
			gameEnd: { gameEndMethod: 2, lrasInitiatorIndex: -1, placements: [0, 1, 2, 3].map((i) => ({ playerIndex: i, position: i === 3 ? 0 : 1 })) },
			isMock: false, isReplay: false, postGameStats: null, score: [0, 0], timestamp: null, lastFrame: null,
			settings: { ...teamsSettings, players: teamsSettings.players.map((p, i) => ({ ...p, characterId: [2, 9, 15, 20][i] })), stageId: 31, matchInfo: {} },
		} as unknown as GameStats;
		list(game); // aMSa (port 4, Cody's team = Team 1) placed first
		expect(state().score).toEqual({ p1: 1, p2: 0 });
		expect(state().games[0]).toMatchObject({ p1Char: 2, p2Char: 9, p1PartnerChar: 20, p2PartnerChar: 15 });
	});
});

describe('Stage striking — loading previous games', () => {
	// eslint-disable-next-line @typescript-eslint/no-var-requires
	const { SlippiGame } = require('@slippi/slippi-js/node');
	// eslint-disable-next-line @typescript-eslint/no-var-requires
	const path = require('path');
	const load = (dir: string, file: string) => {
		const slp = new SlippiGame(path.join(__dirname, '../sample-games', dir, file));
		return { settings: nulled(slp.getSettings()), gameEnd: nulled(slp.getGameEnd()), lastFrame: nulled(slp.getLatestFrame()), postGameStats: null } as unknown as GameStats;
	};
	const set1 = ['Replay 1 [W].slp', 'Replay 2 [W].slp', 'Replay 3 [L].slp'].map((f) => load('direct-set-1', f));

	it('3 games into a Bo5: score, DSR, records and the next step as if reported live', () => {
		const { service, state } = setup();
		service.startSet('A', 'B', 5);
		service.loadGames(set1);
		expect(state().games).toHaveLength(3);
		expect(state().score.p1 + state().score.p2).toBe(3);
		expect(state().gameNum).toBe(4);
		expect(state().phase).toBe('stagePick'); // Bo5: no ban, the loser picks
		const lastWinner = state().games[2].winner!;
		expect(state().currentStriker).toBe(lastWinner === 1 ? 2 : 1);
		for (const g of state().games) expect(state().dsrStages[g.winner === 1 ? 'p1' : 'p2']).toContain(g.stageId);
		expect(state().games.every((g) => g.p1Char !== null && g.p2Char !== null)).toBe(true);
	});

	it('the same result whichever way it is fed: one after the other == loaded games', () => {
		const live = setup();
		live.service.startSet('A', 'B', 5);
		set1.forEach((_, i) => live.list(...set1.slice(0, i + 1)));
		const loaded = setup();
		loaded.service.startSet('A', 'B', 5);
		loaded.service.loadGames(set1);
		expect(loaded.state().score).toEqual(live.state().score);
		expect(loaded.state().dsrStages).toEqual(live.state().dsrStages);
	});

	it('a finished set stops at the winning game; nothing loads without a running set', () => {
		const all = [...set1, load('direct-set-1', 'Replay 4 [W].slp')];
		const { service, state } = setup();
		service.startSet('A', 'B', 3);
		service.loadGames(all);
		expect(state().phase).toBe('setComplete');
		expect(Math.max(state().score.p1, state().score.p2)).toBe(2);

		const idle = setup();
		idle.service.loadGames(all);
		expect(idle.state().games).toHaveLength(0);
	});

	it('doubles replay: the red team (Team 2, ports 2 + 3) wins and both teams\' characters are recorded', () => {
		const { service, state } = setup();
		service.startSet('', '', 3, true, 'doubles');
		service.loadGames([load('direct-doubles-set-1', 'Replay 1 [W].slp')]);
		expect(state().score).toEqual({ p1: 0, p2: 1 });
		const g = state().games[0];
		expect([g.p1Char, g.p2Char, g.p1PartnerChar, g.p2PartnerChar].every((c) => c !== null)).toBe(true);
		expect(state().teamMembers).not.toBeNull();
	});
});

describe('Best of', () => {
	it('what was chosen at Start set reaches the overlays, also after a restart in the middle of the set', async () => {
		const { clientEmitter, setBestOf, state } = setup();
		clientEmitter.emit('StartSet', 'Mango', 'Zain', 5, true, 'singles');
		expect(setBestOf.mock.calls).toEqual([[5]]);
		const again = setup(state());
		await new Promise((done) => setImmediate(done));
		expect(again.setBestOf.mock.calls).toEqual([[5]]);
		const idle = setup();
		await new Promise((done) => setImmediate(done));
		expect(idle.setBestOf).not.toHaveBeenCalled();
	});

	it('the host can change it at any time: a set that is decided ends, and goes on when it gets longer again', () => {
		const { clientEmitter, state, list, setBestOf, service } = setup();
		const length = (n: unknown) => clientEmitter.emit('BestOfUpdate', n);
		length(5); // no set: only how long the games on stream go on
		expect(setBestOf).toHaveBeenLastCalledWith(5);
		expect(state().phase).toBe('lobby');

		service.startSet('A', 'B', 3);
		length(5);
		expect(state()).toMatchObject({ bestOf: 5, phase: 'charSelect' }); // game 1 is the same in both
		list(slippiGame(0), slippiGame(1), slippiGame(0));
		expect(state()).toMatchObject({ score: { p1: 2, p2: 1 }, phase: 'stagePick', currentStriker: 2 });
		length(3);
		expect(state()).toMatchObject({ bestOf: 3, phase: 'setComplete', score: { p1: 2, p2: 1 } });
		expect(setWinnerOf(state())).toBe(1);
		length(5);
		expect(state()).toMatchObject({ bestOf: 5, phase: 'stagePick', currentStriker: 2, gameNum: 4 });

		list(slippiGame(0), slippiGame(1), slippiGame(0), slippiGame(1));
		length(3); // over before the last game
		expect(state()).toMatchObject({ phase: 'setComplete', score: { p1: 2, p2: 1 } });
		length(5); // which is still in the list
		expect(state()).toMatchObject({ phase: 'stagePick', score: { p1: 2, p2: 2 }, gameNum: 5, canUndo: false });

		for (const wrong of [1, 4, 7, '3', null, undefined, {}]) length(wrong);
		expect(state()).toMatchObject({ bestOf: 5, phase: 'stagePick' });
	});

	it('changing it only starts the step over when that step depends on it: who bans and picks', () => {
		const { clientEmitter, state, service, list } = setup();
		const length = (n: 3 | 5) => clientEmitter.emit('BestOfUpdate', n);
		toGame1(service);
		length(5);
		expect(state()).toMatchObject({ bestOf: 5, phase: 'playing', finalStageId: DEFAULT_STARTERS[4] });
		length(3);
		list(slippiGame(0));
		expect(state()).toMatchObject({ phase: 'stageBan', currentStriker: 1 });
		length(5); // nobody bans
		expect(state()).toMatchObject({ phase: 'stagePick', currentStriker: 2 });
		length(3);
		expect(state()).toMatchObject({ phase: 'stageBan', currentStriker: 1 });
		service.strikeStage(3);
		expect(state().stages).not.toContain(3);
		length(5); // a ban that isn't one any more
		expect(state().stages).toContain(3);
		expect(state().stageLog?.filter((e) => e.game === 2)).toEqual([]);
		service.pickStage(31);
		length(3); // picked already: no ban after that
		expect(state()).toMatchObject({ bestOf: 3, phase: 'charLock', finalStageId: 31 });
	});

	it('a set the host ended stays ended, whatever its length', () => {
		const { clientEmitter, state, service } = setup();
		toGame1(service, 5);
		service.reportWinner(1);
		clientEmitter.emit('StrikeEndMatch', 2);
		clientEmitter.emit('BestOfUpdate', 3);
		expect(state()).toMatchObject({ bestOf: 3, phase: 'setComplete', setWinner: 2 });
	});

	it('goes back to 3 when the set is closed or cancelled: later games are no best of 5', () => {
		for (const end of [['ResetSet'], ['StrikeEndMatch', null]] as [string, null?][]) {
			const { clientEmitter, setBestOf } = setup();
			clientEmitter.emit('StartSet', 'Mango', 'Zain', 5, true, 'singles');
			clientEmitter.emit(...(end as [never]));
			expect(setBestOf.mock.calls).toEqual([[5], [3]]);
		}
	});
});

describe('Stage striking — names from phones', () => {
	it('a phone renames only its own side; the host can overwrite either; empty = default', () => {
		const { service, clientEmitter, state, tokens } = setup();
		service.startSet('', '', 3);
		clientEmitter.emit('StrikeSetName', 1, '  Mango  ', tokens()[1]);
		clientEmitter.emit('StrikeSetName', 2, 'Hacker', tokens()[1]); // P1's token can't rename P2
		for (const player of [null, undefined, 1, 2]) clientEmitter.emit('StrikeSetName', player as never, 'A viewer', 'made-up-made-up-made-up'); // a made-up link is nobody's
		expect([state().p1Name, state().p2Name]).toEqual(['Mango', 'Player 2']);
		clientEmitter.emit('StrikeSetName', 2, 'Zain'); // host (no token)
		clientEmitter.emit('StrikeSetName', 1, 'Mango (TO fix)');
		expect([state().p1Name, state().p2Name]).toEqual(['Mango (TO fix)', 'Zain']);
		clientEmitter.emit('StrikeSetName', 2, '   ', tokens()[2]);
		expect(state().p2Name).toBe('Player 2');
	});
});

describe('Stage striking — timeline', () => {
	// eslint-disable-next-line @typescript-eslint/no-var-requires
	const { strikeTimeline } = require('../../frontend/src/lib/utils/strikeStageStatus');
	it('game 1: 1-2-1 strikes with the striker, then the stage left over', () => {
		const { service, state } = setup();
		service.startSet('A', 'B', 3);
		expect(strikeTimeline(state())).toEqual([]);
		service.selectCharacter(1, 2);
		service.selectCharacter(2, 20);
		service.rpsChoice(1, 'rock');
		service.rpsChoice(2, 'scissors');
		service.rpsWinnerOrder(2); // B strikes first
		const [a, b] = DEFAULT_STARTERS;
		service.strikeStage(a);
		service.strikeStage(b);
		const t = strikeTimeline(state());
		expect(t.map((s: { kind: string; player: number | null }) => `${s.kind}:${s.player}`)).toEqual(['strike:2', 'strike:1', 'strike:1', 'strike:2', 'final:null']);
		expect(t.map((s: { stageId: number | null }) => s.stageId)).toEqual([a, b, null, null, null]);
		expect(t.findIndex((s: { current: boolean }) => s.current)).toBe(2);
	});

	it('game 2 (Bo3): the winner bans, then the loser picks; no ban in Bo5', () => {
		const { service, state } = setup();
		toGame1(service);
		service.reportWinner(1);
		let t = strikeTimeline(state());
		expect(t.map((s: { kind: string; player: number | null }) => `${s.kind}:${s.player}`)).toEqual(['ban:1', 'pick:2']);
		expect(t[0].current).toBe(true);
		const bo5 = setup();
		toGame1(bo5.service, 5);
		bo5.service.reportWinner(2);
		t = strikeTimeline(bo5.state());
		expect(t.map((s: { kind: string; player: number | null }) => `${s.kind}:${s.player}`)).toEqual(['pick:1']);
	});
});

describe('Stage striking — the set follows its games list', () => {
	it('adding, changing and removing games in the list rebuilds score and DSR; same results = no change', () => {
		const { service, state } = setup();
		toGame1(service, 5);
		const g = (winnerPort: number, stageId: number) => slippiGame(winnerPort, stageId);
		service.syncFromGames([g(0, 31)]);
		expect(state().score).toEqual({ p1: 1, p2: 0 });
		const phase = state().phase;
		service.syncFromGames([g(0, 31)]); // unchanged → untouched
		expect(state().phase).toBe(phase);

		service.syncFromGames([g(0, 31), g(1, 32)]); // an artificial game won by P2
		expect(state().score).toEqual({ p1: 1, p2: 1 });
		expect(state().dsrStages).toEqual({ p1: [31], p2: [32] });

		service.syncFromGames([g(1, 32)]); // game 1 removed
		expect(state().score).toEqual({ p1: 0, p2: 1 });

		service.syncFromGames([]); // nothing left → back to the start of game 1
		expect(state().games).toHaveLength(0);
		expect(state().phase).toBe('charSelect');
	});
});

describe('The result of a set', () => {
	it.each([[1, [2, 0]], [2, [2, 0]]] as const)("has the winner's games first: player %i", (winner, said) => {
		const { service, state } = setup();
		toGame1(service);
		service.reportWinner(winner);
		service.strikeStage(3);
		service.pickStage(31);
		for (const player of [winner, winner === 1 ? 2 : 1] as const) service.selectCharacter(player, 2);
		service.reportWinner(winner);
		expect([state().phase, setWinnerOf(state()), finalScore(state())]).toEqual(['setComplete', winner, said]);
	});

	it('has no games when the winner does not have more of them: the other one gave up, ahead or before the first game', () => {
		for (const won of [0, 1]) {
			const { service, state } = setup();
			toGame1(service);
			if (won) service.reportWinner(1);
			service.endMatch(2);
			expect([state().phase, setWinnerOf(state()), state().score, finalScore(state())]).toEqual(['setComplete', 2, { p1: won, p2: 0 }, null]);
		}
	});
});

describe('A draw in rock, paper, scissors', () => {
	/** What has to be seen on stream after each step: both hands, or null = as it is. */
	const played = () => {
		const { service, state, clientEmitter } = setup();
		const again = () => { service.startSet('A', 'B', 3); service.selectCharacter(1, 2); service.selectCharacter(2, 20); };
		again();
		const step = (act: () => void) => { const before = state(); act(); const shown = handsShown(before, state()); return shown && [shown.phase, shown.rps.p1, shown.rps.p2, shown.rps.winner]; };
		return { service, state, step, clientEmitter, again };
	};

	it('both pick again at once, and the stream still has their two equal hands', () => {
		const { service, state, step } = played();
		expect(step(() => service.rpsChoice(1, 'rock'))).toBeNull();
		expect(step(() => service.rpsChoice(2, 'rock'))).toEqual(['rps', 'rock', 'rock', null]);
		expect([state().rps, mustAct(state())]).toEqual([{ p1: null, p2: null, winner: null, draws: ['rock'] }, [1, 2]]);
		// The same hand again is a draw of its own.
		expect(step(() => service.rpsChoice(2, 'rock'))).toBeNull();
		expect(step(() => service.rpsChoice(1, 'rock'))).toEqual(['rps', 'rock', 'rock', null]);
		// The hands that decide it, too, once. Without a draw they are seen as long as the winner takes.
		service.rpsChoice(1, 'paper');
		expect(step(() => service.rpsChoice(2, 'rock'))).toEqual(['rpsResult', 'paper', 'rock', 1]);
		expect([step(() => service.swapSides('sides')), step(() => service.rpsWinnerOrder(2))]).toEqual([null, null]);
		const other = played();
		other.service.rpsChoice(1, 'paper');
		expect([other.step(() => other.service.rpsChoice(2, 'rock')), other.state().phase]).toEqual([null, 'rpsResult']);
	});

	it('is not shown again by what comes after it, nor to a page that opens then', () => {
		const { service, state, step, clientEmitter } = played();
		service.rpsChoice(1, 'rock');
		service.rpsChoice(2, 'rock');
		expect(handsShown(undefined, state())).toBeNull();
		expect(step(() => service.setTimer(30))).toBeNull();
		clientEmitter.emit('RpsChoice', 1, 'rock');
		expect(step(() => clientEmitter.emit('StrikeUndoAction'))).toBeNull();
		expect(state().rps.p1).toBeNull();
		expect(step(() => service.swapSides('sides'))).toBeNull();
		expect(state().rps.draws).toEqual(['rock']);
		service.restartStep();
		expect(state().rps.draws).toBeUndefined();
	});

	it('on stream each round has its three seconds, however quickly the players go on; the players never wait', () => {
		const { service, state, again } = played(), { get, writable } = svelteRuntime.store, strikeState = writable(state());
		const strikeShown = storeFrom('strikeShown', { strikeState, handsShown });
		const words = ({ phase, rps }: StrikeState) => [rps.p1, phase === 'rps' || phase === 'rpsResult' ? 'and' : phase, rps.p2].join(' ');
		let shown = '';
		jest.useFakeTimers();
		const stop = strikeShown.subscribe((now: StrikeState) => (shown = words(now)));
		const after = (ms: number, act?: () => void) => { jest.advanceTimersByTime(ms); act?.(); if (act) strikeState.set(state()); return shown; };
		const pick = (player: 1 | 2, hand: 'rock' | 'paper') => () => service.rpsChoice(player, hand);
		expect([after(0, pick(1, 'rock')), after(0, pick(2, 'rock'))]).toEqual(['rock and ', 'rock and rock']);
		// They pick again at once, and the winner chooses at once.
		expect([after(1000, pick(1, 'paper')), after(500, pick(2, 'rock')), after(500, () => service.rpsWinnerOrder(1))]).toEqual(Array(3).fill('rock and rock'));
		expect([after(999), after(1), after(2999), after(1)]).toEqual(['rock and rock', 'paper and rock', 'paper and rock', 'paper striking rock']);
		// Slower: the hands that decide are there at once, change places with the sides, and stay when the winner chooses early.
		again();
		expect([after(0, pick(1, 'rock')), after(0, pick(2, 'rock')), after(3000), after(5000, pick(1, 'paper')), after(0, pick(2, 'rock'))]).toEqual(['rock and ', 'rock and rock', ' and ', 'paper and ', 'paper and rock']);
		expect([after(1000, () => service.swapSides('sides')), after(1000, () => service.rpsWinnerOrder(1)), after(1000)]).toEqual(['rock and paper', 'rock and paper', 'rock striking paper']);
		// A new set is there at once, and whoever looks later sees what is now.
		again();
		expect([after(0, pick(1, 'rock')), after(0, pick(2, 'rock'))]).toEqual(['rock and ', 'rock and rock']);
		expect(words(get(storeFrom('strikeShown', { strikeState, handsShown })))).toBe(' and ');
		expect(after(100, () => service.startSet('C', 'D', 3))).toBe(' charSelect ');
		stop();
		expect(jest.getTimerCount()).toBe(0);
		jest.useRealTimers();
	});
});

describe('Stage striking — swapped sides', () => {
	it('names, score and choices swap; each phone keeps its link and now plays the other side', () => {
		const { service, state } = setup();
		toGame1(service);
		service.reportWinner(1);
		const before = state();
		service.swapSides('sides');
		const after = state();
		expect([after.p1Name, after.p2Name]).toEqual([before.p2Name, before.p1Name]);
		expect(after.score).toEqual({ p1: before.score.p2, p2: before.score.p1 });
		expect(after.lastWinner).toBe(2);
		expect(after.sidesSwapped).toBe(true);
		// the link that was Player 1's (token P1) now acts as side 2
		expect(service.allowedAs(P1, 2)).toBe(true);
		expect(service.allowedAs(P1, 1)).toBe(false);
	});
});

describe('Who sits where', () => {
	/** A game as the list has it: winner by port, characters in the order of the ports. */
	const played = (winnerPort: number, characters: [number, number], more: Partial<GameStats> = {}, codes: [string, string] = ['', '']): GameStats => {
		const game = slippiGame(winnerPort, 31, [0, 2]);
		game.settings!.players.forEach((p, i) => Object.assign(p!, { characterId: characters[i], connectCode: codes[i], displayName: codes[i].split('#')[0] }));
		game.lastFrame!.players[winnerPort]!.post.stocksRemaining = 2;
		game.lastFrame!.players[winnerPort === 0 ? 2 : 0]!.post.stocksRemaining = 0;
		return { ...game, ...more };
	};
	/** A game starts: who sits there, by port. */
	const starts = (service: ElectronSetService, characters: [number, number]) => {
		const { settings } = played(0, characters);
		service.gameStarted(settings!, settings!.players as never);
	};
	// toGame1: A picks 2 on the first phone, B picks 20 on the second.
	const start = () => {
		const all = setup();
		toGame1(all.service);
		return all;
	};

	it('the names follow the people as soon as the first game starts, but a warm-up proves nothing', () => {
		const { service, state } = start();
		starts(service, [20, 2]);
		expect([state().p1Name, state().p2Name, state().sidesSwapped, state().sidesSure]).toEqual(['B', 'A', true, undefined]);
		expect(state().characters).toEqual({ p1: 20, p2: 2 });
		// They had tried each other's characters: now the real game.
		starts(service, [2, 20]);
		expect([state().p1Name, state().sidesSwapped]).toEqual(['A', false]);
	});

	it('a counted game proves it: names and phones change sides, the results stay with the ports', () => {
		const { state, list, clientEmitter, tokens } = start();
		list(played(0, [20, 2]));
		expect([state().p1Name, state().p2Name, state().sidesSure]).toEqual(['B', 'A', 'picks']);
		expect([state().score, state().lastWinner, state().currentStriker]).toEqual([{ p1: 1, p2: 0 }, 1, 1]);
		expect(state().games[0]).toMatchObject({ winner: 1, p1Char: 20, p2Char: 2, stocks: [2, 0] });
		// B won, so B's phone (the second link) bans now.
		clientEmitter.emit('StrikeStage', 3, tokens()[1]);
		expect(state().phase).toBe('stageBan');
		clientEmitter.emit('StrikeStage', 3, tokens()[2]);
		expect(state().phase).toBe('stagePick');
	});

	it('the same character on both sides tells nothing: the host does, and the ban starts over', () => {
		const all = setup(), { service, state, localEmitter, clientEmitter } = all;
		service.startSet('A', 'B', 3);
		service.playerConnect(1);
		service.playerConnect(2);
		service.selectCharacter(1, 2);
		service.selectCharacter(2, 2);
		service.rpsChoice(1, 'rock');
		service.rpsChoice(2, 'scissors');
		service.rpsWinnerOrder(1);
		DEFAULT_STARTERS.slice(0, 4).forEach((stage) => service.strikeStage(stage));
		localEmitter.emit('RecentGames', [played(0, [2, 2])]);
		expect([state().sidesSure, state().phase]).toEqual([undefined, 'stageBan']);
		service.strikeStage(3); // the wrong one bans
		clientEmitter.emit('StrikePeople', true);
		expect([state().p1Name, state().sidesSure, state().phase, state().bans]).toEqual(['B', true, 'stageBan', []]);
		expect(state().score).toEqual({ p1: 1, p2: 0 });
		clientEmitter.emit('StrikePeople', true); // changes nothing
		expect(state().p1Name).toBe('B');
	});

	it("online Slippi's names tell it, also without phones and with a team's tag in front", () => {
		const { service, state, localEmitter } = setup();
		service.startSet('C9 | Mango', 'Zain', 3);
		localEmitter.emit('RecentGames', [played(0, [2, 2], {}, ['ZAIN#0', 'mango#1'])]);
		expect([state().p1Name, state().p2Name, state().sidesSure]).toEqual(['Zain', 'C9 | Mango', true]);
	});

	it('names nobody typed come from the first game', () => {
		const { service, state, localEmitter } = setup();
		service.startSet('', '', 3);
		localEmitter.emit('RecentGames', [played(0, [2, 9], {}, ['MANG#0', 'ZAIN#0'])]);
		expect([state().p1Name, state().p2Name, state().sidesSure]).toEqual(['MANG', 'ZAIN', true]);
	});

	it('a game added by hand names a person, but proves nothing: the first real one does', () => {
		const { service, state, list, storeGames } = start();
		const byHand = played(2, [2, 20], { isMock: true }); // B won
		list(byHand);
		expect([state().p1Name, !!state().sidesSure, state().score, state().games[0].byName]).toEqual(['A', false, { p1: 0, p2: 1 }, 'game']);
		service.strikeStage(3); service.pickStage(8); service.selectCharacter(2, 20); service.selectCharacter(1, 2);
		list(byHand, played(0, [20, 2])); // B sits on the lower port, and wins again
		expect([state().p1Name, state().sidesSure, state().score]).toEqual(['B', 'picks', { p1: 2, p2: 0 }]);
		expect(storeGames.turnNamed).toHaveBeenCalledTimes(1);
	});

	it('the stocks of a game added by hand count when the host chose them, not the 1 to 0 of a click on the winner', () => {
		const left = (stocksRemaining: number) => {
			const byHand = played(0, [2, 20], { isMock: true });
			byHand.lastFrame!.players[0]!.post.stocksRemaining = stocksRemaining;
			return setSlotResult(byHand).stocks;
		};
		expect([left(3), left(1)]).toEqual([[3, 0], undefined]);
	});

	it('what the host said about the seats stays when a game is added by hand, and goes with the game it was about', () => {
		const { state, list, clientEmitter } = start();
		clientEmitter.emit('StrikePeople', false);
		list(played(2, [2, 20], { isMock: true }));
		expect(state().sidesSure).toBe('offline');
		list(played(2, [2, 20], { isMock: true }), played(0, [2, 20]));
		list(played(2, [2, 20], { isMock: true }));
		expect(state().sidesSure).toBe(false);
	});

	it('a result the host gave goes with the person when the seats turn out to be the other way round', () => {
		const { service, state, list } = setup();
		service.startSet('A', 'B', 5);
		const first = played(0, [2, 2], { resultOverride: { winnerSlot: 1, note: '' } }); // the same character twice: B won
		list(first);
		expect([state().sidesSure, state().score]).toEqual([undefined, { p1: 0, p2: 1 }]);
		service.pickStage(8); service.selectCharacter(2, 20); service.selectCharacter(1, 2);
		starts(service, [20, 2]);
		expect([state().p1Name, state().score, state().games[0].winner]).toEqual(['B', { p1: 1, p2: 0 }, 1]);
	});

	it('stocks are only kept when they show who won', () => {
		const quit = played(2, [2, 20]);
		quit.lastFrame!.players[0]!.post.stocksRemaining = 3; // the one ahead left
		expect(setSlotResult(quit)).toEqual({ winner: 1, chars: [2, 20, null, null] });
		expect(setSlotResult(played(2, [2, 20], { resultOverride: { winnerSlot: 0, note: '' } }))).toEqual({ winner: 0, chars: [2, 20, null, null] });
	});
});

describe('A set stays what it is', () => {
	const online = (winner: number, codes: [string, string]): GameStats => {
		const game = slippiGame(winner);
		game.settings!.players.forEach((p, i) => Object.assign(p!, { connectCode: codes[i] }));
		return game;
	};

	it('when the players go on with friendlies after it', () => {
		const { state, list, otherList, clientEmitter, service } = setup();
		toGame1(service);
		list(slippiGame(0), slippiGame(0));
		expect([state().phase, state().score]).toEqual(['setComplete', { p1: 2, p2: 0 }]);
		otherList(); // a new game after a decided set begins its own list
		list();
		list(slippiGame(1));
		expect([state().phase, state().score]).toEqual(['setComplete', { p1: 2, p2: 0 }]);
		expect([service.wantsGames(), service.isPlaying(slippiGame(1).settings!)]).toEqual([false, false]);
		clientEmitter.emit('StartSet', 'A', 'B', 3);
		list(slippiGame(1));
		expect(state().score).toEqual({ p1: 0, p2: 1 });
	});

	it('when somebody else plays online, and it takes other people once the host emptied it', () => {
		const { service, state, list } = setup();
		toGame1(service);
		const [own, foreign] = [online(0, ['A#1', 'B#2']), online(1, ['A#1', 'C#3'])];
		list(own);
		expect([service.isPlaying(own.settings!), service.isPlaying(foreign.settings!)]).toEqual([true, false]);
		list();
		expect([state().score, service.isPlaying(foreign.settings!)]).toEqual([{ p1: 0, p2: 0 }, true]);
	});

	it('when a player moves to another port', () => {
		const { service, state, localEmitter } = setup();
		toGame1(service, 5);
		localEmitter.emit('RecentGames', [slippiGame(0, 31, [0, 2]), slippiGame(3, 32, [0, 3])]);
		expect(state().score).toEqual({ p1: 1, p2: 1 });
	});

	it("typed player tags of a doubles set are not replaced by the ports' names", () => {
		const { service, state, localEmitter } = setup();
		service.startSet('One', 'Two', 3, true, 'doubles', { p1: ['Mango', ''], p2: ['', ''] }, '  Winners Final ');
		const game = slippiGame(0);
		game.settings!.isTeams = true;
		game.settings!.players = [0, 1, 2, 3].map((i) => ({ playerIndex: i, port: i + 1, teamId: i % 2, characterId: i, connectCode: '' })) as never;
		game.gameEnd.placements = [0, 1, 2, 3].map((i) => ({ playerIndex: i, position: i % 2 })) as never;
		localEmitter.emit('RecentGames', [game]);
		expect(state().teamMembers).toEqual({ p1: ['Mango', 'Port 3'], p2: ['Port 2', 'Port 4'] });
		expect(state().round).toBe('Winners Final');
	});
});

describe('What a phone may send', () => {
	it('made-up characters, hands and players never get into the state: they would break whatever reads it, also after a restart', () => {
		const { service, clientEmitter, state, tokens } = setup();
		const phone = (topic: string, ...args: unknown[]) => clientEmitter.emit(topic, ...args);
		const strange: unknown[] = [{ toString: null }, [], '2', -1, 2.5, 26, 1e9, null, NaN];
		service.startSet('A', 'B', 3, true, 'doubles');
		for (const x of strange) {
			phone('SelectCharacter', 1, x, tokens()[1], 2);
			phone('SelectCharacter', 1, 2, tokens()[1], x);
		}
		expect([state().characters.p1, state().partnerCharacters?.p1]).toEqual([null, null]);
		service.startSet('A', 'B', 3);
		for (const x of strange) phone('SelectCharacter', 1, x, tokens()[1]);
		expect(state().characters.p1).toBeNull();
		phone('SelectCharacter', 1, 25, tokens()[1]);
		phone('SelectCharacter', 2, 0, tokens()[2]);
		for (const x of [...strange, 'lizard']) phone('RpsChoice', 1, x, tokens()[1]);
		expect(state().rps.p1).toBeNull();
		phone('RpsChoice', 1, 'rock', tokens()[1]);
		phone('RpsChoice', 2, 'scissors', tokens()[2]);
		for (const x of [...strange, 3, '1']) phone('RpsWinnerOrder', x, tokens()[1]);
		expect(state().phase).toBe('rpsResult');
	});
});

describe("The setup's own code", () => {
	it('gives whoever taps a name the link of that name, only while a set runs and only with the right code', () => {
		const { service, strikeStore, tokens, clientEmitter } = setup();
		const key = strikeStore.getKey('station');
		expect(strikeStore.takeSeat(1, key, false)).toBeNull(); // nobody plays
		service.startSet('A', 'B', 3);
		expect(strikeStore.takeSeat(2, key, false)).toEqual({ link: 2, token: tokens()[2] });
		for (const [player, code] of [[1, 'x'.repeat(24)], [1, undefined], [0, key], [3, key], ['1', key]]) expect(strikeStore.takeSeat(player, code, false)).toBeNull();
		clientEmitter.emit('StrikePeople', true); // A turned out to sit on the other side
		expect(service.getState().p2Name).toBe('A');
		expect(strikeStore.takeSeat(2, key, false)).toEqual({ link: 1, token: tokens()[1] });
		expect(strikeStore.getKey('station')).toBe(key); // the same for everybody who plays here
	});

	it('over a public address only the link of this set works, and only until the set is over', () => {
		const { service, strikeStore, clientEmitter, tokens, state } = setup();
		const [here, away] = [false, true], start = (...names: [string, string]) => clientEmitter.emit('StartSet', ...names, 3), link = () => strikeStore.getKey('set');
		start('A', 'B');
		const first = link(), station = strikeStore.getKey('station');
		expect(first).not.toBe(station);
		// The setup's own code never works from outside, the set's works everywhere.
		expect([strikeStore.isCode(station, away), strikeStore.isCode(first, away), strikeStore.isCode(first, here)]).toEqual([false, true, true]);
		expect([strikeStore.takeSeat(1, station, away), strikeStore.takeSeat(1, first, away)]).toEqual([null, { link: 1, token: tokens()[1] }]);
		// The host starts the same set over: the link that was sent to the players stays.
		start('A', 'B');
		clientEmitter.emit('ResetSet');
		expect(strikeStore.isCode(first, away)).toBe(false);
		start('B', 'A');
		expect([link(), strikeStore.isCode(first, away)]).toEqual([first, true]);
		// Over: nobody new comes in, and who was there changes nothing any more. Unless the set goes on.
		clientEmitter.emit('StrikeEndMatch', 1);
		expect([strikeStore.isCode(first, away), strikeStore.isCode(first, here), strikeStore.takeSeat(1, first, away)]).toEqual([false, false, null]);
		clientEmitter.emit('StrikeSetName', 1, 'Somebody', tokens()[1]);
		expect(state().p1Name).toBe('B');
		clientEmitter.emit('StrikeUndoAction', 1, undefined); // the host: it wasn't over
		expect([state().phase === 'setComplete', strikeStore.isCode(first, away)]).toEqual([false, true]);
		service.endMatch(1);
		// The next set has its own, also when the same two play again. The setup's code stays.
		start('A', 'B');
		const second = link();
		expect([second === first, strikeStore.isCode(first, away), strikeStore.isCode(second, away)]).toEqual([false, false, true]);
		start('C', 'D');
		expect([strikeStore.isCode(second, away), strikeStore.isCode(link(), away), strikeStore.isCode(station, here)]).toEqual([false, true, true]);
		for (const none of [undefined, null, '', 0, {}]) expect([strikeStore.isCode(none, away), strikeStore.isCode(none, here)]).toEqual([false, false]);
	});

	it("a link knows when its set is over: others play, or the host made a new code", () => {
		const { service, strikeStore, tokens, clientEmitter } = setup();
		toGame1(service);
		const mine = tokens()[1];
		service.endMatch(1);
		expect(strikeStore.seatOf(mine)).toEqual({ link: 1, token: mine });
		clientEmitter.emit('StartSet', 'A', 'B', 3); // a rematch
		expect(strikeStore.seatOf(mine)).toEqual({ link: 1, token: mine });
		service.endMatch(1);
		clientEmitter.emit('StartSet', 'C', 'D', 3);
		expect(strikeStore.seatOf(mine)).toBeNull();
		for (const none of [undefined, null, '', {}]) expect(strikeStore.seatOf(none)).toBeNull();

		const [key, away, link] = [strikeStore.getKey('station'), strikeStore.getKey('set'), tokens()[1]];
		clientEmitter.emit('StrikeNewCode');
		expect([strikeStore.takeSeat(1, key, false), strikeStore.takeSeat(1, away, true)]).toEqual([null, null]);
		expect(strikeStore.seatOf(link)).toBeNull();
		expect(strikeStore.takeSeat(1, strikeStore.getKey('station'), false)).not.toBeNull();
		expect(strikeStore.takeSeat(1, strikeStore.getKey('set'), true)).not.toBeNull();
	});

	it('a rematch keeps each phone with its name, also when the two had changed sides', () => {
		const { service, state, clientEmitter, tokens } = setup();
		toGame1(service);
		clientEmitter.emit('StrikePeople', true);
		service.endMatch(1);
		clientEmitter.emit('StartSet', 'B', 'A', 3); // as the dashboard shows them
		expect(state().phase).toBe('charSelect');
		clientEmitter.emit('SelectCharacter', 1, 9, tokens()[1]); // A's phone is not B
		clientEmitter.emit('SelectCharacter', 1, 20, tokens()[2]);
		expect(state().characters).toEqual({ p1: 20, p2: null });
	});
});

describe('Bans left', () => {
	it('what the player whose turn it is still has to strike or ban, nothing in other steps', () => {
		const { service, state } = setup();
		const seen: (number | null)[] = [];
		const then = (act: () => void) => { act(); seen.push(bansLeft(state())); };
		then(() => service.startSet('A', 'B', 3));
		then(() => service.selectCharacter(1, 2));
		then(() => service.selectCharacter(2, 20));
		service.rpsChoice(1, 'rock');
		then(() => service.rpsChoice(2, 'scissors'));
		then(() => service.rpsWinnerOrder(2));
		for (const stage of [2, 8, 28, 31]) then(() => service.strikeStage(stage));
		then(() => service.reportWinner(1));
		then(() => service.strikeStage(3));
		then(() => service.pickStage(31));
		expect(seen).toEqual([null, null, null, null, 1, 2, 1, 1, null, 1, null, null]);
		expect(bansLeft(undefined)).toBeNull();
	});
});

describe('Undo on a phone', () => {
	/** Two phones; what one sends goes past the rule for devices without the password. */
	const two = (bestOf: 3 | 5 = 3) => {
		const f = setup();
		const tap = (topic: string, ...args: unknown[]) => {
			if (isAllowedUnauthenticated(topic, args)) f.clientEmitter.emit(topic, ...JSON.parse(JSON.stringify(args)));
		};
		const p = (player: 1 | 2) => {
			const token = () => f.tokens()[player];
			return {
				undo: () => tap('StrikeUndoAction', player, token()),
				char: (id: number) => tap('SelectCharacter', player, id, token()),
				rps: (hand: string) => tap('RpsChoice', player, hand, token()),
				order: (first: 1 | 2) => tap('RpsWinnerOrder', first, token()),
				strike: (id: number) => tap('StrikeStage', id, token()),
				pick: (id: number) => tap('PickStage', id, token()),
				ask: (id: number) => tap('StrikeAgreeRequest', player, id, token()),
				answer: (yes: boolean) => tap('StrikeAgreeResponse', player, yes, token()),
			};
		};
		const heard: string[] = [];
		f.localEmitter.on('StrikePlayerAction', (a) => heard.push([a.event, a.player, a.stage ?? a.character ?? a.rps].filter(Boolean).join(' ')));
		f.service.startSet('A', 'B', bestOf);
		const [one, two] = [p(1), p(2)];
		const toStriking = () => { one.char(2); two.char(20); one.rps('rock'); two.rps('scissors'); one.order(1); };
		const toPlaying = () => { toStriking(); one.strike(2); two.strike(8); two.strike(28); one.strike(31); };
		return { ...f, one, two, heard, toStriking, toPlaying };
	};

	it('takes back their own last action, until the other one acts', () => {
		const { one, two: other, state, toStriking } = two();
		toStriking();
		one.strike(2);
		expect([state().currentStriker, state().mayUndo]).toEqual([2, 1]);
		other.undo(); // not theirs
		expect(state().strikes).toEqual([2]);
		one.undo();
		expect([state().currentStriker, state().strikes, state().stageLog]).toEqual([1, [], []]);
		one.strike(31);
		other.strike(8);
		expect(state().mayUndo).toBe(2);
		one.undo();
		expect(state().strikes).toEqual([31, 8]);
		other.strike(28);
		other.undo();
		other.undo(); // both of their turn, one after the other
		other.undo(); // the one before is the other player's
		expect([state().strikes, state().currentStriker, state().mayUndo]).toEqual([[31], 2, 1]);
	});

	it('of a hidden choice: only until both have chosen, then the host goes back', () => {
		const { one, two: other, state, clientEmitter } = two();
		one.char(2);
		expect(state().mayUndo).toBe(1);
		one.undo();
		expect([state().characters.p1, state().phase]).toEqual([null, 'charSelect']);
		one.char(9);
		other.char(20);
		expect(state().mayUndo).toBeNull();
		other.undo();
		expect([state().phase, state().characters]).toEqual(['rps', { p1: 9, p2: 20 }]);
		other.rps('paper');
		other.undo();
		expect(state().rps).toEqual({ p1: null, p2: null, winner: null });
		one.rps('rock');
		other.rps('rock'); // a tie tells what the other one took
		expect(state().mayUndo).toBeNull();
		other.undo();
		expect(state().rps).toEqual({ p1: null, p2: null, winner: null, draws: ['rock'] });
		one.rps('rock');
		other.rps('scissors');
		for (const player of [one, other]) player.undo();
		expect([state().phase, state().mayUndo, state().canUndo]).toEqual(['rpsResult', null, true]);
		clientEmitter.emit('StrikeUndoAction');
		expect(state().rps).toEqual({ p1: 'rock', p2: null, winner: null, draws: ['rock'] });
	});

	it('never touches what the other one chose', () => {
		const { one, two: other, state } = two();
		other.char(20);
		one.char(2);
		other.rps('paper');
		one.undo(); // their character was shown
		expect([state().characters, state().rps.p2]).toEqual([{ p1: 2, p2: 20 }, 'paper']);
	});

	it('not of what the host did for them, and not while the host has paused', () => {
		const { one, state, clientEmitter, toStriking } = two();
		toStriking();
		clientEmitter.emit('StrikeStage', 2); // the host, for player 1
		expect(state().mayUndo).toBeNull();
		one.undo();
		expect(state().strikes).toEqual([2]);
		clientEmitter.emit('StrikeUndoAction');
		one.strike(8);
		clientEmitter.emit('StrikePause', true);
		expect(state().mayUndo).toBeNull();
		one.undo();
		expect(state().strikes).toEqual([8]);
		clientEmitter.emit('StrikePause', false);
		expect(state().mayUndo).toBe(1);
	});

	it('the last strike until the game starts, not after it', () => {
		const { one, state, toPlaying, service, storeLiveStats } = two();
		toPlaying();
		expect([state().phase, state().mayUndo]).toEqual(['playing', 1]);
		one.undo();
		expect([state().phase, state().finalStageId]).toEqual(['striking', null]);
		one.strike(31);
		const { settings } = slippiGame(0, 32);
		storeLiveStats.playing = settings;
		one.undo(); // it began this very moment
		expect(state().phase).toBe('playing');
		service.gameStarted(settings as never, settings!.players as never);
		storeLiveStats.playing = undefined; // over again, and it didn't count
		expect([state().mayUndo, state().canUndo]).toEqual([null, true]);
		one.undo();
		expect(state().phase).toBe('playing');
	});

	it('the ban, the pick and the characters of the next games', () => {
		const { one, two: other, state, toPlaying, service } = two();
		toPlaying();
		service.reportWinner(1);
		one.strike(3);
		one.undo();
		expect([state().phase, state().bans]).toEqual(['stageBan', []]);
		one.strike(8);
		other.pick(31);
		other.undo();
		expect([state().phase, state().currentStriker, state().bans]).toEqual(['stagePick', 2, [8]]);
		other.pick(28);
		one.char(2);
		one.undo();
		expect([state().phase, state().finalStageId, state().characters]).toEqual(['charLock', 28, { p1: null, p2: null }]);
		one.char(9);
		other.char(20);
		other.undo();
		expect([state().phase, state().characters]).toEqual(['charPick', { p1: 9, p2: null }]);
	});

	it('a request has its own way back, an answer can be taken back', () => {
		const { one, two: other, state, service } = two(5);
		service.reportWinner(1); // nothing: no game is played
		service['state'] = { ...state(), phase: 'stagePick', gameNum: 3, lastWinner: 1, currentStriker: 2, stages: [2, 8, 28, 32, 3], dsrStages: { p1: [], p2: [31] } };
		other.ask(31);
		expect(state().mayUndo).toBeNull();
		one.answer(false);
		expect(state().mayUndo).toBe(1);
		one.undo();
		expect(state().agreement).toEqual({ stageId: 31, requestedBy: 2 });
		one.answer(true);
		expect(state().finalStageId).toBe(31);
	});

	it('a game that counts leaves nothing to take back', () => {
		const { one, state, toPlaying, list } = two();
		toPlaying();
		list(slippiGame(0));
		one.undo();
		expect([state().score.p1, state().phase, state().mayUndo]).toEqual([1, 'stageBan', null]);
	});

	it('goes with the player when the sides are swapped', () => {
		const { one, state, toStriking, localEmitter } = two();
		toStriking();
		one.strike(2);
		localEmitter.emit('SidesSwapped', 'sides');
		expect(state().mayUndo).toBe(2);
		one.undo(); // the same phone
		expect([state().strikes, state().currentStriker]).toEqual([[], 2]);
	});

	it('flows hear nothing of it, and not twice of the same choice', async () => {
		const { one, two: other, heard, toStriking } = two();
		toStriking();
		await Promise.resolve();
		heard.length = 0;
		one.strike(2);
		one.undo();
		one.strike(2);
		other.strike(8);
		other.strike(28);
		other.undo();
		other.undo();
		other.strike(8);
		other.strike(28);
		await Promise.resolve();
		expect(heard).toEqual(['strike 1 Fountain of Dreams', "strike 2 Yoshi's Story", 'strike 2 Dream Land N64']);
		other.undo();
		other.strike(31); // another one is news
		await Promise.resolve();
		expect(heard.slice(3)).toEqual(['strike 2 Battlefield']);
	});

	it('a second tap on the same stage is no second strike for flows', () => {
		const { one, two: other, heard, toStriking } = two();
		toStriking();
		one.strike(2);
		heard.length = 0;
		other.strike(8);
		other.strike(8);
		expect(heard).toEqual(["strike 2 Yoshi's Story"]);
	});

	it('gives no new time: what they had left goes on', () => {
		jest.useFakeTimers();
		const { one, state, toStriking, clientEmitter, strikeStore, tokens } = two();
		clientEmitter.emit('StrikeTimer', 30);
		for (const player of [1, 2] as const) clientEmitter.emit('StrikePlayerConnect', player, tokens()[player], `phone${player}`);
		toStriking();
		jest.advanceTimersByTime(20000);
		one.strike(2);
		jest.advanceTimersByTime(5000);
		one.undo();
		expect(strikeStore.getStrikeState()!.timeLeft).toBe(10000);
		one.strike(2);
		clientEmitter.emit('StrikeUndoAction'); // the host gives the whole time
		expect([strikeStore.getStrikeState()!.timeLeft, state().currentStriker]).toEqual([30000, 1]);
	});
});

describe('Who has a phone here', () => {
	const seat = (f: ReturnType<typeof setup>, player: 1 | 2, device: string) => f.clientEmitter.emit('StrikePlayerConnect', player, f.tokens()[player], device);

	it('the side is free again when the last phone on it left or dropped out', () => {
		const f = setup();
		f.service.startSet('A', 'B', 3);
		seat(f, 1, 'x'); // tapped the wrong name
		seat(f, 1, 'y');
		f.clientEmitter.emit('StrikePlayerLeave', 1, P1, 'x');
		expect(f.state().connectedPlayers).toEqual([1]);
		seat(f, 2, 'x');
		expect(f.state().connectedPlayers).toEqual([1, 2]);
		f.localEmitter.emit('DeviceGone', 'y');
		expect(f.state().connectedPlayers).toEqual([2]);
		f.localEmitter.emit('DeviceGone', 'an overlay');
		expect(f.state().connectedPlayers).toEqual([2]);
	});

	it('one that comes back is here again: in a pause, and after the sides were swapped too', () => {
		const f = setup();
		f.service.startSet('A', 'B', 3);
		seat(f, 1, 'x');
		f.clientEmitter.emit('StrikePause', true);
		f.localEmitter.emit('DeviceGone', 'x');
		seat(f, 1, 'x2');
		expect(f.state().connectedPlayers).toEqual([1]);
		f.localEmitter.emit('SidesSwapped', 'sides');
		expect(f.state().connectedPlayers).toEqual([2]);
		f.localEmitter.emit('DeviceGone', 'x2');
		seat(f, 1, 'x3'); // it reloaded: it knows its link, not its side yet
		expect(f.state().connectedPlayers).toEqual([2]);
	});

	it('phones of the last players are not here any more, a rematch keeps them', () => {
		const f = setup();
		f.clientEmitter.emit('StartSet', 'A', 'B', 3);
		seat(f, 1, 'x');
		seat(f, 2, 'y');
		f.service.endMatch(1);
		f.clientEmitter.emit('StartSet', 'A', 'B', 3);
		expect(f.state().connectedPlayers).toEqual([1, 2]);
		f.clientEmitter.emit('StrikeNewCode');
		expect(f.state().connectedPlayers).toEqual([]);
		f.localEmitter.emit('DeviceGone', 'x');
		f.clientEmitter.emit('StrikePlayerConnect', 1, P1, 'x'); // the old link
		expect(f.state().connectedPlayers).toEqual([]);
	});

	it('coming and going is nothing that happened in the set: flows hear nothing, and an idle set stays idle', async () => {
		const f = setup();
		f.service.startSet('A', 'B', 3);
		await Promise.resolve();
		const heard = jest.fn(), { updatedAt } = f.state();
		f.localEmitter.on('StrikePlayerAction', heard);
		await new Promise((resolve) => setTimeout(resolve, 5));
		seat(f, 1, 'x');
		f.localEmitter.emit('DeviceGone', 'x');
		f.clientEmitter.emit('StrikeTimer', 30);
		await Promise.resolve();
		expect([heard.mock.calls.length, f.state().updatedAt]).toEqual([0, updatedAt]);
	});
});
