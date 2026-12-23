import { isSetComplete } from '../../frontend/src/lib/utils/gamePredicates';
import "reflect-metadata";
import fs from "fs";
import { ElectronGamesStore } from '../../electron/services/store/storeGames';
import { StatsDisplay } from '../../electron/services/statsDisplay';
import { SlpParser } from '@slippi/slippi-js';
import { SlippiGame, SlpStream } from '@slippi/slippi-js/node';
import type { GameEndType, GameStartType } from '../../frontend/src/lib/models/types/slippiTypes';
import Store from "electron-store";
import { Api } from "../../electron/services/api";
import { ElectronSessionStore } from "../../electron/services/store/storeSession";
import { ElectronPlayersStore } from "../../electron/services/store/storePlayers";
import { ElectronCurrentPlayerStore } from "../../electron/services/store/storeCurrentPlayer";
import { CurrentPlayer, GameStartMode, GameStats, Player, SlippiLauncherSettings } from "../../frontend/src/lib/models/types/slippiData";
import { ElectronLiveStatsStore } from "../../electron/services/store/storeLiveStats";
import { ElectronSettingsStore } from "../../electron/services/store/storeSettings";
import log from 'electron-log';
import { BestOf, LiveStatsScene } from "../../frontend/src/lib/models/enum";
import { PacketCapture } from "../../electron/services/packetCapture";
import { SqliteOrm } from "../../electron/services/sqlite/initiSqlite";
import { SqliteCurrentPlayer } from "../../electron/services/sqlite/sqliteCurrentPlayer";
import { SqliteGame } from "../../electron/services/sqlite/sqliteGames";
import { indexOf } from "lodash";
import { MessageHandler } from "../../electron/services/messageHandler";
import { TypedEmitter } from "../../frontend/src/lib/utils/customEventEmitter";
import { isTiedGame, getWinnerIndex } from '../../frontend/src/lib/utils/gamePredicates';
import { nulled } from '../../frontend/src/lib/models/types/slippiTypes';


