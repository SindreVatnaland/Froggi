import { delay, inject, singleton } from 'tsyringe';
import { ElectronSettingsStore } from './store/storeSettings';
import type { ElectronLog } from 'electron-log';
import type { App } from 'electron';
import { GameEndMethod } from '@slippi/slippi-js';
import type { FrameEntryType, GameStartType, PostFrameUpdateType } from '../../frontend/src/lib/models/types/slippiTypes';
import type { StatsType } from '../../frontend/src/lib/models/types/slippiTypes';
import { TypedEmitter, type MessageEvents } from '../../frontend/src/lib/utils/customEventEmitter';
import { completeLines, controlledLines, getWinState, isExclusive, isMine, isTheirs } from '../../frontend/src/lib/utils/bingoWinCondition';
import { findLocalPlayer, getDuelWinner } from '../../frontend/src/lib/utils/gamePredicates';
import { scopedLog } from '../utils/logger';
import { PeerLink } from '../utils/peerLink';
import { NotificationType } from '../../frontend/src/lib/models/enum';
import { MessageHandler } from './messageHandler';
import type {
	BingoBoard,
	BingoSession,
	BingoLobbyPayload,
	BingoSettings,
	BingoLeaderboardEntry,
	BingoTile,
	BingoChallengeId,
	BingoVoteState,
	BingoVoteActionType,
} from '../../frontend/src/lib/models/types/bingo';
import type { CurrentPlayer, GameStartTypeExtended, GameStats } from '../../frontend/src/lib/models/types/slippiData';
import { getMoveCategory } from '../../frontend/src/lib/models/constants/moveCategories';
import { CHALLENGE_DEFINITIONS } from '../../frontend/src/lib/models/constants/bingoChallenges';
import { generateReplacementTile } from '../../frontend/src/lib/utils/bingoGenerator';
import { TwitchChatService } from './twitchChatService';
import { DirectService } from './directService';

interface SessionSnapshot {
	sessionKillsByMove: Map<string, number>;
	sessionWallTechs: number;
	sessionStarKOs: number;
	sessionScreenKOs: number;
	sessionSpikeKills: number;
	sessionSpikeMoveCategories: Set<string>;
	sessionBlastZoneKills: Map<string, number>;
	sessionStocksUnderPercent: number;
	sessionZeroDeaths: number;
	sessionFourStocks: number;
	sessionLCancelGames: number;
	sessionTotalWins: number;
	sessionBestSpikeGame: number;
	winStreak: number;
	characterWins: Map<number, number>;
	sessionFeats: Set<BingoChallengeId>;
	sessionTurnipHeld: boolean;
	sessionEggLays: number;
	progress: Map<string, number>;
}

interface ZeroDeathAttempt {
	opponentIndex: number;
	startFrame: number;
	damageTaken: number;
}

interface BingoPeerMessage {
	type:
		| 'BingoJoin' // guest → host
		| 'BingoWelcome' // host → guest: the lobby
		| 'BingoSettingsUpdate' // host → guest
		| 'BingoStart' // host → guest: a new game, or back into the one being played
		| 'BingoTiles' // guest → host: the tiles I have done
		| 'BingoSync' // host → guest: who has what, as the guest sees it
		| 'BingoShow' // host → guest: the chat votes and what they do on the board
		| 'BingoStop' // host → guest
		| 'OpponentFrame'; // both ways: watch each other
	version?: string;
	playerName?: string;
	twitchUsername?: string;
	settings?: BingoSettings;
	board?: BingoBoard;
	/** How long the game has been going, in ms: the two clocks may differ. */
	elapsed?: number;
	done?: string[];
	topic?: string;
	payload?: unknown;
	/** Watch-opponent: slimmed live game state streamed to the peer. */
	opponent?: { settings: unknown; frame: unknown; score: number[] };
}

/** What a host may show in the guest's window. */
const SHOWN = ['BingoVoteState', 'BingoVoteActionExecuted', 'BingoTilesRolling', 'BingoTilesSwapped', 'BingoTilesShuffled'] as const;
type Shown = (typeof SHOWN)[number];

/** A board from the other Froggi: checked, because it comes from outside. */
const isBoard = (board: BingoBoard | undefined): board is BingoBoard =>
	[3, 4, 5].includes(board?.size as number) && Array.isArray(board!.tiles) && board!.tiles.length === board!.size ** 2
	&& board!.tiles.every((tile) => typeof tile?.instanceId === 'string' && CHALLENGE_DEFINITIONS.some(({ id }) => id === tile.challengeId)
		&& typeof tile.params === 'object' && !!tile.params && Number.isFinite(tile.target));

/** The rules from the other Froggi: everything that is read from them later is there. */
const isSettings = (settings: BingoSettings | undefined): settings is BingoSettings =>
	[3, 4, 5].includes(settings?.boardSize as number) && [1, 2, 3, 4, 5, 'full', 'lockout', 'rowcontrol'].includes(settings!.winCondition)
	&& ['easy', 'medium', 'hard'].includes(settings!.difficulty) && !!settings!.lines && !!settings!.timer;

/** The board as the friend sees it. */
const flipped = (board: BingoBoard): BingoBoard => ({
	...board,
	tiles: board.tiles.map((tile) => ({ ...tile, completedBy: tile.completedBy === 'local' ? 'opponent' : tile.completedBy === 'opponent' ? 'local' : tile.completedBy })),
});

/** Chat may reroll a tile during a game: then it is another challenge in the same place. */
const tileKey = (tile: BingoTile) => `${tile.instanceId}:${tile.challengeId}`;

type ShieldPart = 'start' | 'held' | 'drop' | 'hit';
const SHIELD_PARTS: Record<number, ShieldPart> = { 178: 'start', 182: 'start', 179: 'held', 180: 'drop', 181: 'hit' };
const YOSHI_SHIELD_PARTS: Record<number, ShieldPart> = { 341: 'start', 342: 'held', 343: 'drop', 344: 'hit' };
/** A trigger still down after an L-cancel, tech or roll raises the shield on its own: this many held frames are forgiven. */
const LEFTOVER_SHIELD_FRAMES = 10;

/** From the ground, in the air (Kirby and Jigglypuff have states of their own) or from the ledge. A jump squat alone is
 *  none (up smash and grab cancel it), but an air dodge, an aerial or a special in the air right out of it is. Not an
 *  up B: up can start the jump squat by accident. `jumpsRemaining` does not tell: it also goes down after an up B, a
 *  hit or a fall. */
const isJump = (char: number, { actionStateId, isAirborne }: PostFrameUpdateType, before: number, stickY: number) => {
	const state = actionStateId ?? -1;
	return (state >= 25 && state <= 28) || (state >= 260 && state <= 263)
		|| ((char === 4 || char === 15) && state >= 341 && state <= 345)
		|| (before === 24 && (state === 236 || (state >= 65 && state <= 69) || (state >= 341 && !!isAirborne && stickY < 0.5)));
};

@singleton()
export class BingoService {
	private session: BingoSession | null = null;
	private lobby: BingoLobbyPayload | null = null;
	private localPlayerIndex: number | null = null;
	private opponentPlayerIndex: number | null = null;
	/** From Slippi. Without one I'm Player 1 here, and Player 2 at my friend's. */
	private localPlayerName?: string;
	private opponentTwitchUsername: string | null = null;

	// Watch-opponent: latest local game settings/score + a throttle for streaming frames.
	private latestGameSettings: GameStartType | null = null;
	private latestGameScore: number[] = [0, 0];
	/** Ports, Player 1 first. */
	private shownPorts: number[] = [];
	private lastOpponentStreamAt = 0;

	private link: PeerLink<BingoPeerMessage>;
	/** The tiles the friend has done, as their Froggi says. */
	private theirTiles: Set<string> = new Set();

	// Per-game state (reset on GameSettings)
	private effectiveLocalIndex: number | null = null;
	private currentGameLocalCharId: number = -1;
	private zerodeathAttempt: ZeroDeathAttempt | null = null;
	private gameSpikesThisGame: number = 0;
	private gameKillMoveCategories: Set<string> = new Set();
	private gameBlastZoneKills: Map<string, number> = new Map();
	private gameDurationFrames: number = 0;
	private prevFramePercents: Map<number, number> = new Map();
	private prevFrameStocks: Map<number, number> = new Map();
	private gameStartId: string | undefined;
	private myDamageTakenThisGame: number = 0;
	/** I saw this game from the start: only then a win "without" something counts. */
	private sawStart: boolean = false;
	private didThisGame: Set<'shield' | 'grab' | 'jump' | 'aerial' | 'other hit'> = new Set();
	private prevMyState: number = -1;
	/** The last hit on the opponent launched them down: a spike or a meteor. */
	private spiked = false;
	/** The trigger is down since I was in the air or in a dodge: not pressed to shield. */
	private leftoverTrigger: boolean = false;
	private shieldHeldFrames: number = 0;
	private usedSmashThisGame: boolean = false;
	private prevMyLastAttack: number = 0;
	private gameKillsPerMove: Map<string, number> = new Map();

