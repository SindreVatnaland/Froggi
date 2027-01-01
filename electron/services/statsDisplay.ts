import { SlpParserEvent, SlpParser, GameEndMethod, SlpCommandEventPayload as SlpRawEventPayload } from '@slippi/slippi-js';
import type { FrameEntryType as SlpFrameEntryType, GameEndType as SlpGameEndType } from '@slippi/slippi-js';
import { SlippiGame, SlpStream, SlpStreamEvent } from '@slippi/slippi-js/node';
import type { FrameEntryType, GameEndType, GameStartType } from '../../frontend/src/lib/models/types/slippiTypes';
import { nulled } from '../../frontend/src/lib/models/types/slippiTypes';
import type { ElectronLog } from 'electron-log';
import { delay, inject, singleton } from 'tsyringe';
import { Api } from './api';
import {
	CurrentPlayer,
	EdgeGuard,
	GameStartTypeExtended,
	GameStats,
	OverallTypeExtended,
	Player,
	Rank,
	RankedNetplayProfile,
	SlippiLauncherSettings,
	StatsTypeExtended,
	ReplaySummary,
	SetSides,
} from '../../frontend/src/lib/models/types/slippiData';
import { STAGE_DATA } from '../../frontend/src/lib/models/constants/stageData';
import { isDamaged } from '../../frontend/src/lib/models/constants/actionStates';
import { ConnectionState, InGameState, LiveStatsScene, NotificationType } from '../../frontend/src/lib/models/enum';
import fs from 'fs/promises';
import { existsSync } from 'fs';
import { ElectronGamesStore } from './store/storeGames';
import { ElectronLiveStatsStore } from './store/storeLiveStats';
import { ElectronCurrentPlayerStore } from './store/storeCurrentPlayer';
import { ElectronSettingsStore } from './store/storeSettings';
import { ElectronDolphinStore } from './store/storeDolphin';
import { ElectronPlayersStore } from './store/storePlayers';
import { dateTimeNow } from '../utils/functions';
import { analyzeMatch } from '../utils/analyzeMatch';
import { replayStats } from '../utils/replayStats';
import { howItEnded, readTail } from '../utils/cutShort';
import { LauncherSpectate } from './launcherSpectate';
import { net } from 'electron';
import { createPlayer } from '../utils/playerHelp';
import { assignKeys, continuesSet as continuesSetAcrossSessions, type KeyedPlayer } from '../../frontend/src/lib/utils/playerIdentity';
import os from 'os';
import { debounce, isNil } from 'lodash';
import { Command } from '../../frontend/src/lib/models/types/overlay';
import { MessageHandler } from './messageHandler';
import path from 'path';
import { PacketCapture } from './packetCapture';
import { TypedEmitter } from '../../frontend/src/lib/utils/customEventEmitter';
import { scopedLog } from '../utils/logger';
import { ElectronSessionStore } from './store/storeSession';
import { retryFunctionAsync } from './../utils/retryHelper';
import { predictNewRating } from './../utils/rankPrediction';
import { getPlayerRank, SETS_FOR_A_RANK } from '../../frontend/src/lib/utils/playerRankHelper';
import { didPlayerWin, getGameMode, getGameScore, getWinnerSide, hasGameBombRain, isDisconnectEnding, isHandwarmers, isSetComplete, isShortWarmup, quitResult } from '../../frontend/src/lib/utils/gamePredicates';
import { canSwap } from '../../frontend/src/lib/utils/strikeSides';
import { decideSides, shownPlayers, sidesOf, turned } from '../../frontend/src/lib/utils/sides';
import { fightStatsFromFrames } from '../../frontend/src/lib/utils/fightStats';
import { ElectronHighlightStore } from './store/storeHighlights';
import { ElectronSetService } from './setService';

function computeEdgeguardStats(
	frames: Record<number, FrameEntryType>,
	defenderIdx: number,
	stageData: { leftLedgeX: number; rightLedgeX: number },
): EdgeGuard {
	let attempts = 0;
	let successes = 0;
	let attemptActive = false;
	let prevStocks = -1;

	const sortedFrames = Object.values(frames).sort((a, b) => (a.frame ?? 0) - (b.frame ?? 0));
	for (const frameEntry of sortedFrames) {
		const defPost = frameEntry.players?.[defenderIdx]?.post;
		if (!defPost) continue;

		const defX = defPost.positionX ?? 0;
		const defStocks = defPost.stocksRemaining ?? 0;
		const offStage = defX < stageData.leftLedgeX || defX > stageData.rightLedgeX;
		const inHitstun = isDamaged(defPost.actionStateId ?? -1);
		const stockLost = prevStocks > 0 && defStocks < prevStocks;

		if (!attemptActive) {
			if (offStage && inHitstun) {
				attemptActive = true;
				attempts++;
			}
		} else {
			if (stockLost) {
				successes++;
				attemptActive = false;
			} else if (!offStage && !inHitstun) {
				attemptActive = false;
			}
		}
		prevStocks = defStocks;
	}

	const unsuccessful = attempts - successes;
	return {
		totalAttempts: attempts,
		successfulAttempts: successes,
		unsuccessfulAttempts: unsuccessful,
		successfulAttemptsPercent: attempts > 0 ? (successes / attempts) * 100 : 0,
		unsuccessfulAttemptsPercent: attempts > 0 ? (unsuccessful / attempts) * 100 : 0,
	};
}

@singleton()
export class StatsDisplay {
	private pauseInterval: NodeJS.Timeout;
	private isWin: boolean = os.platform() === 'win32';
	private abortController: AbortController = new AbortController();
	constructor(
		@inject('ElectronLog') private log: ElectronLog,
		@inject('ClientEmitter') private clientEmitter: TypedEmitter,
		@inject('SlpParser') private slpParser: SlpParser,
		@inject('SlpStream') private slpStream: SlpStream,
		@inject(delay(() => Api)) private api: Api,
		@inject(delay(() => ElectronGamesStore)) private storeGames: ElectronGamesStore,
		@inject(delay(() => ElectronLiveStatsStore)) private storeLiveStats: ElectronLiveStatsStore,
		@inject(delay(() => ElectronPlayersStore)) private storePlayers: ElectronPlayersStore,
		@inject(delay(() => ElectronCurrentPlayerStore))
		private storeCurrentPlayer: ElectronCurrentPlayerStore,
		@inject(delay(() => ElectronSettingsStore)) private storeSettings: ElectronSettingsStore,
		@inject(delay(() => ElectronSessionStore)) private storeSession: ElectronSessionStore,
		@inject(delay(() => MessageHandler)) private messageHandler: MessageHandler,
		@inject(PacketCapture) private packetCapture: PacketCapture,
		@inject(delay(() => ElectronSetService)) private setService: ElectronSetService,
		@inject(delay(() => ElectronHighlightStore)) private storeHighlights: ElectronHighlightStore,
		@inject('LocalEmitter') private localEmitter: TypedEmitter,
		@inject(delay(() => ElectronDolphinStore)) private storeDolphin: ElectronDolphinStore,
		@inject(LauncherSpectate) private launcher: LauncherSpectate,
	) {
		this.log = scopedLog(this.log, 'Stats');
		this.initStatDisplay();
		this.initListeners();
	}