//jest.mock("../../electron/services/api")
jest.mock("../../electron/services/store/storeSession")
describe('ElectronGamesStore', () => {
    let connectCode: string;
    /** The host's set is running (setService.isPlaying). */
    let playing = false;
    let electronGamesStore: ElectronGamesStore;
    let packetCapture: PacketCapture;
    let statsDisplay: StatsDisplay;
    let storeLiveStats: ElectronLiveStatsStore;
    let storeCurrentPlayer: ElectronCurrentPlayerStore;
    let storePlayers: ElectronPlayersStore;
    let storeSettings: ElectronSettingsStore;
    let storeSession: ElectronSessionStore;

    let sqlite: SqliteOrm;
    let sqliteGame: SqliteGame;

    let store: Store;

    interface TestFile {
        connectCode: string,
        file: string,
        expectedLength: number,
        expectedScore: number[],
        expectedMode: GameStartMode,
        expectedScene: LiveStatsScene,
        setBestOf: BestOf | undefined,
    }

    const rankedGameTest: TestFile[] = [
        { file: "offline-set-1/Replay 1 [L].slp", expectedLength: 1, expectedScore: [0, 1], expectedMode: "local", connectCode: "", expectedScene: LiveStatsScene.PostGame, setBestOf: undefined },
        { file: "offline-set-1/Replay 2 [T].slp", expectedLength: 2, expectedScore: [0, 1], expectedMode: "local", connectCode: "", expectedScene: LiveStatsScene.PostGame, setBestOf: undefined },
        { file: "offline-set-1/Replay 3 [I].slp", expectedLength: 2, expectedScore: [0, 1], expectedMode: "local", connectCode: "", expectedScene: LiveStatsScene.PostGame, setBestOf: undefined },
        { file: "offline-set-1/Replay 4 [L].slp", expectedLength: 3, expectedScore: [0, 2], expectedMode: "local", connectCode: "", expectedScene: LiveStatsScene.PostSet, setBestOf: undefined },

        { file: "ranked-set-1/Replay 1 [W].slp", expectedLength: 1, expectedScore: [1, 0], expectedMode: "ranked", connectCode: "PRML#682", expectedScene: LiveStatsScene.PostGame, setBestOf: undefined },
        { file: "ranked-set-1/Replay 2 [L].slp", expectedLength: 2, expectedScore: [1, 1], expectedMode: "ranked", connectCode: "PRML#682", expectedScene: LiveStatsScene.PostGame, setBestOf: undefined },
        { file: "ranked-set-1/Replay 3 [W].slp", expectedLength: 3, expectedScore: [2, 1], expectedMode: "ranked", connectCode: "PRML#682", expectedScene: LiveStatsScene.PostSet, setBestOf: undefined },

        { file: "unranked-set-1/Replay 1 [L].slp", expectedLength: 1, expectedScore: [1, 0], expectedMode: "unranked", connectCode: "FLCD#507", expectedScene: LiveStatsScene.PostGame, setBestOf: BestOf.BestOf3 },
        { file: "unranked-set-1/Replay 2 [W].slp", expectedLength: 2, expectedScore: [1, 1], expectedMode: "unranked", connectCode: "FLCD#507", expectedScene: LiveStatsScene.PostGame, setBestOf: undefined },
        { file: "unranked-set-1/Replay 3 [L].slp", expectedLength: 3, expectedScore: [2, 1], expectedMode: "unranked", connectCode: "FLCD#507", expectedScene: LiveStatsScene.PostSet, setBestOf: undefined },
        { file: "unranked-set-1/Replay 4 [W].slp", expectedLength: 4, expectedScore: [2, 2], expectedMode: "unranked", connectCode: "FLCD#507", expectedScene: LiveStatsScene.PostSet, setBestOf: undefined },
        { file: "unranked-set-1/Replay 5 [W].slp", expectedLength: 5, expectedScore: [2, 3], expectedMode: "unranked", connectCode: "FLCD#507", expectedScene: LiveStatsScene.PostSet, setBestOf: undefined },

        { file: "direct-set-1/Replay 1 [W].slp", expectedLength: 1, expectedScore: [0, 1], expectedMode: "direct", connectCode: "FLCD#507", expectedScene: LiveStatsScene.PostGame, setBestOf: BestOf.BestOf5 },
        { file: "direct-set-1/Replay 2 [W].slp", expectedLength: 2, expectedScore: [0, 2], expectedMode: "direct", connectCode: "FLCD#507", expectedScene: LiveStatsScene.PostGame, setBestOf: undefined },
        { file: "direct-set-1/Replay 3 [L].slp", expectedLength: 3, expectedScore: [1, 2], expectedMode: "direct", connectCode: "FLCD#507", expectedScene: LiveStatsScene.PostGame, setBestOf: undefined },
        { file: "direct-set-1/Replay 4 [W].slp", expectedLength: 4, expectedScore: [1, 3], expectedMode: "direct", connectCode: "FLCD#507", expectedScene: LiveStatsScene.PostSet, setBestOf: undefined },

        { file: "direct-doubles-set-1/Replay 1 [W].slp", expectedLength: 1, expectedScore: [0, 1], expectedMode: "teams", connectCode: "NOHACK#0", expectedScene: LiveStatsScene.PostGame, setBestOf: BestOf.BestOf3 },

        { file: "direct-set-2/Replay 1 [W].slp", expectedLength: 1, expectedScore: [0, 1], expectedMode: "direct", connectCode: "FLCD#507", expectedScene: LiveStatsScene.PostGame, setBestOf: BestOf.BestOf3 },
        { file: "direct-set-2/Replay 2 [W].slp", expectedLength: 2, expectedScore: [0, 2], expectedMode: "direct", connectCode: "FLCD#507", expectedScene: LiveStatsScene.PostSet, setBestOf: undefined },

        { file: "direct-set-3/Replay 1 [W].slp", expectedLength: 1, expectedScore: [0, 1], expectedMode: "direct", connectCode: "FLCD#507", expectedScene: LiveStatsScene.PostGame, setBestOf: BestOf.BestOf5 },
        { file: "direct-set-3/Replay 2 [W].slp", expectedLength: 2, expectedScore: [0, 2], expectedMode: "direct", connectCode: "FLCD#507", expectedScene: LiveStatsScene.PostGame, setBestOf: undefined },
        { file: "direct-set-3/Replay 3 [W].slp", expectedLength: 3, expectedScore: [0, 3], expectedMode: "direct", connectCode: "FLCD#507", expectedScene: LiveStatsScene.PostSet, setBestOf: undefined },

        // TODO: Add local games with different port positions
    ]

    beforeAll(async () => {
        log.transports.console.level = false;

        store = new Store({ cwd: `${__dirname}/..` })
        store.delete("player")
        store.delete("stats")

        const api: Api = new Api(log)
        const messageHandler = {
            sendMessage: () => { }
        } as unknown as MessageHandler;

        const eventEmitter = {
            on: () => { },
            emit: () => { }
        } as unknown as TypedEmitter;

        const slpParser = {
            on: () => { }
        } as unknown as SlpParser;
        const slpStream = {
            on: () => { }
        } as unknown as SlpStream;

        storeSession = new ElectronSessionStore(log, store, messageHandler, storeCurrentPlayer, storeSettings)

        sqlite = new SqliteOrm(`${__dirname}/..`, true, log)

        const sqliteCurrentPlayer = new SqliteCurrentPlayer(log, sqlite)

        storeSettings = new ElectronSettingsStore(log, "", store, eventEmitter as TypedEmitter);
        storeSettings.getCurrentPlayerConnectCode = () => connectCode
        // Pin the replay folder to the sample games: otherwise this machine's own Dolphin replay folder is used
        // when it exists (stored paths then come out absolute on a dev Mac but relative on CI).
        storeSettings.getReplayRootPath = () => `${__dirname}/../sample-games`
        storeSettings.getSlippiLauncherSettings = (): SlippiLauncherSettings => {
            return {
                rootSlpPath: `${__dirname}/../sample-games`,
                useMonthlySubfolders: true,
                appDataPath: undefined,
                isoPath: undefined,
                spectateSlpPath: undefined,
                useNetplayBeta: false,
            }
        }

        storeLiveStats = new ElectronLiveStatsStore(log, eventEmitter, messageHandler)
        storeLiveStats.setStatsSceneTimeout = (liveStatsScene) => { storeLiveStats.setStatsScene(liveStatsScene) }

        storePlayers = new ElectronPlayersStore(log, eventEmitter, messageHandler, eventEmitter, { getStrikeState: () => undefined } as never)

        storeCurrentPlayer = new ElectronCurrentPlayerStore(log, store, storeSession, storeSettings, messageHandler, sqliteCurrentPlayer, storePlayers)
        storeCurrentPlayer.getCurrentPlayer = async (): Promise<CurrentPlayer | undefined> => {
            return {
                connectCode: connectCode,
                rank: {}
            } as CurrentPlayer;
        };


        electronGamesStore = new ElectronGamesStore(log, eventEmitter, messageHandler, storeLiveStats, {} as SqliteGame, store);

        sqliteGame = new SqliteGame(log, electronGamesStore, messageHandler, sqlite)

        electronGamesStore["sqliteGame"] = sqliteGame

        packetCapture = new PacketCapture(log, storeSettings)
        packetCapture.startPacketCapture = () => { }
        packetCapture.stopPacketCapture = () => { }



        statsDisplay = new StatsDisplay(log, eventEmitter, slpParser, slpStream, api, electronGamesStore, storeLiveStats, storePlayers, storeCurrentPlayer, storeSettings, storeSession, messageHandler, packetCapture, { loadGames: jest.fn(), gameStarted: jest.fn(), isPlaying: () => playing } as never, { setLiveReplay: jest.fn() } as never)
        statsDisplay["getCurrentPlayersWithRankStats"] = async (settings: GameStartType): Promise<Player[]> => (new Promise<Player[]>(resolve => {
            const players = settings.players.filter(player => player)
            resolve([{ connectCode: players.at(0)?.connectCode, rank: {}, playerIndex: players.at(0)?.playerIndex } as Player, { connectCode: players.at(1)?.connectCode, rank: {}, playerIndex: players.at(1)?.playerIndex } as Player])
        }));
    });

    beforeAll(async () => {
        store.delete("player")
        store.delete("stats")
        await sqlite.clearAllTables();
    });


    afterAll(() => {
    });

    test.each(rankedGameTest)(
        '$file',
        async (gameTest) => {
            if (indexOf(rankedGameTest, gameTest) === 0) await sqlite.clearAllTables();

            statsDisplay["getGameFiles"] = async () => [`${__dirname}/../sample-games/${gameTest.file}`];
            connectCode = gameTest.connectCode;
            storeLiveStats.setBestOf(gameTest.setBestOf);

            const game = new SlippiGame(`${__dirname}/../sample-games/${gameTest.file}`);
            const currentGameEnd = nulled(game.getGameEnd());
            const currentGameSettings = nulled(game.getSettings());
            if (!currentGameEnd || !currentGameSettings) return;

            await statsDisplay.handleGameStart(currentGameSettings);
            await statsDisplay.handleGameEnd(currentGameEnd, nulled(game.getLatestFrame()), currentGameSettings);

            const recentGames = await electronGamesStore.getRecentGames();
            const lastRecentGame = recentGames?.at(-1);
            const firstRecentGame = recentGames?.at(0);
            const matchGames = await sqliteGame.getGamesById(firstRecentGame?.settings?.matchInfo.matchId ?? "local");

            expect(electronGamesStore.getGameScore()).toStrictEqual(gameTest.expectedScore);
            expect(matchGames).toHaveLength(gameTest.expectedLength);
            // Scenes are switched by the "Scene switching" flow; it decides on whether the set is complete
            // (state.set.isComplete) — Post Set when decided, Post Game otherwise.
            expect(isSetComplete(electronGamesStore.getGameScore(), storeLiveStats.getBestOf())).toBe(gameTest.expectedScene !== LiveStatsScene.PostGame);
            expect(firstRecentGame?.settings?.matchInfo.mode).toStrictEqual(gameTest.expectedMode);
            // Every stored game keeps a reference to its replay file (highlights point into it).
            // Inside the replay folder → stored relative to it (e.g. "ranked-set-1/Replay 1 [W].slp").
            for (const g of recentGames ?? []) {
                expect(g.replayPath).toMatch(/^[^/]+\/.+\.slp$/);
                expect(fs.existsSync(`${__dirname}/../sample-games/${g.replayPath}`)).toBe(true);
            }
            if (currentGameSettings.matchInfo?.matchId) {
                expect(currentGameSettings.matchInfo?.matchId).toStrictEqual(lastRecentGame?.settings?.matchInfo?.matchId);
            }
            expect(currentGameSettings.matchInfo?.gameNumber).toStrictEqual(lastRecentGame?.settings?.matchInfo?.gameNumber);
        },
        10000
    );

    test('a singles game after a doubles game has two players', () => {
        const player = (playerIndex: number) => ({ playerIndex, characterId: playerIndex, connectCode: `P#${playerIndex}` });
        storeLiveStats.setGameSettings({ isTeams: true, players: [0, 1, 2, 3].map(player), matchInfo: { mode: "direct", bestOf: 3 } } as any);
        storeLiveStats.setGameSettings({ isTeams: false, players: [player(1), player(0)] } as any);
        const settings = storeLiveStats.getGameSettings()!;
        expect(settings.players.map((p) => p.playerIndex)).toEqual([1, 0]);
        expect([settings.isTeams, settings.matchInfo.bestOf]).toEqual([false, 3]);
    });

    describe('Live players of an offline game', () => {
        const at = (port: number, characterId: number, more = {}) => ({ playerIndex: port - 1, port, characterId, connectCode: '', displayName: '', ...more });
        const live = async (players: unknown[], isNewGame: boolean, isTeams = false) => {
            const found: Player[] = await StatsDisplay.prototype["getCurrentPlayersWithRankStats"].call(statsDisplay, { players, isTeams } as unknown as GameStartType, isNewGame);
            storePlayers.setCurrentPlayers(found);
            return found.map((p) => [p.port, p.characterId ?? null, p.displayName]);
        };
        const games = (list: unknown[]) => jest.spyOn(electronGamesStore, 'getRecentGames').mockResolvedValue(list as GameStats[]);
        afterEach(() => {
            jest.restoreAllMocks();
            electronGamesStore["pendingSides"] = null;
        });

        test('follow the ports that are used, a typed name stays with its side', async () => {
            games([]);
            expect(await live([at(1, 2), at(3, 9)], true)).toEqual([[1, 2, ''], [3, 9, '']]);
            storePlayers.getCurrentPlayers()![1].displayName = 'Zain';
            // Player 1 is on port 1 in the set's first game; later only the characters change.
            games([{ settings: { players: [at(1, 2), at(3, 9)] } }]);
            expect(await live([at(1, 20), at(3, 9)], false)).toEqual([[1, 20, ''], [3, 9, 'Zain']]);
        });

        test('forget who was online before', async () => {
            games([]);
            storePlayers.setCurrentPlayers([at(1, 2, { connectCode: 'A#1', displayName: 'a' }), at(2, 9, { connectCode: 'B#2', displayName: 'b' })] as never);
            expect(await live([at(2, 5), at(4, 6)], true)).toEqual([[2, 5, ''], [4, 6, '']]);
        });

        test("sit where the host put them, also before the set's first game", async () => {
            games([]);
            expect(await electronGamesStore.swapSides('sides')).toBe(false);
            expect(await live([at(1, 2), at(3, 9)], false)).toEqual([[3, 9, ''], [1, 2, '']]);
            expect((await live([0, 1, 2, 3].map((i) => at(i + 1, i, { teamId: i % 2 })), false, true)).map(([port]) => port)).toEqual([2, 1, 4, 3]);
        });

        test('are two, also when somebody plays alone', async () => {
            games([]);
            expect((await live([at(3, 9)], true)).map(([port]) => port)).toEqual([3, 1]);
        });
    });

    describe('Score Reset Between Sets', () => {
        async function playGame(file: string) {
            statsDisplay["getGameFiles"] = async () => [`${__dirname}/../sample-games/${file}`];
            const game = new SlippiGame(`${__dirname}/../sample-games/${file}`);
            const gameEnd = nulled(game.getGameEnd());
            const settings = nulled(game.getSettings());
            if (!gameEnd || !settings) return;
            await statsDisplay.handleGameStart(settings);
            await statsDisplay.handleGameEnd(gameEnd, nulled(game.getLatestFrame()), settings);
        }

        async function playSet(files: string[]) {
            for (const file of files) await playGame(file);
        }

        test('online: score starts fresh after switching to new set (different matchId)', async () => {
            await sqlite.clearAllTables();
            connectCode = "FLCD#507";
            storeLiveStats["getBestOf"] = () => BestOf.BestOf3;

            await playSet([
                "direct-set-2/Replay 1 [W].slp",
                "direct-set-2/Replay 2 [W].slp",  // PostSet, score [0,2]
            ]);
            expect(electronGamesStore.getGameScore()).toStrictEqual([0, 2]);

            await playGame("direct-set-3/Replay 1 [W].slp");  // New matchId
            expect(electronGamesStore.getGameScore()).toStrictEqual([0, 1]);
        }, 30000);

        test('online: recentGames only contains new set games after set transition', async () => {
            await sqlite.clearAllTables();
            connectCode = "FLCD#507";
            storeLiveStats["getBestOf"] = () => BestOf.BestOf3;

            await playSet([
                "direct-set-2/Replay 1 [W].slp",
                "direct-set-2/Replay 2 [W].slp",  // PostSet
            ]);
            await playGame("direct-set-3/Replay 1 [W].slp");

            const recentGames = await electronGamesStore.getRecentGames();
            expect(recentGames).toHaveLength(1);

            const set3Game = new SlippiGame(`${__dirname}/../sample-games/direct-set-3/Replay 1 [W].slp`);
            expect(recentGames[0].settings?.matchInfo?.matchId).toStrictEqual(set3Game.getSettings()?.matchInfo?.matchId);
        }, 30000);

        test('offline: score resets after previous set ended (prevSetEnded fix)', async () => {
            await sqlite.clearAllTables();
            connectCode = "";
            storeLiveStats["getBestOf"] = () => BestOf.BestOf3;

            await playSet([
                "offline-set-1/Replay 1 [L].slp",
                "offline-set-1/Replay 2 [T].slp",
                "offline-set-1/Replay 3 [I].slp",
                "offline-set-1/Replay 4 [L].slp",  // PostSet, score [0,2]
            ]);
            expect(electronGamesStore.getGameScore()).toStrictEqual([0, 2]);

            // Play first game of a new offline "set" — same files, no matchId to distinguish
            await playGame("offline-set-1/Replay 1 [L].slp");
            expect(electronGamesStore.getGameScore()).toStrictEqual([0, 1]);
        }, 30000);

        test('offline: recentGames resets after prevSetEnded', async () => {
            await sqlite.clearAllTables();
            connectCode = "";
            storeLiveStats["getBestOf"] = () => BestOf.BestOf3;

            await playSet([
                "offline-set-1/Replay 1 [L].slp",
                "offline-set-1/Replay 2 [T].slp",
                "offline-set-1/Replay 3 [I].slp",
                "offline-set-1/Replay 4 [L].slp",  // PostSet
            ]);

            await playGame("offline-set-1/Replay 1 [L].slp");  // New set

            const recentGames = await electronGamesStore.getRecentGames();
            expect(recentGames.length).toBeLessThanOrEqual(1);
        }, 30000);

        /** Play a replay as if Slippi started a NEW session (other match id), same players. */
        async function playInNewSession(file: string, matchId: string) {
            const path = `${__dirname}/../sample-games/${file}`;
            statsDisplay["getGameFiles"] = async () => [path];
            const realFind = statsDisplay["findGameFromSettings"];
            statsDisplay["findGameFromSettings"] = async () => new SlippiGame(path);
            const game = new SlippiGame(path);
            const settings = nulled(game.getSettings())!;
            settings.matchInfo = { ...settings.matchInfo!, matchId };
            // The new session's replay carries the new match id (Froggi stores it unless the set continues).
            const realCreate = statsDisplay["createGameStats"].bind(statsDisplay);
            statsDisplay["createGameStats"] = (g: SlippiGame, e?: GameEndType) => {
                const stats = realCreate(g, e);
                if (stats?.settings && !storeLiveStats.getSetMatchId()) stats.settings.matchInfo.matchId = matchId;
                return stats;
            };
            await statsDisplay.handleGameStart(settings);
            await statsDisplay.handleGameEnd(nulled(game.getGameEnd())!, nulled(game.getLatestFrame()), settings);
            statsDisplay["findGameFromSettings"] = realFind;
            statsDisplay["createGameStats"] = realCreate;
        }

        test('online: a new Slippi session with the same players continues the set (toggle on)', async () => {
            await sqlite.clearAllTables();
            connectCode = "FLCD#507";
            storeLiveStats["getBestOf"] = () => BestOf.BestOf5;
            electronGamesStore.setContinueSetAcrossSessions(true);

            await playGame("direct-set-1/Replay 1 [W].slp");
            expect(electronGamesStore.getGameScore()).toStrictEqual([0, 1]);
            await playInNewSession("direct-set-1/Replay 2 [W].slp", "mode.direct-2099-01-01T00:00:00.00-0");
            expect(electronGamesStore.getGameScore()).toStrictEqual([0, 2]);

            const recentGames = await electronGamesStore.getRecentGames();
            expect(recentGames).toHaveLength(2);
            const firstMatchId = new SlippiGame(`${__dirname}/../sample-games/direct-set-1/Replay 1 [W].slp`).getSettings()?.matchInfo?.matchId;
            expect(recentGames.every((g) => g.settings?.matchInfo.matchId === firstMatchId)).toBe(true);
        }, 30000);

        test('online: with the toggle off a new session starts a new set', async () => {
            await sqlite.clearAllTables();
            connectCode = "FLCD#507";
            storeLiveStats["getBestOf"] = () => BestOf.BestOf5;
            electronGamesStore.setContinueSetAcrossSessions(false);

            await playGame("direct-set-1/Replay 1 [W].slp");
            await playInNewSession("direct-set-1/Replay 2 [W].slp", "mode.direct-2099-01-01T00:00:00.00-0");
            expect(electronGamesStore.getGameScore()).toStrictEqual([0, 1]);
            // Nor does it in a set the host started; only game 1 added by hand is no session of its own.
            playing = true;
            await playInNewSession("direct-set-1/Replay 2 [W].slp", "mode.direct-2099-01-02T00:00:00.00-0");
            playing = false;
            expect(electronGamesStore.getGameScore()).toStrictEqual([0, 1]);
            electronGamesStore.setContinueSetAcrossSessions(true);
        }, 30000);

        test('loading previous games rebuilds the set; the next game of the session continues it', async () => {
            await sqlite.clearAllTables();
            connectCode = "FLCD#507";
            storeLiveStats["getBestOf"] = () => BestOf.BestOf5;
            const files = ["Replay 3 [L].slp", "Replay 2 [W].slp", "Replay 1 [W].slp"].map((f) => `${__dirname}/../sample-games/direct-set-1/${f}`);
            statsDisplay["getGameFiles"] = async () => files; // newest first, like the Slippi folder

            await statsDisplay.loadSetGames([...files, "/etc/passwd"], true); // paths outside the list are ignored
            expect(electronGamesStore.getGameScore()).toStrictEqual([1, 2]);
            expect(await electronGamesStore.getRecentGames()).toHaveLength(3);
            expect(storeLiveStats.fightStats.snapshot().match["FLCD#507"].kos).toBeGreaterThan(0);

            await playGame("direct-set-1/Replay 4 [W].slp");
            expect(electronGamesStore.getGameScore()).toStrictEqual([1, 3]);
        }, 30000);

        test('host fix after a game: identities are saved on the stored game', async () => {
            await sqlite.clearAllTables();
            connectCode = "FLCD#507";
            await playGame("direct-doubles-set-1/Replay 1 [W].slp");
            const before = (await electronGamesStore.getRecentGames()).at(-1)!.settings!.players.filter((p) => p);
            expect(before.every((p) => (p as { froggiKey?: string }).froggiKey === p.connectCode)).toBe(true);
            const [a, b] = before;
            await statsDisplay.setPlayerKeys({ [a.playerIndex]: b.connectCode, [b.playerIndex]: a.connectCode });
            const after = (await electronGamesStore.getRecentGames()).at(-1)!.settings!.players.filter((p) => p) as { playerIndex: number; froggiKey?: string }[];
            expect(after.find((p) => p.playerIndex === a.playerIndex)?.froggiKey).toBe(b.connectCode);
        }, 30000);

        describe("The host changes the set's games", () => {
            /** A game added by hand (AddGameModal.svelte). */
            const byHand = (winner: number) => ({
                gameEnd: { gameEndMethod: 2, lrasInitiatorIndex: -1, placements: [0, 1, 2, 3].map((playerIndex) => ({ playerIndex, position: playerIndex === winner ? 0 : 1 })) },
                isMock: true, isReplay: false, postGameStats: null, score: [0, 0], timestamp: null,
                lastFrame: { frame: 0, followers: [], players: Object.fromEntries([0, 1].map((playerIndex) => [playerIndex, { pre: {}, post: { playerIndex, stocksRemaining: playerIndex === winner ? 1 : 0 } }])) },
                settings: { players: [0, 1].map((playerIndex) => ({ playerIndex, port: playerIndex + 1, characterId: 0, connectCode: '', displayName: '', userId: '' })), matchInfo: {}, timerType: 2, stageId: 31, startingTimerSeconds: 480 },
            }) as unknown as GameStats;
            const list = async () => (await electronGamesStore.getRecentGames()).length;
            beforeEach(async () => {
                await sqlite.clearAllTables();
                storeLiveStats["getBestOf"] = () => BestOf.BestOf5;
            });
            afterEach(() => {
                connectCode = "";
                playing = false;
            });

            test('online: a deleted game is gone', async () => {
                connectCode = "FLCD#507";
                await playSet(["direct-set-1/Replay 1 [W].slp", "direct-set-1/Replay 2 [W].slp"]);
                expect([await list(), electronGamesStore.getGameScore()]).toEqual([2, [0, 2]]);
                await electronGamesStore["deleteRecentGame"](0);
                expect([await list(), electronGamesStore.getGameScore()]).toEqual([1, [0, 1]]);
                await electronGamesStore["deleteRecentGame"](0);
                expect([await list(), electronGamesStore.getGameScore()]).toEqual([0, [0, 0]]);
            }, 30000);

            test('online: friendlies before the set was started do not count', async () => {
                connectCode = "FLCD#507";
                await playGame("direct-set-1/Replay 1 [W].slp");
                await electronGamesStore.startOver(); // Start set
                expect(await list()).toBe(0);
                await playGame("direct-set-1/Replay 2 [W].slp"); // the same connection goes on
                expect([await list(), electronGamesStore.getGameScore()]).toEqual([1, [0, 1]]);
            }, 30000);

            test('a game added by hand after an online set begins a new list', async () => {
                connectCode = "FLCD#507";
                await playGame("direct-set-1/Replay 1 [W].slp");
                await electronGamesStore.startOver();
                await electronGamesStore.insertMockGame(byHand(0), 0);
                expect([await list(), electronGamesStore.getGameScore()]).toEqual([1, [1, 0]]);
            }, 30000);

            test('offline: game 1 added by hand stays when game 2 is played', async () => {
                await electronGamesStore.startOver();
                await electronGamesStore.insertMockGame(byHand(0), 0);
                expect([await list(), electronGamesStore.getGameScore()]).toEqual([1, [1, 0]]);
                await playGame("offline-set-1/Replay 1 [L].slp");
                expect([await list(), electronGamesStore.getGameScore()]).toEqual([2, [1, 1]]);
                await electronGamesStore["deleteRecentGame"](1);
                expect([await list(), electronGamesStore.getGameScore()]).toEqual([1, [1, 0]]);
            }, 30000);

            test('a game added by hand does not change the game its settings were copied from', async () => {
                await playGame("offline-set-1/Replay 1 [L].slp");
                const [first] = JSON.parse(JSON.stringify(await electronGamesStore.getRecentGames())) as GameStats[];
                const copy = byHand(0);
                await electronGamesStore.insertMockGame({ ...copy, settings: { ...first.settings!, stageId: 3, players: first.settings!.players.map((p) => ({ ...p, characterId: 25 })) } }, 1);
                const [stored, added] = await electronGamesStore.getRecentGames();
                expect([stored.settings?.stageId, stored.settings?.players.map((p) => p.characterId)]).toEqual([first.settings?.stageId, first.settings?.players.map((p) => p.characterId)]);
                expect([added.settings?.stageId, added.isMock]).toEqual([3, 1]);
            }, 30000);

            test('the next game comes after the ones the host added or moved, and none is lost', async () => {
                await playGame("offline-set-1/Replay 1 [L].slp");
                await electronGamesStore.insertMockGame(byHand(0), 1);
                await electronGamesStore.insertMockGame(byHand(0), 2);
                await electronGamesStore["reorderRecentGame"](0, 2);
                expect((await electronGamesStore.getRecentGames()).map((g) => !!g.isMock)).toEqual([true, true, false]);
                await playGame("offline-set-1/Replay 4 [L].slp");
                expect((await electronGamesStore.getRecentGames()).map((g) => !!g.isMock)).toEqual([true, true, false, false]);
                expect(electronGamesStore.getGameScore()).toEqual([2, 2]);
            }, 30000);

            test('a game that was missed joins from its replay', async () => {
                connectCode = "FLCD#507";
                await playGame("direct-set-1/Replay 2 [W].slp");
                const missed = `${__dirname}/../sample-games/direct-set-1/Replay 1 [W].slp`;
                statsDisplay["getGameFiles"] = async () => [missed];
                await statsDisplay.addSetGameFromReplay(missed);
                expect([await list(), electronGamesStore.getGameScore()]).toEqual([2, [0, 2]]);
                expect((await electronGamesStore.getRecentGames())[0].replayPath).toContain('Replay 1');
            }, 30000);

            test('online: game 1 added by hand stays when game 2 is played, while the host runs a set', async () => {
                connectCode = "FLCD#507";
                playing = true;
                await electronGamesStore.startOver();
                await electronGamesStore.insertMockGame(byHand(1), 0);
                await playGame("direct-set-1/Replay 2 [W].slp");
                expect([await list(), electronGamesStore.getGameScore()]).toEqual([2, [0, 2]]);
                await playGame("direct-set-1/Replay 3 [L].slp");
                expect([await list(), electronGamesStore.getGameScore()]).toEqual([3, [1, 2]]);
            }, 30000);

            test("online: a swap made before the set's first game counts", async () => {
                connectCode = "FLCD#507";
                await electronGamesStore.startOver();
                await electronGamesStore.swapSides('sides');
                await playGame("direct-set-1/Replay 1 [W].slp");
                expect(electronGamesStore.getGameScore()).toEqual([1, 0]);
            }, 30000);

            test('a swap stays when the first game is deleted', async () => {
                await electronGamesStore.startOver();
                await electronGamesStore.insertMockGame(byHand(0), 0);
                await electronGamesStore.insertMockGame(byHand(0), 1);
                await electronGamesStore.swapSides('sides');
                expect(electronGamesStore.getGameScore()).toEqual([0, 2]);
                await electronGamesStore["deleteRecentGame"](0);
                expect(electronGamesStore.getGameScore()).toEqual([0, 1]);
                await electronGamesStore["deleteRecentGame"](0);
                await electronGamesStore.insertMockGame(byHand(0), 0);
                expect(electronGamesStore.getGameScore()).toEqual([0, 1]);
            }, 30000);

            test('offline: Froggi restarts in the middle of a set, the games before it stay', async () => {
                await electronGamesStore.startOver();
                await playGame("offline-set-1/Replay 1 [L].slp");
                storeLiveStats.setLocalSetId(undefined);
                storeLiveStats.setSetMatchId(undefined);
                await playGame("offline-set-1/Replay 4 [L].slp");
                expect([await list(), electronGamesStore.getGameScore()]).toEqual([2, [0, 2]]);
            }, 30000);

            test("offline: a swap made before the set also counts for a first game added by hand", async () => {
                await electronGamesStore.startOver();
                await electronGamesStore.swapSides('sides');
                await electronGamesStore.insertMockGame(byHand(1), 0); // port 2 is Player 1 now
                expect(electronGamesStore.getGameScore()).toEqual([1, 0]);
            }, 30000);
        });

        afterAll(() => {
            storeLiveStats["getBestOf"] = ElectronLiveStatsStore.prototype.getBestOf.bind(storeLiveStats);
        });
    });
});