	// Session accumulators (persist across games)
	private sessionKillsByMove: Map<string, number> = new Map();
	private sessionWallTechs: number = 0;
	private sessionStarKOs: number = 0;
	private sessionScreenKOs: number = 0;
	private sessionSpikeKills: number = 0;
	private sessionSpikeMoveCategories: Set<string> = new Set();
	private sessionBlastZoneKills: Map<string, number> = new Map();
	private sessionStocksUnderPercent: number = 0;
	private sessionZeroDeaths: number = 0;
	private sessionFourStocks: number = 0;
	private sessionLCancelGames: number = 0;
	private sessionTotalWins: number = 0;
	private sessionBestSpikeGame: number = 0;
	/** Challenges done with one stock: the move and the character decide. */
	private sessionFeats: Set<BingoChallengeId> = new Set();
	private sessionTurnipHeld: boolean = false;
	private currentTurnipHeldFrames: number = 0;
	private sessionEggLays: number = 0;
	private winStreak: number = 0;
	private characterWins: Map<number, number> = new Map();
	private sessionSnapshot: SessionSnapshot | null = null;

	// Vote state
	private voteStates: Map<'host' | 'guest', BingoVoteState> = new Map();
	private voteTimers: Map<'host' | 'guest', ReturnType<typeof setTimeout>> = new Map();
	private voteScheduleTimer: ReturnType<typeof setTimeout> | null = null;
	private chatVotesByRole: Map<'host' | 'guest', Map<string, BingoVoteActionType>> = new Map([['host', new Map()], ['guest', new Map()]]);
	private pendingActions: Array<{ action: BingoVoteActionType; description: string; channelName: string; role: 'host' | 'guest' }> = [];
	private actionQueueRunning = false;
	private actionQueueTimers: ReturnType<typeof setTimeout>[] = [];
	private guestVoteDelayTimer: ReturnType<typeof setTimeout> | null = null;
	private frozenTimers: Map<string, ReturnType<typeof setTimeout>> = new Map();

	constructor(
		@inject('ElectronLog') private log: ElectronLog,
		@inject('App') private app: App,
		@inject('LocalEmitter') private localEmitter: TypedEmitter,
		@inject('ClientEmitter') private clientEmitter: TypedEmitter,
		@inject(delay(() => MessageHandler)) private messageHandler: MessageHandler,
		@inject(delay(() => ElectronSettingsStore)) private settingsStore: ElectronSettingsStore,
		@inject(delay(() => TwitchChatService)) private twitchChatService: TwitchChatService,
		@inject(delay(() => DirectService)) private direct: DirectService,
	) {
		this.log = scopedLog(this.log, 'Bingo');
		this.log.info('Initializing Bingo Service');
		this.link = new PeerLink(this.log, this.app.getVersion(), {
			fromGuest: (message) => this.onGuestMessage(message),
			fromHost: (message) => this.onHostMessage(message),
			gone: () => this.onPeerGone(),
			failed: (reason) => this.notify(reason),
		});
		this.link.host(this.messageHandler.bingoPeerWss, () => this.lobby !== null || this.session?.role === 'host');
		this.initEventListeners();
	}

	// ── A friend ──────────────────────────────────────────────────────────────

	private get introduction() {
		return { version: this.app.getVersion(), playerName: this.localPlayerName, twitchUsername: this.settingsStore.getTwitchUsername() || undefined };
	}

	/** Host: from the friend who joined. */
	private onGuestMessage(message: BingoPeerMessage) {
		switch (message.type) {
			case 'BingoJoin': {
				const opponentName = message.playerName ?? 'Player 2';
				this.opponentTwitchUsername = message.twitchUsername ?? null;
				if (this.lobby) {
					this.lobby = { ...this.lobby, opponentConnected: true, opponentName, opponentTwitchUsername: message.twitchUsername };
					this.sendLobby();
					this.sendWelcome();
				} else if (this.session) {
					Object.assign(this.session, { opponentConnected: true, opponentName });
					this.sendBingoState();
					this.sendGame();
				}
				this.log.info('A friend joined');
				break;
			}
			case 'BingoTiles':
				if (this.session?.role !== 'host' || !Array.isArray(message.done)) return;
				if (!this.session.winState?.hasWon) {
					this.theirTiles = new Set(message.done);
					this.updateOwners();
				}
				this.syncPeer(); // also when nothing changed: the host's board counts
				break;
			case 'OpponentFrame':
				this.showOpponent(message);
				break;
		}
	}

	/** Guest: from the host. */
	private onHostMessage(message: BingoPeerMessage) {
		switch (message.type) {
			case 'BingoWelcome':
				this.opponentTwitchUsername = message.twitchUsername ?? null;
				this.endGame();
				this.openLobby('guest', {
					opponentConnected: true, opponentName: message.playerName ?? 'Player 2', opponentTwitchUsername: message.twitchUsername,
					settings: isSettings(message.settings) ? message.settings : undefined,
				});
				break;
			case 'BingoSettingsUpdate':
				if (!this.lobby || !isSettings(message.settings)) return;
				this.lobby = { ...this.lobby, settings: message.settings };
				this.sendLobby();
				break;
			case 'BingoStart': {
				const { board, settings } = message;
				if (!isBoard(board) || !isSettings(settings)) return;
				if (this.session?.board.id === board.id) {
					// Back after a lost connection: the game goes on.
					this.session.opponentConnected = true;
					this.onHostBoard(board);
					this.syncPeer();
					return;
				}
				// Into a game that runs already (Froggi was closed, or somebody left): the tiles that are mine stay mine.
				const tiles = board.tiles.map((tile) => ({ ...tile, progress: isMine(tile) ? tile.target : 0 }));
				this.startSession({
					board: { ...board, tiles }, settings, startedAt: Date.now() - (Number(message.elapsed) || 0), localPlayerIndex: this.localPlayerIndex, role: 'guest',
					opponentConnected: true, localName: this.localPlayerName ?? 'Player 1', opponentName: message.playerName ?? 'Player 2',
				});
				this.theirTiles = new Set(tiles.filter(isTheirs).map((tile) => tile.instanceId));
				break;
			}
			case 'BingoSync':
				if (isBoard(message.board)) this.onHostBoard(message.board);
				break;
			case 'BingoShow':
				if (this.session && SHOWN.includes(message.topic as Shown)) this.messageHandler.sendMessage(message.topic as Shown, message.payload as never);
				break;
			case 'BingoStop':
				this.stopSession();
				break;
			case 'OpponentFrame':
				this.showOpponent(message);
				break;
		}
	}

	private showOpponent({ opponent }: BingoPeerMessage) {
		if (opponent) this.messageHandler.sendMessage('OpponentGameState', opponent as Parameters<MessageEvents['OpponentGameState']>[0]);
	}

	private onPeerGone() {
		this.log.info('The friend is gone');
		if (this.session) {
			this.session.opponentConnected = false;
			this.sendBingoState();
		} else if (this.lobby) {
			this.lobby = this.lobby.role === 'host' ? { ...this.lobby, opponentConnected: false, opponentName: null, opponentTwitchUsername: undefined } : null;
			this.sendLobby();
		}
	}

	private openLobby(role: 'host' | 'guest', lobby: Partial<BingoLobbyPayload> = {}) {
		this.lobby = { opponentConnected: false, opponentName: null, ...lobby, role, localName: this.localPlayerName ?? 'Player 1', localTwitchUsername: this.settingsStore.getTwitchUsername() || undefined };
		if (role === 'host') this.direct.game = 'bingo';
		this.sendLobby();
	}

	private sendLobby() {
		this.messageHandler.sendMessage('BingoLobbyState', this.lobby && { ...this.lobby });
	}

	private sendWelcome() {
		this.link.send({ type: 'BingoWelcome', ...this.introduction, settings: this.lobby?.settings });
	}

	private sendGame() {
		if (this.session?.role === 'host') this.link.send({ type: 'BingoStart', ...this.introduction, board: flipped(this.session.board), settings: this.session.settings, elapsed: Date.now() - this.session.startedAt });
	}

	/** The guest says what they have done, the host answers with who has what. */
	private syncPeer() {
		if (this.session?.role === 'host') this.link.send({ type: 'BingoSync', board: flipped(this.session.board) });
		if (this.session?.role === 'guest') this.link.send({ type: 'BingoTiles', done: this.session.board.tiles.filter((tile) => tile.progress >= tile.target).map((tile) => tile.instanceId) });
	}

	/** Guest: the host's board decides who has what and where it lies. My progress is my own. */
	private onHostBoard(board: BingoBoard) {
		if (this.session?.role !== 'guest') return;
		const before = new Map(this.session.board.tiles.map((tile) => [tileKey(tile), tile]));
		const tiles = board.tiles.map((tile) => ({ ...tile, progress: before.get(tileKey(tile))?.progress ?? 0 }));
		this.session.board = { ...board, tiles };
		this.theirTiles = new Set(tiles.filter(isTheirs).map((tile) => tile.instanceId));
		this.sendChallengeUpdates(tiles.filter((tile) => tile.completedBy !== before.get(tileKey(tile))?.completedBy));
	}

	/** Whose a tile is: mine when my progress is there, theirs when their Froggi says so. In Lockout and Row Control the first one keeps it. */
	private setOwner(tile: BingoTile) {
		const mine = tile.progress >= tile.target, theirs = this.theirTiles.has(tile.instanceId);
		if (!mine || !theirs) tile.completedBy = mine ? 'local' : theirs ? 'opponent' : null;
		else if (!isExclusive(this.session!.settings.winCondition)) tile.completedBy = 'both';
		else tile.completedBy ??= 'local';
		tile.completed = tile.completedBy !== null;
	}