	private async initStatDisplay() {
		this.log.info('Initializing Dolphin Events');
		void this.storeGames.restoreScore();
		void this.storeGames.getRecentGames().then((games) => this.sendMatchStats(games));
		void this.showLastPlayers();
		this.slpStream.on(SlpStreamEvent.COMMAND, async (event: SlpRawEventPayload) => {
			try {
				// Slippi sends nothing more for a player who is out: they would get the frames of the game before.
				if (event.command === Command.GAME_START) this.slpParser.reset();
				this.slpParser.handleCommand(event.command, event.payload);
			} catch (err) {
				// Frame/bookend commands can arrive before GAME_START if we connect mid-game
				// (slippi-js's parser has no null-guard for that case) — drop the command and
				// wait for the next GAME_START rather than crashing the process.
				this.log.warn('Dropped Slippi command before GAME_START was seen:', err);
				return;
			}
			if (event.command === Command.GAME_START) {
				const gameSettings = nulled(this.slpParser.getSettings());
				if (!gameSettings) return;
				this.handleUndefinedPlayers(gameSettings);
				await this.handleGameStart(gameSettings);
			}
		});

		const onFrame = debounce((frameEntry: FrameEntryType) => void this.handleGameFrame(frameEntry), 2);
		this.slpParser.on(SlpParserEvent.FRAME, (frameEntry: SlpFrameEntryType) => onFrame(this.storeLiveStats.record(nulled(frameEntry))));
		// Closed right after a frame: that one would come back after the clean-up in initListeners.
		this.localEmitter.on('DolphinConnectionState', (state) => state === ConnectionState.Disconnected && onFrame.cancel());
		this.slpParser.on(SlpParserEvent.END, async (rawGameEnd: SlpGameEndType) => {
			onFrame.flush(); // the last stock is lost in the last frame: before the end, not 2 ms after it
			const gameEnd = nulled(rawGameEnd);
			const settings = nulled(this.slpParser.getSettings());
			const latestFrame = nulled(this.slpParser.getLatestFrame());
			if (isNil(settings) || isNil(latestFrame) || isNil(gameEnd)) return;
			await this.handleGameEnd(gameEnd, latestFrame, settings);
		});
	}

	private resetPauseInterval() {
		const intervalTime = this.isWin ? 320 : 160;
		this.stopPauseInterval();
		this.pauseInterval = setTimeout(() => {
			this.handleGamePaused();
		}, intervalTime);
	}

	private stopPauseInterval() {
		clearInterval(this.pauseInterval);
	}

	/** Host swap from Edit set: the striking set, the stored set (score), and the live players. */
	private swapSides(kind: 'sides' | 'team1' | 'team2') {
		return this.storeGames.oneAtATime(async () => {
			this.showRealPlayers();
			const { phase, p1Name, p2Name, characters } = this.setService.getState();
			const names = [...(phase === 'lobby' ? [] : [p1Name, p2Name]), ...this.storePlayers.getTeamNames()];
			if (kind === 'sides' && !canSwap(names, this.storePlayers.getCurrentPlayers(), await this.storeGames.getRecentGames(), Object.values(characters))) return;
			this.messageHandler.sendMessage('SidesSwapped', kind);
			this.storePlayers.swapPlayers(kind, (this.storePlayers.getCurrentPlayers() ?? []).length > 2);
			await this.storeGames.swapSides(kind);
			this.log.info(`Sides swapped (${kind})`);
		});
	}

	async handleGameFrame(frameEntry: FrameEntryType) {
		this.storeLiveStats.trackFightStats(frameEntry); // first: "Loses a stock" reads the KOs and deaths
		this.storeLiveStats.setGameFrame(frameEntry);
		this.storeLiveStats.setGameState(InGameState.Running);
		this.resetPauseInterval();
	}

	async handleGamePaused() {
		this.storeLiveStats.setGameState(InGameState.Paused);
	}

	async handleGameStart(settings: GameStartType) {
		this.log.info("Game start:\n" + JSON.stringify(settings, null, 2));
		this.cancelSimulation();
		this.storeLiveStats.deleteGameFrame(); // of a game that had no end
		this.packetCapture.stopPacketCapture();
		if (!settings) return;
		const simulated = !!(settings as GameStartTypeExtended).isSimulated;
		if (!simulated) this.storeLiveStats.playing = settings;
		if (this.storeLiveStats.getMatch()?.winner) this.storeGames.hideMatch(); // it stayed on stream until somebody plays on

		await this.storeSession.checkAndResetSessionStats();
		const found = await this.resolveReplaySettings(settings);
		// First who plays, then "Game starts" (GameSettings): flows, webhooks and overlays are about these people.
		const { game, isNewGame, players } = simulated ? await this.showSimulated(found) : await this.storeGames.oneAtATime(() => this.joinList(found));
		if (this.storeLiveStats.playing === settings) this.storeLiveStats.playing = game.isReplay ? undefined : game; // not over yet
		this.storeLiveStats.startFightStats(game, !!game.isNewSet);
		// Scenes are switched by flows (the "Scene switching" flow: Game starts → In Game).
		this.storeLiveStats.setGameSettings(game);
		this.storeLiveStats.setGameState(InGameState.Running);
		await this.loadRanks(game, isNewGame, players);
	}

	private async resolveReplaySettings(settings: GameStartType): Promise<GameStartTypeExtended> {
		const replay = await retryFunctionAsync(5, () => this.findGameFromSettings(settings));
		this.log.debug("Replay:", replay);
		this.liveFile = replay?.getFilePath() ?? undefined;
		// Flows get it as {{state.replay.file}} (highlights point into it while the game is played).
		this.storeHighlights.setLiveReplay(replay?.getFilePath() ?? null);
		const replaySettings = nulled(replay?.getSettings());

		// Somebody watches a replay in Dolphin: then Slippi doesn't send the match.
		const watched = !!replaySettings?.matchInfo?.matchId && !settings.matchInfo?.matchId;
		if (watched) this.log.info("Replay found. Using replay settings.", replaySettings);
		const known = !(settings as GameStartTypeExtended).isSimulated && (await this.storeGames.knows(settings));
		const isBroadcast = watched && !known && (await this.isBroadcast(replay!));
		if (isBroadcast) this.log.info('It is a broadcast: live');
		return { ...(watched ? replaySettings : settings), isReplay: known || (watched && !isBroadcast), isBroadcast } as GameStartTypeExtended;
	}

	/** Slippi's launcher writes a broadcast into the Spectate folder while Dolphin plays it from there: a replay that has no end yet. */
	private async isBroadcast(replay: SlippiGame): Promise<boolean> {
		const file = replay.getFilePath();
		if (!file) return false;
		const written = await fs.stat(file).catch(() => undefined);
		if (written && Date.now() - written.mtimeMs > 60_000) return false; // somebody opens an old one again
		if (this.launcher.broadcasterOf(file) !== undefined) return true;
		const folder = this.storeSettings.getSlippiLauncherSettings()?.spectateSlpPath;
		return !!folder && !path.relative(folder, file).startsWith('..') && !replay.getGameEnd();
	}

	/** Where the game that started last is written. */
	private liveFile: string | undefined;

	/** A broadcast's file is complete. Without an end in it the player's Dolphin was closed in the middle, and the one here waits for ever. */
	private async broadcastEnded(file: string) {
		const { playing } = this.storeLiveStats;
		if (!(playing as GameStartTypeExtended | undefined)?.isBroadcast || !this.liveFile || file !== path.resolve(this.liveFile) || new SlippiGame(file).getGameEnd()) return;
		await new Promise((resolve) => setTimeout(resolve, 5000)); // the picture is a little behind
		if (this.storeLiveStats.playing !== playing) return;
		this.log.info('The broadcast stopped in the middle of the game');
		await this.handleGameEnd({ gameEndMethod: GameEndMethod.NO_CONTEST, lrasInitiatorIndex: -1, placements: [] }, this.storeLiveStats.getGameFrame() ?? null, playing!);
	}

