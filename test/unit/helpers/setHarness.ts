import { EventEmitter } from 'events';
import fs from 'fs';
import os from 'os';
import path from 'path';
import Store from 'electron-store';
import { ElectronGamesStore } from '../../../electron/services/store/storeGames';
import { ElectronLiveStatsStore } from '../../../electron/services/store/storeLiveStats';
import { ElectronPlayersStore } from '../../../electron/services/store/storePlayers';
import { ElectronStrikeStore } from '../../../electron/services/store/storeStrike';
import { ElectronSetService } from '../../../electron/services/setService';
import { StatsDisplay } from '../../../electron/services/statsDisplay';
import { SqliteOrm } from '../../../electron/services/sqlite/initiSqlite';
import { SqliteGame } from '../../../electron/services/sqlite/sqliteGames';
import { plainCode } from '../../../frontend/src/lib/utils/startgg';
import { gameByHand, portsOnStream, settingsByHand } from '../../../frontend/src/lib/utils/gameByHand';

/** Froggi's own services from "a game starts" to "the set's score", with the real database and made-up replays. */
const mockReplays = new Map<string, any>();
jest.mock('@slippi/slippi-js/node', () => ({
	...jest.requireActual('@slippi/slippi-js/node'),
	SlippiGame: function (file: string) {
		const replay = mockReplays.get(file);
		if (!replay) throw new Error(`no such replay: ${file}`);
		return replay;
	},
}));

export const FOX = 2, SHEIK = 19, MARTH = 9, FALCO = 20;
export const player = (connectCode: string, displayName: string, port: number, characterId: number, teamId: number | null = null) => ({
	playerIndex: port - 1, port, connectCode, displayName, nametag: null, characterId, characterColor: 0, startStocks: 4, type: 0, userId: '', controllerFix: null, teamId,
});
type P = ReturnType<typeof player>;
/** Online they have names, offline only ports. */
export const mango = (port: number, character = FOX) => player('MANG#0', 'Mango', port, character);
export const zain = (port: number, character = MARTH) => player('ZAIN#0', 'Zain', port, character);
export const stranger = (port: number) => player('RAND#1', 'Random', port, FALCO);
export const at = (port: number, character: number, team: number | null = null) => player('', '', port, character, team);

const REPLAYS = '/replays';
const keyOf = (s: any) => (s?.matchInfo?.matchId ? `${s.matchInfo.matchId}|${s.matchInfo.gameNumber}` : `seed${s?.randomSeed}`);
let seed = 1000;
type Options = { players?: P[]; id?: string; n?: number; stage?: number; ago?: number; end?: 'warmup' | 'quits' | 'tie' | 'sudden death' };
export type Game = { live: () => any; replay: any; file: string };

/** A game that `winner` (a port) wins. Offline with Fox on port 1 and Marth on port 2, or `id` + `n` = game n of a Slippi match. `ago` = seconds.
 *  `end`: the loser quits after 7 seconds, in a warm-up (some hits, all stocks left) or a stock behind; both lose their last stock; Melee's own sudden death. */