	/** After a change of progress or of the friend's tiles: whose is what now? */
	private updateOwners(changed: Set<BingoTile> = new Set(), reverted = false) {
		for (const tile of this.session!.board.tiles) {
			const before = tile.completedBy;
			this.setOwner(tile);
			if (tile.completedBy !== before) changed.add(tile);
		}
		if (changed.size) this.sendChallengeUpdates([...changed], reverted);
	}

	private initEventListeners() {
		this.localEmitter.on('CurrentPlayer', (player: CurrentPlayer | undefined) => {
			this.localPlayerIndex = player?.playerIndex ?? null;
			if (player?.displayName) this.localPlayerName = player.displayName;
		});

		this.localEmitter.on('GameScore', (score: number[] | undefined) => {
			if (score) this.latestGameScore = score;
		});

		this.localEmitter.on('CurrentPlayers', (players) => (this.shownPorts = (players ?? []).map((player) => player.playerIndex)));

		this.localEmitter.on('GameSettings', (settings: GameStartTypeExtended | undefined) => {
			this.latestGameSettings = settings ?? null;
			// Sent again during and after a game (best of, who is who): only a new game starts the counting over.
			if (settings?.gameStartId && settings.gameStartId === this.gameStartId) return;
			this.gameStartId = settings?.gameStartId;
			this.sessionSnapshot = this.takeSessionSnapshot();
			this.resetGameState();
			const players = (settings?.players ?? []).filter(Boolean);
			if (players.length !== 2) return; // one on one only
			const me = findLocalPlayer(players, this.settingsStore.getCurrentPlayerConnectCode(), this.localPlayerIndex)!;
			this.effectiveLocalIndex = me.playerIndex;
			this.opponentPlayerIndex = players.find((player) => player !== me)!.playerIndex;
			this.currentGameLocalCharId = me.characterId === 19 ? 18 : (me.characterId ?? -1);
		});

		this.localEmitter.on('GameFrame', (frame: FrameEntryType | undefined | null) => {
			// Stream a slimmed copy to the peer so they can watch — even from the lobby
			// (before a bingo session). Independent of the bingo board processing below.
			if (frame?.players) this.streamFrameToPeer(frame);
			if (!this.session || !frame?.players) return;
			this.processGameFrame(frame);
		});

		this.localEmitter.on('PostGameStats', (game: GameStats | undefined) => {
			if (!this.session || !game) return;
			this.processGameEnd(game);
		});

		// User-initiated events come via clientEmitter
		this.clientEmitter.on('BingoStartLobby', () => {
			this.link.close();
			this.opponentTwitchUsername = null;
			this.endGame();
			this.openLobby('host');
		});

		this.clientEmitter.on('BingoEndToLobby', () => {
			if (this.session?.role !== 'host') return;
			const { opponentName, settings } = this.session;
			this.endGame();
			this.openLobby('host', this.link.open ? { opponentConnected: true, opponentName, opponentTwitchUsername: this.opponentTwitchUsername ?? undefined, settings } : { settings });
			this.sendWelcome();
		});

		this.clientEmitter.on('BingoUpdateLobbySettings', (settings: BingoSettings) => {
			if (this.lobby?.role !== 'host') return;
			this.lobby = { ...this.lobby, settings, localTwitchUsername: this.settingsStore.getTwitchUsername() || undefined };
			this.sendLobby();
			this.link.send({ type: 'BingoSettingsUpdate', settings });
		});

		for (const start of ['StartBingo', 'BingoRestart'] as const) this.clientEmitter.on(start, (session: BingoSession) => {
			if (session.role === 'guest') return; // the host starts
			session.opponentName = this.lobby?.opponentName ?? this.session?.opponentName ?? null;
			this.startSession(session);
			this.sendGame();
		});

		this.clientEmitter.on('StopBingo', () => this.stopSession());

		this.clientEmitter.on('BingoPeerConnect', (hostUrl: string) => {
			if (this.session && this.session.role !== 'guest') this.endGame();
			this.link.connect(() => this.direct.socketTo('bingo', hostUrl), { type: 'BingoJoin', ...this.introduction });
		});

		this.clientEmitter.on('BingoDevSimulate', (instanceId: string, player: 'local' | 'opponent') => {
			const tile = this.session?.board.tiles.find((b) => b.instanceId === instanceId);
			if (!tile) return;
			if (player === 'opponent') this.theirTiles.add(instanceId);
			else if (!this.isFrozenForMe(tile)) tile.progress = tile.target;
			this.updateOwners();
			this.syncPeer();
		});

		this.clientEmitter.on('BingoDevSimulateOpponent', () => {
			if (!this.lobby) return;
			this.lobby.opponentConnected = true;
			this.lobby.opponentName = 'Dev Opponent';
			this.opponentTwitchUsername = 'devopponent';
			this.lobby.opponentTwitchUsername = 'devopponent';
			this.messageHandler.sendMessage('BingoLobbyState', { ...this.lobby });
		});

		this.clientEmitter.on('BingoDevStartVote', () => {
			if (!this.session) return;
			this.stopVote();
			this.startVote();
		});

		this.clientEmitter.on('BingoDevResolveVote', (action: BingoVoteActionType) => {
			if (!this.session) return;
			const ACTION_LABELS: Record<string, string> = {
				randomize_opponent_tile: 'Reroll tiles',
				freeze_tile: 'Freeze tiles',
				swap_tiles: 'Swap tiles',
				shuffle_untouched: 'Shuffle tiles',
			};
			const role: 'host' | 'guest' = this.voteStates.has('host') ? 'host' : 'guest';
			const state = this.voteStates.get(role);
			const optionDesc = state?.options.find(o => o.id === action)?.description ?? ACTION_LABELS[action] ?? action;
			const channelName = role === 'host' ? (this.session.settings.twitchChannel || 'Dev') : (this.opponentTwitchUsername || 'Dev');
			const timer = this.voteTimers.get(role);
			if (timer) { clearTimeout(timer); this.voteTimers.delete(role); }
			this.voteStates.delete(role);
			this.chatVotesByRole.get(role)?.clear();
			this.sendVoteStates({ role, state: null });
			this.pendingActions.push({ action, description: optionDesc, channelName, role });
			this.processActionQueue();
		});

		this.clientEmitter.on('GetBingoLeaderboard', () => {
			this.emitLeaderboard();
		});

		this.localEmitter.on('TwitchChatMessage', (data: { username: string; text: string; channel: string }) => {
			this.handleChatVote(data);
		});
	}

	private saveSoloRecord({ board, settings, startedAt, endedAt }: BingoSession) {
		const key = `${board.size}_${settings.winCondition}_${settings.difficulty}`;
		const entry: BingoLeaderboardEntry = {
			timeSeconds: Math.floor((endedAt! - startedAt) / 1000),
			completedAt: endedAt!,
			version: this.app.getVersion(),
		};
		const all = this.settingsStore.getBingoLeaderboard();
		const existing = all[key] ?? [];
		const updated = [...existing, entry]
			.sort((a, b) => a.timeSeconds - b.timeSeconds)
			.slice(0, 10);
		all[key] = updated;
		this.settingsStore.setBingoLeaderboard(all);
		this.emitLeaderboard();
	}

	private emitLeaderboard() {
		this.messageHandler.sendMessage('BingoLeaderboard', {
			currentVersion: this.app.getVersion(),
			records: this.settingsStore.getBingoLeaderboard(),
		});
	}

	private notify(text: string) {
		this.messageHandler.sendMessage('Notification', text, NotificationType.Warning, 5000);
	}

	/** Tells the window, the webhooks and the flows which tiles changed. */
	private sendChallengeUpdates(changed: BingoTile[], reverted = false) {
		if (!this.session) return;
		const { tiles } = this.session.board;
		const latest = changed.find((tile) => tile.completed) ?? changed.at(-1);
		if (latest) this.messageHandler.sendMessage('BingoChallengeUpdates', {
			updates: changed.map(({ instanceId, progress, completed, completedBy }) => ({ instanceId, progress, completed, completedBy: completedBy ?? undefined })),
			reverted,
			webhookData: {
				totalCheckedLocal: tiles.filter(isMine).length,
				totalCheckedOpponent: tiles.filter(isTheirs).length,
				latestUpdate: { instanceId: latest.instanceId, label: latest.label, completedBy: latest.completedBy, reverted },
			},
		});
		this.sendBingoState();
	}

	/** Chat froze this tile for me. Alone, the chat plays against you. */
	private isFrozenForMe(tile: BingoTile): boolean {
		return !!tile.frozen && (this.session!.role === 'solo' || (this.session!.role === 'guest') === !!tile.frozenForOpponent);
	}

	// ── Game tracking ─────────────────────────────────────────────────────────

	private resetGameState() {
		this.effectiveLocalIndex = null;
		this.opponentPlayerIndex = null;
		this.currentGameLocalCharId = -1;
		this.zerodeathAttempt = null;
		this.gameSpikesThisGame = 0;
		this.gameKillMoveCategories = new Set();
		this.gameBlastZoneKills = new Map();
		this.gameDurationFrames = 0;
		this.prevFramePercents = new Map();
		this.prevFrameStocks = new Map();
		this.myDamageTakenThisGame = 0;
		this.sawStart = false;
		this.didThisGame = new Set();
		this.prevMyState = -1;
		this.spiked = false;
		this.leftoverTrigger = false;
		this.shieldHeldFrames = 0;
		this.usedSmashThisGame = false;
		this.prevMyLastAttack = 0;
		this.gameKillsPerMove = new Map();
		this.currentTurnipHeldFrames = 0;
	}