	/** An online game of the host's set was cut short. Who quits loses, also before the first stock and when it stands even (user, 2027-01-01).
	 *  A lost connection looks the same as quitting to Slippi, and a set can begin with a warm-up: then the host is asked, and the score waits. */
	private async openResult(game: GameStats, live: GameStartTypeExtended, list: string): Promise<GameStats['resultOverride']> {
		const players = (game.settings?.players ?? []).filter((p) => p), file = game.replayPath && path.resolve(this.storeSettings.getReplayRootPath() ?? '', game.replayPath);
		if (!players.length || players.some((p) => !p.connectCode)) return null;
		const at = live.isBroadcast ? this.launcher.broadcasterOf(file ?? '') : this.storeSettings.getCurrentPlayerConnectCode();
		const recorder = at ? players.find((p) => p.connectCode.toUpperCase() === at.toUpperCase())?.playerIndex : undefined;
		const how = howItEnded(game.gameEnd, await readTail(file).catch(() => undefined), recorder);
		if (!how || isShortWarmup(game)) return null;
		// Without a network this computer is the one that was gone: Slippi wrote the right one.
		const sure = how === 'left' || (recorder !== undefined && !live.isBroadcast && recorder === game.gameEnd.lrasInitiatorIndex && net?.isOnline?.() === false);
		const seated = { ...game, sides: this.storeGames.getSides(list) };
		if (sure && game.settings!.isTeams && getWinnerSide(seated) !== undefined) return null;
		if (sure && !game.settings!.isTeams) {
			const games = await this.storeGames.getGames(list);
			const isFirst = games.every((g) => isHandwarmers(g) && getWinnerSide(g, games) === undefined);
			const result = quitResult(seated);
			if (result.winnerSlot !== null && !(isFirst && isHandwarmers(game))) return result;
		}
		this.log.info(`Who gets the point of this game? (${how})`);
		return { winnerSlot: null, note: '', ask: how === 'lost' ? 'lost' : 'left' };
	}

	/** What everything else hears of a game that starts. `won` = the score of its list. */
	private started(settings: GameStartTypeExtended, isNewSet: boolean, [won, lost]: number[] = [0, 0]): GameStartTypeExtended {
		return {
			...settings,
			matchInfo: { ...settings.matchInfo, mode: settings.isReplay ? 'local' : getGameMode(settings) },
			gameStartId: crypto.randomUUID(),
			isSimulated: !!settings.isSimulated,
			isNewSet,
			gameInSet: won + lost + 1,
		} as GameStartTypeExtended;
	}

	/** A game starts: its list is on stream, with the people who play it. */
	private async joinList(found: GameStartTypeExtended) {
		const list = this.storeGames.getRecentGameId();
		await this.chooseList(found);
		const isNewGame = await this.seat(found);
		// Also when the host's set goes on after another match: lists that flows keep have that one's things.
		const game = this.started(found, isNewGame || list !== this.storeGames.getRecentGameId(), this.storeGames.getGameScore());
		const players = await this.showPlayers(game, isNewGame);
		this.setService.gameStarted(game, players);
		return { game, isNewGame, players };
	}

	/** Who is who in the list's running game (offline doubles: Red-1 …; online: connect code), and who is Player 1.
	 *  true = it is the list's first one. */
	private async seat(settings: GameStartType): Promise<boolean> {
		const games = await this.storeGames.getRecentGames();
		const before = this.storeGames.getBefore(settings);
		const all = before ? [before, ...games] : games;
		const last = all.at(-1)?.settings?.players;
		const decide = (previous = last) => {
			const keys = assignKeys(settings.players ?? [], !!settings.isTeams, previous);
			for (const p of settings.players ?? []) if (p) (p as KeyedPlayer).froggiKey = keys[p.playerIndex] ?? null;
			return decideSides(settings, all, this.storeGames.getSides());
		};
		let sides = decide();
		if (this.setService.tradedPlaces(settings, shownPlayers({ settings, sides }))) {
			const colours = [...new Set(last?.map((p) => p?.teamId))];
			sides = settings.isTeams ? decide(last?.map((p) => p && { ...p, teamId: colours.find((id) => id !== p.teamId) ?? p.teamId })) : turned(sides);
		}
		this.storeGames.setSides(sides);
		if (!(settings as GameStartTypeExtended).isReplay) this.storeGames.seated(settings, sides);
		return !games.length;
	}

	/** The host's set goes on (Undo, a longer one) while its next game runs already in another list. */
	private async rejoinSet() {
		const { playing } = this.storeLiveStats;
		if (!playing || this.storeGames.isSetList() || !this.setService.isPlaying(playing)) return;
		await this.showSet();
		await this.seat(playing);
		const [won, lost] = this.storeGames.getGameScore();
		this.storeLiveStats.setGameSettings({ gameInSet: won + lost + 1 } as GameStartTypeExtended);
		this.setService.gameStarted(playing, await this.showPlayers(playing, false));
	}

	/** The list that the game joins which starts now: the host's set, the one on stream, or a new one. */
	private async chooseList(settings: GameStartTypeExtended) {
		const games = await this.storeGames.getRecentGames();
		if (this.setService.isPlaying(settings)) {
			if (!this.storeGames.isSetList()) await this.showSet();
			return;
		}
		const last = games.at(-1), played = games.filter((g) => !g.isMock).at(-1) ?? last; // (one added by hand has no connect codes)
		const matchId = settings.matchInfo?.matchId ?? '';
		// (A list's id is Slippi's match id, with "~…" behind it when it is not the match's first list.)
		const sameMatch = matchId === this.storeGames.getRecentGameId().split('~')[0];
		const reconnected = () => continuesSetAcrossSessions({
			enabled: this.storeGames.getContinueSetAcrossSessions(),
			currentMatchId: matchId,
			previousMatchId: played?.settings?.matchInfo?.matchId ?? '',
			previousSetEnded: false,
			currentPlayers: settings.players,
			previousPlayers: played?.settings?.players,
		});
		// Offline games have no match id: they go on until the score is decided, or Froggi was not used for hours.
		const offline = (game: GameStats) => !game.settings?.players?.some((p) => p?.connectCode);
		const goesOn = last
			&& !this.storeGames.isSetList() // a set that is over, or one that somebody else plays in between
			&& !isSetComplete(last.score, this.storeLiveStats.getBestOf(last.settings?.matchInfo?.mode))
			&& games.some((g) => g.isReplay) === !!settings.isReplay // replays that somebody watches have a list of their own
			&& (matchId && sameMatch || (!this.storeGames.isIdle() && (matchId ? reconnected() || games.every((g) => g.isMock) : offline(played!))));
		if (goesOn) return;
		this.log.info('A new list of games begins');
		this.messageHandler.sendMessage('NewSetDetected');
		// After hours other people can sit there, but names that are still on stream (offline: by side) stay with their seats.
		const isNew = this.storeGames.isIdle(), named = this.storePlayers.getCurrentPlayers()?.some((p) => !p.connectCode && p.displayName);
		await this.storeGames.newList({ matchId, keepSides: !last && !this.setService.wantsGames() && !isNew, after: isNew && !named ? '' : this.storeGames.getRecentGameId() });
	}

	/** The host's set is on stream again, after another match. */
	private async showSet() {
		this.storeGames.toSetList();
		this.sendMatchStats(await this.storeGames.showList());
	}

	/** The host adds a game, and it is for their set. true = another match was on stream. */
	private async backToSet(): Promise<boolean> {
		if (!this.setService.wantsGames() || this.storeGames.isSetList()) return false;
		await this.showSet();
		return true;
	}

	/** The people of the list's last game, while nobody plays. */
	private async showLastPlayers(): Promise<GameStartType | undefined> {
		const games = await this.storeGames.getRecentGames();
		const last = games.filter((game) => !game.isMock).at(-1) ?? games.at(-1);
		if (!last?.settings || this.storeLiveStats.playing || this.storeGames.isIdle()) return;
		void this.loadRanks(last.settings, false, await this.showPlayers(last.settings, false, last.sides));
		return last.settings;
	}

