import 'reflect-metadata';
import { EventEmitter } from 'events';
import { IronManService } from '../../electron/services/ironmanService';
import { TypedEmitter } from '../../frontend/src/lib/utils/customEventEmitter';
import { FakeSocket } from './helpers/peers';
import type {
	IronManSession,
	IronManSettings,
	IronManRoster,
	IronManCharSlot,
} from '../../frontend/src/lib/models/types/ironman';

const LOCAL_IDX = 0;
const OPP_IDX = 1;

// gameEndMethod numeric values (GameEndMethod enum)
const GM_GAME = 2;          // Normal stock-out end
const GM_NO_CONTEST = 7;    // LRAS / quit-out

// ── Helpers ───────────────────────────────────────────────────────────────────

function makeSlot(characterId: number, overrides: Partial<IronManCharSlot> = {}): IronManCharSlot {
	return { characterId, depleted: false, completed: false, stocksRemaining: 4, ...overrides };
}

function makeRoster(charIds: number[], overrides: Partial<IronManRoster> = {}): IronManRoster {
	return { slots: charIds.map(id => makeSlot(id)), currentIndex: 0, ...overrides };
}

function makeSettings(variant: IronManSettings['variant'] = 'standard', overrides: Partial<IronManSettings> = {}): IronManSettings {
	return { variant, rosterSize: 3, hideOpponent: false, stocksPerChar: 4, charOrder: 'fixed', charSelection: 'pick', randomSync: 'shared', ...overrides };
}

function makeSession(overrides: Partial<IronManSession> = {}): IronManSession {
	return {
		settings: makeSettings(),
		localRoster: makeRoster([1, 2, 3]),
		opponentRoster: makeRoster([4, 5, 6]),
		role: 'host',
		localName: 'Player',
		opponentName: null,
		localPlayerIndex: LOCAL_IDX,
		opponentConnected: false,
		startedAt: Date.now(),
		winner: null,
		pendingCarryStocks: null,
		...overrides,
	};
}

/** A finished game as Slippi reports it: who placed first, ports of choice. */
function makeResult(ports: [number, number], winner: number | null, extra: { method?: number; lras?: number; stocks?: [number, number]; percent?: [number, number] } = {}): any {
	const { method = GM_GAME, lras = -1, stocks = [winner === ports[0] ? 2 : 0, winner === ports[1] ? 2 : 0], percent = [10, 20] } = extra;
	return {
		gameEnd: { gameEndMethod: method, lrasInitiatorIndex: lras, placements: winner == null ? [] : ports.map((playerIndex) => ({ playerIndex, position: playerIndex === winner ? 0 : 1 })) },
		lastFrame: { frame: 9000, players: Object.fromEntries(ports.map((port, i) => [port, { post: { playerIndex: port, stocksRemaining: stocks[i], percent: percent[i] } }])) },
		settings: { players: ports.map((playerIndex) => ({ playerIndex, characterId: 0, startStocks: 4 })), matchInfo: {} },
	} as any;
}

function makePostGame(localStocks: number, oppStocks: number, lrasInitiator = -1): any {
	return {
		gameEnd: {
			gameEndMethod: lrasInitiator >= 0 ? GM_NO_CONTEST : GM_GAME,
			lrasInitiatorIndex: lrasInitiator,
			placements: [],
		},
		lastFrame: {
			players: {
				[LOCAL_IDX]: { post: { stocksRemaining: localStocks } },
				[OPP_IDX]: { post: { stocksRemaining: oppStocks } },
			},
		},
		settings: {
			players: [
				{ playerIndex: LOCAL_IDX, characterId: 0 },
				{ playerIndex: OPP_IDX, characterId: 0 },
			],
			matchInfo: {},
		},
	} as any;
}

function makePostGameSolo(localStocks: number): any {
	return {
		gameEnd: { gameEndMethod: GM_GAME, lrasInitiatorIndex: -1, placements: [] },
		lastFrame: {
			players: {
				[LOCAL_IDX]: { post: { stocksRemaining: localStocks } },
			},
		},
		settings: { players: [{ playerIndex: LOCAL_IDX, characterId: 0 }], matchInfo: {} },
	} as any;
}

function makeGameSettings(localCharId: number, oppCharId?: number): any {
	const players: any[] = [{ playerIndex: LOCAL_IDX, characterId: localCharId }];
	if (oppCharId != null) players.push({ playerIndex: OPP_IDX, characterId: oppCharId });
	return { players, matchInfo: { mode: 'unranked' } };
}

// ── Test setup ────────────────────────────────────────────────────────────────

jest.mock('ws', () => require('./helpers/peers').FakeSocket);

