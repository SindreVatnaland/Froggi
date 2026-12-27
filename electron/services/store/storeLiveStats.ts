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
import type { Minigame, MinigameMatch } from '../../../frontend/src/lib/models/types/minigame';
import { roundNumber } from '../../../frontend/src/lib/utils/minigame';
import { isNil, mergeWith } from 'lodash';
import { TypedEmitter } from '../../../frontend/src/lib/utils/customEventEmitter';
import { FightStatsTracker } from '../../../frontend/src/lib/utils/fightStats';
import { hasGameBombRain } from '../../../frontend/src/lib/utils/gamePredicates';
import { Recording } from '../../../frontend/src/lib/utils/viewer/recording';
import { slimSettings } from '../../../frontend/src/lib/utils/viewer/slimFrames';
import { promisify } from 'util';
import { gzip } from 'zlib';

type StageEvent = { platform?: number | null; height?: number | null };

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
	private minigame: Minigame | null = null;
	/** The first game of Melee in the match against a friend: for flows its set begins there. */
	private matchStart: string | undefined;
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

	/** The game that is played, or the last one, and where Fountain of Dreams has its platforms in it. */
	private recording = new Recording();
	private platforms = new Map<number, StageEvent>();

	/** Every frame, also those that are never sent because the next one is there already: the last few again, corrected (online), and
	 *  the whole game so far when Froggi is opened in the middle of it. */
	record(frame: FrameEntryType): FrameEntryType {
		if (!this.recording.isNext(frame)) {
			this.recording = new Recording();
			this.platforms.clear();
		}
		// Slippi says where a platform is only when it moves. Whoever comes later, or goes back, has to know it too.
		for (const event of (frame.stageEvents ?? []) as StageEvent[]) if (event.platform != null) this.platforms.set(event.platform, event);
		if (this.platforms.size) frame.stageEvents = [...this.platforms.values()] as FrameEntryType['stageEvents'];
		this.recording.add(frame);
		return frame;
	}

	private packing: Promise<Buffer> | undefined;
	private packedAt = -1000;

	/** The game up to now, packed. Once a second at most, the same for everybody, and never older than the question: then nothing is
	 *  missing between it and the first frame that somebody was sent. */
	gameSoFar(): Promise<Buffer> {
		return (this.packing ??= new Promise((resolve) => setTimeout(resolve, Math.max(0, this.packedAt + 1000 - performance.now()))).then(() => {
			this.packing = undefined;
			this.packedAt = performance.now();
			return promisify(gzip)(this.recording.text({ id: this.gameSettings?.gameStartId, ...slimSettings(this.gameSettings ?? {}) }));
		}));
	}

	startFightStats(settings: GameStartType, newSet: boolean) {
		this.fightStats.startGame(settings.players, !!settings.isTeams, newSet);
		this.messageHandler.sendMessage('LiveFightStats', this.fightStats.snapshot());
	}

	sendFightStats() {
		this.messageHandler.sendMessage('LiveFightStats', this.fightStats.snapshot());
	}

	trackFightStats(frameEntry: FrameEntryType) {
		if (hasGameBombRain({ settings: this.gameSettings })) return;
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
		const prevSettings = this.getGameSettings(), before = prevSettings?.gameStartId;
		// Lists (players) are replaced: a doubles game before this one must not leave its players 3 and 4 behind.
		this.gameSettings = mergeWith(prevSettings, settings, (_prev, next) => (Array.isArray(next) ? next : undefined));
		if (this.gameSettings.matchInfo) this.gameSettings.matchInfo.bestOf = this.getBestOf();
		if (this.getMatch() && this.gameSettings.gameStartId !== before) this.matchStart ??= this.gameSettings.gameStartId;
		this.messageHandler.sendMessage('GameSettings', this.getShownSettings());
	}

	private settingsWith(bestOf: BestOf): GameStartTypeExtended {
		const prev = this.gameSettings?.matchInfo;
		return {
			...(this.gameSettings ?? {} as GameStartTypeExtended),
			matchInfo: {
				matchId: prev?.matchId ?? null,
				gameNumber: prev?.gameNumber ?? null,
				tiebreakerNumber: prev?.tiebreakerNumber ?? null,
				mode: prev?.mode ?? 'local',
				bestOf,
			},
		} as GameStartTypeExtended;
	}

	// ── Bingo and Iron Man ──────────────────────────────────────────────────────────────────────
	// A match against a friend stands where a set stands, for everybody who shows or reads the set's score: overlays, win
	// chances, flows, webhooks. What is stored and what counts for a real set never sees it.

	getMinigame(): Minigame | null {
		return this.minigame;
	}

	/** The match against a friend that is on stream. */
	getMatch(): MinigameMatch | null {
		return this.minigame?.onStream ? this.minigame.match : null;
	}

	/** Through storeGames.showMinigame: the score belongs to it. */
	setMinigame(minigame: Minigame | null) {
		const before = this.getMatch();
		this.minigame = minigame;
		const match = this.getMatch();
		if (match?.id !== before?.id) this.matchStart = undefined;
		this.messageHandler.sendMessage('Minigame', minigame);
		if (match && match.id !== before?.id && this.liveStatsScene === LiveStatsScene.StrikePhase) this.setStatsScene(LiveStatsScene.Menu); // of a set on the Dashboard, which waits now
		if (match?.id !== before?.id || (match && before && roundNumber(match) !== roundNumber(before))) this.messageHandler.sendMessage('GameSettings', this.getShownSettings() ?? this.settingsWith(this.getBestOf()));
	}

	/** The running game's settings, as they are shown: in a match with its length and its round. */
	getShownSettings(): GameStartTypeExtended | undefined {
		const match = this.getMatch();
		if (!match) return this.gameSettings;
		return { ...this.settingsWith(match.bestOf as BestOf), gameInSet: roundNumber(match), isNewSet: !!this.matchStart && this.matchStart === this.gameSettings?.gameStartId };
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
		this.gameSettings = this.settingsWith(this.getBestOf());
		this.messageHandler.sendMessage('GameSettings', this.getShownSettings());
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
