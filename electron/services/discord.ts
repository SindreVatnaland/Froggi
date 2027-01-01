import type { ElectronLog } from 'electron-log';
import { delay, inject, singleton } from 'tsyringe';
import { Client, Presence } from 'discord-rpc';
import { LiveStatsScene } from '../../frontend/src/lib/models/enum';
import type { GameStartTypeExtended } from '../../frontend/src/lib/models/types/slippiData';
import type { BingoSession, BingoLobbyPayload } from '../../frontend/src/lib/models/types/bingo';
import type { IronManLobbyPayload, IronManSession } from '../../frontend/src/lib/models/types/ironman';
import { ElectronLiveStatsStore } from './store/storeLiveStats';
import { ElectronPlayersStore } from './store/storePlayers';
import { ElectronGamesStore } from './store/storeGames';
import { ElectronCurrentPlayerStore } from './store/storeCurrentPlayer';
import { ElectronFroggiStore } from './store/storeFroggi';
import { TypedEmitter } from '../../frontend/src/lib/utils/customEventEmitter';
import { MessageHandler } from './messageHandler';
import { ElectronStrikeStore } from './store/storeStrike';
import { throttle } from 'lodash';
import { BUILD_DISCORD_CLIENT_ID } from './reportWebhooks';
import { FROGGI_URL, gameButtons, gameLine, gamePicture, rankLine, scoreLine, shortName, type GameOnDiscord } from '../utils/discordStatus';

/** Discord's own fields the library doesn't know. */
type Status = Presence & {
	/** The stage's own picture, for a Discord that takes no other. */
	plainImage?: string;
	/** What a click on the picture opens. */
	imageUrl?: string;
	/** The friends list shows the line with the score instead of "Froggi". */
	scoreInList?: boolean;
};

@singleton()
export class DiscordRpc {
	rpc: Client = new Client({ transport: 'ipc' });
	activity: Status;
	/** Discord refused what is new (an old version): only what every version takes. */
	private plain = false;
	private activeBingoSession: BingoSession | null = null;
	/** An open minigame lobby: friends join it with Discord's Join button. */
	private activeLobby: { game: 'Bingo' | 'Iron Man'; lobby: BingoLobbyPayload | IronManLobbyPayload } | null = null;
	private activeIronManSession: IronManSession | null = null;
	/** The code of the game this Froggi hosts: what Discord's Join button hands to a friend. */
	private code: string | undefined;

	constructor(
		@inject('ElectronLog') private log: ElectronLog,
		@inject('LocalEmitter') private localEmitter: TypedEmitter,
		@inject(delay(() => ElectronGamesStore)) private storeGames: ElectronGamesStore,
		@inject(delay(() => ElectronLiveStatsStore)) private storeLiveStats: ElectronLiveStatsStore,
		@inject(delay(() => ElectronPlayersStore)) private storePlayers: ElectronPlayersStore,
		@inject(delay(() => ElectronCurrentPlayerStore))
		private storeCurrentPlayer: ElectronCurrentPlayerStore,
		@inject(delay(() => MessageHandler)) private messageHandler: MessageHandler,
		@inject(delay(() => ElectronFroggiStore)) private storeFroggi: ElectronFroggiStore,
		@inject(delay(() => ElectronStrikeStore)) private storeStrike: ElectronStrikeStore,
	) {
		this.initDiscordJs();
	}

	initDiscordJs() {
		this.log.info('Initializing Discord RPC');
		const clientId = (BUILD_DISCORD_CLIENT_ID || process.env.DISCORD_FROGGI_CLIENT_ID || '').trim();
		if (!clientId) {
			this.log.warn('Discord RPC client id not set (BUILD_DISCORD_CLIENT_ID / DISCORD_FROGGI_CLIENT_ID) — skipping Rich Presence');
			return;
		}
		this.rpc
			.login({ clientId })
			.catch((err) => this.log.error('err', err));
		// As soon as Discord is closed the last name they used counts again.
		(this.rpc as unknown as NodeJS.EventEmitter).on('disconnected', () => this.messageHandler.setDiscordName(null));
		this.rpc.on('ready', async () => {
			this.initDiscordEvents();
			this.tellName();
			this.updateActivity();
			try {
				await (this.rpc as Client & { subscribe: (event: string, cb: (data: unknown) => void) => Promise<unknown> })
					.subscribe('ACTIVITY_JOIN', (data: unknown) => {
						const secret = (data as { secret?: string })?.secret;
						this.log.info('Discord ACTIVITY_JOIN received');
						// As if the person had typed the code.
						if (secret) this.messageHandler.sendHostMessage('JoinWithCode', secret);
					});
				this.log.info('Discord: subscribed to ACTIVITY_JOIN');
			} catch (err) {
				this.log.warn('Discord: ACTIVITY_JOIN subscription failed (likely needs OAuth):', err);
			}
		});
	}