	private static readonly DEATH_DIRECTION_MAP: Record<number, string> = {
		0: 'down', 1: 'left', 2: 'right',
		3: 'up', 4: 'star', 5: 'star',
		6: 'screen_ko', 7: 'screen_ko', 8: 'screen_ko', 9: 'screen_ko', 10: 'screen_ko',
	};

	// ── Watch-opponent: stream a slimmed live game state to the peer ──────────────

	/** Throttled (~30fps) stream of this player's game to the peer for live viewing. */
	private streamFrameToPeer(frame: FrameEntryType) {
		if (!this.link.open) return;
		const now = Date.now();
		if (now - this.lastOpponentStreamAt < 33) return;
		this.lastOpponentStreamAt = now;
		this.link.send({
			type: 'OpponentFrame',
			opponent: { settings: this.slimSettings(this.latestGameSettings), frame: this.slimFrame(frame), score: this.latestGameScore },
		});
	}

	/** Keep only the settings fields the live viewer needs. Player 1 first: the score beside it is by side, not by port. */
	private slimSettings(s: GameStartType | null) {
		if (!s) return null;
		return {
			stageId: s.stageId,
			isTeams: s.isTeams ?? false,
			startingTimerSeconds: s.startingTimerSeconds ?? 480,
			players: (s.players ?? []).filter(Boolean).sort((a, b) => this.shownPorts.indexOf(a.playerIndex) - this.shownPorts.indexOf(b.playerIndex)).map((p) => ({
				playerIndex: p.playerIndex, characterId: p.characterId, teamId: p.teamId ?? null,
			})),
		};
	}

	/** Strip the frame down to just what GameStateRender + LiveHud read, rounding floats. */
	private slimFrame(frame: FrameEntryType) {
		const r = (n: number | null | undefined) => (n == null ? n : Math.round(n * 100) / 100);
		const players: Record<number, unknown> = {};
		for (const [idx, p] of Object.entries(frame.players)) {
			const post = p?.post;
			if (!post) continue;
			const pre = p?.pre;
			players[Number(idx)] = {
				post: {
					playerIndex: post.playerIndex, internalCharacterId: post.internalCharacterId,
					actionStateId: post.actionStateId, actionStateCounter: r(post.actionStateCounter),
					positionX: r(post.positionX), positionY: r(post.positionY), facingDirection: post.facingDirection,
					shieldSize: r(post.shieldSize), lCancelStatus: post.lCancelStatus,
					hurtboxCollisionState: post.hurtboxCollisionState, percent: r(post.percent),
					stocksRemaining: post.stocksRemaining,
				},
				pre: pre ? { joystickX: r(pre.joystickX), joystickY: r(pre.joystickY), trigger: r(pre.trigger) } : undefined,
			};
		}
		const items = (frame.items ?? []).map((it) => ({
			typeId: it.typeId, state: it.state, facingDirection: it.facingDirection,
			velocityX: r(it.velocityX), velocityY: r(it.velocityY), positionX: r(it.positionX), positionY: r(it.positionY),
			missileType: it.missileType, turnipFace: it.turnipFace, chargePower: it.chargePower, owner: it.owner, spawnId: it.spawnId,
		}));
		const stageEvents = (frame.stageEvents ?? [])
			.map((e) => e as { platform?: number | null; height?: number | null })
			.filter((e) => e && e.platform != null && e.height != null)
			.map((e) => ({ platform: e.platform, height: r(e.height) }));
		return { frame: frame.frame, players, items, stageEvents };
	}

	/** The first frames never count: the game also puts them before rolls and dodges. */
	private trackShield(trigger: number, { actionStateId, isAirborne }: PostFrameUpdateType) {
		const state = actionStateId ?? -1;
		const part = SHIELD_PARTS[state] ?? (this.currentGameLocalCharId === 17 ? YOSHI_SHIELD_PARTS[state] : undefined);
		const dodging = state >= 233 && state <= 235;
		this.leftoverTrigger = (trigger > 0 && (!!isAirborne || dodging)) || (this.leftoverTrigger && (trigger > 0 || !!part));
		this.shieldHeldFrames = part ? this.shieldHeldFrames + Number(part === 'held') : 0;
		const onPurpose = this.leftoverTrigger ? this.shieldHeldFrames > LEFTOVER_SHIELD_FRAMES : part === 'held' || part === 'drop';
		if (part === 'hit' || onPurpose) this.didThisGame.add('shield');
	}

	private processGameFrame(frame: FrameEntryType) {
		const frameNum = frame.frame ?? 0;
		if (frameNum > 0) this.gameDurationFrames = frameNum;

		const myIdx = this.effectiveLocalIndex;
		const oppIdx = this.opponentPlayerIndex;
		if (myIdx == null || oppIdx == null) return;

		const myPost = frame.players[myIdx]?.post;
		const oppPost = frame.players[oppIdx]?.post;
		if (!myPost || !oppPost) return;

		const oppPercent = oppPost.percent ?? 0;
		const myPercent = myPost.percent ?? 0;
		const prevMyPercent = this.prevFramePercents.get(myIdx) ?? myPercent;
		const prevOppPercent = this.prevFramePercents.get(oppIdx) ?? oppPercent;

		const oppStocks = oppPost.stocksRemaining ?? 0;
		const prevOppStocks = this.prevFrameStocks.get(oppIdx) ?? oppStocks;
		const oppStockLost = oppStocks < prevOppStocks;
		// The game credits nobody when they fell on their own: that is no stock I took.
		const tookStock = oppStockLost && oppPost.lastHitBy === myIdx;

		// The launch speed is there on the frame of the hit.
		if (oppPercent > prevOppPercent) this.spiked = (oppPost.selfInducedSpeeds?.attackY ?? 0) < 0;

		if (tookStock) {
			const stateId = oppPost.actionStateId ?? -1;
			const direction = BingoService.DEATH_DIRECTION_MAP[stateId] ?? null;
			const lastStock = oppStocks === 0 && (myPost.stocksRemaining ?? 0) > 0; // both out at once is a tie
			if (prevOppPercent <= this.getStocksUnderPercentThreshold()) this.sessionStocksUnderPercent++;

			const moveId = myPost.lastAttackLanded ?? null;
			if (moveId != null) {
				const cat = getMoveCategory(moveId);
				this.sessionKillsByMove.set(cat, (this.sessionKillsByMove.get(cat) ?? 0) + 1);
				this.gameKillMoveCategories.add(cat);
				this.gameKillsPerMove.set(cat, (this.gameKillsPerMove.get(cat) ?? 0) + 1);
				if (direction === 'down') {
					this.sessionSpikeMoveCategories.add(cat);
				}
				const char = this.currentGameLocalCharId;
				if (cat === 'down_b' && char === 15) this.sessionFeats.add('rest_kill');
				if (cat === 'side_b' && char === 3) this.sessionFeats.add('gwm_judge_kill'); // any number, not only the 9
				const punch = cat !== 'neutral_b' ? null : char === 0 ? 'falcon_punch' : char === 25 ? 'warlock_punch' : null;
				if (punch) this.sessionFeats.add(`${punch}_kill`);
				if (punch && lastStock) this.sessionFeats.add(`finish_${punch}`);
			}
			if (direction === 'down' && lastStock && this.spiked) this.sessionFeats.add('finish_spike');

			this.handleOpponentStockLost(direction);
		}

		if (prevOppPercent === 0 && oppPercent > 0 && !this.zerodeathAttempt) {
			this.zerodeathAttempt = { opponentIndex: oppIdx, startFrame: frameNum, damageTaken: 0 };
		}

		const myDamageThisFrame = Math.max(0, myPercent - prevMyPercent);
		this.myDamageTakenThisGame += myDamageThisFrame;

		// All frames count: players can move before the clock starts (frame 0). The first ones can be missing, Froggi looks up the replay first.
		if (!this.prevFrameStocks.size) this.sawStart = frameNum < 60;
		const myState = myPost.actionStateId ?? -1;
		this.trackShield(frame.players[myIdx]?.pre?.trigger ?? 0, myPost);
		if (myState >= 212 && myState <= 222) this.didThisGame.add('grab');
		if (isJump(this.currentGameLocalCharId, myPost, this.prevMyState, frame.players[myIdx]?.pre?.joystickY ?? 0)) this.didThisGame.add('jump');
		if (myPost.lastAttackLanded) this.didThisGame.add(myPost.lastAttackLanded >= 13 && myPost.lastAttackLanded <= 17 ? 'aerial' : 'other hit');
		this.prevMyState = myState;

		// Per-game tracking for execution challenges
		if (frameNum > 0) {
			const myLastAttack = myPost.lastAttackLanded ?? 0;
			if (myLastAttack !== this.prevMyLastAttack && (myLastAttack === 10 || myLastAttack === 11 || myLastAttack === 12)) {
				this.usedSmashThisGame = true; // fsmash (10), usmash (11), or dsmash (12) landed
			}
			// Yoshi (17) egg lay: neutral_b (18) connection
			if (this.currentGameLocalCharId === 17 && myLastAttack !== this.prevMyLastAttack && myLastAttack === 18) {
				this.sessionEggLays++;
				this.checkChallenges();
			}
			this.prevMyLastAttack = myLastAttack;
		}

		if (this.zerodeathAttempt) {
			if (myDamageThisFrame > 0) {
				this.zerodeathAttempt = null;
			} else if (oppStockLost) {
				if (tookStock) this.sessionZeroDeaths++;
				this.zerodeathAttempt = null;
				this.checkChallenges();
			}
		}

		this.prevFramePercents.set(myIdx, myPercent);
		this.prevFramePercents.set(oppIdx, oppPercent);
		this.prevFrameStocks.set(oppIdx, oppStocks);

		// Peach (12) turnip hold: track consecutive frames holding a turnip
		if (this.currentGameLocalCharId === 12 && !this.sessionTurnipHeld && (frame as any).items?.length) {
			const holding = (frame as any).items.some(
				(item: any) => item.turnipFace !== null && item.owner === myIdx
			);
			if (holding) {
				this.currentTurnipHeldFrames++;
				if (this.currentTurnipHeldFrames >= 1200) this.sessionTurnipHeld = true;
			} else {
				this.currentTurnipHeldFrames = 0;
			}
		}
	}