export function game(winner: number, { players, id = '', n = 1, stage = 31, ago = 0, end }: Options = {}): Game {
	const randomSeed = ++seed;
	const list = (players ?? (id ? [mango(1), zain(2)] : [at(1, FOX), at(2, MARTH)])).sort((a, b) => a.port - b.port);
	const isTeams = list.length > 2;
	const wins = (p: P) => (isTeams ? p.teamId === list.find((q) => q.port === winner)?.teamId : p.port === winner);
	const live = () => ({
		slpVersion: '3.16.0', isTeams, isPAL: false, stageId: stage, randomSeed, startingTimerSeconds: 480, scene: 8, gameMode: 8, language: 1,
		gameInfoBlock: { gameBitfield1: 50, gameBitfield2: 134, gameBitfield3: 100, bombRainEnabled: end === 'sudden death' },
		matchInfo: { matchId: id || null, sessionId: id || null, gameNumber: id ? n : null, tiebreakerNumber: id ? 0 : null },
		players: list.map((p) => ({ ...p })),
	});
	const quit = end === 'warmup' || end === 'quits', tie = end === 'tie';
	const stocks = (p: P) => (tie ? 0 : end === 'warmup' ? 4 : end === 'quits' ? (wins(p) ? 4 : 3) : wins(p) ? 2 : 0);
	const loser = list.find((p) => !wins(p))!.playerIndex;
	const ratio = { count: 1, total: 2, ratio: 0.5 };
	const attacks = Object.fromEntries(['jab1', 'jab2', 'jab3', 'jabm', 'dash', 'ftilt', 'utilt', 'dtilt', 'fsmash', 'usmash', 'dsmash', 'nair', 'fair', 'bair', 'uair', 'dair'].map((move) => [move, 0]));
	const tries = { success: 0, fail: 0 };
	const replay = {
		key: keyOf(live()),
		getSettings: live,
		getGameEnd: () => (quit ? { gameEndMethod: 7, lrasInitiatorIndex: loser, placements: [] } : { gameEndMethod: 2, lrasInitiatorIndex: -1, placements: list.map((p) => ({ playerIndex: p.playerIndex, position: tie || wins(p) ? 0 : 1 })) }),
		getLatestFrame: () => ({ frame: quit ? 300 : 9000, players: Object.fromEntries(list.map((p) => [p.playerIndex, { pre: {}, post: { playerIndex: p.playerIndex, stocksRemaining: stocks(p), percent: 10, actionStateId: 14 } }])) }),
		getFrames: () => ({}),
		getStats: () => ({
			gameComplete: true, lastFrame: 9000, playableFrameCount: 9000, conversions: [], combos: [],
			stocks: list.flatMap((p) => (end === 'warmup' ? [0] : [0, 1, 2, 3]).map((i) => ({ playerIndex: p.playerIndex, startFrame: i * 100, endFrame: null, startPercent: 0, currentPercent: 0, endPercent: null, count: 4 - i, deathAnimation: null }))),
			actionCounts: list.map((p) => ({
				playerIndex: p.playerIndex, attackCount: attacks, edgeCancelCount: { success: 0, slow: 0 }, grabCount: tries, groundTechCount: { in: 0, away: 0, neutral: 0, fail: 0 }, lCancelCount: tries, wallTechCount: tries,
				throwCount: { up: 0, down: 0, forward: 0, back: 0 }, airDodgeCount: 0, dashDanceCount: 0, ledgegrabCount: 0, rollCount: 0, spotDodgeCount: 0, wavedashCount: 0, wavelandCount: 0,
			})),
			overall: list.map((p) => ({
				playerIndex: p.playerIndex, inputCounts: { buttons: 1, triggers: 1, joystick: 1, cstick: 1, total: 4 }, conversionCount: 3, totalDamage: end === 'warmup' ? 20 : 400, killCount: end === 'warmup' ? 0 : 3, successfulConversions: ratio, inputsPerMinute: ratio,
				digitalInputsPerMinute: ratio, openingsPerKill: ratio, damagePerOpening: ratio, neutralWinRatio: ratio, counterHitRatio: ratio, beneficialTradeRatio: ratio,
			})),
		}),
		getMetadata: () => ({ startAt: new Date(Date.now() - ago * 1000).toISOString() }),
		getFilePath: () => `${REPLAYS}/Game_${randomSeed}.slp`,
	};
	mockReplays.set(replay.getFilePath(), replay);
	return { live, replay, file: replay.getFilePath() };
}