	/** … they belong beside the set's score, and so does its length (ranked is always best of 3). */
	private async showSetPlayers() {
		const settings = await this.showLastPlayers();
		if (settings) this.storeLiveStats.setGameSettings({ matchInfo: { mode: getGameMode(settings) } } as GameStartTypeExtended);
	}

	private sendMatchStats(games: GameStats[]) {
		this.storeLiveStats.setMatchStats(analyzeMatch(games.filter((game) => !game.isMock)));
	}

	/** Who plays, with the names and characters of this game, at once. Their ranks take a while (loadRanks). */
	private async showPlayers(settings: GameStartType, isNewGame: boolean, sides: SetSides | null | undefined = this.storeGames.getSides()): Promise<Player[]> {
		if (!(settings as GameStartTypeExtended).isSimulated) this.showRealPlayers();
		const players = this.playersOf({ settings, sides }, isNewGame);
		const code = this.storeSettings.getCurrentPlayerConnectCode();
		const currentPlayer = code ? players.find((player) => player.connectCode === code) : undefined;
		if (currentPlayer) await this.storeCurrentPlayer.setCurrentPlayerBaseData(currentPlayer);
		this.storePlayers.setCurrentPlayers(players);
		return players;
	}

	async handleGameEnd(
		gameEnd: GameEndType,
		latestGameFrame: FrameEntryType | null,
		settings: GameStartType | GameStartTypeExtended,
	) {
		this.log.info("Game end:\n" + JSON.stringify(gameEnd, null, 2));
		const simulated = !!(settings as GameStartTypeExtended).isSimulated;
		if (!simulated) this.storeLiveStats.playing = undefined;
		this.cancelSimulation();
		this.packetCapture.startPacketCapture();
		this.stopPauseInterval();
		this.handleInGameState(gameEnd, latestGameFrame);

		// Now, not when its replay is found: "Start set" can come in between, and this game was before it.
		const list = this.storeGames.getRecentGameId(), ofSet = this.storeGames.isSetList();
		const live = this.storeLiveStats.getGameSettings() ?? settings;
		const counts = !simulated && (!ofSet || this.setService.takes(live));
		// Not of a sudden death: the stats of the tie before it stay on screen.
		const suddenDeath = !simulated && hasGameBombRain({ settings });
		const played = suddenDeath ? undefined : await this.findCurrentGameStats(settings, gameEnd);
		if (!played) {
			this.log.info(suddenDeath ? "A sudden death counts for nobody." : "Did not find the recently played game.")
			// Still a game end for flows (no stats to show) — the scene flow moves on from In Game.
			this.messageHandler.sendMessage('GameEndWithoutReplay', gameEnd);
			return this.leaveGame();
		};

		if (!simulated && played.settings && !(live as GameStartTypeExtended).isBroadcast && ((live as GameStartTypeExtended).isReplay || (!settings.matchInfo?.matchId && played.settings.matchInfo?.matchId))) {
			this.log.info("A replay was watched");
			played.isReplay = true;
			played.settings.matchInfo.mode = "local";
		}

		if (counts && ofSet) played.resultOverride = await this.openResult(played, live as GameStartTypeExtended, list);

		const gameStats = await this.storeGames.oneAtATime(async () => {
			// Keep the live game's set identities (and any host fix) on the stored game.
			const people = (live.players ?? []) as (KeyedPlayer | null)[];
			if (played.settings?.players) {
				played.settings.players = played.settings.players.map((p) => (p ? ({ ...p, froggiKey: people.find((l) => l?.playerIndex === p.playerIndex)?.froggiKey ?? null } as typeof p) : p));
			}
			if (counts && !(ofSet && this.setService.isCancelled(live))) return this.handleGameSetStats(played, list);
			// The host cancelled it or ended the match while it was played, or it is somebody else's.
			if (!simulated) this.log.info("This game doesn't count for the set");
			played.sides = simulated ? decideSides(played.settings, []) : this.storeGames.getSides(list);
			played.score = simulated ? getGameScore([played]) : [...this.storeGames.getGameScore()];
			this.storeLiveStats.fightStats.clearGame();
			this.storeLiveStats.sendFightStats();
			return played;
		});
		if (gameStats) this.storeLiveStats.setGameStats(gameStats);
		await this.handlePostGameScene(gameStats);
		if (simulated) {
			const { signal } = this.abortController;
			setTimeout(() => void (signal.aborted || this.showRealPlayers()), 10_000);
		}
		this.leaveGame();
	}

	/** Elements for the end of a game ("Game End") stay a little longer. */
	private leaveGame() {
		this.storeLiveStats.deleteGameFrame();
		setTimeout(() => this.storeLiveStats.setGameState(InGameState.Inactive), 5000);
	}

	private async handlePostGameScene(game: GameStats | undefined): Promise<void> {
		if (isNil(game)) return;
		this.log.debug("Handle post game scene:")

		const playerConnectCode = this.storeSettings.getCurrentPlayerConnectCode()

		const bestOf = this.storeLiveStats.getBestOf(game.settings?.matchInfo?.mode);
		this.log.debug("Best of:", bestOf)
		const isPostSet = isSetComplete(game.score, bestOf);
		this.log.debug("Is post set:", isPostSet)
		const isRanked = game.settings?.matchInfo?.mode === 'ranked' && game.settings.players.some((p) => p?.connectCode === playerConnectCode); // not somebody's broadcast
		const player = await this.storeCurrentPlayer.getCurrentPlayer();

		if (!player) {
			this.log.info('Nobody is logged in to Slippi: no rank to follow');
			return;
		}

		const prevRank = { ...player?.rank } as Rank;

		if ((game.settings?.isSimulated) && playerConnectCode) {
			this.mockPostGameScene();
			return;
		}

		// Scenes (Post Game / Post Set / Rank Change) are switched by flows; here only the rank data.
		if (isPostSet && isRanked && playerConnectCode && prevRank && !game.isReplay && prevRank.current) {
			if (player.rank?.predictedRating) {
				await this.handlePredictedRank(player, prevRank.current, game);
				return
			} else if (player.rank?.current) {
				const currentPlayerRankStats = await this.api.getNewRankWithBackoff(player.rank?.current, playerConnectCode)
				await this.storeCurrentPlayer.setCurrentPlayerNewRankStats(currentPlayerRankStats);
				return;
			} else {
				this.log.error("Player rank is undefined. Cannot handle rank change.")
				return;
			}
		}

		// A ranked game cut short by a disconnect has no winner in the replay, so the score never reaches
		// the end of the set. Slippi's server decides whether the set counted — ask it in the background.
		if (!isPostSet && isRanked && isDisconnectEnding(game.gameEnd) && playerConnectCode && prevRank.current && !game.isReplay) {
			void this.checkRankAfterDisconnect(prevRank.current, playerConnectCode);
		}
	}

	/** After a disconnect: show the rank change if Slippi counted the set. */
	private async checkRankAfterDisconnect(prevRank: RankedNetplayProfile, connectCode: string) {
		const newRank = await this.api.getNewRankWithBackoff(prevRank, connectCode);
		if (newRank === prevRank) {
			this.log.info('Ranked game ended by a disconnect; the set was not counted (yet)');
			return;
		}
		this.log.info('Ranked set ended by a disconnect — showing the rank change');
		await this.storeCurrentPlayer.setCurrentPlayerNewRankStats(newRank);
	}