	private handleOpponentStockLost(direction: string | null) {
		if (!this.session) return;
		// Off the top is one side of the stage, as a star or against the screen.
		const side = direction === 'star' || direction === 'screen_ko' ? 'up' : direction;
		if (side) this.gameBlastZoneKills.set(side, (this.gameBlastZoneKills.get(side) ?? 0) + 1);
		if (direction === 'left' || direction === 'right') this.sessionBlastZoneKills.set(direction, (this.sessionBlastZoneKills.get(direction) ?? 0) + 1);
		if (direction === 'star') this.sessionStarKOs++;
		if (direction === 'screen_ko') this.sessionScreenKOs++;
		if (direction === 'down') {
			this.sessionSpikeKills++;
			this.gameSpikesThisGame++;
		}
		this.checkChallenges();
	}

	/** I quit, or fell off on purpose: what this game gave is taken back. */
	private revertGame(message: string) {
		if (!this.session || this.session.winState?.hasWon) return this.resetGameState();
		const changed = new Set<BingoTile>();
		if (this.sessionSnapshot) {
			const before = new Map(this.session.board.tiles.map((tile) => [tile, tile.progress]));
			this.restoreSessionSnapshot(this.sessionSnapshot);
			for (const [tile, progress] of before) if (tile.progress !== progress) changed.add(tile);
		}
		this.winStreak = 0;
		this.resetGameState();
		this.updateOwners(changed, true);
		this.syncPeer();
		this.notify(message);
		this.messageHandler.sendMessage('BingoRevert', message);
	}

	private processGameEnd(game: GameStats) {
		if (!this.session) return;

		const myIdx = this.effectiveLocalIndex;
		const oppIdx = this.opponentPlayerIndex;
		const stats = game.postGameStats as StatsType | null;
		const settings = game.settings;

		if (myIdx == null || oppIdx == null || !stats) return;

		const gameId = settings?.matchInfo?.matchId ?? null;

		// Offline: findCurrentGameStats can load wrong replay (same randomSeed). Compare replay's
		// last frame against live frame count — mismatch > 30s means wrong file was loaded.
		const isOfflineGame = !gameId;
		if (isOfflineGame && this.gameDurationFrames > 0) {
			const replayLastFrame = game.lastFrame?.frame ?? -1;
			if (replayLastFrame >= 0 && Math.abs(replayLastFrame - this.gameDurationFrames) > 1800) {
				this.log.warn(`Bingo: offline replay mismatch (replay=${replayLastFrame}, live=${this.gameDurationFrames}) — skipping`);
				this.resetGameState();
				return;
			}
		}

		const myFinalStocks = game.lastFrame?.players?.[myIdx]?.post?.stocksRemaining ?? 0;
		const winner = getDuelWinner(game, myIdx, oppIdx);
		const didWin = winner === myIdx;

		// If local player quit mid-game (LRAS without winning), revert game-accumulated session state
		const isLocalQuit = game.gameEnd?.gameEndMethod === GameEndMethod.NO_CONTEST
			&& game.gameEnd?.lrasInitiatorIndex === myIdx
			&& !didWin;
		if (isLocalQuit) {
			this.revertGame('You quit the game. What it gave you is taken back.');
			return;
		}

		// Detect aggressive SD'ing: 2+ stocks lost at ≤5% within 900 frames (~15s) of each other
		if (!didWin) {
			const myStockDeaths = (stats.stocks ?? [])
				.filter(s => s.playerIndex === myIdx && s.endPercent != null && s.endPercent <= 5 && s.endFrame != null)
				.sort((a, b) => (a.endFrame ?? 0) - (b.endFrame ?? 0));
			for (let i = 1; i < myStockDeaths.length; i++) {
				if ((myStockDeaths[i].endFrame ?? 0) - (myStockDeaths[i - 1].endFrame ?? 0) <= 900) {
					this.log.warn('Bingo: aggressive SD detected — reverting progress');
					this.revertGame('Two quick self-destructs. What this game gave you is taken back.');
					return;
				}
			}
		}
		const rawCharId = settings?.players?.find(p => p.playerIndex === myIdx)?.characterId ?? -1;
		// Sheik (19) and Zelda (18) are the same character slot in Slippi
		const myCharacterId = rawCharId === 19 ? 18 : rawCharId;

		if (didWin) {
			this.winStreak++;
			this.sessionTotalWins++;
			if (myCharacterId >= 0) {
				this.characterWins.set(myCharacterId, (this.characterWins.get(myCharacterId) ?? 0) + 1);
			}
			if (myFinalStocks === 4) this.sessionFourStocks++;
		} else if (winner === oppIdx) {
			this.winStreak = 0; // a game without a result (tie, warm-up, dropped connection) leaves the streak alone
		}

		const myActionCounts = stats.actionCounts?.find((a) => a.playerIndex === myIdx);
		if (myActionCounts) {
			const { success, fail } = myActionCounts.lCancelCount;
			const total = success + fail;
			if (total >= 5) {
				const rate = success / total;
				const required = this.getLCancelRateRequired();
				if (rate >= required) this.sessionLCancelGames++;
			}
			this.sessionWallTechs += myActionCounts.wallTechCount?.success ?? 0;
		}

		const myOverall = stats.overall?.find((o) => o.playerIndex === myIdx);
		const totalDamage = myOverall?.totalDamage ?? 0;

		// Best single combo damage this game (from PostGame conversions)
		const conversions: Array<{ playerIndex: number; startPercent: number; currentPercent: number }> =
			(stats as any).conversions ?? [];
		const bestComboDamage = conversions
			.filter(c => c.playerIndex === oppIdx)
			.reduce((max, c) => Math.max(max, (c.currentPercent ?? 0) - (c.startPercent ?? 0)), 0);

		const durationSeconds = this.gameDurationFrames / 60;

		this.sessionBestSpikeGame = Math.max(this.sessionBestSpikeGame, this.gameSpikesThisGame);

		this.updateAllChallenges({ didWin, myCharacterId, totalDamage, durationSeconds, bestComboDamage });
	}

	private getLCancelRateRequired(): number {
		if (!this.session) return 0.9;
		const tile = this.session.board.tiles.find((b) => b.challengeId === 'lcancel_rate' && b.progress < b.target);
		if (!tile) return 0.9;
		return (tile.params.percent ?? 90) / 100;
	}

	private getStocksUnderPercentThreshold(): number {
		if (!this.session) return 40;
		const tile = this.session.board.tiles.find((b) => b.challengeId === 'stocks_under_percent' && b.progress < b.target);
		return tile?.params.percent ?? 40;
	}

