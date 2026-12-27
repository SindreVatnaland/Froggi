import { delay, inject, singleton } from 'tsyringe';
import type { ElectronLog } from 'electron-log';
import { isEqual } from 'lodash';
import { TypedEmitter } from '../../frontend/src/lib/utils/customEventEmitter';
import { NotificationType } from '../../frontend/src/lib/models/enum';
export const CHARACTER_NAMES_BY_ID = [
	'Captain Falcon', 'Donkey Kong', 'Fox', 'Mr. Game & Watch', 'Kirby', 'Bowser', 'Link', 'Luigi',
	'Mario', 'Marth', 'Mewtwo', 'Ness', 'Peach', 'Pikachu', 'Ice Climbers', 'Jigglypuff', 'Samus',
	'Yoshi', 'Zelda', 'Sheik', 'Falco', 'Young Link', 'Dr. Mario', 'Roy', 'Pichu', 'Ganondorf',
	'Master Hand', 'Wireframe Male', 'Wireframe Female', 'Giga Bowser', 'Crazy Hand', 'Sandbag', 'Popo',
] as const;
export const STAGE_NAMES_BY_ID: string[] = [
	'Dummy', 'TEST', 'Fountain of Dreams', 'Pokémon Stadium', "Princess Peach's Castle", 'Kongo Jungle',
	'Brinstar', 'Corneria', "Yoshi's Story", 'Onett', 'Mute City', 'Rainbow Cruise', 'Jungle Japes',
	'Great Bay', 'Hyrule Temple', 'Brinstar Depths', "Yoshi's Island", 'Green Greens', 'Fourside',
	'Mushroom Kingdom I', 'Mushroom Kingdom II', 'Akaneia', 'Venom', 'Poké Floats', 'Big Blue',
	'Icicle Mountain', 'Icetop', 'Flat Zone', 'Dream Land N64', "Yoshi's Island N64", 'Kongo Jungle N64',
	'Battlefield', 'Final Destination',
];
import { ElectronWebhookStore } from './store/storeWebhook';
import { SecretService } from './secretService';
import { MessageHandler } from './messageHandler';
import { fillSecrets, webhookRequest } from '../../frontend/src/lib/utils/secrets';
import { ElectronPlayersStore } from './store/storePlayers';
import {
	WebhookEvent,
	type GameEndPayload,
	type GameStartPayload,
	type PlayerInfoEntry,
	type PlayerInfoPayload,
	type PlayerStatChangePayload,
	type PlayerStatDiff,
	type PlayerStockDiff,
	type RankChangePayload,
	type StageInfo,
	type StockChangePayload,
	type StrikeStatePayload,
	type StrippedRankProfile,
	type WebhookPayload,
	type WebhookProfile,
	type RankChangeDiff,
	type BingoUpdatePayload,
	type BingoBoardStatePayload,
	type IronManUpdatePayload,
} from '../../frontend/src/lib/models/types/webhook';
import type { BingoChallengeUpdatePayload, BingoStatePayload, BingoTile } from '../../frontend/src/lib/models/types/bingo';
import type { IronManStatePayload } from '../../frontend/src/lib/models/types/ironman';
import { IRONMAN_CHAR_NAMES } from '../../frontend/src/lib/models/types/ironman';
import type { IronManCharSlotWebhook } from '../../frontend/src/lib/models/types/webhook';
import type { StrikeState } from '../../frontend/src/lib/models/types/stageStriking';
import { stageStatus, strikeTurn } from '../../frontend/src/lib/utils/strikeStageStatus';
import type {
	CurrentPlayer,
	GameStartTypeExtended,
	GameStats,
	Player,
	RankedNetplayProfile,
} from '../../frontend/src/lib/models/types/slippiData';
import { ratingOf } from '../../frontend/src/lib/utils/playerRankHelper';

interface FrameState {
	percent: number;
	stocks: number;
}

const DUMMY_GAME_START: GameStartPayload = {
	stage: { id: 8, name: "Yoshi's Story" },
	mode: 'ranked',
	matchId: 'mode.ranked-test-001',
	gameNumber: 1,
	bestOf: 5,
	isTeams: false,
	players: [
		{ playerIndex: 0, port: 1, characterId: 20, characterName: 'Falco', characterColor: 0, connectCode: 'TEST#001', displayName: 'Player 1' },
		{ playerIndex: 1, port: 2, characterId: 9, characterName: 'Marth', characterColor: 2, connectCode: 'TEST#002', displayName: 'Player 2' },
	],
};