describe('isTiedGame', () => {
    function makeGame(overrides: {
        stocksP1?: number;
        stocksP2?: number;
        percentP1?: number;
        percentP2?: number;
        bombRain?: boolean;
        placements?: { playerIndex: number; position: number }[];
        noLastFrame?: boolean;
    } = {}): GameStats {
        const { stocksP1 = 1, stocksP2 = 1, percentP1 = 50, percentP2 = 50, bombRain = false, placements = [], noLastFrame = false } = overrides;
        return {
            gameEnd: {
                gameEndMethod: 2,
                lrasInitiatorIndex: null,
                placements,
            } as any,
            isMock: false,
            isReplay: false,
            lastFrame: noLastFrame ? null : {
                frame: 1000,
                players: {
                    0: { pre: {} as any, post: { stocksRemaining: stocksP1, percent: percentP1, playerIndex: 0 } as any },
                    1: { pre: {} as any, post: { stocksRemaining: stocksP2, percent: percentP2, playerIndex: 1 } as any },
                },
            } as any,
            postGameStats: null,
            score: [0, 0],
            settings: {
                players: [{ playerIndex: 0 }, { playerIndex: 1 }],
                gameInfoBlock: { bombRainEnabled: bombRain },
                matchInfo: { matchId: null, gameNumber: null, tiebreakerNumber: null, mode: 'local', bestOf: undefined },
                isSimulated: null,
            } as any,
            timestamp: null,
        };
    }

    test('returns false for null/undefined', () => {
        expect(isTiedGame(null)).toBe(false);
        expect(isTiedGame(undefined)).toBe(false);
    });

    test('returns true for bomb rain', () => {
        expect(isTiedGame(makeGame({ bombRain: true }))).toBe(true);
    });

    test('returns true when both players have 0 stocks (simultaneous death)', () => {
        expect(isTiedGame(makeGame({ stocksP1: 0, stocksP2: 0 }))).toBe(true);
    });

    test('returns false when only one player has 0 stocks', () => {
        expect(isTiedGame(makeGame({ stocksP1: 0, stocksP2: 1 }))).toBe(false);
    });

    test('returns true when both players have same stocks and same floored percent', () => {
        expect(isTiedGame(makeGame({ stocksP1: 2, stocksP2: 2, percentP1: 45.7, percentP2: 45.2 }))).toBe(true);
    });

    test('returns false when stocks match but percent differs after floor', () => {
        expect(isTiedGame(makeGame({ stocksP1: 2, stocksP2: 2, percentP1: 45, percentP2: 46 }))).toBe(false);
    });

    test('returns false when stocks differ', () => {
        expect(isTiedGame(makeGame({ stocksP1: 2, stocksP2: 1, percentP1: 50, percentP2: 50 }))).toBe(false);
    });

    test('returns true when placements both have position 0 (Slippi assigns tie via placements)', () => {
        const placements = [{ playerIndex: 0, position: 0 }, { playerIndex: 1, position: 0 }];
        expect(isTiedGame(makeGame({ stocksP1: 0, stocksP2: 1, placements }))).toBe(true);
    });

    test('returns true for null lastFrame (no frame data → cannot determine winner, treat as tie)', () => {
        expect(isTiedGame(makeGame({ noLastFrame: true }))).toBe(true);
    });
});