	private updateAllChallenges(ctx: {
		didWin: boolean;
		myCharacterId: number;
		totalDamage: number;
		durationSeconds: number;
		bestComboDamage?: number;
	}) {
		if (!this.session || this.session.winState?.hasWon) return;
		const wonWhole = ctx.didWin && this.sawStart;
		const changed = new Set<BingoTile>();
		for (const tile of this.session.board.tiles) {
			if (tile.progress >= tile.target || this.isFrozenForMe(tile)) continue; // done stays done
			const prev = tile.progress;
			let next = prev;

			switch (tile.challengeId) {
				case 'win_with_character':
					if (ctx.didWin && tile.params.characterId === ctx.myCharacterId) {
						next = this.characterWins.get(ctx.myCharacterId) ?? 0;
					}
					break;
				case 'win_in_a_row':
					next = Math.min(this.winStreak, tile.target);
					break;
				case 'win_games_total':
					next = this.sessionTotalWins;
					break;
				case 'four_stock_opponent':
					next = this.sessionFourStocks;
					break;
				case 'zero_death':
					next = this.sessionZeroDeaths;
					break;
				case 'win_under_90s':
					if (ctx.didWin && ctx.durationSeconds < 90) next = 1;
					break;
				case 'deal_damage_game':
					if (ctx.totalDamage >= (tile.params.percent ?? 300)) next = tile.target;
					break;
				case 'stocks_under_percent':
					next = this.sessionStocksUnderPercent;
					break;
				case 'spike_meteor_total':
					next = this.sessionSpikeKills;
					break;
				case 'spike_meteor_single_game':
					next = Math.max(this.sessionBestSpikeGame, this.gameSpikesThisGame);
					break;
				case 'spike_diverse_moves':
					next = this.sessionSpikeMoveCategories.size;
					break;
				case 'kill_per_stock_diverse':
					next = this.gameKillMoveCategories.size;
					// don't mark complete until the game ends with a win
					if (next >= tile.target && !ctx.didWin) next = tile.target - 1;
					break;
				case 'kill_fsmash': next = this.sessionKillsByMove.get('fsmash') ?? 0; break;
				case 'kill_usmash': next = this.sessionKillsByMove.get('usmash') ?? 0; break;
				case 'kill_nair': next = this.sessionKillsByMove.get('nair') ?? 0; break;
				case 'kill_fair': next = this.sessionKillsByMove.get('fair') ?? 0; break;
				case 'kill_bair': next = this.sessionKillsByMove.get('bair') ?? 0; break;
				case 'kill_uair': next = this.sessionKillsByMove.get('uair') ?? 0; break;
				case 'kill_dair': next = this.sessionKillsByMove.get('dair') ?? 0; break;
				case 'kill_neutral_b': next = this.sessionKillsByMove.get('neutral_b') ?? 0; break;
				case 'kill_side_b': next = this.sessionKillsByMove.get('side_b') ?? 0; break;
				case 'kill_up_b': next = this.sessionKillsByMove.get('up_b') ?? 0; break;
				case 'kill_throw':
					next = (this.sessionKillsByMove.get('throw') ?? 0) >= 1 ? 1 : 0;
					break;
				case 'blast_zone_direction': {
					const dir = tile.params.direction ?? 'left';
					next = this.sessionBlastZoneKills.get(dir) ?? 0;
					break;
				}
				case 'star_ko':
					next = this.sessionStarKOs;
					break;
				case 'screen_ko':
					next = this.sessionScreenKOs;
					break;
				case 'same_blast_zone_game': {
					const maxSide = Math.max(...this.gameBlastZoneKills.values(), 0);
					if (maxSide >= tile.target) next = tile.target;
					break;
				}
				case 'all_blast_zones_game':
					next = this.gameBlastZoneKills.size;
					break;
				case 'lcancel_rate':
					next = this.sessionLCancelGames;
					break;
				case 'wall_tech':
					next = this.sessionWallTechs;
					break;
				case 'win_low_damage':
					if (wonWhole && this.myDamageTakenThisGame < (tile.params.percent ?? 100)) next = 1;
					break;
				case 'combo_damage':
					if ((ctx.bestComboDamage ?? 0) >= (tile.params.percent ?? 50)) next = 1;
					break;
				case 'same_move_kills': {
					const maxSameMove = Math.max(...this.gameKillsPerMove.values(), 0);
					next = maxSameMove;
					if (next >= tile.target && !ctx.didWin) next = tile.target - 1;
					break;
				}
				case 'no_smash_win':
					if (wonWhole && !this.usedSmashThisGame) next = 1;
					break;
				case 'win_no_shield':
					if (wonWhole && !this.didThisGame.has('shield')) next = 1;
					break;
				case 'win_no_grab':
					if (wonWhole && !this.didThisGame.has('grab')) next = 1;
					break;
				case 'win_no_jump':
					if (wonWhole && !this.didThisGame.has('jump')) next = 1;
					break;
				case 'win_aerials_only':
					if (wonWhole && this.didThisGame.has('aerial') && !this.didThisGame.has('other hit')) next = 1;
					break;
				case 'finish_spike':
				case 'finish_falcon_punch':
				case 'finish_warlock_punch':
				case 'rest_kill':
				case 'falcon_punch_kill':
				case 'warlock_punch_kill':
				case 'gwm_judge_kill':
					if (this.sessionFeats.has(tile.challengeId)) next = 1;
					break;
				case 'peach_turnip_hold':
					if (this.sessionTurnipHeld) next = 1;
					break;
				case 'yoshi_egg_lay':
					next = this.sessionEggLays;
					break;
			}

			next = Math.min(next, tile.target);
			if (next === prev) continue;
			tile.progress = next;
			changed.add(tile);
		}
		if (!changed.size) return;
		this.updateOwners(changed);
		this.syncPeer();
	}

	private checkChallenges() {
		this.updateAllChallenges({
			didWin: false,
			myCharacterId: -1,
			totalDamage: 0,
			durationSeconds: 0,
		});
	}

	private startSession(session: BingoSession) {
		if (session.role === 'solo') this.link.close();
		this.clearGame();
		this.lobby = null;
		this.sendLobby();
		session.localName = this.localPlayerName ?? 'Player 1';
		session.opponentConnected = this.link.open;
		this.session = session;
		this.resetGameState();
		this.resetSessionAccumulators();
		this.localPlayerIndex = session.localPlayerIndex;
		this.log.info(`Bingo session started: ${session.board.id}, role: ${session.role}`);
		this.sendBingoState();

		const { twitchEnabled, twitchChannel } = session.settings;
		if (!twitchEnabled || !twitchChannel || session.role === 'guest') return; // the host reads both chats
		if (session.role === 'host') {
			if (!this.opponentTwitchUsername) return this.notify('Chat votes are off: your friend has no Twitch name in Froggi.');
			this.twitchChatService.connectSecond(this.opponentTwitchUsername);
		}
		this.twitchChatService.connect(twitchChannel);
		this.scheduleNextVote();
	}

	private resetSessionAccumulators() {
		this.sessionKillsByMove.clear();
		this.sessionWallTechs = 0;
		this.sessionStarKOs = 0;
		this.sessionScreenKOs = 0;
		this.sessionSpikeKills = 0;
		this.sessionSpikeMoveCategories.clear();
		this.sessionBlastZoneKills.clear();
		this.sessionStocksUnderPercent = 0;
		this.sessionZeroDeaths = 0;
		this.sessionFourStocks = 0;
		this.sessionLCancelGames = 0;
		this.sessionTotalWins = 0;
		this.sessionBestSpikeGame = 0;
		this.sessionFeats.clear();
		this.sessionTurnipHeld = false;
		this.sessionEggLays = 0;
		this.winStreak = 0;
		this.characterWins.clear();
	}

	private takeSessionSnapshot(): SessionSnapshot {
		return {
			sessionKillsByMove: new Map(this.sessionKillsByMove),
			sessionWallTechs: this.sessionWallTechs,
			sessionStarKOs: this.sessionStarKOs,
			sessionScreenKOs: this.sessionScreenKOs,
			sessionSpikeKills: this.sessionSpikeKills,
			sessionSpikeMoveCategories: new Set(this.sessionSpikeMoveCategories),
			sessionBlastZoneKills: new Map(this.sessionBlastZoneKills),
			sessionStocksUnderPercent: this.sessionStocksUnderPercent,
			sessionZeroDeaths: this.sessionZeroDeaths,
			sessionFourStocks: this.sessionFourStocks,
			sessionLCancelGames: this.sessionLCancelGames,
			sessionTotalWins: this.sessionTotalWins,
			sessionBestSpikeGame: this.sessionBestSpikeGame,
			sessionFeats: new Set(this.sessionFeats),
			sessionTurnipHeld: this.sessionTurnipHeld,
			sessionEggLays: this.sessionEggLays,
			winStreak: this.winStreak,
			characterWins: new Map(this.characterWins),
			progress: new Map((this.session?.board.tiles ?? []).map((tile) => [tileKey(tile), tile.progress])),
		};
	}

	private restoreSessionSnapshot(s: SessionSnapshot) {
		this.sessionKillsByMove = new Map(s.sessionKillsByMove);
		this.sessionWallTechs = s.sessionWallTechs;
		this.sessionStarKOs = s.sessionStarKOs;
		this.sessionScreenKOs = s.sessionScreenKOs;
		this.sessionSpikeKills = s.sessionSpikeKills;
		this.sessionSpikeMoveCategories = new Set(s.sessionSpikeMoveCategories);
		this.sessionBlastZoneKills = new Map(s.sessionBlastZoneKills);
		this.sessionStocksUnderPercent = s.sessionStocksUnderPercent;
		this.sessionZeroDeaths = s.sessionZeroDeaths;
		this.sessionFourStocks = s.sessionFourStocks;
		this.sessionLCancelGames = s.sessionLCancelGames;
		this.sessionTotalWins = s.sessionTotalWins;
		this.sessionBestSpikeGame = s.sessionBestSpikeGame;
		this.sessionFeats = new Set(s.sessionFeats);
		this.sessionTurnipHeld = s.sessionTurnipHeld;
		this.sessionEggLays = s.sessionEggLays;
		this.winStreak = s.winStreak;
		this.characterWins = new Map(s.characterWins);
		for (const tile of this.session?.board.tiles ?? []) tile.progress = s.progress.get(tileKey(tile)) ?? 0;
	}

	getSession() {
		return this.session;
	}

	getVoteState() {
		const host = this.voteStates.get('host') ?? null;
		const guest = this.voteStates.get('guest') ?? null;
		return (host || guest) ? { host, guest } : null;
	}

	getLobby() {
		return this.lobby;
	}

	private clearGame() {
		this.stopVote();
		this.clearFrozenTimers();
		this.twitchChatService.disconnect();
		this.twitchChatService.disconnectSecond();
		this.theirTiles.clear();
		this.sessionSnapshot = null;
	}