const DUMMY_GAME_END: GameEndPayload = {
	score: [1, 0],
	stage: { id: 8, name: "Yoshi's Story" },
	mode: 'ranked',
	gameEndMethod: 'game',
	lrasInitiatorIndex: null,
	timestamp: new Date().toISOString(),
};

const DUMMY_RANK_PROFILE: StrippedRankProfile = {
	rating: 1612.4,
	rank: 'Gold 2',
	wins: 42,
	losses: 38,
	totalGames: 80,
	leaderboardPlacement: null,
	characters: [{ characterId: 20, characterName: 'Falco', gameCount: 72 }],
};

export const DUMMY_PAYLOADS: Record<WebhookEvent, unknown> = {
	[WebhookEvent.GameStart]: DUMMY_GAME_START,
	[WebhookEvent.GameEnd]: DUMMY_GAME_END,
	[WebhookEvent.GameScore]: [1, 0],
	[WebhookEvent.StrikeState]: {
		p1Name: 'Player 1', p2Name: 'Player 2', bestOf: 5,
		score: { p1: 0, p2: 0 }, gameNum: 1, phase: 'striking',
		starters: [
			{ id: 2, name: 'Fountain of Dreams' },
			{ id: 8, name: "Yoshi's Story" },
			{ id: 28, name: 'Dream Land N64' },
			{ id: 31, name: 'Battlefield' },
			{ id: 32, name: 'Final Destination' },
		],
		counterpicks: [{ id: 3, name: 'Pokémon Stadium' }],
		strikes: [{ id: 2, name: 'Fountain of Dreams' }],
		finalStage: null, currentStriker: 2,
		rps: { p1: 'rock', p2: 'scissors', winner: 1 },
		characters: { p1: null, p2: null },
		dsrStages: { p1: [], p2: [] }, lastWinner: null, games: [],
		turn: { player: 2, name: 'Player 2', action: 'strike' },
		stages: [
			{ id: 2, name: 'Fountain of Dreams', status: 'struck' },
			{ id: 8, name: "Yoshi's Story", status: 'available' },
			{ id: 28, name: 'Dream Land N64', status: 'available' },
			{ id: 31, name: 'Battlefield', status: 'available' },
			{ id: 32, name: 'Final Destination', status: 'available' },
			{ id: 3, name: 'Pokémon Stadium', status: 'locked' },
		],
		bans: [], agreement: null, setWinner: null,
	} satisfies StrikeStatePayload,
	[WebhookEvent.RankChange]: {
		connectCode: 'TEST#001', displayName: 'Player 1',
		before: DUMMY_RANK_PROFILE,
		after: { ...DUMMY_RANK_PROFILE, rating: 1628.1, wins: 43, totalGames: 81 },
		diff: { rating: 15.7, wins: 1, losses: 0, rankChanged: false },
	},
	[WebhookEvent.PercentChange]: {
		p1: { connectCode: 'TEST#001', displayName: 'Player 1', isCurrentPlayer: true, prev: 45.3, current: 67.8, diff: 22.5 },
		p2: { connectCode: 'TEST#002', displayName: 'Player 2', isCurrentPlayer: false, prev: 23.1, current: 28.9, diff: 5.8 },
		currentPlayer: { connectCode: 'TEST#001', displayName: 'Player 1', isCurrentPlayer: true, prev: 45.3, current: 67.8, diff: 22.5 },
	},
	[WebhookEvent.StockChange]: {
		p1: { connectCode: 'TEST#001', displayName: 'Player 1', isCurrentPlayer: true, current: 3, deathDirection: 'left' },
		p2: null,
		currentPlayer: { connectCode: 'TEST#001', displayName: 'Player 1', isCurrentPlayer: true, current: 3, deathDirection: 'left' },
	} satisfies StockChangePayload,
	[WebhookEvent.PlayerInfo]: {
		p1: { playerIndex: 0, port: 1, characterId: 20, characterName: 'Falco', characterColor: 0, connectCode: 'TEST#001', displayName: 'Player 1', rank: DUMMY_RANK_PROFILE },
		p2: { playerIndex: 1, port: 2, characterId: 9, characterName: 'Marth', characterColor: 2, connectCode: 'TEST#002', displayName: 'Player 2', rank: null },
		currentPlayer: { playerIndex: 0, port: 1, characterId: 20, characterName: 'Falco', characterColor: 0, connectCode: 'TEST#001', displayName: 'Player 1', rank: DUMMY_RANK_PROFILE },
	},
	[WebhookEvent.BingoUpdate]: {
		totalCheckedLocal: 3,
		totalCheckedOpponent: 2,
		latestUpdate: { instanceId: 'tile-0', label: 'Win a game', completedBy: 'local', reverted: false },
	} satisfies BingoUpdatePayload,
	[WebhookEvent.BingoBoardState]: {
		size: 3,
		tiles: Array.from({ length: 9 }, (_, i) => ({
			index: i, row: Math.floor(i / 3), col: i % 3,
			instanceId: `tile-${i}`, challengeId: 'win_games_total' as const,
			label: `Challenge ${i + 1}`, description: '', params: { difficulty: 'medium', target: 1 },
			completed: i < 2, completedBy: i < 2 ? (['local'] as ('local' | 'opponent')[]) : [],
			progress: 0, target: 1, hasProgress: false,
			states: i === 3 ? ['frozen'] : [],
		})),
		localScore: 1, oppScore: 0,
		localName: 'Player 1', opponentName: 'Player 2',
		winner: null, hasWon: false, winCondition: '3', role: 'host',
	} satisfies BingoBoardStatePayload,
	[WebhookEvent.IronManUpdate]: {
		variant: 'standard', role: 'solo',
		localName: 'Player 1', opponentName: null,
		winner: null, pendingCarryStocks: null,
		roster: [
			{ characterId: 20, characterName: 'Falco', depleted: false, completed: false, stocksRemaining: 4, isActive: true },
			{ characterId: 2, characterName: 'Fox', depleted: true, completed: false, stocksRemaining: 0, isActive: false },
		],
		currentCharacter: { characterId: 20, characterName: 'Falco', depleted: false, completed: false, stocksRemaining: 4 },
		opponentRoster: null,
	} satisfies IronManUpdatePayload,
};