describe('getWinnerIndex', () => {
    function makeGame(overrides: {
        stocksP1?: number;
        stocksP2?: number;
        percentP1?: number;
        percentP2?: number;
        placements?: { playerIndex: number; position: number }[];
        lrasIndex?: number | null;
    } = {}): GameStats {
        const { stocksP1 = 0, stocksP2 = 1, percentP1 = 0, percentP2 = 50, placements = [{ playerIndex: 0, position: 1 }, { playerIndex: 1, position: 0 }], lrasIndex = null } = overrides;
        return {
            gameEnd: {
                gameEndMethod: 2,
                lrasInitiatorIndex: lrasIndex,
                placements,
            } as any,
            isMock: false,
            isReplay: false,
            lastFrame: {
                frame: 1000,
                players: {
                    0: { pre: {} as any, post: { stocksRemaining: stocksP1, percent: percentP1, playerIndex: 0 } as any },
                    1: { pre: {} as any, post: { stocksRemaining: stocksP2, percent: percentP2, playerIndex: 1 } as any },
                },
            } as any,
            postGameStats: { overall: [{ totalDamage: 200, killCount: 3 }, { totalDamage: 0, killCount: 0 }], stocks: [] } as any,
            score: [0, 0],
            settings: {
                players: [{ playerIndex: 0, startStocks: 4 }, { playerIndex: 1, startStocks: 4 }],
                gameInfoBlock: { bombRainEnabled: false, gameBitfield3: 143 },
                matchInfo: { matchId: 'mode.ranked-test', gameNumber: 1, tiebreakerNumber: 0, mode: 'ranked', bestOf: undefined },
                isSimulated: null,
            } as any,
            timestamp: null,
        };
    }

    test('returns undefined for tied game (both 0 stocks)', () => {
        expect(getWinnerIndex(makeGame({ stocksP1: 0, stocksP2: 0, placements: [] }))).toBeUndefined();
    });

    test('returns undefined for tied game (same stocks + percent)', () => {
        const placements = [{ playerIndex: 0, position: 1 }, { playerIndex: 1, position: 1 }];
        expect(getWinnerIndex(makeGame({ stocksP1: 2, stocksP2: 2, percentP1: 50, percentP2: 50, placements }))).toBeUndefined();
    });

    test('returns winner index from placements', () => {
        expect(getWinnerIndex(makeGame())).toBe(1);
    });

    test('returns opponent when LRAS initiated by player 0', () => {
        const placements = [{ playerIndex: 0, position: 1 }, { playerIndex: 1, position: 0 }];
        expect(getWinnerIndex(makeGame({ lrasIndex: 0, placements }))).toBe(1);
    });

    test('returns opponent when LRAS initiated by player 1', () => {
        const placements = [{ playerIndex: 0, position: 0 }, { playerIndex: 1, position: 1 }];
        expect(getWinnerIndex(makeGame({ lrasIndex: 1, stocksP1: 1, stocksP2: 0, placements }))).toBe(0);
    });

    test('returns undefined for null input', () => {
        expect(getWinnerIndex(undefined)).toBeUndefined();
    });
});