	/** For the feedback form and the AI's reports: the name friends find them by. Nothing while the person has Discord switched off in Settings. */
	private tellName() {
		this.messageHandler.setDiscordName((this.storeFroggi.getDiscordStatusEnabled() && this.rpc.user?.username) || null);
	}

	/** The live game's public address, when the person wants the button. */
	private liveUrl(): string | undefined {
		const url = this.storeFroggi.getDiscordWatchLive() ? this.messageHandler.getPublicUrl() : undefined;
		return url && `${url.replace(/\/$/, '')}/live`;
	}

	/** The game that is played, or the last one until the next begins. */
	private setGameActivity(between: boolean) {
		const settings = this.storeLiveStats.getGameSettings(), frame = this.storeLiveStats.getGameFrame();
		const game: GameOnDiscord = {
			between, frame, stageId: settings?.stageId, mode: settings?.matchInfo?.mode,
			score: this.storeGames.getGameScore(), // of the two who play, not a minigame's rounds
			bestOf: this.storeLiveStats.getBestOf(),
			players: (this.storePlayers.getCurrentPlayers() ?? []).filter((player) => player.characterId != null), // alone (Home-Run Contest) Froggi makes up the second
			teamNames: this.storePlayers.getTeamNames(),
			set: this.storeStrike.getStrikeState(),
			live: between ? undefined : this.liveUrl(),
		};
		const { image, stage, text } = gamePicture(game);
		this.activity = {
			...this.activity,
			...NO_PARTY, // a game on Slippi can't be joined
			details: gameLine(game),
			state: scoreLine(game),
			scoreInList: true,
			buttons: between ? [{ label: 'Get Froggi', url: FROGGI_URL }] : gameButtons(game),
			largeImageKey: image,
			plainImage: stage,
			largeImageText: text,
			imageUrl: game.live,
			startTimestamp: undefined,
			endTimestamp: between ? undefined : Date.now() + (8 * 60 - (frame?.frame ?? -120) / 60) * 1000, // two seconds until "GO"
		};
	}

	/** A game of the person's own runs, not somebody's broadcast. */
	private get playing(): boolean {
		const { playing } = this.storeLiveStats;
		return !!playing && !(playing as GameStartTypeExtended).isBroadcast;
	}

	/** The last game stays until the scene goes to the menu, or another set waits for its first one. Not a replay. */
	private isBetween(): boolean {
		const { gameStartId, isReplay, isBroadcast, isSimulated } = this.storeLiveStats.getGameSettings() ?? {}, scene = this.storeLiveStats.getStatsScene();
		if (!gameStartId || isReplay || isBroadcast || isSimulated || [LiveStatsScene.Menu, LiveStatsScene.WaitingForDolphin].includes(scene)) return false;
		return scene === LiveStatsScene.InGame || this.storeGames.getGameScore().some(Boolean); // (its score comes a moment after its end)
	}

	/** What goes on now, whatever it said before. A minigame goes before its games, a game before a lobby that waits. */
	private setActivity() {
		if (this.activeBingoSession) this.setBingoActivity(this.activeBingoSession);
		else if (this.activeIronManSession) this.setIronManActivity(this.activeIronManSession);
		else if (this.playing) this.setGameActivity(false);
		else if (this.activeLobby) this.setLobbyActivity(this.activeLobby);
		else if (this.isBetween()) this.setGameActivity(true);
		else this.setMenuActivity();
	}

	private async setRank() {
		const rank = (await this.storeCurrentPlayer.getCurrentPlayer())?.rank?.current;
		this.activity = { ...this.activity, smallImageKey: rankImageKey(rank?.rank), smallImageText: rankLine(rank) };
	}

	private initDiscordEvents = () => {
		// The switches in Settings: off takes the status away at once, on brings back what is going on now.
		this.localEmitter.on('FroggiSettings', (settings) => (settings?.discordStatusEnabled === false ? void this.rpc.clearActivity(process.pid) : this.updateActivity()));
		this.localEmitter.on('FroggiSettings', () => this.tellName());
		for (const event of ['RemoteAccessStatus', 'TailscaleStatus', 'LiveStatsSceneChange', 'DolphinConnectionState', 'GameSettings', 'GameScore', 'PostGameStats', 'GameEndWithoutReplay',
			'CurrentPlayers', 'TeamNames', 'StrikeState', 'DirectState', 'BingoLobbyState', 'IronManLobbyState', 'BingoState', 'IronManState'] as const) this.localEmitter.on(event, () => this.updateActivity());
		// Stocks, percent and the time left. A minigame shows none of them.
		this.localEmitter.on('GameFrame', () => this.playing && !this.activeBingoSession && !this.activeIronManSession && this.updateActivity());

		this.localEmitter.on('DirectState', (direct) => (this.code = direct?.role === 'host' ? direct.code : undefined));
		const onLobby = (game: 'Bingo' | 'Iron Man', lobby: BingoLobbyPayload | IronManLobbyPayload | null) => {
			if (lobby) this.activeLobby = { game, lobby };
			else if (this.activeLobby?.game === game) this.activeLobby = null;
		};
		this.localEmitter.on('BingoLobbyState', (lobby) => onLobby('Bingo', lobby));
		this.localEmitter.on('IronManLobbyState', (lobby) => onLobby('Iron Man', lobby));
		this.localEmitter.on('BingoState', ({ session }) => (this.activeBingoSession = session));
		this.localEmitter.on('IronManState', ({ session }) => (this.activeIronManSession = session));
	};