const GAME_END_METHODS: Record<number, string> = {
	0: 'unresolved', 1: 'time', 2: 'game', 3: 'resolved', 7: 'no_contest',
};

const DEATH_DIRECTION_MAP: Record<number, PlayerStockDiff['deathDirection']> = {
	0: 'down', 1: 'left', 2: 'right',
	3: 'up', 4: 'star', 5: 'star',
	6: 'up', 7: 'up', 8: 'up', 9: 'up', 10: 'up',
};

// 0 = send instantly (no throttle). >0 = leading+trailing throttle: fires immediately,
// buffers further events, then sends the latest value once at the end of the window.
export const THROTTLE_MS: Partial<Record<WebhookEvent, number>> = {
	[WebhookEvent.GameStart]:   0,
	[WebhookEvent.GameEnd]:     0,
	[WebhookEvent.GameScore]:   0,
	[WebhookEvent.RankChange]:  0,
	[WebhookEvent.StockChange]: 0,
	[WebhookEvent.BingoUpdate]: 0,
	[WebhookEvent.PercentChange]:   300,
	[WebhookEvent.StrikeState]:     200,
	[WebhookEvent.PlayerInfo]:      500,
	[WebhookEvent.BingoBoardState]: 200,
	[WebhookEvent.IronManUpdate]:   200,
};

interface ThrottleState {
	timer: ReturnType<typeof setTimeout> | null;
	latestPayload: unknown;
	hasPending: boolean;
}

@singleton()
export class WebhookService {
	private throttleStates = new Map<string, ThrottleState>();
	private lastGameSettingsId: string | null = null;
	private prevFrameState = new Map<number, FrameState>();
	private currentPlayerConnectCode: string | null = null;
	private cachedPlayers: Player[] | null = null;
	/** The rounds of a match of Bingo or Iron Man that is on stream: then they are the score. */
	private rounds: number[] | null = null;