	/** Ends the game, not the connection. */
	private endGame() {
		this.clearGame();
		if (!this.session) return;
		this.session = null;
		this.messageHandler.sendMessage('BingoState', { session: null });
	}

	private stopSession() {
		if (this.session?.role === 'host' || this.lobby?.role === 'host') this.link.send({ type: 'BingoStop' });
		this.link.close();
		this.endGame();
		this.opponentTwitchUsername = null;
		this.lobby = null;
		if (this.direct.game === 'bingo') this.direct.game = null;
		this.sendLobby();
	}

	// ── Twitch vote system ────────────────────────────────────────────────────

	private sendBingoState() {
		if (!this.session) return;
		const { board, settings, role, winState } = this.session;
		this.session.winState = getWinState(board, settings.winCondition, role === 'solo');
		const justWon = this.session.winState.hasWon && !winState?.hasWon;
		if (justWon) {
			// The board is final: no more votes, nothing stays frozen.
			this.session.endedAt = Date.now();
			this.stopVote();
			this.clearFrozenTimers();
			for (const tile of board.tiles) tile.frozen = false;
			if (role === 'solo') this.saveSoloRecord(this.session);
		}
		this.messageHandler.sendMessage('BingoState', { session: this.session });
	}

	/** Tiles in a finished line (Row Control: in a line somebody holds): chat leaves them alone. */
	private getLockedBoxIndices(): Set<number> {
		if (!this.session) return new Set();
		const { board: { tiles, size }, settings } = this.session;
		return new Set([isMine, isTheirs].flatMap((owns) => settings.winCondition === 'rowcontrol'
			? controlledLines(tiles, size, owns).flatMap((line) => line.tiles)
			: completeLines(tiles, size, owns).flat()));
	}

	private scheduleNextVote() {
		if (this.voteScheduleTimer) clearTimeout(this.voteScheduleTimer);
		// 3–8 minute random interval
		const delayMs = (Math.floor(Math.random() * 300) + 180) * 1000;
		this.voteScheduleTimer = setTimeout(() => this.tryStartVote(), delayMs);
	}

	private tryStartVote() {
		this.voteScheduleTimer = null;
		if (!this.session?.settings.twitchEnabled) return;
		const localCompleted = this.session.board.tiles.filter(
			b => b.completedBy === 'local' || b.completedBy === 'both'
		).length;
		if (localCompleted < 3) {
			this.voteScheduleTimer = setTimeout(() => this.tryStartVote(), 120000);
			return;
		}
		this.startVote();
	}

	private canFreeze(): boolean {
		if (!this.session) return false;
		const locked = this.getLockedBoxIndices();
		const eligible = this.session.board.tiles.filter((b, i) => !b.frozen && !b.completed && !locked.has(i));
		return eligible.length >= 4;
	}

	private canSwap(): boolean {
		if (!this.session) return false;
		const locked = this.getLockedBoxIndices();
		return this.session.board.tiles.filter((b, i) => !b.frozen && !locked.has(i)).length >= 2;
	}

	private buildAllOptions(): BingoVoteState['options'] {
		const pool: BingoVoteState['options'] = [];
		if (this.canRandomize()) pool.push({ id: 'randomize_opponent_tile', label: 'Randomize', description: 'Reroll tiles', votes: 0 });
		if (this.canFreeze()) pool.push({ id: 'freeze_tile', label: 'Freeze', description: 'Freeze tiles', votes: 0 });
		if (this.canSwap()) pool.push({ id: 'swap_tiles', label: 'Swap', description: 'Swap tiles', votes: 0 });
		if (this.canShuffle()) pool.push({ id: 'shuffle_untouched', label: 'Shuffle', description: 'Shuffle tiles', votes: 0 });
		for (let i = pool.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[pool[i], pool[j]] = [pool[j], pool[i]];
		}
		return pool;
	}

	private startVoteForRole(role: 'host' | 'guest', options: BingoVoteState['options']) {
		if (!this.session || this.voteStates.has(role) || options.length === 0) return;
		const isSolo = this.session.role === 'solo';
		const forRole: BingoVoteState['forRole'] = isSolo ? 'all' : role;
		const state: BingoVoteState = { active: true, forRole, role, options, startedAt: Date.now(), durationMs: 30000 };
		this.voteStates.set(role, state);
		this.chatVotesByRole.get(role)?.clear();
		const timer = setTimeout(() => this.resolveVote(role), 30000);
		this.voteTimers.set(role, timer);
		this.sendVoteStates();
	}

	private startVote() {
		if (!this.session) return;
		const isSolo = this.session.role === 'solo';
		const pool = this.buildAllOptions();
		if (pool.length === 0) {
			this.voteScheduleTimer = setTimeout(() => this.tryStartVote(), 120000);
			return;
		}
		if (isSolo) {
			this.startVoteForRole('host', pool.slice(0, 2));
			return;
		}
		// Host gets first 2, guest gets next 2 (different options); fall back to same if pool < 4
		const hostOpts = pool.slice(0, 2);
		const guestOpts = pool.length >= 4 ? pool.slice(2, 4) : pool.slice(0, 2);
		this.startVoteForRole('host', hostOpts);
		// Guest vote starts with a random 0–10s offset so bars are visually out of sync
		const guestDelay = Math.floor(Math.random() * 10000);
		if (this.guestVoteDelayTimer) clearTimeout(this.guestVoteDelayTimer);
		this.guestVoteDelayTimer = setTimeout(() => {
			this.guestVoteDelayTimer = null;
			if (this.session) this.startVoteForRole('guest', guestOpts);
		}, guestDelay);
	}