	private async handlePredictedRank(player: CurrentPlayer, prevRank: RankedNetplayProfile, game: GameStats) {
		const didWin = didPlayerWin(game, player);
		const prediction = didWin ? player.rank?.predictedRating?.win : player.rank?.predictedRating?.loss;
		if (!prediction) return;
		prevRank.rating = prediction.ordinal ?? prevRank.rating;
		prevRank.totalGames += game.score.reduce((a, b) => a + b, 0);
		prevRank.wins += didWin ? 1 : 0;
		prevRank.losses += didWin ? 0 : 1;
		prevRank.totalSets += 1;
		prevRank.rank = getPlayerRank(prevRank.rating, prevRank.dailyRegionalPlacement, prevRank.dailyGlobalPlacement, prevRank.totalSets);
		prevRank.ratingMu = prediction.mu ?? prevRank.ratingMu;
		prevRank.ratingSigma = prediction.sigma ?? prevRank.ratingSigma;
		prevRank.isPredicted = true;

		this.log.info("Handling predicted rank:", prevRank)

		await new Promise((resolve) => setTimeout(resolve, 2000));

		await this.storeCurrentPlayer.setCurrentPlayerNewRankStats(prevRank);
	}

	private async mockPostGameScene() {
		await new Promise((resolve) => setTimeout(resolve, 2000));
		const currentPlayerRankStats = await this.storeCurrentPlayer.getCurrentPlayerCurrentRankStats();
		if (!currentPlayerRankStats) return;
		const didWin = Math.random() > 0.5;
		const ratingChange = (didWin ? 1 : -1) * Math.random() * 500;
		const newMockRating = Number((currentPlayerRankStats.rating + ratingChange).toFixed(1));
		const totalSets = Math.max(currentPlayerRankStats.totalSets + 1, SETS_FOR_A_RANK); // made up: always with a rank to look at
		const newMockRank = getPlayerRank(newMockRating, 0, 0, totalSets);
		const prevRank = await this.storeCurrentPlayer.getCurrentPlayerCurrentRankStats();
		const currentPlayerNewRankStats = {
			...currentPlayerRankStats,
			rating: newMockRating,
			rank: newMockRank,
			totalSets,
			wins: currentPlayerRankStats.wins + (didWin ? 1 : 0),
			losses: currentPlayerRankStats.losses + (didWin ? 0 : 1),
			isMock: true,
		}
		await this.storeCurrentPlayer.setCurrentPlayerNewRankStats(currentPlayerNewRankStats);
		// Restore the real rank quietly — announcing it would be a second rank change (flows would react).
		setTimeout(() => {
			void this.storeCurrentPlayer.setCurrentPlayerCurrentRankStats(prevRank);
		}, 10000);
	}

	private handleInGameState(gameEnd: GameEndType | null, latestGameFrame: FrameEntryType | null) {
		if (gameEnd?.gameEndMethod === GameEndMethod.TIME)
			this.storeLiveStats.setGameState(InGameState.Time);
		if (gameEnd?.gameEndMethod === GameEndMethod.GAME || gameEnd?.gameEndMethod === GameEndMethod.RESOLVED) // doubles
			this.storeLiveStats.setGameState(InGameState.End);
		if (
			latestGameFrame &&
			Object.entries(latestGameFrame.players).every(
				([, player]) => isNil(player) || player.post.stocksRemaining === 0,
			)
		)
			this.storeLiveStats.setGameState(InGameState.Tie);
	}

	/** The game joins the list it was played for. That can be gone from the stream: "Start set" came in between. */
	private async handleGameSetStats(gameStats: GameStats, list: string): Promise<GameStats | undefined> {
		gameStats.sides = this.storeGames.getSides(list);
		await this.storeGames.addMatchGame(gameStats, true, list);
		await this.storeGames.turnNow(); // it can show that the people sit the other way round
		if (list !== this.storeGames.getRecentGameId()) return { ...gameStats, score: [...this.storeGames.getGameScore()] };
		const games = await this.storeGames.getRecentGames();
		if (!games.length) return;

		this.sendMatchStats(games);
		return games.at(-1);
	}

	/** The players by side, with the ranks that Froggi knows already. */
	private playersOf(game: { settings: GameStartType; sides?: SetSides | null }, isNewGame: boolean): Player[] {
		const previousPlayers = this.storePlayers.getCurrentPlayers();
		const { settings } = game;

		// Doubles: players in slot order (T1P1, T2P1, T1P2, T2P2) so Player 1/2 elements show each team's
		// first player. No rating lookups in doubles.
		if (settings.isTeams) {
			if (isNewGame) this.storePlayers.setTeamNames(['', '']); // new teams → back to "Tag & Tag" (the host's set has its own)
			return shownPlayers(game).map((p) => ({ ...p, rank: previousPlayers?.find((x) => x.connectCode && x.connectCode === p.connectCode)?.rank }) as Player);
		}

		// Offline there are no codes: the port says who is who. A typed name stays with its side.
		const currentPlayers = sidesOf(game).map(([player]) => player);
		if (currentPlayers.some((player) => !player.connectCode)) {
			return [0, 1].map((side) => {
				const typed = previousPlayers?.[side]?.connectCode ? '' : previousPlayers?.[side]?.displayName;
				const player = currentPlayers[side] ?? createPlayer(currentPlayers[0]?.playerIndex === 0 ? 1 : 0); // alone (Home-Run Contest)
				return { ...player, displayName: player.displayName || typed || '', rank: { current: undefined } } as Player;
			});
		}

		// What a win or a loss brings belongs to its own ranked set, not to the match after it.
		const sameSet = !isNewGame && getGameMode(settings) === 'ranked';
		return currentPlayers.map((now) => {
			const known = previousPlayers?.find((prev) => prev.connectCode === now.connectCode);
			const rank = known?.rank && !sameSet ? { ...known.rank, predictedRating: undefined } : known?.rank;
			return { ...known, ...now, displayName: now.displayName || known?.displayName, rank } as Player;
		});
	}

	/** The ranks of two online players are on Slippi's server: they come a moment after the names, or not at all. */
	private async loadRanks(settings: GameStartType, isNewGame: boolean, currentPlayers: Player[]) {
		if (settings.isTeams || currentPlayers.some((player) => !player.connectCode)) return;
		if (!isNewGame && currentPlayers.every((player) => player.rank)) return;
		const currentPlayer = await this.storeCurrentPlayer.getCurrentPlayer();
		const isMe = (player: Player) => player.connectCode === currentPlayer?.connectCode;
		const newCurrentPlayer = currentPlayers.find(isMe);
		const mode = getGameMode(settings);
		const others = Promise.all(currentPlayers.map((player) => (isMe(player) ? undefined : this.api.getPlayerWithRankStats(player)))); // at the same time as mine

		let currentPlayerNewSlippiData: Player | undefined;
		if (mode === "ranked" && newCurrentPlayer) {
			currentPlayerNewSlippiData = await this.api.getPlayerWithRankStats(newCurrentPlayer);
			await this.storeCurrentPlayer.setCurrentPlayerBaseData(currentPlayerNewSlippiData);
			await this.storeCurrentPlayer.setCurrentPlayerCurrentRankStats(currentPlayerNewSlippiData?.rank?.current);
		}

		const theirs = await others;
		const ranked: Player[] = currentPlayers.map((player, i) => (isMe(player) ? currentPlayerNewSlippiData ?? { ...player, rank: currentPlayer?.rank } : theirs[i] ?? player));
		// What a win or a loss brings: only while a ranked set is played, and once both ratings are known.
		const [one, two] = ranked;
		const isOpen = mode === 'ranked' && !(settings as GameStartTypeExtended).isReplay && !isSetComplete(this.storeGames.getGameScore(), this.storeLiveStats.getBestOf(mode));
		const isKnown = isOpen && !!one?.rank?.current && !!two?.rank?.current;
		for (const player of ranked)
			if (player.rank) player.rank = { ...player.rank, predictedRating: isKnown ? predictNewRating(player, player === one ? two : one) : undefined };
		this.storePlayers.setRanks(ranked);
	}