	constructor(
		@inject('ElectronLog') private log: ElectronLog,
		@inject('LocalEmitter') private localEmitter: TypedEmitter,
		@inject('ClientEmitter') private clientEmitter: TypedEmitter,
		@inject(delay(() => ElectronWebhookStore)) private webhookStore: ElectronWebhookStore,
		@inject(delay(() => ElectronPlayersStore)) private storePlayers: ElectronPlayersStore,
		@inject(delay(() => SecretService)) private secrets: SecretService,
		@inject(delay(() => MessageHandler)) private messageHandler: MessageHandler,
	) {
		this.log.info('Initializing Webhook Service');
		this.initEventListeners();
	}

	private initEventListeners() {
		this.localEmitter.on('CurrentPlayer', (player: CurrentPlayer | undefined) => {
			this.currentPlayerConnectCode = player?.connectCode ?? null;
			this.emitPlayerInfo();
		});

		this.localEmitter.on('CurrentPlayers', (players: Player[] | undefined) => {
			this.cachedPlayers = players ?? null;
			this.emitPlayerInfo();
		});

		this.localEmitter.on('GameSettings', (settings) => {
			if (!settings?.players) return; // only a best of, before the first game
			// Once per game start: offline games repeat matchId/gameNumber, so use the start id when there is one.
			const gameId = (settings as GameStartTypeExtended).gameStartId ?? `${settings.matchInfo?.matchId}-${settings.matchInfo?.gameNumber}-${settings.matchInfo?.tiebreakerNumber ?? 0}`;
			if (gameId === this.lastGameSettingsId) return;
			this.lastGameSettingsId = gameId;
			this.prevFrameState.clear();
			this.dispatch(WebhookEvent.GameStart, this.stripGameStart(settings));
		});

		this.localEmitter.on('PostGameStats', (stats) => {
			if (!stats) return;
			this.dispatch(WebhookEvent.GameEnd, this.stripGameEnd(stats));
		});

		this.localEmitter.on('Minigame', (minigame) => (this.rounds = (minigame?.onStream && minigame.match?.score) || null));

		this.localEmitter.on('GameScore', (score) => {
			this.dispatch(WebhookEvent.GameScore, score);
		});

		this.localEmitter.on('StrikeState', (state: StrikeState | undefined) => {
			if (!state) return;
			const payload = this.stripStrikeState(state);
			// A phone that comes or goes and the timer change nothing in it.
			if (!isEqual(payload, this.getLatestPayload(WebhookEvent.StrikeState))) this.dispatch(WebhookEvent.StrikeState, payload);
		});

		this.localEmitter.on('RankChange', (diff: RankChangeDiff) => {
			this.dispatch(WebhookEvent.RankChange, this.stripRankChange(diff));
		});

		this.localEmitter.on('GameFrame', (frame) => {
			if (!frame) return;
			const ccCode = this.currentPlayerConnectCode;
			// Per slot (doubles: 1 + 3 are team 1): the player before and now, or nobody / out of the game.
			const changes = (this.storePlayers.getCurrentPlayers() ?? []).slice(0, 4).map((player, i) => {
				const index = player?.playerIndex ?? i;
				const post = player && frame.players?.[index]?.post;
				if (!post) return null;
				const prev = this.prevFrameState.get(index);
				const now = { percent: post.percent ?? 0, stocks: post.stocksRemaining ?? 0 };
				this.prevFrameState.set(index, now);
				return prev ? { player, prev, now, died: now.stocks !== prev.stocks ? (post.actionStateId ?? null) : null } : null;
			});
			type Change = (typeof changes)[number] | undefined;
			const you = ccCode ? changes.find((c) => c?.player.connectCode === ccCode) : null;
			const views = <T>(view: (c: Change) => T) => ({ p1: view(changes[0]), p2: view(changes[1]), ...(changes.length > 2 ? { p3: view(changes[2]), p4: view(changes[3]) } : {}), currentPlayer: view(you ?? undefined) });

			if (changes.some((c) => c && Math.round(c.now.percent * 10) !== Math.round(c.prev.percent * 10)))
				this.dispatch(WebhookEvent.PercentChange, views((c) => (c ? this.buildDiff(c.player, c.prev.percent, c.now.percent, ccCode) : null)) satisfies PlayerStatChangePayload);
			if (changes.some((c) => c && c.now.stocks !== c.prev.stocks))
				this.dispatch(WebhookEvent.StockChange, views((c) => (c ? this.buildStockDiff(c.player, c.now.stocks, ccCode, c.died) : null)) satisfies StockChangePayload);
		});

		this.localEmitter.on('BingoChallengeUpdates', (data: BingoChallengeUpdatePayload) => {
			if (!data.webhookData) return;
			this.dispatch(WebhookEvent.BingoUpdate, data.webhookData);
		});

		this.localEmitter.on('BingoState', (data: BingoStatePayload) => {
			if (!data?.session) return;
			this.dispatch(WebhookEvent.BingoBoardState, WebhookService.stripBingoBoardState(data.session));
		});

		this.localEmitter.on('IronManState', (data: IronManStatePayload) => {
			if (!data?.session) return;
			this.dispatch(WebhookEvent.IronManUpdate, WebhookService.stripIronManUpdate(data.session));
		});

		this.clientEmitter.on('TestWebhookProfile', (profileId: string) => {
			this.testProfile(profileId);
		});
	}