	/**
	 * Party + join fields for a minigame presence.
	 * - Discord only shows the "Join" button when secrets.join is paired with a party (id + size).
	 * - joinSecret is set only for the host and only while there's room (party not full).
	 * - The join secret is the short code; the guest gets it with ACTIVITY_JOIN, as if they had typed it.
	 * - Solo sessions get no party (nothing to join).
	 */
	private buildPartyJoin(
		gameKey: string,
		role: 'solo' | 'host' | 'guest' | 'local',
		opponentConnected: boolean,
	): Pick<Presence, 'partyId' | 'partySize' | 'partyMax' | 'joinSecret'> {
		if (role === 'solo' || role === 'local') {
			return NO_PARTY;
		}
		const hasRoom = !opponentConnected; // party is 2 max for now
		const joinSecret = role === 'host' && hasRoom ? this.code : undefined;
		return {
			partyId: `froggi-${gameKey}`,
			partySize: opponentConnected ? 2 : 1,
			partyMax: 2,
			joinSecret,
		};
	}

	/** Nothing to join: who looks can watch, or get Froggi. */
	private openButtons() {
		const live = this.liveUrl();
		return [...(live ? [{ label: 'Watch live', url: live }] : []), { label: 'Get Froggi', url: FROGGI_URL }];
	}

	private setLobbyActivity({ game, lobby }: NonNullable<typeof this.activeLobby>) {
		const party = this.buildPartyJoin(`${game.replace(' ', '').toLowerCase()}-lobby`, lobby.role, lobby.opponentConnected);
		const state = lobby.opponentConnected
			? `${shortName(lobby.opponentName)} connected`
			: 'Waiting for a friend';
		this.activity = {
			...this.activity,
			...OTHER,
			details: `${game}, lobby`,
			state,
			startTimestamp: undefined,
			endTimestamp: undefined,
			largeImageKey: 'froggi',
			largeImageText: 'Lobby',
			smallImageKey: undefined,
			buttons: party.joinSecret ? undefined : this.openButtons(),
			...party,
		};
	}

	private setBingoActivity(session: BingoSession) {
		const { board, settings, localName, opponentName, role, startedAt, winState } = session;
		const wc = winConditionLabel(settings.winCondition);
		const scoreTarget = winState?.scoreTarget ?? 1;
		const localScore = winState?.localScore ?? 0;
		const oppScore = winState?.oppScore ?? 0;
		const localPct = Math.round((localScore / scoreTarget) * 100);
		const oppPct = Math.round((oppScore / scoreTarget) * 100);

		const state = role === 'solo'
			? `${localPct}%, ${settings.difficulty}`
			: `${shortName(localName)} ${localPct}%, ${shortName(opponentName)} ${oppPct}%`;

		const hasCountdown = settings.timer?.enabled && settings.timer.durationMinutes > 0;
		const endTs = hasCountdown ? startedAt + settings.timer.durationMinutes * 60 * 1000 : undefined;

		const party = this.buildPartyJoin(`bingo-${board.id}`, role, session.opponentConnected);
		this.activity = {
			...this.activity,
			...OTHER,
			details: `Bingo ${board.size}x${board.size}, ${wc.toLowerCase()}`,
			scoreInList: true,
			state: state.slice(0, 128),
			startTimestamp: hasCountdown ? undefined : startedAt,
			endTimestamp: endTs,
			largeImageKey: 'bingo',
			largeImageText: 'Bingo',
			smallImageKey: undefined,
			buttons: party.joinSecret ? undefined : this.openButtons(),
			...party,
		};
	}