	private async getGameFiles(): Promise<string[] | undefined> {
		const re = new RegExp('^.*Game.*\\.slp$');
		// A game with a folder of its own (Melee Unlocked): first, its game is in there.
		const own = this.storeDolphin.replayFolder ? await this.getReplayDirs({ rootSlpPath: this.storeDolphin.replayFolder } as SlippiLauncherSettings, './') : [];
		const slippis = await this.getSlippiFiles();
		if (!own.length && !slippis) return;
		return [own, slippis ?? []].flatMap((files) => files.filter((f) => re.test(f)).sort((a, b) => (a > b ? -1 : 1)));
	}

	private async getSlippiFiles(): Promise<string[] | undefined> {
		const slippiSettings = this.storeSettings.getSlippiLauncherSettings();
		this.log.debug('Settings:', slippiSettings);

		const rootSlpPath = this.storeSettings.getReplayRootPath();
		if (!slippiSettings || !rootSlpPath) return;
		if (!existsSync(rootSlpPath)) {
			this.log.warn(`Replay folder not found: ${rootSlpPath} — set the replay folder in Slippi Launcher → Settings → Replays`);
			return;
		}

		const isBeta = slippiSettings?.useNetplayBeta;
		const mainlineRegex = /\b(Mainline|beta)\b/i;
		const directoryRegex = /^\d{4}-\d{2}$/


		const subFolder = slippiSettings.useMonthlySubfolders
			? (await fs.readdir(rootSlpPath, { withFileTypes: true }))
				.filter((dirent) => dirent.isDirectory())
				.map((dirent) => dirent.name)
				.filter((dirname) => (isBeta ? mainlineRegex.test(dirname) : dirname))
				.filter((dirname) => directoryRegex.test(dirname))
				.sort((a, b) => (a < b ? 1 : -1))
				.at(0) ?? './'
			: './';

		return this.getReplayDirs({ ...slippiSettings, rootSlpPath }, subFolder);
	}

	private getReplayDirs = async (slippiLauncherSettings: SlippiLauncherSettings, subFolder: string | undefined) => {
		let filesFromRoot: string[] = [];
		let filesFromSpectate: string[] = [];


		try {
			const root = slippiLauncherSettings.rootSlpPath;
			if (root) {
				const dir = path.join(root, subFolder ?? '');
				const files = await fs.readdir(dir);
				filesFromRoot = files.map(
					(file: string) => path.join(dir, file),
				);
			}
		} catch (error) {
			if (error.code !== 'ENOENT') {
				console.error('Error reading files from root:', error);
			}
		}

		if (!slippiLauncherSettings.spectateSlpPath) return filesFromRoot;

		try {
			const dir = slippiLauncherSettings.spectateSlpPath;
			if (dir) {
				const files = await fs.readdir(dir);
				filesFromSpectate = files.map(
					(file: string) => path.join(dir, file),
				);
			}
		} catch (error) {
			if (error.code !== 'ENOENT') {
				console.error('Error reading files from Spectate:', error);
			}
		}

		return [...(filesFromRoot || []), ...(filesFromSpectate || [])];
	};

	private findGameFromSettings = async (settings: GameStartType | undefined): Promise<SlippiGame | undefined> => {
		if (!settings) return;
		this.log.debug(`Finding game: matchId=${settings.matchInfo?.matchId ?? 'none'} game=${settings.matchInfo?.gameNumber ?? '?'} seed=${settings.randomSeed ?? '?'}`);
		const matchId = settings.matchInfo?.matchId;
		const gameNumber = settings.matchInfo?.gameNumber;
		const tiebreakerNumber = settings.matchInfo?.tiebreakerNumber ?? 0;
		const randomSeed = settings.randomSeed;
		const files = await this.getGameFiles();
		if (!files || !files.length) return;
		const file = files.find((file) => {
			const fileSettings = nulled(new SlippiGame(file).getSettings());
			return matchId
				? (
					fileSettings?.matchInfo?.matchId === matchId &&
					fileSettings?.matchInfo?.gameNumber === gameNumber &&
					(fileSettings?.matchInfo?.tiebreakerNumber ?? 0) === tiebreakerNumber
				)
				: fileSettings?.randomSeed === randomSeed;
		});
		if (!file) return;
		return new SlippiGame(file);
	}

	private async findCurrentGameStats(
		settings: GameStartType | GameStartTypeExtended | undefined,
		gameEnd: GameEndType | undefined,
	): Promise<GameStats | undefined> {
		const files = await this.getGameFiles();
		if (!files || !files.length) return;

		const matchId = settings?.matchInfo?.matchId ?? '';
		const gameNumber = settings?.matchInfo?.gameNumber ?? 0;
		const randomSeed = settings?.randomSeed;
		this.log.info("Looking for replay:", matchId, "Game number:", gameNumber, "Random seed:", randomSeed);

		const game = await retryFunctionAsync(5, async () => await this.findGameFromSettings(settings))

		if (!game) {
			this.log.error("Could not find recent replay")
			return
		};

		this.log.info("Analyzing game:", settings?.matchInfo)
		this.log.debug('Analyzing recent game file:');

		const gameStats = this.createGameStats(game, gameEnd);
		if (!gameStats || !gameStats.settings) return;
		gameStats.settings = { ...settings, ...gameStats.settings };
		return gameStats;
	}

	private async handleUndefinedPlayers(settings: GameStartType | null | undefined) {
		if (!settings) return;
		const players = this.storePlayers.getCurrentPlayers();
		if (!players) this.storePlayers.setCurrentPlayers(settings.players);
	}

	private createGameStats(
		game: SlippiGame | undefined,
		gameEnd: GameEndType | undefined = undefined,
	): GameStats | undefined {
		if (!game) return;
		const settings = nulled(game.getSettings());
		const matchId = settings?.matchInfo?.matchId;
		const gameStats = {
			gameEnd: gameEnd ?? nulled(game.getGameEnd()),
			lastFrame: nulled(game.getLatestFrame()),
			postGameStats: this.enrichPostGameStats(game),
			settings: {
				...settings,
				matchInfo: {
					...settings?.matchInfo,
					mode: getGameMode(settings),
					matchId: matchId ?? '', // the id of its list when it joins one (storeGames.addMatchGame)
					bestOf: this.storeLiveStats.getBestOf(),
				},
			},
			timestamp: dateTimeNow(),
			replayPath: this.replayReference(game.getFilePath()),
		} as GameStats;
		return gameStats;
	}

	/** A replay file as stored with its game: relative to the Slippi replay folder when inside it, else absolute. */
	private replayReference(filePath: string | null | undefined): string | null {
		if (!filePath) return null;
		const root = this.storeSettings.getReplayRootPath();
		const relative = root ? path.relative(root, filePath) : '';
		return relative && !relative.startsWith('..') && !path.isAbsolute(relative) ? relative.split(path.sep).join('/') : filePath;
	}