	// ── Strip helpers ─────────────────────────────────────────────────────────

	private stageInfo(id: number | null): StageInfo | null {
		if (id == null) return null;
		const name = STAGE_NAMES_BY_ID[id];
		if (!name) return null;
		return { id, name };
	}

	private stripGameStart(settings: GameStartTypeExtended): GameStartPayload {
		return {
			stage: this.stageInfo(settings.stageId ?? null),
			mode: settings.matchInfo?.mode ?? null,
			matchId: settings.matchInfo?.matchId ?? null,
			gameNumber: settings.gameInSet ?? null,
			bestOf: settings.matchInfo?.bestOf ?? null,
			isTeams: settings.isTeams ?? null,
			players: (settings.players ?? [])
				.filter((p) => p != null)
				.map((p) => ({
					playerIndex: p.playerIndex,
					port: p.port,
					characterId: p.characterId,
					characterName: p.characterId != null ? (CHARACTER_NAMES_BY_ID[p.characterId] ?? null) : null,
					characterColor: p.characterColor,
					connectCode: p.connectCode,
					displayName: p.displayName,
				})),
		};
	}

	private stripGameEnd(stats: GameStats): GameEndPayload {
		const method = stats.gameEnd?.gameEndMethod;
		return {
			score: this.rounds ?? stats.score,
			stage: this.stageInfo(stats.settings?.stageId ?? null),
			mode: stats.settings?.matchInfo?.mode ?? null,
			gameEndMethod: method != null ? (GAME_END_METHODS[method] ?? null) : null,
			lrasInitiatorIndex: stats.gameEnd?.lrasInitiatorIndex ?? null,
			timestamp: stats.timestamp ? new Date(stats.timestamp).toISOString() : null,
		};
	}

	private stripStrikeState(state: StrikeState): StrikeStatePayload {
		return {
			p1Name: state.p1Name,
			p2Name: state.p2Name,
			bestOf: state.bestOf,
			score: state.score,
			gameNum: state.gameNum,
			phase: state.phase,
			starters: state.starters.map((id) => this.stageInfo(id)).filter((s): s is StageInfo => s !== null),
			counterpicks: state.counterpicks.map((id) => this.stageInfo(id)).filter((s): s is StageInfo => s !== null),
			strikes: state.strikes.map((id) => this.stageInfo(id)).filter((s): s is StageInfo => s !== null),
			finalStage: this.stageInfo(state.finalStageId),
			currentStriker: state.currentStriker,
			rps: state.rps,
			characters: state.characters,
			dsrStages: {
				p1: state.dsrStages.p1.map((id) => this.stageInfo(id)).filter((s): s is StageInfo => s !== null),
				p2: state.dsrStages.p2.map((id) => this.stageInfo(id)).filter((s): s is StageInfo => s !== null),
			},
			lastWinner: state.lastWinner,
			turn: (() => {
				const turn = strikeTurn(state);
				return { ...turn, name: turn.player === 1 ? state.p1Name : turn.player === 2 ? state.p2Name : null };
			})(),
			stages: [...state.starters, ...state.counterpicks].flatMap((id) => {
				const info = this.stageInfo(id);
				return info ? [{ ...info, status: stageStatus(state, id) as string }] : [];
			}),
			bans: (state.bans ?? []).map((id) => this.stageInfo(id)).filter((s): s is StageInfo => s !== null),
			agreement: state.agreement ? { stage: this.stageInfo(state.agreement.stageId), requestedBy: state.agreement.requestedBy } : null,
			setWinner: state.setWinner ?? null,
			games: state.games
				.filter((g) => !g.warmup)
				.map((g) => ({
					stage: this.stageInfo(g.stageId),
					winner: g.winner,
					p1Char: g.p1Char,
					p2Char: g.p2Char,
				})),
		};
	}