	private setIronManActivity(session: IronManSession) {
		const { settings, localRoster, opponentRoster, localName, opponentName, role, startedAt, winner } = session;
		const variantLabel = settings.variant === 'standard' ? 'Standard'
			: settings.variant === 'full_roster' ? 'Full roster'
			: 'Challenge';
		const localProgress = settings.variant === 'standard'
			? localRoster.slots.filter(s => !s.depleted).length
			: localRoster.slots.filter(s => s.completed).length;
		const total = localRoster.slots.length;

		let state: string;
		if (winner) {
			state = winner === 'local' ? `${shortName(localName)} wins!` : `${shortName(opponentName)} wins!`;
		} else if (role === 'solo') {
			state = `${localProgress}/${total}, ${variantLabel.toLowerCase()}`;
		} else {
			const oppProgress = opponentRoster
				? (settings.variant === 'standard'
					? opponentRoster.slots.filter(s => !s.depleted).length
					: opponentRoster.slots.filter(s => s.completed).length)
				: 0;
			state = `${shortName(localName)} ${localProgress}/${total}, ${shortName(opponentName)} ${oppProgress}/${opponentRoster?.slots.length ?? total}`;
		}

		const party = this.buildPartyJoin(`ironman-${startedAt}`, role, session.opponentConnected);
		this.activity = {
			...this.activity,
			...OTHER,
			details: `Iron Man, ${variantLabel.toLowerCase()}, ${total} characters`,
			scoreInList: true,
			state: state.slice(0, 128),
			startTimestamp: startedAt,
			endTimestamp: undefined,
			largeImageKey: 'ironman',
			largeImageText: 'Iron Man',
			smallImageKey: undefined,
			buttons: party.joinSecret ? undefined : this.openButtons(),
			...party,
		};
	}

	private setMenuActivity() {
		this.activity = {
			...this.activity,
			...OTHER,
			...NO_PARTY,
			buttons: [{ label: 'Get Froggi', url: FROGGI_URL }],
			details: 'In the menu',
			state: this.activity.smallImageText,
			startTimestamp: undefined,
			endTimestamp: undefined,
			largeImageKey: 'menu',
			largeImageText: 'In the menu',
		};
	}

	/** Something changed. What goes on two seconds later goes out: a game starts and ends with many events at once. */
	updateActivity = throttle(async () => {
		try {
			await this.setRank();
			if (!this.storeFroggi.getDiscordStatusEnabled()) return;
			this.setActivity();
			const send = (this.rpc as Client & { request: (cmd: string, args: unknown) => Promise<unknown> }).request.bind(this.rpc);
			send('SET_ACTIVITY', { pid: process.pid, activity: this.payload() }).catch((err: Error) => {
				if (this.plain) return this.log.warn('Discord refused the status:', err?.message);
				this.log.warn('Discord refused the status, once more without what is new:', err?.message);
				this.plain = true;
				this.updateActivity();
			});
		} catch (err) {
			this.log.error(err);
		}
	}, 2000, { leading: false });

	/** As Discord wants it. Not through setActivity(): that strips the buttons before sending. */
	private payload(): Record<string, unknown> {
		const a = this.activity;
		return {
			state: a.state,
			details: a.details,
			instance: false,
			...(a.scoreInList && a.state && !this.plain && { status_display_type: 1 }),
			...((a.startTimestamp || a.endTimestamp) && { timestamps: { start: a.startTimestamp ? Number(a.startTimestamp) : undefined, end: a.endTimestamp ? Number(a.endTimestamp) : undefined } }),
			...((a.largeImageKey || a.largeImageText || a.smallImageKey) && {
				assets: {
					large_image: this.plain ? (a.plainImage ?? a.largeImageKey) : a.largeImageKey,
					large_text: a.largeImageText,
					small_image: a.smallImageKey,
					small_text: a.smallImageText,
					...(a.imageUrl && !this.plain && { large_url: a.imageUrl }),
				},
			}),
			// Party enables Discord's "X of Y" display and is required for the Join button.
			...(a.partyId && { party: { id: a.partyId, size: [a.partySize ?? 1, a.partyMax ?? 2] } }),
			// The Join button only shows when secrets.join AND party are both there, and never together with other buttons.
			...(a.joinSecret && a.partyId ? { secrets: { join: a.joinSecret } } : a.buttons?.length ? { buttons: a.buttons } : {}),
		};
	}
}

const NO_PARTY = { joinSecret: undefined, partyId: undefined, partySize: undefined, partyMax: undefined };
/** Not a game: Discord's own picture and name in the friends list. */
const OTHER = { plainImage: undefined, imageUrl: undefined, scoreInList: undefined };

// ── Helpers ───────────────────────────────────────────────────────────────────

const rankImageKey = (rank: string | undefined): string | undefined => {
	if (!rank || rank === 'UNRANKED') return undefined;
	return rank.toLowerCase().replace(/ /g, '_');
};

const winConditionLabel = (wc: import('../../frontend/src/lib/models/types/bingo').BingoWinCondition): string => {
	if (wc === 'full') return 'Full board';
	if (wc === 'lockout') return 'Lockout';
	if (wc === 'rowcontrol') return 'Row control';
	return `${wc} line${wc > 1 ? 's' : ''}`;
};