	private enrichPostGameStats(game: SlippiGame | null): StatsTypeExtended | null {
		if (!game) return null;
		const { stats } = replayStats(game);
		if (!stats) return null;

		const settings = nulled(game.getSettings());
		const stageId = settings?.stageId ?? null;
		const stageData = stageId != null ? (STAGE_DATA[stageId] ?? null) : null;
		const frames = stageData ? nulled(game.getFrames()) : null;
		const players = settings?.players ?? [];

		const overall: OverallTypeExtended[] = (stats.overall ?? []).map(playerOverall => {
			let edgeGuard: EdgeGuard | undefined;
			if (frames && stageData) {
				const myIdx = playerOverall.playerIndex;
				const oppPlayer = players.find(p => p && p.playerIndex !== myIdx);
				const oppIdx = oppPlayer?.playerIndex ?? (myIdx === 0 ? 1 : 0);
				edgeGuard = computeEdgeguardStats(frames, oppIdx, stageData);
			}
			return { ...playerOverall, edgeGuard, recovery: undefined };
		});

		return { ...stats, overall } as StatsTypeExtended;
	}

	private getRecentReplay = async (): Promise<SlippiGame | undefined> => {
		const files = await this.getGameFiles();
		if (!files || !files.length) return;
		const onlineFile = files.find((file) => {
			try {
				const settings = new SlippiGame(file).getSettings();
				return settings?.players.some((player) => player?.connectCode);
			} catch { return false; }
		});
		return new SlippiGame(onlineFile ?? files[0]);
	};

	/** Who was on stream before "Run replay", with the names that the host typed. */
	private realPlayers: Player[] | undefined;
	private showRealPlayers() {
		if (this.realPlayers) this.storePlayers.setCurrentPlayers(this.realPlayers);
		this.realPlayers = undefined;
	}

	/** "Run replay" in the overlay editor sends what a game sends, but it is no game of any list. */
	private async showSimulated(found: GameStartTypeExtended) {
		this.realPlayers ??= this.storePlayers.getCurrentPlayers();
		const game = this.started(found, true);
		return { game, isNewGame: true, players: await this.showPlayers(game, true, decideSides(game, [])) };
	}

	/** "Run replay" in the overlay editor, until it is stopped, over or refused. */
	private replay: symbol | undefined;
	private async runReplay() {
		const run = (this.replay = Symbol());
		await this.simulateGame();
		if (this.replay !== run) return; // "Stop replay"
		this.replay = undefined;
		this.messageHandler.sendMessage('SimulateGameEnd'); // the editor's button says "Run replay" again
	}

	simulateGame = async () => {
		if (this.storeLiveStats.playing) {
			this.messageHandler.sendMessage('Notification', 'A game is being played.', NotificationType.Info, 3000);
			return;
		}
		this.cancelSimulation();
		const game = await this.getRecentReplay();
		if (!game) {
			this.messageHandler.sendMessage('Notification', 'No replay files found. Configure Slippi path in settings.', NotificationType.Warning, 3000);
			return;
		}
		const settings = nulled(game.getSettings()) as GameStartTypeExtended | null;
		const frames = nulled(game.getFrames());
		if (!settings || !frames) return;
		settings.isSimulated = true;
		this.stopPauseInterval();
		await this.handleGameFrame(this.storeLiveStats.record(frames[0]));
		await this.handleGameStart(settings);
		const sortedKeys = Object.keys(frames).map(Number).sort((a, b) => a - b);
		try {
			for (const key of sortedKeys) {
				if (this.abortController.signal.aborted) return;
				const frame = frames[key];
				await this.handleGameFrame(this.storeLiveStats.record(frame));
				// Flat 16ms wait after processing: effective ~30fps under load, but a steady rate and
				// lower CPU than chasing 60fps — the preview looks the same and stays consistent.
				await this.waitWithCancel(16);
			}
		} catch (err) {
			// Cancellation is expected (a newer simulation/game start superseded this one).
			if (err instanceof Error && err.message === 'Simulation canceled') return;
			throw err;
		}
		const gameEnd = nulled(game.getGameEnd());
		const latestFrame = nulled(game.getLatestFrame());
		if (!gameEnd) return;
		await this.handleGameEnd(gameEnd, latestFrame, settings);
	}

	simulateGameEnd = async () => {
		const liveStatsScene = this.storeLiveStats.getStatsScene();
		if (!this.replay || liveStatsScene === LiveStatsScene.RankChange || this.storeLiveStats.playing) return;
		this.replay = undefined;
		const game = await this.getRecentReplay();
		if (!game) return;
		const gameEnd = nulled(game.getGameEnd());
		const latestFrame = nulled(game.getLatestFrame());
		const settings = nulled(game.getSettings()) as GameStartTypeExtended | null;
		if (!gameEnd || !settings) return;
		settings.isSimulated = true;
		await this.handleGameEnd(gameEnd, latestFrame, settings);
	}

	private waitWithCancel = (ms: number) => {
		return new Promise((resolve, reject) => {
			const signal = this.abortController?.signal;
			const onAbort = () => {
				clearTimeout(timeout);
				reject(new Error('Simulation canceled'));
			};
			const timeout = setTimeout(() => {
				// Remove the per-frame abort listener so it doesn't accumulate across
				// the thousands of frames in a replay (MaxListenersExceededWarning).
				signal?.removeEventListener('abort', onAbort);
				resolve(undefined);
			}, ms);
			signal?.addEventListener('abort', onAbort, { once: true });
		});
	};

	private cancelSimulation = () => {
		if (this.abortController) {
			this.abortController.abort();
			console.log("Simulation stopped");
		}
		this.abortController = new AbortController();
	};

	/** The latest replays in the Slippi folder (newest first) — the host can load them into the set. */
	async latestReplayFiles(): Promise<string[]> {
		return ((await this.getGameFiles()) ?? []).slice(0, 10);
	}

	async sendRecentReplays() {
		const summaries: ReplaySummary[] = [];
		for (const file of await this.latestReplayFiles()) {
			try {
				const slp = new SlippiGame(file);
				const settings = slp.getSettings();
				if (!settings || hasGameBombRain({ settings: nulled(settings) })) continue;
				const winners = new Set((slp.getGameEnd()?.placements ?? []).filter((pl) => pl.position === 0).map((pl) => pl.playerIndex));
				const winnerTeam = settings.isTeams ? settings.players.find((p) => winners.has(p.playerIndex))?.teamId : undefined;
				const last = slp.getLatestFrame();
				summaries.push({
					path: file,
					startAt: slp.getMetadata()?.startAt ?? null,
					stageId: settings.stageId ?? null,
					isTeams: !!settings.isTeams,
					matchId: settings.matchInfo?.matchId ?? '',
					players: settings.players.filter((p) => p).map((p) => ({
						playerIndex: p.playerIndex,
						port: p.port,
						characterId: p.characterId ?? null,
						teamId: p.teamId ?? null,
						tag: p.displayName || p.connectCode || p.nametag || `Port ${p.port}`,
						won: settings.isTeams ? p.teamId === winnerTeam && winnerTeam != null : winners.has(p.playerIndex),
						stocks: last?.players?.[p.playerIndex]?.post?.stocksRemaining ?? null,
					})),
				});
			} catch (err) {
				this.log.warn('Could not read replay', file, err);
			}
		}
		this.messageHandler.sendHostMessage('RecentReplays', summaries);
	}

	/**
	 * Host: these replays are the set's finished games (Froggi was closed / a new Slippi session).
	 * Score, match stats, fight stats, players and the stage-striking state are rebuilt from them.
	 */
	async loadSetGames(paths: string[], continueNextSession: boolean, swapSides = false) {
		const allowed = await this.latestReplayFiles();
		const files = paths.filter((p) => allowed.includes(p)).sort(); // file names are timestamps → oldest first
		const replays = files.flatMap((file) => this.finishedGame(file) ?? []);
		if (!replays.length) return;
		this.storeGames.setContinueSetAcrossSessions(continueNextSession);
		await this.storeGames.oneAtATime(() => this.loadGames(replays, swapSides));
	}