	private stripRankChange(diff: RankChangeDiff): RankChangePayload {
		return {
			connectCode: diff.connectCode,
			displayName: diff.displayName,
			before: this.stripRankProfile(diff.before),
			after: this.stripRankProfile(diff.after),
			diff: diff.diff,
		};
	}

	private stripRankProfile(profile: RankedNetplayProfile): StrippedRankProfile {
		return {
			rating: profile.rating,
			rank: profile.rank,
			wins: profile.wins,
			losses: profile.losses,
			totalGames: profile.totalGames,
			leaderboardPlacement: profile.leaderboardPlacement ?? null,
			characters: (profile.characters ?? []).map((c) => ({
				characterId: c.characterId,
				characterName: c.characterName,
				gameCount: c.gameCount,
			})),
		};
	}

	private buildPlayerInfoEntry(player: Player): PlayerInfoEntry {
		const rank = player.rank?.current;
		return {
			playerIndex: player.playerIndex,
			port: player.port,
			characterId: player.characterId,
			characterName: player.characterId != null ? (CHARACTER_NAMES_BY_ID[player.characterId] ?? null) : null,
			characterColor: player.characterColor,
			connectCode: player.connectCode,
			displayName: player.displayName,
			rank: rank ? { ...this.stripRankProfile(rank), rating: ratingOf(rank) ?? null } : null,
		};
	}

	private emitPlayerInfo() {
		const players = this.cachedPlayers;
		if (!players?.length) return;
		const p1 = players[0] ?? null;
		const p2 = players[1] ?? null;
		const ccCode = this.currentPlayerConnectCode;
		const cpPlayer = ccCode ? (players.find((p) => p.connectCode === ccCode) ?? null) : null;
		const payload: PlayerInfoPayload = {
			p1: p1 ? this.buildPlayerInfoEntry(p1) : null,
			p2: p2 ? this.buildPlayerInfoEntry(p2) : null,
			currentPlayer: cpPlayer ? this.buildPlayerInfoEntry(cpPlayer) : null,
		};
		this.dispatch(WebhookEvent.PlayerInfo, payload);
	}

	private buildDiff(player: Player, prev: number, current: number, ccCode: string | null): PlayerStatDiff {
		return {
			connectCode: player.connectCode ?? null,
			displayName: player.displayName ?? null,
			isCurrentPlayer: Boolean(ccCode && player.connectCode === ccCode),
			prev,
			current,
			diff: current - prev,
		};
	}

	private buildStockDiff(player: Player, current: number, ccCode: string | null, actionStateId: number | null): PlayerStockDiff {
		return {
			connectCode: player.connectCode ?? null,
			displayName: player.displayName ?? null,
			isCurrentPlayer: Boolean(ccCode && player.connectCode === ccCode),
			current,
			deathDirection: actionStateId != null ? (DEATH_DIRECTION_MAP[actionStateId] ?? null) : null,
		};
	}

	static completedByArray(v: BingoTile['completedBy']): ('local' | 'opponent')[] {
		if (v === 'both') return ['local', 'opponent'];
		if (v === 'local') return ['local'];
		if (v === 'opponent') return ['opponent'];
		return [];
	}

	static tileStates(t: BingoTile): string[] {
		const states: string[] = [];
		if (t.frozen) states.push('frozen');
		return states;
	}

	static stripBingoBoardState(session: NonNullable<BingoStatePayload['session']>): BingoBoardStatePayload {
		const size = session.board.size;
		const win = session.winState;
		return {
			size,
			tiles: session.board.tiles.map((t, i) => {
				const { completedBy, frozen, frozenUntil, frozenForOpponent, ...rest } = t;
				return {
					...rest,
					index: i,
					row: Math.floor(i / size),
					col: i % size,
					completedBy: WebhookService.completedByArray(completedBy),
					states: WebhookService.tileStates(t),
				};
			}),
			localScore: win?.localScore ?? 0,
			oppScore: win?.oppScore ?? null,
			localName: session.localName,
			opponentName: session.opponentName ?? null,
			winner: win?.localWinner ? 'local' : win?.oppWinner ? 'opponent' : null,
			hasWon: win?.hasWon ?? false,
			winCondition: String(session.settings.winCondition),
			role: session.role,
		};
	}

