// https://www.npmjs.com/package/electron-store
import { delay, inject, singleton } from 'tsyringe';
import type { ElectronLog } from 'electron-log';
import { MessageHandler } from '../messageHandler';
import type { FrameEntryType, GameStartType } from '../../../frontend/src/lib/models/types/slippiTypes';
import { BestOf, InGameState, LiveStatsScene } from '../../../frontend/src/lib/models/enum';
import {
	GameStartMode,
	GameStartTypeExtended,
	GameStats,
	MatchStats,
} from '../../../frontend/src/lib/models/types/slippiData';
import { isNil, mergeWith } from 'lodash';
import { TypedEmitter } from '../../../frontend/src/lib/utils/customEventEmitter';
import { FightStatsTracker } from '../../../frontend/src/lib/utils/fightStats';

@singleton()
export class ElectronLiveStatsStore {
	private sceneTimeout: NodeJS.Timeout;
	private rankChangeSceneTimeout: NodeJS.Timeout;
	private gameState: InGameState = InGameState.Inactive;
	private gameFrame: FrameEntryType | null | undefined;
	/** What pages show until the next one comes, also when its game is over. */
	private lastFrame: FrameEntryType | undefined;
	private gameSettings: GameStartTypeExtended | undefined;
	/** What the host chose. */
	private bestOf: BestOf = BestOf.BestOf3;
	private gameStats: GameStats | undefined;
	private matchStats: MatchStats | undefined;
	private liveStatsScene: LiveStatsScene = LiveStatsScene.WaitingForDolphin;
	// Live damage / KOs / KO % / death % per player, this game + this set.
	readonly fightStats = new FightStatsTracker();

	constructor(
		@inject('ElectronLog') private log: ElectronLog,
		@inject('ClientEmitter') private clientEmitter: TypedEmitter,
		@inject(delay(() => MessageHandler)) private messageHandler: MessageHandler,
	) {
		this.log.info('Initializing Live Stats Store');
		this.initListeners();
	}

	/** The game that is played now, from its start to its end. (The game state can lag, and the scene is what flows and the
	 *  host make it.) Not a replay that the overlay editor runs. */
	playing: GameStartType | undefined;

	getStatsScene(): LiveStatsScene {
		return this.liveStatsScene;
	}

	setStatsScene(scene: LiveStatsScene) {
		this.log.info('Setting scene to', scene);
		clearTimeout(this.sceneTimeout);
		clearTimeout(this.rankChangeSceneTimeout)
		this.liveStatsScene = scene;
		this.messageHandler.sendMessage('LiveStatsSceneChange', this.liveStatsScene as LiveStatsScene);
	}

	setStatsSceneTimeout(firstScene: LiveStatsScene, secondScene: LiveStatsScene, ms: number) {
		clearTimeout(this.sceneTimeout);
		this.log.info('Setting scene to', firstScene, "for", ms, "ms,", "then to", secondScene);
		this.setStatsScene(firstScene);
		this.sceneTimeout = setTimeout(() => {
			this.setStatsScene(secondScene);
		}, ms);
	}

	getGameFrame(): FrameEntryType | null | undefined {
		return this.gameFrame;
	}

	setGameFrame(frameEntry: FrameEntryType | undefined | null) {
		if (!frameEntry) return;
		this.gameFrame = this.lastFrame = frameEntry;
		this.messageHandler.sendMessage('GameFrame', frameEntry as FrameEntryType);
	}

	getLastFrame(): FrameEntryType | undefined {
		return this.lastFrame;
	}

	startFightStats(settings: GameStartType, newSet: boolean) {
		this.fightStats.startGame(settings.players, !!settings.isTeams, newSet);
		this.messageHandler.sendMessage('LiveFightStats', this.fightStats.snapshot());
	}

	sendFightStats() {
		this.messageHandler.sendMessage('LiveFightStats', this.fightStats.snapshot());
	}

	trackFightStats(frameEntry: FrameEntryType) {
		if (this.fightStats.frame(frameEntry)) this.messageHandler.sendMessage('LiveFightStats', this.fightStats.snapshot());
	}

	deleteGameFrame() {
		this.gameFrame = null;
	}

	getGameState(): InGameState {
		return (this.gameState) ?? InGameState.Inactive;
	}

	setGameState(state: InGameState) {
		this.gameState = state;
		this.messageHandler.sendMessage('GameState', state as InGameState);
	}

	getGameSettings(): GameStartTypeExtended | undefined {
		return this.gameSettings
	}

	setGameSettings(settings: GameStartTypeExtended | GameStartType) {
		const prevSettings = this.getGameSettings();
		// Lists (players) are replaced: a doubles game before this one must not leave its players 3 and 4 behind.
		this.gameSettings = mergeWith(prevSettings, settings, (_prev, next) => (Array.isArray(next) ? next : undefined));
		if (this.gameSettings.matchInfo) this.gameSettings.matchInfo.bestOf = this.getBestOf();
		this.messageHandler.sendMessage('GameSettings', this.gameSettings);
	}

	getGameMode(): GameStartMode {
		return this.gameSettings?.matchInfo.mode ?? "local";
	}

	getGameStats(): GameStats | undefined {
		return this.gameStats;
	}

	setGameStats(gameStats: GameStats | null) {
		if (!gameStats) return;
		this.gameStats = gameStats;
		this.messageHandler.sendMessage('PostGameStats', this.gameStats);
	}

	getMatchStats(): MatchStats | undefined {
		return this.matchStats;
	}

	/** undefined = no game of this set is over yet. */
	setMatchStats(matchStats: MatchStats | undefined) {
		this.matchStats = matchStats;
		this.messageHandler.sendMessage('CurrentMatch', matchStats ?? ({} as MatchStats));
	}

	setBestOf(bestOf: BestOf | undefined) {
		if (isNil(bestOf) || bestOf === this.bestOf) return;
		this.bestOf = bestOf;
		const prev = this.gameSettings?.matchInfo;
		this.gameSettings = {
			...(this.gameSettings ?? {} as GameStartTypeExtended),
			matchInfo: {
				matchId: prev?.matchId ?? null,
				gameNumber: prev?.gameNumber ?? null,
				tiebreakerNumber: prev?.tiebreakerNumber ?? null,
				mode: prev?.mode ?? 'local',
				bestOf: this.getBestOf(),
			},
		} as GameStartTypeExtended;
		this.messageHandler.sendMessage('GameSettings', this.gameSettings);
	}

	/** Ranked is always best of 3, also while a longer set of the host waits. */
	getBestOf(mode = this.gameSettings?.matchInfo?.mode): BestOf {
		return mode === 'ranked' ? BestOf.BestOf3 : this.bestOf;
	}

	initListeners() {
		this.clientEmitter.on('LiveStatsSceneChange', (value: LiveStatsScene | undefined) => {
			if (!value) return;
			this.setStatsScene(value);
		});
	}
}