describe('IronManService', () => {
	let localEmitter: TypedEmitter;
	let clientEmitter: TypedEmitter;
	let sendMessage: jest.Mock;
	let saveLeaderboard: jest.Mock;
	let connectCode: string | undefined;

	beforeEach(() => {
		localEmitter = new TypedEmitter();
		clientEmitter = new TypedEmitter();
		sendMessage = jest.fn();
		saveLeaderboard = jest.fn();
		connectCode = undefined;

		void new IronManService(
			{ info: jest.fn(), error: jest.fn(), warn: jest.fn(), debug: jest.fn() } as any,
			{ getVersion: jest.fn().mockReturnValue('1.0.0') } as any,
			localEmitter,
			clientEmitter,
			{
				sendMessage,
				ironManPeerWss: { on: jest.fn() },
			} as any,
			{
				getCurrentPlayerConnectCode: () => connectCode,
				getIronManLeaderboard: jest.fn().mockReturnValue([]),
				setIronManLeaderboard: saveLeaderboard,
				getIronManFullRosterLeaderboard: jest.fn().mockReturnValue([]),
				setIronManFullRosterLeaderboard: saveLeaderboard,
				getIronManStandardLeaderboard: jest.fn().mockReturnValue([]),
				setIronManStandardLeaderboard: saveLeaderboard,
			} as any,
			{ game: null } as any,
		);
	});

	// ── Common helpers ────────────────────────────────────────────────────────

	function startSession(session: IronManSession) {
		clientEmitter.emit('StartIronMan', session);
	}

	/** Simulate a vs game (host/guest role). didWin = local player won. */
	function playVsGame(localCharId: number, oppCharId: number, localWins: boolean) {
		localEmitter.emit('GameSettings', makeGameSettings(localCharId, oppCharId));
		localEmitter.emit('PostGameStats', makePostGame(localWins ? 2 : 0, localWins ? 0 : 2));
	}

	/** Simulate a solo game. win = local player survived. */
	function playSoloGame(localCharId: number, win: boolean) {
		localEmitter.emit('GameSettings', makeGameSettings(localCharId));
		localEmitter.emit('PostGameStats', makePostGameSolo(win ? 2 : 0));
	}

	function lastState(): IronManSession | null {
		const calls = sendMessage.mock.calls.filter((c: any[]) => c[0] === 'IronManState');
		return calls[calls.length - 1]?.[1]?.session ?? null;
	}

	// ── Standard variant ──────────────────────────────────────────────────────

	describe('standard variant', () => {
		function session(rules: Partial<IronManSettings> = {}) {
			return makeSession({
				settings: makeSettings('standard', { stocksPerChar: 4, ...rules }),
				localRoster: makeRoster([1, 2, 3]),
				opponentRoster: makeRoster([4, 5, 6]),
				role: 'host',
				localPlayerIndex: LOCAL_IDX,
			});
		}

		it('loss depletes local char', () => {
			startSession(session());
			playVsGame(1, 4, false);

			const s = lastState()!;
			expect(s.localRoster.slots.find(sl => sl.characterId === 1)!.depleted).toBe(true);
			expect(s.winner).toBeNull();
		});

		it('win depletes opponent char', () => {
			startSession(session());
			playVsGame(1, 4, true);

			const s = lastState()!;
			expect(s.opponentRoster!.slots.find(sl => sl.characterId === 4)!.depleted).toBe(true);
			expect(s.localRoster.slots.find(sl => sl.characterId === 1)!.depleted).toBe(false);
		});

		it('carry-over off (default) → no pendingCarryStocks', () => {
			startSession(session());
			localEmitter.emit('GameSettings', makeGameSettings(1, 4));
			localEmitter.emit('PostGameStats', makePostGame(2, 0));

			expect(lastState()!.pendingCarryStocks).toBeNull();
		});

		describe('time runs out', () => {
			const timeUp = (stocks: [number, number], percent: [number, number]) => {
				const post = (i: number) => ({ post: { playerIndex: i, stocksRemaining: stocks[i], percent: percent[i] } });
				return { ...makePostGame(...stocks), gameEnd: { gameEndMethod: 1, lrasInitiatorIndex: -1, placements: [] }, lastFrame: { players: { 0: post(0), 1: post(1) } } } as any;
			};
			const play = (result: any, rules = {}) => {
				startSession(session(rules));
				localEmitter.emit('GameSettings', makeGameSettings(1, 4));
				localEmitter.emit('PostGameStats', result);
				const { localRoster, opponentRoster } = lastState()!;
				return [localRoster, opponentRoster].map((roster) => !!roster?.slots.some((slot) => slot.depleted));
			};

			it('more stocks wins, then the lower percent', () => {
				expect(play(timeUp([2, 1], [150, 3]))).toEqual([false, true]);
				expect(play(timeUp([2, 2], [41, 40.9]))).toEqual([true, false]);
			});

			it('the same percent without decimals is a rematch', () => {
				expect(play(timeUp([2, 2], [40.9, 40.1]))).toEqual([false, false]);
			});

			it('"Rematch" plays it again whatever the stocks are', () => {
				expect(play(timeUp([4, 1], [0, 150]), { timeoutRematch: true })).toEqual([false, false]);
				expect(play(makePostGame(2, 0), { timeoutRematch: true })).toEqual([false, true]); // only when time ran out
			});

			it('a rematch starts with the same stocks to SD', () => {
				play(makePostGame(2, 0), { carryOver: true, timeoutRematch: true });
				localEmitter.emit('GameSettings', makeGameSettings(1, 5));
				localEmitter.emit('GameFrame', { players: { [LOCAL_IDX]: { post: { stocksRemaining: 2 } } } } as any);
				expect(lastState()!.pendingCarryStocks).toBeNull(); // they did
				localEmitter.emit('PostGameStats', timeUp([1, 2], [10, 10]));
				expect(lastState()!.pendingCarryStocks).toBe(2);
			});
		});

		it('win stores remaining stocks for carry-over', () => {
			startSession(session({ carryOver: true }));
			localEmitter.emit('GameSettings', makeGameSettings(1, 4));
			localEmitter.emit('PostGameStats', makePostGame(2, 0)); // local keeps 2 of 4 stocks

			const s = lastState()!;
			// Lost 2 stocks → opponent must SD 2 times next game
			expect(s.pendingCarryStocks).toBe(2);
		});

		it('win with full stocks → no pendingCarryStocks', () => {
			startSession(session({ carryOver: true }));
			localEmitter.emit('GameSettings', makeGameSettings(1, 4));
			localEmitter.emit('PostGameStats', makePostGame(4, 0)); // kept all 4 stocks

			const s = lastState()!;
			expect(s.pendingCarryStocks).toBeNull();
		});

		it('carry-over stays pending until the winner SDs down in the next game', () => {
			startSession(session({ carryOver: true }));
			const frame = (stocks: number) => ({ players: { [LOCAL_IDX]: { post: { stocksRemaining: stocks } } } });
			localEmitter.emit('GameSettings', makeGameSettings(1, 4));
			localEmitter.emit('PostGameStats', makePostGame(2, 0)); // kept 2
			localEmitter.emit('GameFrame', frame(2) as any); // a late frame of the finished game: still pending
			expect(lastState()!.pendingCarryStocks).toBe(2);
			localEmitter.emit('GameSettings', makeGameSettings(1, 5)); // next game starts
			localEmitter.emit('GameFrame', frame(4) as any);
			localEmitter.emit('GameFrame', frame(3) as any);
			expect(lastState()!.pendingCarryStocks).toBe(2);
			localEmitter.emit('GameFrame', frame(2) as any); // SD'd down to the kept stocks
			expect(lastState()!.pendingCarryStocks).toBeNull();
		});

		it("loss → the opponent's carry-over is pending", () => {
			startSession(session({ carryOver: true, charOrder: 'free' }));
			// First win (sets pending)
			localEmitter.emit('GameSettings', makeGameSettings(1, 4));
			localEmitter.emit('PostGameStats', makePostGame(2, 0));
			// Then lose
			localEmitter.emit('GameSettings', makeGameSettings(2, 5));
			localEmitter.emit('PostGameStats', makePostGame(0, 2)); // opponent kept 2 of 4

			const s = lastState()!;
			expect(s.pendingCarryStocks).toBe(2);
		});

		it('all opponent chars depleted → local wins', () => {
			startSession(session({ charOrder: 'free' }));
			playVsGame(1, 4, true);
			playVsGame(2, 5, true);
			playVsGame(3, 6, true);

			expect(lastState()!.winner).toBe('local');
		});

		it('all local chars depleted → opponent wins', () => {
			startSession(session());
			playVsGame(1, 4, false);
			playVsGame(2, 5, false);
			playVsGame(3, 6, false);

			expect(lastState()!.winner).toBe('opponent');
		});

		it('solo: all chars depleted → local wins', () => {
			startSession(makeSession({
				settings: makeSettings('standard'),
				localRoster: makeRoster([1, 2, 3]),
				opponentRoster: null,
				role: 'solo',
				localPlayerIndex: LOCAL_IDX,
			}));

			// Each solo loss depletes the char (stocks=0, no opponent)
			playSoloGame(1, false);
			playSoloGame(2, false);
			playSoloGame(3, false);

			expect(lastState()!.winner).toBe('local');
		});

		it('LRAS by local player → a loss', () => {
			startSession(session());
			localEmitter.emit('GameSettings', makeGameSettings(1, 4));
			// Local quits (LRAS initiator = LOCAL_IDX, local stocks = 0)
			localEmitter.emit('PostGameStats', makePostGame(0, 2, LOCAL_IDX));

			const s = lastState()!;
			expect(s.localRoster.slots.find(sl => sl.characterId === 1)!.depleted).toBe(true);
		});

		it('LRAS by opponent → processed as local win', () => {
			startSession(session());
			localEmitter.emit('GameSettings', makeGameSettings(1, 4));
			// Opponent quits (LRAS initiator = OPP_IDX, opp stocks = 0, local has stocks)
			localEmitter.emit('PostGameStats', makePostGame(3, 0, OPP_IDX));

			const s = lastState()!;
			expect(s.opponentRoster!.slots.find(sl => sl.characterId === 4)!.depleted).toBe(true);
		});

		it('undepleted char used after depleting another', () => {
			startSession(session());
			playVsGame(1, 4, false); // char 1 depleted
			playVsGame(2, 5, false); // char 2 depleted

			const s = lastState()!;
			expect(s.localRoster.slots.find(sl => sl.characterId === 1)!.depleted).toBe(true);
			expect(s.localRoster.slots.find(sl => sl.characterId === 2)!.depleted).toBe(true);
			expect(s.localRoster.slots.find(sl => sl.characterId === 3)!.depleted).toBe(false);
			expect(s.winner).toBeNull();
		});
	});

	// ── Full Roster variant ───────────────────────────────────────────────────

	describe('full_roster variant', () => {
		function session() {
			return makeSession({
				settings: makeSettings('full_roster'),
				localRoster: makeRoster([1, 2, 3]),
				opponentRoster: null,
				role: 'solo',
				localPlayerIndex: LOCAL_IDX,
			});
		}

		it('win marks current char completed, advances index', () => {
			startSession(session());
			playSoloGame(1, true);

			const s = lastState()!;
			expect(s.localRoster.slots[0].completed).toBe(true);
			expect(s.localRoster.currentIndex).toBe(1);
			expect(s.winner).toBeNull();
		});

		it('loss keeps current char and index unchanged', () => {
			startSession(session());
			playSoloGame(1, false);

			const s = lastState()!;
			expect(s.localRoster.slots[0].completed).toBe(false);
			expect(s.localRoster.currentIndex).toBe(0);
		});

		it('complete all chars → local wins', () => {
			startSession(session());
			playSoloGame(1, true);
			playSoloGame(2, true);
			playSoloGame(3, true);

			expect(lastState()!.winner).toBe('local');
		});

		it('wrong char → game discarded, index unchanged', () => {
			startSession(session());
			// Expected char at index 0 is char 1; play char 2 instead
			playSoloGame(2, true);

			const s = lastState()!;
			expect(s.localRoster.currentIndex).toBe(0);
			expect(s.localRoster.slots[0].completed).toBe(false);
		});

		it('multiple losses then win advances', () => {
			startSession(session());
			playSoloGame(1, false);
			playSoloGame(1, false);
			playSoloGame(1, true);

			const s = lastState()!;
			expect(s.localRoster.slots[0].completed).toBe(true);
			expect(s.localRoster.currentIndex).toBe(1);
		});
	});

	// ── Challenge variant ─────────────────────────────────────────────────────

	describe('challenge variant', () => {
		function session() {
			return makeSession({
				settings: makeSettings('challenge'),
				localRoster: makeRoster([1, 2, 3]),
				opponentRoster: null,
				role: 'solo',
				localPlayerIndex: LOCAL_IDX,
			});
		}

		it('win advances to next char', () => {
			startSession(session());
			playSoloGame(1, true);

			const s = lastState()!;
			expect(s.localRoster.slots[0].completed).toBe(true);
			expect(s.localRoster.currentIndex).toBe(1);
		});

		it('loss resets ALL progress to zero', () => {
			startSession(session());
			// Win char 1, then lose char 2
			playSoloGame(1, true);
			playSoloGame(2, false);

			const s = lastState()!;
			expect(s.localRoster.slots[0].completed).toBe(false);
			expect(s.localRoster.slots[1].completed).toBe(false);
			expect(s.localRoster.currentIndex).toBe(0);
		});

		it('multiple losses keep resetting without triggering win', () => {
			startSession(session());
			for (let i = 0; i < 5; i++) playSoloGame(1, false);

			const s = lastState()!;
			expect(s.localRoster.currentIndex).toBe(0);
			expect(s.winner).toBeNull();
		});

		it('complete all chars → local wins', () => {
			startSession(session());
			playSoloGame(1, true);
			playSoloGame(2, true);
			playSoloGame(3, true);

			expect(lastState()!.winner).toBe('local');
		});

		it('loss mid-run then full completion → wins', () => {
			startSession(session());
			// Win 2, lose 1 (reset), then win all 3
			playSoloGame(1, true);
			playSoloGame(2, true);
			playSoloGame(3, false); // reset
			playSoloGame(1, true);
			playSoloGame(2, true);
			playSoloGame(3, true);

			expect(lastState()!.winner).toBe('local');
		});

		it('wrong char → discarded, index unchanged, no reset', () => {
			startSession(session());
			playSoloGame(2, false); // expected char 1 at index 0

			const s = lastState()!;
			expect(s.localRoster.currentIndex).toBe(0);
		});
	});

	// ── Who won, and which games count ────────────────────────────────────────

	describe('results', () => {
		const solo = (variant: IronManSettings['variant'], rules: Partial<IronManSettings> = {}) => makeSession({ settings: makeSettings(variant, rules), opponentRoster: null, role: 'solo' });
		const play = (localChar: number, result: any, ports: [number, number] = [0, 1]) => {
			localEmitter.emit('GameSettings', { players: ports.map((playerIndex, i) => ({ playerIndex, characterId: i ? 5 : localChar })), matchInfo: { mode: 'unranked' } } as any);
			localEmitter.emit('PostGameStats', result);
		};

		it('an opponent who quits with stocks left has lost', () => {
			startSession(solo('challenge'));
			play(1, makeResult([0, 1], null, { method: GM_NO_CONTEST, lras: 1, stocks: [3, 2] }));
			expect(lastState()!.localRoster.slots[0].completed).toBe(true);
		});

		it('quitting your own game is a loss, also when you are ahead', () => {
			startSession(solo('challenge'));
			play(1, makeResult([0, 1], null, { method: GM_NO_CONTEST, lras: 1, stocks: [3, 2] }));
			play(2, makeResult([0, 1], null, { method: GM_NO_CONTEST, lras: 0, stocks: [4, 1] }));
			expect(lastState()!.localRoster.slots.map((s) => s.completed)).toEqual([false, false, false]); // a loss starts the challenge again
		});

		it('time runs out: the one with more stocks wins', () => {
			startSession(solo('full_roster'));
			play(1, makeResult([0, 1], null, { method: 1, stocks: [2, 1] }));
			expect(lastState()!.localRoster.slots[0].completed).toBe(true);
			play(2, makeResult([0, 1], null, { method: 1, stocks: [1, 2] }));
			expect(lastState()!.localRoster.slots[1].completed).toBe(false);
		});

		it('a dropped connection or a tie is not a loss', () => {
			startSession(solo('challenge'));
			play(1, makeResult([0, 1], 0));
			play(2, makeResult([0, 1], null, { method: GM_NO_CONTEST, stocks: [2, 3] }));
			play(2, makeResult([0, 1], null, { stocks: [0, 0] }));
			expect(lastState()!.localRoster.slots.map((s) => s.completed)).toEqual([true, false, false]);
		});

		it('a game that was already running at the start does not count', () => {
			startSession(solo('full_roster'));
			localEmitter.emit('PostGameStats', makeResult([0, 1], 0));
			expect(lastState()!.localRoster.currentIndex).toBe(0);
		});

		it('games after the win change nothing', () => {
			startSession(solo('challenge'));
			for (const char of [1, 2, 3]) play(char, makeResult([0, 1], 0));
			const won = lastState()!;
			expect(won.winner).toBe('local');
			expect(won.endedAt).toBeGreaterThanOrEqual(won.startedAt);
			sendMessage.mockClear();
			play(1, makeResult([0, 1], 1));
			expect(sendMessage.mock.calls).toEqual([]);
			expect(saveLeaderboard).toHaveBeenCalledTimes(1);
		});

		it('the playing character is cleared after a game with the wrong character too', () => {
			startSession(solo('challenge'));
			play(3, makeResult([0, 1], 0));
			const shown = sendMessage.mock.calls.filter((c: any[]) => c[0] === 'IronManCurrentChar').map((c: any[]) => c[1]);
			expect(shown.at(-1)).toEqual({ localCharId: null, oppCharId: null });
		});

		it('says why a game does not count', () => {
			const said = () => sendMessage.mock.calls.filter((c: any[]) => c[0] === 'Notification').map((c: any[]) => c[1]);
			startSession(solo('challenge'));
			play(3, makeResult([0, 1], 0));
			startSession(solo('challenge', { charOrder: 'free' }));
			play(9, makeResult([0, 1], 0));
			expect(said()).toEqual(['Next up is Donkey Kong. This game does not count.', 'Pick a character that is left. This game does not count.']);
		});

		it('the same game sent again (best of, who is who) is not a new game', () => {
			startSession(solo('full_roster'));
			const start = { gameStartId: 'a', players: [{ playerIndex: 0, characterId: 1 }, { playerIndex: 1, characterId: 5 }], matchInfo: { mode: 'unranked' } };
			localEmitter.emit('GameSettings', start as any);
			localEmitter.emit('PostGameStats', makeResult([0, 1], 0));
			localEmitter.emit('GameSettings', start as any);
			localEmitter.emit('PostGameStats', makeResult([0, 1], 0));
			expect(lastState()!.localRoster.currentIndex).toBe(1);
		});

		it('doubles games do not count', () => {
			startSession(solo('full_roster'));
			localEmitter.emit('GameSettings', { players: [0, 1, 2, 3].map((playerIndex) => ({ playerIndex, characterId: 1 })), matchInfo: { mode: 'unranked' } } as any);
			localEmitter.emit('PostGameStats', makeResult([0, 1], 0));
			expect(lastState()!.localRoster.currentIndex).toBe(0);
		});
	});

	describe('ports and order', () => {
		const local = (rules: Partial<IronManSettings> = {}, variant: IronManSettings['variant'] = 'standard') => makeSession({ settings: makeSettings(variant, rules), role: 'local' });
		const play = (ports: [number, number], chars: [number, number], winner: number, mode = 'local') => {
			localEmitter.emit('GameSettings', { players: ports.map((playerIndex, i) => ({ playerIndex, characterId: chars[i] })), matchInfo: { mode } } as any);
			localEmitter.emit('PostGameStats', makeResult(ports, winner));
		};

		it('Local: works on any two ports, the lowest is P1', () => {
			startSession(local());
			play([1, 3], [1, 4], 1);
			expect(lastState()!.opponentRoster!.slots[0].depleted).toBe(true);
			play([1, 3], [1, 5], 3);
			expect(lastState()!.localRoster.slots[0].depleted).toBe(true);
		});

		it("Local: the signed-in player's port does not swap P1 and P2", () => {
			startSession(local());
			localEmitter.emit('CurrentPlayer', { playerIndex: 1, displayName: 'Frog' } as any);
			play([0, 1], [1, 4], 0);
			expect(lastState()!.opponentRoster!.slots[0].depleted).toBe(true);
		});

		it('finds me by connect code, also when the port changed since my last game', () => {
			startSession(makeSession({ settings: makeSettings('full_roster'), opponentRoster: null, role: 'solo', localPlayerIndex: 0 }));
			connectCode = 'FROG#1';
			localEmitter.emit('GameSettings', { players: [{ playerIndex: 0, characterId: 9, connectCode: 'ELSE#9' }, { playerIndex: 1, characterId: 1, connectCode: 'FROG#1' }], matchInfo: { mode: 'unranked' } } as any);
			localEmitter.emit('PostGameStats', makeResult([0, 1], 1));
			expect(lastState()!.localRoster.slots[0].completed).toBe(true);
		});

		it('against a CPU, the only person is me: only in a simulated game, an offline one does not count', () => {
			startSession(makeSession({ settings: makeSettings('full_roster'), opponentRoster: null, role: 'solo', localPlayerIndex: null }));
			for (const isSimulated of [false, true]) {
				localEmitter.emit('GameSettings', { players: [{ playerIndex: 0, characterId: 9, type: 1 }, { playerIndex: 1, characterId: 1, type: 0 }], matchInfo: { mode: 'local' }, isSimulated } as any);
				localEmitter.emit('PostGameStats', makeResult([0, 1], 1));
				expect(lastState()!.localRoster.slots[0].completed).toBe(isSimulated);
			}
		});

		it('Free: any character that is left counts, in every mode', () => {
			for (const variant of ['full_roster', 'challenge'] as const) {
				startSession(makeSession({ settings: makeSettings(variant, { charOrder: 'free' }), opponentRoster: null, role: 'solo' }));
				play([0, 1], [3, 9], 0, 'unranked');
				expect(lastState()!.localRoster.slots.map((s) => s.completed)).toEqual([false, false, true]);
				play([0, 1], [3, 9], 0, 'unranked'); // done already
				expect(lastState()!.localRoster.slots.map((s) => s.completed)).toEqual([false, false, true]);
				play([0, 1], [1, 9], 0, 'unranked');
				play([0, 1], [2, 9], 0, 'unranked');
				expect(lastState()!.winner).toBe('local');
			}
		});

		it('Standard with a fixed order: the winner stays on, the loser sends the next', () => {
			startSession(local());
			play([0, 1], [2, 4], 0); // P1 must begin with 1
			expect(lastState()!.opponentRoster!.slots.some((s) => s.depleted)).toBe(false);
			play([0, 1], [1, 4], 0);
			expect([lastState()!.localRoster.currentIndex, lastState()!.opponentRoster!.currentIndex]).toEqual([0, 1]);
			play([0, 1], [1, 5], 1);
			expect([lastState()!.localRoster.currentIndex, lastState()!.opponentRoster!.currentIndex]).toEqual([1, 1]);
		});
	});

	// ── Online: two services joined by a fake connection ──────────────────────

	describe('online', () => {
		function side(name: string, code: string) {
			const local = new TypedEmitter(), client = new TypedEmitter(), sent = jest.fn(), wss = new EventEmitter();
			const service = new IronManService(
				{ info: jest.fn(), error: jest.fn(), warn: jest.fn(), debug: jest.fn() } as any,
				{ getVersion: () => '1.0.0' } as any, local, client,
				{ sendMessage: sent, ironManPeerWss: wss } as any,
				{ getCurrentPlayerConnectCode: () => code, getIronManLeaderboard: () => [], setIronManLeaderboard: jest.fn(), getIronManFullRosterLeaderboard: () => [], setIronManFullRosterLeaderboard: jest.fn(), getIronManStandardLeaderboard: () => [], setIronManStandardLeaderboard: jest.fn() } as any,
				{ game: null, socketTo: () => new FakeSocket('friend') } as any,
			);
			local.emit('CurrentPlayer', { playerIndex: 0, displayName: name } as any);
			const last = (topic: string) => sent.mock.calls.filter((c: any[]) => c[0] === topic).at(-1)?.[1];
			return { service: service as any, local, client, wss, session: () => last('IronManState')?.session as IronManSession, lobby: () => last('IronManLobbyState') };
		}
		const pause = (ms = 10) => new Promise((done) => setTimeout(done, ms));
		/** Until it is so, at most a second: on a busy computer a connection takes longer. */
		const until = async (so: () => unknown) => {
			for (let n = 0; n < 100 && !so(); n++) await pause();
		};
		async function join(settings: IronManSettings) {
			const host = side('Frog', 'FROG#1'), guest = side('Toad', 'TOAD#2');
			FakeSocket.host = host.wss;
			host.client.emit('IronManStartLobby', settings);
			guest.client.emit('IronManPeerConnect', 'http://host');
			await until(() => host.lobby()?.opponentName && guest.lobby()?.opponentName);
			return { host, guest };
		}
		const start = (role: 'host' | 'guest', settings: IronManSettings, chars: number[]) => makeSession({ settings, role, localRoster: makeRoster(chars), opponentRoster: null, localPlayerIndex: null, opponentConnected: true });
		/** Both Froggis see the same game: the host on port 1, the guest on port 2. */
		const game = (sides: { local: TypedEmitter }[], chars: [number, number], winner: number) => sides.forEach(({ local }) => {
			local.emit('GameSettings', { players: [{ playerIndex: 0, characterId: chars[0], connectCode: 'FROG#1' }, { playerIndex: 1, characterId: chars[1], connectCode: 'TOAD#2' }], matchInfo: { mode: 'unranked' } } as any);
			local.emit('PostGameStats', makeResult([0, 1], winner));
		});

		it('both see the name of the other in the lobby', async () => {
			const { host, guest } = await join(makeSettings());
			expect([host.lobby().opponentName, guest.lobby().opponentName]).toEqual(['Toad', 'Frog']);
		});

		it('both see the roster of the other as soon as both have started, in any order', async () => {
			for (const first of ['host', 'guest'] as const) {
				const settings = makeSettings(), { host, guest } = await join(settings);
				const go = { host: () => host.client.emit('StartIronMan', start('host', settings, [1, 2, 3])), guest: () => guest.client.emit('StartIronMan', start('guest', settings, [4, 5, 6])) };
				go[first](); (first === 'host' ? guest : host).lobby(); expect((first === 'host' ? guest : host).lobby().opponentReady).toBe(true);
				go[first === 'host' ? 'guest' : 'host']();
				expect(host.session().opponentRoster!.slots.map((s) => s.characterId)).toEqual([4, 5, 6]);
				expect(guest.session().opponentRoster!.slots.map((s) => s.characterId)).toEqual([1, 2, 3]);
			}
		});

		it('a shared random roster starts the guest too', async () => {
			const settings = makeSettings('full_roster', { charSelection: 'random', randomSync: 'shared' }), { host, guest } = await join(settings);
			host.client.emit('StartIronMan', start('host', settings, [7, 8, 9]));
			expect(guest.session().localRoster.slots.map((s) => s.characterId)).toEqual([7, 8, 9]);
			expect(host.session().opponentRoster!.slots.map((s) => s.characterId)).toEqual([7, 8, 9]);
		});

		it('only the host starts a shared random roster', async () => {
			const settings = { ...makeSettings(), rosterSize: 3, charSelection: 'random' as const, randomSync: 'shared' as const };
			const { host, guest } = await join(settings);
			guest.client.emit('StartIronMan', start('guest', settings, [2]));
			expect([host.session() ?? null, host.lobby()?.role]).toEqual([null, 'host']);
			host.client.emit('StartIronMan', start('host', settings, [7, 8, 9]));
			expect([host.session().role, host.session().localRoster.slots.length]).toEqual(['host', 3]);
		});

		it('the host goes back from the lobby: the friend hears it and does not keep knocking', async () => {
			const { host, guest } = await join(makeSettings()), knocks = jest.fn();
			host.wss.on('connection', knocks);
			jest.useFakeTimers({ doNotFake: ['setImmediate'] });
			host.client.emit('StopIronMan');
			expect(guest.lobby()).toBeNull();
			jest.advanceTimersByTime(60000);
			await new Promise((done) => setImmediate(done));
			jest.useRealTimers();
			expect(knocks).not.toHaveBeenCalled();
		});

		it('rules that miss something are not taken', async () => {
			const guest = side('Toad', 'TOAD#2'), theirs = new EventEmitter();
			theirs.on('connection', (ws) => setImmediate(() => ws.other.emit('message', JSON.stringify({ type: 'IronManWelcome', version: '1.0.0', settings: { variant: 'standard' }, roster: makeRoster([1]), yours: makeRoster([2]) }))));
			FakeSocket.host = theirs;
			guest.client.emit('IronManPeerConnect', 'http://host');
			await until(() => guest.lobby());
			await pause();
			expect([guest.session() ?? null, guest.lobby().settings ?? null]).toEqual([null, null]);
		});

		it('the host changes the rules after the guest was ready: the guest chooses again', async () => {
			const settings = makeSettings(), { host, guest } = await join(settings);
			guest.client.emit('StartIronMan', start('guest', settings, [4, 5, 6]));
			host.client.emit('IronManUpdateLobbySettings', { ...settings });
			expect(guest.session()).not.toBeNull(); // the same rules
			host.client.emit('IronManUpdateLobbySettings', { ...settings, rosterSize: 5 });
			expect(guest.session()).toBeNull();
			expect(guest.lobby().settings.rosterSize).toBe(5);
			expect(host.lobby().opponentReady).toBe(false);
		});

		it('both agree on who won, in Standard and in Full Roster', async () => {
			for (const variant of ['standard', 'full_roster'] as const) {
				const settings = makeSettings(variant), { host, guest } = await join(settings);
				host.client.emit('StartIronMan', start('host', settings, [1, 2, 3]));
				guest.client.emit('StartIronMan', start('guest', settings, [4, 5, 6]));
				if (variant === 'standard') for (const char of [4, 5, 6]) game([host, guest], [1, char], 0);
				else for (const char of [1, 2, 3]) game([host, guest], [char, 4], 0);
				expect([host.session().winner, guest.session().winner]).toEqual(['local', 'opponent']);
			}
		});

		it('a friend who closed Froggi and joins again goes on with the characters that are left', async () => {
			for (const variant of ['standard', 'full_roster'] as const) {
				const settings = makeSettings(variant), { host, guest } = await join(settings);
				host.client.emit('StartIronMan', start('host', settings, [1, 2, 3]));
				guest.client.emit('StartIronMan', start('guest', settings, [4, 5, 6]));
				game([host, guest], [1, 4], variant === 'standard' ? 0 : 1);
				const left = (roster: any) => roster.slots.filter((slot: any) => !slot.depleted && !slot.completed).map((slot: any) => slot.characterId);
				expect(left(host.session().opponentRoster)).toEqual([5, 6]);
				guest.service.link.close();
				await until(() => !host.session().opponentConnected);
				const back = side('Toad', 'TOAD#2');
				back.client.emit('IronManPeerConnect', 'http://host');
				await until(() => back.session()?.opponentRoster && host.session().opponentConnected);
				expect([left(back.session().localRoster), left(back.session().opponentRoster), back.session().localRoster.currentIndex]).toEqual([[5, 6], left(host.session().localRoster), 1]);
				expect([left(host.session().opponentRoster), host.session().opponentConnected, back.session().startedAt - host.session().startedAt < 50]).toEqual([[5, 6], true, true]);
			}
		});

		it("a game against someone else leaves the friend's roster alone", async () => {
			const settings = makeSettings(), { host, guest } = await join(settings);
			host.client.emit('StartIronMan', start('host', settings, [1, 2, 3]));
			guest.client.emit('StartIronMan', start('guest', settings, [4, 5, 6]));
			host.local.emit('GameSettings', { players: [{ playerIndex: 0, characterId: 1, connectCode: 'FROG#1' }, { playerIndex: 1, characterId: 4, connectCode: 'ELSE#9' }], matchInfo: { mode: 'unranked' } } as any);
			host.local.emit('PostGameStats', makeResult([0, 1], 0));
			expect(host.session().opponentRoster!.slots[0].depleted).toBe(false);
		});
	});

	// ── No active session ─────────────────────────────────────────────────────

	it('PostGameStats without active session does nothing', () => {
		const before = sendMessage.mock.calls.length;
		localEmitter.emit('PostGameStats', makePostGame(2, 0));
		expect(sendMessage.mock.calls.length).toBe(before);
	});
});