const quiet: any = { info() {}, debug() {}, warn() {}, verbose() {}, silly() {}, log() {}, error: (...args: unknown[]) => { throw new Error(`logged as an error: ${args.map(String).join(' ')}`); } };
quiet.scope = () => quiet;
const opened: { dir: string; close: () => Promise<void> }[] = [];
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Froggi is started. `dir` = with the data of an earlier one ("the host restarts it"). */
export async function froggi(dir = fs.mkdtempSync(path.join(os.tmpdir(), 'froggi-set-'))) {
	const client = new EventEmitter().setMaxListeners(100), local = new EventEmitter().setMaxListeners(100);
	const messages = { sendMessage: (topic: string, ...payload: unknown[]) => void local.emit(topic, ...payload), sendHostMessage() {}, sendInitMessage() {}, getPublicUrl: () => undefined } as never;
	const store = new Store({ cwd: dir });
	const live = new ElectronLiveStatsStore(quiet, client as never, messages);
	const strike = new ElectronStrikeStore(quiet, store as never, messages);
	/** Whose Slippi code is whose on start.gg. */
	const codes: Record<string, string> = {}, startgg = { tagOf: (code: string) => codes[code], codesOfSet: () => Object.keys(codes).map(plainCode) } as never;
	const players = new ElectronPlayersStore(quiet, client as never, messages, local as never, strike, startgg);
	const orm = new SqliteOrm(dir, true, quiet);
	const games = new ElectronGamesStore(quiet, client as never, messages, live, {} as never, store as never);
	games['sqliteGame'] = new SqliteGame(quiet, games, messages, orm);
	const set = new ElectronSetService(quiet, client as never, local as never, strike, games, live, messages, startgg);
	/** Whatever else is asked for: nothing there. */
	const stub = (has: object = {}) => new Proxy(has, { get: (target, key) => (key in target ? target[key as never] : key === 'then' ? undefined : () => undefined) }) as never;
	const settings = stub({ getReplayRootPath: () => REPLAYS, getSlippiLauncherSettings: () => ({}), getCurrentPlayerConnectCode: () => '' });
	const me = stub({ getCurrentPlayer: async () => ({ connectCode: '', rank: {} }), setCurrentPlayerBaseData: async () => undefined });
	const api = stub({ getPlayerWithRankStats: async (p: object) => ({ ...p, rank: {} }) });
	/** The Slippi Launcher's broadcasts: file → whose. */
	const broadcasts: Record<string, string> = {}, launcher = { broadcasterOf: (file: string) => broadcasts[file], ended: (_file: string) => {} };
	const stats = new StatsDisplay(quiet, client as never, { on() {} } as never, { on() {} } as never, api, games, live, players, me, settings, stub({ checkAndResetSessionStats: async () => undefined }), messages, stub(), set, stub(), local as never, {} as never, launcher as never);
	await orm.initializing;
	const files: string[] = [];
	stats['findGameFromSettings'] = (async (s: unknown) => files.map((file) => mockReplays.get(file)).find((replay) => replay.key === keyOf(s))) as never;
	stats['getGameFiles'] = async () => [...files].reverse();
	const settled = async () => { for (let i = 0; i < 5; i++) await wait(4); };
	await settled(); // who played last is on stream again
	const f = {
		dir, store, live, set, games, stats, codes, players, broadcasts, launcher, settings: settings as Record<string, unknown>,
		emitNow: (topic: string, ...payload: unknown[]) => client.emit(topic, ...payload),
		/** These replays are in the folder. */
		found: (...list: Game[]) => files.push(...list.map((g) => g.file)),
		emit: async (topic: string, ...payload: unknown[]) => { client.emit(topic, ...payload); await settled(); },
		start: async (g: Game) => { f.found(g); await stats.handleGameStart(g.live()); await settled(); },
		end: async (g: Game) => { await stats.handleGameEnd(g.replay.getGameEnd(), g.replay.getLatestFrame(), g.live()); await settled(); },
		play: async (...list: Game[]) => { for (const g of list) { await f.start(g); await f.end(g); } },
		startSet: (bestOf: 3 | 5, names: [string, string] = ['Mango', 'Zain']) => f.emit('StartSet', ...names, bestOf, true, 'singles'),
		/** Both pick, and strike until the game can be played, or only until this step: the rest without their phones. */
		strike: async (one: number, two: number, partners: number[] = [], until: 'rps' | 'rpsResult' | 'striking' | 'playing' = 'playing') => {
			const now = () => set.getState();
			const pick = (side: 1 | 2) => f.emit('SelectCharacter', side, side === 1 ? one : two, undefined, partners[side - 1]);
			const ban = () => f.emit('StrikeStage', now().stages.find((stage) => !now().strikes.includes(stage)));
			if (now().phase === 'stageBan') await ban();
			if (now().phase === 'stagePick') await f.emit('PickStage', now().stages[0]);
			for (const side of (now().lastWinner === 2 ? [2, 1] : [1, 2]) as (1 | 2)[]) await pick(side);
			if (now().phase !== 'rps' || until === 'rps') return;
			await f.emit('RpsChoice', 1, 'rock');
			await f.emit('RpsChoice', 2, 'scissors');
			if (until === 'rpsResult') return;
			await f.emit('RpsWinnerOrder', 1);
			while (now().phase === 'striking' && until !== 'striking') await ban();
		},
		/** "Add game": side 1 or 2 won (AddGameModal.svelte). */
		addByHand: async (won: 1 | 2, index = Infinity, characters: [number, number] = [0, 0]) => {
			const ports = portsOnStream(players.getCurrentPlayers());
			const list = await games.getRecentGames();
			const base = settingsByHand(set.getState().elsewhere ? null : list.at(-1)?.settings, ports);
			const added = gameByHand({ settings: base, ports, stageId: 31, characters, stocks: won === 1 ? [1, 0] : [0, 1], winner: won - 1 });
			await f.emit('RecentGamesMock', JSON.parse(JSON.stringify(added)), Math.min(index, list.length));
		},

		/** What the overlays show: the score, and who has it. */
		stream: () => games.getGameScore(),
		shown: () => (players.getCurrentPlayers() ?? []).map((p) => p.displayName),
		live1: () => players.getCurrentPlayers() ?? [],
		teams: () => players.getTeamNames(),
		/** The striking set: its score, and the winners of its games by name. */
		score: () => Object.values(set.getState().score),
		winners: () => set.getState().games.map((g) => (g.winner === 1 ? set.getState().p1Name : set.getState().p2Name)),
	};
	opened.push({ dir, close: async () => { await wait(10); await orm['localDs']?.destroy(); } });
	return f;
}

/** After the tests: their databases are closed and deleted. */
export async function closeAll() {
	for (const { close } of opened) await close();
	for (const dir of new Set(opened.map(({ dir }) => dir))) fs.rmSync(dir, { recursive: true, force: true });
}