	static stripIronManUpdate(session: NonNullable<IronManStatePayload['session']>): IronManUpdatePayload {
		const charName = (id: number) => IRONMAN_CHAR_NAMES[id] ?? CHARACTER_NAMES_BY_ID[id] ?? `Character ${id}`;
		const mapSlots = (roster: typeof session.localRoster, activeIndex: number): IronManCharSlotWebhook[] =>
			roster.slots.map((slot, i) => ({ ...slot, characterName: charName(slot.characterId), isActive: i === activeIndex }));
		const local = session.localRoster;
		const activeSlot = local.slots[local.currentIndex] ?? null;
		return {
			variant: session.settings.variant,
			role: session.role,
			localName: session.localName,
			opponentName: session.opponentName ?? null,
			winner: session.winner,
			pendingCarryStocks: session.pendingCarryStocks,
			roster: mapSlots(local, local.currentIndex),
			currentCharacter: activeSlot ? { ...activeSlot, characterName: charName(activeSlot.characterId) } : null,
			opponentRoster: session.opponentRoster
				? mapSlots(session.opponentRoster, session.opponentRoster.currentIndex)
				: null,
		};
	}

	// ── Test / dispatch ───────────────────────────────────────────────────────

	private async testProfile(profileId: string) {
		const profile = this.webhookStore.getProfiles().find((p) => p.id === profileId);
		if (!profile) return;
		const failed: string[] = [];
		for (const event of profile.events) {
			await this.send(profile, event, DUMMY_PAYLOADS[event]).catch((err: Error) => {
				failed.push(err.message);
				this.log.error(`Webhook test "${profile.name}" (${event}) failed: ${err.message}`);
			});
		}
		if (failed.length) this.messageHandler.sendHostMessage('Notification', `"${profile.name}" didn't work: ${failed[0]}`, NotificationType.Warning, 8000);
		else this.messageHandler.sendHostMessage('Notification', `"${profile.name}" works`, NotificationType.Success, 3000);
	}

	/** Latest payload per event — flows can POST these ("send the current X payload"). */
	private latestPayloads = new Map<WebhookEvent, unknown>();

	getLatestPayload(eventName: WebhookEvent): unknown {
		return this.latestPayloads.get(eventName) ?? null;
	}

	private dispatch<T>(eventName: WebhookEvent, payload: T) {
		// Flows react to the same detected changes, whether or not any webhook is configured.
		this.latestPayloads.set(eventName, payload);
		this.localEmitter.emit('GameEvent', eventName, payload);
		if (!this.webhookStore.getEnabled()) return;
		const throttleMs = THROTTLE_MS[eventName] ?? 50;
		const profiles = this.webhookStore
			.getProfiles()
			.filter((p) => p.enabled && p.events.includes(eventName));

		for (const profile of profiles) {
			const key = `${profile.id}:${eventName}`;
			const doSend = (p: T) => this.send(profile, eventName, p).catch((err: Error) => {
				this.log.error(`Webhook "${profile.name}" (${eventName}) failed: ${err.message}`);
			});

			if (throttleMs === 0) {
				doSend(payload);
				continue;
			}

			let state = this.throttleStates.get(key);
			if (!state) {
				state = { timer: null, latestPayload: null, hasPending: false };
				this.throttleStates.set(key, state);
			}
			state.latestPayload = payload;

			if (!state.timer) {
				// Leading edge — send immediately and open the throttle window
				doSend(payload);
				state.hasPending = false;
				state.timer = setTimeout(() => {
					state!.timer = null;
					if (state!.hasPending) {
						state!.hasPending = false;
						doSend(state!.latestPayload as T);
					}
				}, throttleMs);
			} else {
				// Within window — mark latest as pending for trailing send
				state.hasPending = true;
			}
		}
	}

	private async send<T>(profile: WebhookProfile, eventName: WebhookEvent, payload: T) {
		const body: WebhookPayload<T> = {
			eventName,
			timestamp: new Date().toISOString(),
			payload,
		};
		const { url, bearerToken, oauth } = webhookRequest(profile);
		const request = this.secrets.request();
		await request.send((secret) => fillSecrets(url, secret), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), bearerToken, oauth, seconds: 30 });
	}
}