	private handleChatVote(data: { username: string; text: string; channel: string }) {
		const hostChannel = this.session?.settings.twitchChannel?.toLowerCase().replace(/^#/, '').trim();
		const guestChannel = this.opponentTwitchUsername?.toLowerCase().replace(/^#/, '').trim();
		const incomingChannel = data.channel.toLowerCase().replace(/^#/, '').trim();
		let role: 'host' | 'guest' | null = null;
		if (hostChannel && incomingChannel === hostChannel) role = 'host';
		else if (guestChannel && incomingChannel === guestChannel) role = 'guest';
		if (!role) return;
		const state = this.voteStates.get(role);
		if (!state?.active) return;
		const text = data.text.trim();
		if (text.length !== 1) return;
		const n = parseInt(text);
		if (isNaN(n) || n < 1 || n > state.options.length) return;
		const choice = state.options[n - 1]?.id ?? null;
		if (!choice) return;
		const votes = this.chatVotesByRole.get(role)!;
		if (votes.has(data.username)) return;
		votes.set(data.username, choice);
		const counts = new Map<BingoVoteActionType, number>();
		for (const v of votes.values()) counts.set(v, (counts.get(v) ?? 0) + 1);
		this.voteStates.set(role, { ...state, options: state.options.map(o => ({ ...o, votes: counts.get(o.id) ?? 0 })) });
		this.sendVoteStates();
	}

	private resolveVote(role: 'host' | 'guest') {
		const state = this.voteStates.get(role);
		if (!state || !this.session) return;
		this.voteTimers.delete(role);
		const maxVotes = Math.max(...state.options.map(o => o.votes));
		const tied = state.options.filter(o => o.votes === maxVotes);
		const winner = tied[Math.floor(Math.random() * tied.length)];
		const channelName = role === 'host'
			? (this.session.settings.twitchChannel || 'host')
			: (this.opponentTwitchUsername || 'guest');
		this.voteStates.delete(role);
		this.chatVotesByRole.get(role)?.clear();
		// Clear active vote bar — result popup shown when queue processes this item
		this.sendVoteStates({ role, state: null });
		this.pendingActions.push({ action: winner.id, description: winner.description, channelName, role });
		this.processActionQueue();
	}

	private processActionQueue() {
		if (this.actionQueueRunning || this.pendingActions.length === 0) return;
		this.actionQueueRunning = true;
		const { action, description, channelName, role } = this.pendingActions.shift()!;
		// 1. Show result popup
		const resultState: BingoVoteState = {
			active: false,
			forRole: role,
			role,
			options: [],
			startedAt: Date.now(),
			durationMs: 0,
			result: { winner: action, description, channelName },
		};
		this.sendVoteStates({ role, state: resultState });
		// 2. After popup visible for 3s, execute action
		const t1 = setTimeout(() => {
			this.actionQueueTimers = this.actionQueueTimers.filter(t => t !== t1);
			if (this.session) {
				if (action === 'randomize_opponent_tile') this.executeRandomize();
				else if (action === 'freeze_tile') this.executeFreeze(role);
				else if (action === 'swap_tiles') this.executeSwap(role);
				else if (action === 'shuffle_untouched') this.executeShuffle();
				this.show('BingoVoteActionExecuted', { action, channel: channelName });
			}
			// 3. Clear popup, then process next item
			// 1500ms covers max shuffle animation (4 swaps × 280ms step + 250ms flip = ~1090ms)
			const t2 = setTimeout(() => {
				this.actionQueueTimers = this.actionQueueTimers.filter(t => t !== t2);
				this.sendVoteStates({ role, state: null });
				this.actionQueueRunning = false;
				if (this.session?.settings.twitchEnabled && this.voteStates.size === 0 && this.pendingActions.length === 0) {
					this.scheduleNextVote();
				}
				this.processActionQueue();
			}, 1500);
			this.actionQueueTimers.push(t2);
		}, 3000);
		this.actionQueueTimers.push(t1);
	}

	private sendVoteStates(override?: { role: 'host' | 'guest'; state: BingoVoteState | null }) {
		const host = override?.role === 'host' ? override.state : (this.voteStates.get('host') ?? null);
		const guest = override?.role === 'guest' ? override.state : (this.voteStates.get('guest') ?? null);
		this.show('BingoVoteState', host || guest ? { host, guest } : null);
	}

	/** Shows the votes and what they do in this window, and in the friend's. */
	private show<T extends Shown>(topic: T, ...payload: Parameters<MessageEvents[T]>) {
		this.messageHandler.sendMessage(topic, ...payload);
		if (this.session?.role === 'host') this.link.send({ type: 'BingoShow', topic, payload: payload[0] });
	}

	private showBoard() {
		this.syncPeer();
		this.sendBingoState();
	}

	private executeRandomize(): string {
		if (!this.session) return 'No active session';
		const tiles = this.session.board.tiles;
		const locked = this.getLockedBoxIndices();
		const eligible = tiles
			.map((b, i) => ({ b, i }))
			.filter(({ b, i }) => !b.frozen && !b.completed && !locked.has(i));
		if (!eligible.length) {
			this.messageHandler.sendMessage('Notification', 'Randomize: no eligible tiles', NotificationType.Warning, 3000);
			return 'No eligible tiles';
		}
		const count = Math.max(1, Math.min(5, Math.floor(eligible.length * 0.25)));
		const targets = [...eligible].sort(() => Math.random() - 0.5).slice(0, count);
		const ROLL_FRAMES = 6;
		const ROLL_DELAY_MS = 75;
		const rolls: Array<{ instanceId: string; frames: BingoTile[] }> = [];
		for (const { b: target, i: targetIdx } of targets) {
			const frames: BingoTile[] = [];
			for (let f = 0; f < ROLL_FRAMES; f++) {
				const tile = generateReplacementTile(this.session.board, target);
				if (tile) frames.push({ ...tile, instanceId: target.instanceId });
			}
			if (!frames.length) continue;
			tiles[targetIdx] = frames.at(-1)!; // the roll stops here
			rolls.push({ instanceId: target.instanceId, frames });
		}
		if (rolls.length > 0) {
			this.show('BingoTilesRolling', { rolls, delayMs: ROLL_DELAY_MS });
			const totalMs = ROLL_FRAMES * ROLL_DELAY_MS + 100;
			setTimeout(() => {
				if (!this.session) return;
				this.showBoard();
			}, totalMs);
		} else {
			this.showBoard();
		}
		return `Randomized ${count} tile(s)`;
	}

	private executeFreeze(voteRole: 'host' | 'guest' = 'host'): string {
		if (!this.session) return 'No active session';
		const tiles = this.session.board.tiles;
		const locked = this.getLockedBoxIndices();
		const eligible = tiles
			.map((b, i) => ({ b, i }))
			.filter(({ b, i }) => !b.frozen && !b.completed && !locked.has(i));
		if (eligible.length === 0) {
			this.messageHandler.sendMessage('Notification', 'Freeze: no eligible tiles', NotificationType.Warning, 3000);
			return 'No eligible tiles to freeze';
		}
		const count = Math.max(1, Math.min(5, Math.floor(eligible.length * 0.20)));
		const targets = [...eligible].sort(() => Math.random() - 0.5).slice(0, count);
		const frozenForOpponent = voteRole !== 'guest';
		const updates = targets.map(({ b: target }) => {
			const durationMs = 50000 + Math.floor(Math.random() * 150000); // 50–200 s per tile
			const frozenUntil = Date.now() + durationMs;
			target.frozen = true;
			target.frozenUntil = frozenUntil;
			target.frozenForOpponent = frozenForOpponent;
			const timer = setTimeout(() => {
				if (!this.session) return;
				const tile = this.session.board.tiles.find(b => b.instanceId === target.instanceId);
				if (!tile) return;
				tile.frozen = false;
				tile.frozenUntil = undefined;
				tile.frozenForOpponent = undefined;
				this.frozenTimers.delete(target.instanceId);
				this.messageHandler.sendMessage('BingoChallengeUpdates', {
					updates: [{ instanceId: tile.instanceId, progress: tile.progress, completed: tile.completed, frozen: false, frozenUntil: undefined, frozenForOpponent: undefined }],
				});
				this.showBoard();
			}, durationMs);
			this.frozenTimers.set(target.instanceId, timer);
			return { instanceId: target.instanceId, progress: target.progress, completed: false, frozen: true, frozenUntil, frozenForOpponent };
		});
		this.messageHandler.sendMessage('BingoChallengeUpdates', { updates });
		this.showBoard();
		return `Froze ${count} tile(s)`;
	}

	/** Moves a tile the other player has (each chat plays for its own streamer) to a place where it gives them no line. */
	private executeSwap(voteRole: 'host' | 'guest' = 'host'): string {
		if (!this.session) return 'No active session';
		const { tiles, size } = this.session.board, { winCondition } = this.session.settings;
		const locked = this.getLockedBoxIndices();
		const free = tiles.map((_, i) => i).filter((i) => !tiles[i].frozen && !locked.has(i));
		if (free.length < 2) {
			this.messageHandler.sendMessage('Notification', 'Not enough unprotected tiles to swap', NotificationType.Warning, 3000);
			return 'Not enough unprotected tiles to swap';
		}
		const pick = (from: number[]) => from[Math.floor(Math.random() * from.length)];
		const owner = voteRole === 'guest' ? 'local' : 'opponent';
		const owned = free.filter((i) => tiles[i].completedBy === owner), open = free.filter((i) => !tiles[i].completed);
		const from = owned.length && open.length ? pick(owned) : pick(free);
		let to = free.filter((i) => i !== from);
		if (owned.length && open.length) {
			const score = (i: number) => {
				const after = [...tiles];
				[after[from], after[i]] = [after[i], after[from]];
				const win = getWinState({ tiles: after, size }, winCondition);
				return owner === 'local' ? win.localScore : win.oppScore!;
			};
			const lowest = Math.min(...open.map(score));
			to = open.filter((i) => score(i) === lowest);
		}
		const at = pick(to);
		[tiles[from], tiles[at]] = [tiles[at], tiles[from]];
		this.show('BingoTilesSwapped', { indexA: from, indexB: at });
		this.showBoard();
		return `Moved a tile from position ${from} to ${at}`;
	}

	private canRandomize(): boolean {
		if (!this.session) return false;
		const locked = this.getLockedBoxIndices();
		return this.session.board.tiles.some((b, i) => !b.frozen && !b.completed && !locked.has(i));
	}

	private canShuffle(): boolean {
		if (!this.session) return false;
		const locked = this.getLockedBoxIndices();
		return this.session.board.tiles.filter((b, i) => !b.completed && !b.frozen && !locked.has(i)).length >= 2;
	}

	private executeShuffle(): string {
		if (!this.session) return 'No active session';
		const tiles = this.session.board.tiles;
		const locked = this.getLockedBoxIndices();
		const untouched = tiles
			.map((_, i) => i)
			.filter(i => !tiles[i].completed && !tiles[i].frozen && !locked.has(i));
		if (untouched.length < 2) return 'Not enough untouched tiles';
		// Pick 30% of untouched positions to shuffle (min 2, max 5)
		const count = Math.max(2, Math.min(5, Math.floor(untouched.length * 0.50)));
		const selected = [...untouched].sort(() => Math.random() - 0.5).slice(0, count);
		// Fisher-Yates shuffle of the selected positions
		const positions = [...selected];
		for (let k = positions.length - 1; k > 0; k--) {
			const j = Math.floor(Math.random() * (k + 1));
			[positions[k], positions[j]] = [positions[j], positions[k]];
		}
		// newOrder[i] = original index of tile now at position i
		const newOrder = tiles.map((_, i) => i);
		selected.forEach((pos, k) => { newOrder[pos] = positions[k]; });
		// Apply to board
		const snapshot = [...tiles];
		selected.forEach((pos, k) => { tiles[pos] = snapshot[positions[k]]; });
		this.show('BingoTilesShuffled', { newOrder });
		this.showBoard();
		return `Shuffled ${selected.length} untouched tiles`;
	}

	private stopVote() {
		const showing = this.voteStates.size > 0 || this.actionQueueRunning;
		for (const timer of this.voteTimers.values()) clearTimeout(timer);
		this.voteTimers.clear();
		if (this.voteScheduleTimer) { clearTimeout(this.voteScheduleTimer); this.voteScheduleTimer = null; }
		if (this.guestVoteDelayTimer) { clearTimeout(this.guestVoteDelayTimer); this.guestVoteDelayTimer = null; }
		for (const t of this.actionQueueTimers) clearTimeout(t);
		this.actionQueueTimers = [];
		this.voteStates.clear();
		this.chatVotesByRole.get('host')?.clear();
		this.chatVotesByRole.get('guest')?.clear();
		this.pendingActions.length = 0;
		this.actionQueueRunning = false;
		if (showing) this.sendVoteStates();
	}

	private clearFrozenTimers() {
		for (const timer of this.frozenTimers.values()) clearTimeout(timer);
		this.frozenTimers.clear();
	}
}