	private async loadGames(replays: { slp: SlippiGame; game: GameStats }[], swapSides: boolean) {
		// Into the host's set, when there is one; else a new list, which the next game of that match continues.
		if (this.setService.wantsGames()) this.storeGames.toSetList();
		else await this.storeGames.newList({ matchId: replays[0].game.settings?.matchInfo.matchId ?? '' });
		const setId = this.storeGames.getRecentGameId();

		const games: GameStats[] = [];
		const fight = [];
		for (const { slp, game } of replays) {
			const settings = game.settings!;
			settings.matchInfo = { ...settings.matchInfo, matchId: setId };
			this.keyPlayers(game, games);
			// The host chose which side is Player/Team 1 when picking the games.
			game.sides = decideSides(settings, games, { swapped: swapSides });
			games.push(game);
			fight.push(fightStatsFromFrames(settings.players, !!settings.isTeams, nulled(slp.getFrames())));
		}

		await this.storeGames.replaceRecentGames(games);
		this.storeLiveStats.setMatchStats(analyzeMatch(games));
		const { playing } = this.storeLiveStats;
		if (!playing) {
			this.storeLiveStats.setGameStats(games.at(-1)!); // to flows and webhooks a game has ended
			this.storeLiveStats.fightStats.clearGame();
		}
		this.storeLiveStats.fightStats.setFinished(fight);
		this.storeLiveStats.sendFightStats();
		const now = playing ?? games.at(-1)!.settings!;
		this.storeGames.setSides(decideSides(now, games));
		this.storeGames.seated(now, this.storeGames.getSides());
		void this.loadRanks(now, false, await this.showPlayers(now, false));
		this.setService.loadGames(games);
		this.log.info(`Loaded ${games.length} replay(s) into set ${setId}`);
	}

	/** A replay as a game of a list. undefined = it can't be read or has no end: Dolphin crashed, or it is still played. */
	private finishedGame(file: string): { slp: SlippiGame; game: GameStats } | undefined {
		try {
			const slp = new SlippiGame(file);
			const game = this.createGameStats(slp);
			if (!game?.settings || !game.gameEnd) return;
			const startAt = slp.getMetadata()?.startAt;
			if (startAt) game.timestamp = new Date(startAt);
			return { slp, game };
		} catch (err) {
			this.log.warn('Could not read replay', file, err);
			return;
		}
	}

	/** Who is who, as in the game before. */
	private keyPlayers({ settings }: GameStats, games: GameStats[]) {
		if (!settings) return;
		const keys = assignKeys(settings.players, !!settings.isTeams, games.at(-1)?.settings?.players);
		settings.players = settings.players.map((p) => (p ? ({ ...p, froggiKey: keys[p.playerIndex] ?? null } as typeof p) : p));
	}

	/** Host: add one of the latest replays to the set's games (Edit set → Add from replay). */
	async addSetGameFromReplay(file: string) {
		if (!(await this.latestReplayFiles()).includes(file)) return;
		const game = this.finishedGame(file)?.game;
		if (!game) {
			this.messageHandler.sendMessage('Notification', 'That replay has no end. Use "Add game" instead.', NotificationType.Warning, 5000);
			return;
		}
		await this.storeGames.oneAtATime(async () => {
			const other = await this.backToSet();
			const games = await this.storeGames.getRecentGames();
			if (games.some((g) => g.replayPath && g.replayPath === game.replayPath)) return; // it is there
			this.keyPlayers(game, games);
			// Who is Player 1: as in the games around it, also the one that is played when it is one of this list.
			const { playing } = this.storeLiveStats;
			const live = playing && !other && (!this.storeGames.isSetList() || this.setService.isPlaying(playing)) ? [{ settings: playing, sides: this.storeGames.getSides() }] : [];
			const before = this.storeGames.getBefore(game.settings);
			game.sides = decideSides(game.settings, [...(before ? [before] : []), ...games, ...live], this.storeGames.getSides());
			await this.storeGames.addMatchGame(game);
			this.sendMatchStats(await this.storeGames.getRecentGames());
			if (other) await this.showSetPlayers();
			this.log.info('Added a replay to the set:', path.basename(file));
		});
	}

	/** Host: add a game that Froggi missed (Edit set → Add game). */
	private async addGameByHand(game: GameStats, index: number) {
		const other = await this.backToSet();
		// The dialog starts from the game on stream: after another match its people and its place are not the set's.
		if (other && game.settings) game.settings.players = game.settings.players.map((p) => (p ? { ...p, connectCode: '', displayName: '', froggiKey: null } : p));
		await this.storeGames.insertMockGame(game, other ? Infinity : index);
		if (other) await this.showSetPlayers();
	}

	/** Host fix of who is who (froggiKey per playerIndex): the running game, else the set's last game. */
	private async setPlayerKeys(keys: Record<number, string>) {
		const fixed = <S extends GameStartType>(settings: S): S =>
			({ ...settings, players: (settings.players ?? []).map((p) => (p && keys[p.playerIndex] ? { ...p, froggiKey: keys[p.playerIndex] } : p)) });
		const settings = this.storeLiveStats.getGameSettings();
		const { playing } = this.storeLiveStats;
		const games = await this.storeGames.getRecentGames();
		const last = games.at(-1);
		// That game as it was says who was shown first: he stays it, wherever he sits.
		if (playing && settings) {
			this.storeLiveStats.playing = fixed(playing);
			this.storeGames.setSides(decideSides(fixed(settings), [...games, { settings: { ...settings }, sides: this.storeGames.getSides() }]));
		} else if (last?.settings) {
			const now = fixed(last.settings);
			last.sides = decideSides(now, [...games.slice(0, -1), { settings: last.settings, sides: last.sides }]);
			last.settings = now;
			this.storeGames.setSides(last.sides);
			await this.storeGames.updateRecentGamePlayers(games);
			this.sendMatchStats(games);
		}
		if (!settings) return;
		this.storeLiveStats.setGameSettings(fixed(settings));
		this.storeLiveStats.fightStats.setPlayers(fixed(settings).players);
		this.storeLiveStats.sendFightStats();
		void this.loadRanks(settings, false, await this.showPlayers(fixed(settings), false));
		this.log.info('Host fixed player identities:', keys);
	}

	private initListeners() {
		this.localEmitter.on('DolphinConnectionState', (state) => {
			if (state !== ConnectionState.Disconnected) return;
			this.storeLiveStats.playing = undefined;
			this.storeLiveStats.deleteGameFrame();
		});
		this.localEmitter.on('StrikeState', (state) => {
			const { playing } = this.storeLiveStats;
			if (playing && state?.elsewhere && this.setService.isPlaying(playing)) void this.storeGames.oneAtATime(() => this.rejoinSet());
		});
		this.launcher.ended = (file) => void this.broadcastEnded(file).catch((err) => this.log.error(err));
		this.clientEmitter.on('RecentReplaysRequest', () => this.sendRecentReplays());
		this.clientEmitter.on('LoadSetGames', (paths, continueNext, swapSides) => this.loadSetGames(paths, continueNext, swapSides));
		this.clientEmitter.on('SetPlayerKeys', (keys) => this.storeGames.oneAtATime(() => this.setPlayerKeys(keys)));
		this.clientEmitter.on('SwapSides', (kind) => void this.swapSides(kind));
		this.clientEmitter.on('AddSetGameFromReplay', (file) => this.addSetGameFromReplay(file));
		this.clientEmitter.on('RecentGamesMock', (game, index) => this.storeGames.oneAtATime(() => this.addGameByHand(game, index)));
		this.clientEmitter.on('SimulateGameStart', () => void this.runReplay());
		this.clientEmitter.on('SimulateGameEnd', this.simulateGameEnd.bind(this));
	}
}
