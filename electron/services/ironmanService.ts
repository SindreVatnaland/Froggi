import { delay, inject, singleton } from 'tsyringe';
import { ElectronSettingsStore } from './store/storeSettings';
import { DirectService } from './directService';
import type { ElectronLog } from 'electron-log';
import type { App } from 'electron';
import crypto from 'crypto';
import { isEqual } from 'lodash';
import { TypedEmitter } from '../../frontend/src/lib/utils/customEventEmitter';
import { findLocalPlayer, getDuelWinner, isTimeout } from '../../frontend/src/lib/utils/gamePredicates';
import { countsForMinigame, flippedMatch, isMatch, MATCH_LENGTHS, newMatch, nextRound, roundWon } from '../../frontend/src/lib/utils/minigame';
import { scopedLog } from '../utils/logger';
import { isSomebodyElse, PeerLink } from '../utils/peerLink';
import { FriendGame, type RunningGame } from '../utils/friendGame';
import { NotificationType } from '../../frontend/src/lib/models/enum';
import { MessageHandler } from './messageHandler';
import { IRONMAN_CHAR_NAMES, IRONMAN_CHARS } from '../../frontend/src/lib/models/types/ironman';
import type {
	IronManSession,
	IronManRoster,
	IronManSettings,
	IronManLobbyPayload,
	IronManLeaderboardEntry,
} from '../../frontend/src/lib/models/types/ironman';
import type { GameStartTypeExtended, GameStats } from '../../frontend/src/lib/models/types/slippiData';
import type { MinigameMatch } from '../../frontend/src/lib/models/types/minigame';
import type { FrameEntryType } from '../../frontend/src/lib/models/types/slippiTypes';

interface IronManPeerMessage {
	type:
		| 'IronManJoin' // guest → host
		| 'IronManWelcome' // host → guest: the rules, and once it has started (also the next round) the host's roster and the guest's own as the host has it
		| 'IronManSettingsUpdate' // host → guest
		| 'IronManStart' // both ways: "I have chosen", with the roster
		| 'IronManRosterUpdate' // both ways, after every game: each Froggi keeps its own player's roster, and the host says who won
		| 'IronManStop' // host → guest
		| 'IronManLeave' // guest → host: for good, not a lost connection
		| 'OpponentFrame'; // both ways: watch each other
	version?: string;
	playerName?: string;
	connectCode?: string;
	settings?: IronManSettings;
	roster?: IronManRoster;
	yours?: IronManRoster;
	/** From the host, as the guest sees it. */
	match?: MinigameMatch;
	/** From the guest: the round that the roster is for. One from the round before comes too late. */
	roundId?: string;
	opponent?: RunningGame;
	/** How long the run has been going, in ms: the two clocks may differ. */
	elapsed?: number;
}

/** The running game, from its start: which port is whose, and who they play. */
/** Carry-over: the last winner SDs down to the stocks they kept. */
type Carry = { winner: 'my' | 'opp'; stocks: number } | null;

interface CurrentGame {
	my: number;
	opp: number | null;
	myChar: number;
	oppChar: number | null;
	/** The opponent is the friend we are connected to (their connect code), or P2 in a local game. */
	againstFriend: boolean;
	counts: boolean;
	/** What was to be carried over when it started: a rematch starts with the same. */
	carry: Carry;
}

/** A roster from the other Froggi: checked, because it comes from outside. */
const isRoster = (roster: IronManRoster | undefined): roster is IronManRoster =>
	Array.isArray(roster?.slots) && roster!.slots.length > 0 && roster!.slots.length <= IRONMAN_CHARS.length
	&& roster!.slots.every((slot) => IRONMAN_CHARS.some((id) => id === slot?.characterId));

/** The rules from the other Froggi: everything that is read from them later is there. */
const isSettings = (settings: IronManSettings | undefined): settings is IronManSettings =>
	['standard', 'full_roster', 'challenge'].includes(settings?.variant as string) && ['free', 'fixed', 'random'].includes(settings!.charOrder)
	&& Number.isInteger(settings!.rosterSize) && Number.isInteger(settings!.stocksPerChar) && MATCH_LENGTHS.includes(settings!.bestOf ?? 1);

/** The same characters, all still to be played. */
const full = (roster: IronManRoster, { stocksPerChar }: IronManSettings): IronManRoster => ({
	slots: roster.slots.map((slot) => ({ ...slot, depleted: false, completed: false, stocksRemaining: stocksPerChar })), currentIndex: 0,
});

@singleton()
export class IronManService {
	private session: IronManSession | null = null;
	private lobby: IronManLobbyPayload | null = null;

	/** From Slippi. Without one I'm Player 1 here, and Player 2 at my friend's. */
	private playerName?: string;
	/** The port of my last online game, for games without connect codes. */
	private lastIndex: number | null = null;

	private link: PeerLink<IronManPeerMessage>;
	readonly friend: FriendGame;
	private peerCode: string | null = null;
	/** The friend has started and I have not: their roster waits here, and the host's match. */
	private peerRoster: IronManRoster | null = null;
	private hostMatch: MinigameMatch | undefined;

	private game: CurrentGame | null = null;
	private gameStartId: string | undefined;
	private carry: Carry = null;
	private wins = 0;

	constructor(
		@inject('ElectronLog') private log: ElectronLog,
		@inject('App') private app: App,
		@inject('LocalEmitter') private localEmitter: TypedEmitter,
		@inject('ClientEmitter') private clientEmitter: TypedEmitter,
		@inject(delay(() => MessageHandler)) private messageHandler: MessageHandler,
		@inject(delay(() => ElectronSettingsStore)) private settingsStore: ElectronSettingsStore,
		@inject(delay(() => DirectService)) private direct: DirectService,
	) {
		this.log = scopedLog(this.log, 'IronMan');
		this.link = new PeerLink(this.log, this.app.getVersion(), {
			fromGuest: (message) => this.onGuestMessage(message),
			fromHost: (message) => this.onHostMessage(message),
			gone: () => this.onPeerGone(),
			failed: (reason) => this.notify(reason),
		});
		this.link.host(this.messageHandler.ironManPeerWss, () => !!this.lobby || this.session?.role === 'host');
		this.friend = new FriendGame(this.localEmitter, this.messageHandler, this.link, (players) => this.findMe(players)?.playerIndex);
		this.initEventListeners();
	}

	// ── A friend ──────────────────────────────────────────────────────────────

	private get introduction() {
		return { version: this.app.getVersion(), playerName: this.playerName, connectCode: this.settingsStore.getCurrentPlayerConnectCode() };
	}

	/** Host: from the friend who joined. */
	private onGuestMessage(message: IronManPeerMessage) {
		switch (message.type) {
			case 'IronManJoin': {
				const opponentName = message.playerName ?? 'Player 2';
				if (this.session && isSomebodyElse(this.peerCode, message.connectCode)) {
					this.notify(`${opponentName} joined instead of ${this.session.opponentName}.`);
					this.openLobby(this.session.settings);
				}
				this.peerCode = message.connectCode ?? null;
				if (this.lobby) {
					Object.assign(this.lobby, { opponentConnected: true, opponentName });
					this.sendLobby();
				} else if (this.session) {
					Object.assign(this.session, { opponentConnected: true, opponentName });
					this.emitState();
				}
				this.sendRun();
				this.log.info('A friend joined');
				break;
			}
			case 'IronManStart':
			case 'IronManRosterUpdate':
				if (this.session?.opponentRoster && message.roundId !== this.session.match?.roundId) return;
				if (message.type === 'IronManStart') this.onPeerStart(message.roster);
				else this.onPeerRoster(message.roster);
				break;
			case 'IronManLeave':
				if (!this.session || this.session.match?.winner) return; // a result stays until somebody plays on
				this.notify(`${this.session.opponentName} left the game.`);
				this.openLobby(this.session.settings);
				break;
			case 'OpponentFrame': this.onFriendGame(message.opponent); break;
		}
	}

	/** Host: nothing runs, and a friend may come in. */
	private openLobby(settings: IronManSettings) {
		this.session = null;
		this.endGame();
		this.lobby = { role: 'host', opponentConnected: false, opponentName: null, localName: this.playerName ?? 'Player 1', settings };
		this.direct.game = 'ironman';
		this.sendLobby();
		this.emitState();
	}

	/** Host: the rules, and where the run is. */
	private sendRun() {
		const { settings, localRoster, opponentRoster, match, startedAt, endedAt = Date.now() } = this.session ?? {};
		this.link.send({
			type: 'IronManWelcome', ...this.introduction, settings: settings ?? this.lobby?.settings, roster: localRoster, yours: opponentRoster ?? undefined,
			match: match && flippedMatch(match), elapsed: startedAt && endedAt - startedAt,
		});
	}

	/** My roster, and from the host who won. */
	private sendRoster(type: 'IronManStart' | 'IronManRosterUpdate') {
		const { role, localRoster, match } = this.session!;
		this.link.send({ type, roster: localRoster, ...(role === 'host' ? { match: flippedMatch(match!) } : { roundId: match?.roundId }) });
	}

	/** Guest: the host decides who won. */
	private onHostMatch(match: MinigameMatch | undefined) {
		if (!isMatch(match)) return;
		this.hostMatch = match;
		if (this.session?.role !== 'guest') return;
		this.session.match = match;
		this.session.winner = match.roundWinner === 'draw' ? null : match.roundWinner;
		if (match.roundWinner) this.session.endedAt ??= Date.now();
	}

	private onFriendGame(game: RunningGame | undefined) {
		const before = this.friend.character;
		this.friend.receive(game);
		if (this.friend.character !== before) this.sendCurrentChars();
	}

	private onFriendGone() {
		if (!this.friend.theirs) return;
		this.friend.gone();
		this.sendCurrentChars();
	}

	/** Guest: from the host. */
	private onHostMessage(message: IronManPeerMessage) {
		switch (message.type) {
			case 'IronManWelcome': this.onWelcome(message); break;
			case 'IronManSettingsUpdate': this.onHostSettings(message.settings); break;
			case 'IronManStart':
				this.onHostMatch(message.match);
				this.onPeerStart(message.roster);
				break;
			case 'IronManRosterUpdate':
				this.onHostMatch(message.match);
				this.onPeerRoster(message.roster);
				break;
			case 'IronManStop': this.stopSession(); break;
			case 'OpponentFrame': this.onFriendGame(message.opponent); break;
		}
	}

	private connectToHost(hostUrl: string) {
		if (this.session && this.session.role !== 'guest') {
			this.session = null;
			this.emitState();
		}
		this.forgetPeer();
		this.link.connect(() => this.direct.socketTo('ironman', hostUrl), { type: 'IronManJoin', ...this.introduction });
	}

	private onWelcome({ playerName, connectCode, settings: rules, roster, yours, match, elapsed }: IronManPeerMessage) {
		const settings = isSettings(rules) ? rules : undefined;
		this.peerCode = connectCode ?? null;
		if (settings && isRoster(roster) && isRoster(yours) && isMatch(match)) {
			if (this.session?.match?.roundId === match.roundId) {
				// Back after a lost connection: the run goes on. My own roster is the newer one.
				this.session.opponentConnected = true;
				this.onHostMatch(match);
				this.onPeerRoster(roster);
				this.sendRoster('IronManStart');
				return;
			}
			// The next round, or into a run that goes already (Froggi was closed, or somebody left): with the characters that are left.
			this.startSession({
				settings, localRoster: yours, opponentRoster: roster, role: 'guest', localName: this.playerName ?? 'Player 1', opponentName: playerName ?? 'Player 2',
				localPlayerIndex: this.lastIndex, opponentConnected: true, startedAt: 0, winner: null, pendingCarryStocks: null, match,
			}, Number(elapsed) || 0);
			return;
		}
		this.openGuestLobby(playerName ?? 'Player 2', settings);
		this.onHostMatch(match);
		this.onPeerStart(roster);
	}

	/** The host changed the rules: a guest who was ready chooses again. */
	private onHostSettings(settings: IronManSettings | undefined) {
		if (!isSettings(settings) || this.session?.opponentRoster || isEqual(this.session?.settings, settings)) return;
		const hostName = this.session?.opponentName ?? this.lobby?.opponentName ?? null;
		if (this.session) this.notify(`${hostName ?? 'The host'} changed the rules. Choose again.`);
		this.openGuestLobby(hostName, settings);
	}

	private openGuestLobby(opponentName: string | null, settings: IronManSettings | undefined) {
		if (this.session) {
			this.session = null;
			this.emitState();
		}
		this.peerRoster = null;
		this.hostMatch = undefined;
		this.lobby = { role: 'guest', opponentConnected: true, opponentName, localName: this.playerName ?? 'Player 1', settings };
		this.sendLobby();
	}

	/** The friend pressed Start or Ready. The run begins when both have. */
	private onPeerStart(roster: IronManRoster | undefined) {
		if (!isRoster(roster)) return;
		if (this.session) {
			if (!this.session.opponentRoster) Object.assign(this.session, { startedAt: Date.now(), gameBefore: this.gameStartId });
			this.onPeerRoster(roster);
			return;
		}
		if (!this.lobby) return;
		this.peerRoster = roster;
		const { settings } = this.lobby;
		if (this.lobby.role === 'guest' && settings?.charSelection === 'random' && settings.randomSync === 'shared') {
			// The host drew one roster for both.
			this.startSession({
				settings,
				localRoster: full(roster, settings),
				opponentRoster: roster,
				role: 'guest',
				localName: this.playerName ?? 'Player 1',
				opponentName: this.lobby.opponentName,
				localPlayerIndex: this.lastIndex,
				opponentConnected: true,
				startedAt: Date.now(),
				winner: null,
				pendingCarryStocks: null,
				match: this.hostMatch,
			});
			return;
		}
		this.lobby.opponentReady = true;
		this.sendLobby();
	}

	private onPeerRoster(roster: IronManRoster | undefined) {
		if (!this.session || !isRoster(roster)) return;
		this.session.opponentRoster = roster;
		this.checkWinner();
		this.emitState();
		if (this.session.role === 'host' && this.session.winner) this.sendRoster('IronManRosterUpdate');
	}

	private onPeerGone() {
		this.peerRoster = null;
		this.log.info('The friend is gone');
		this.onFriendGone();
		if (this.session) {
			// A guest who was ready for a run that never began goes back to waiting for the host.
			if (this.session.role === 'guest' && !this.session.opponentRoster) this.session = null;
			else this.session.opponentConnected = false;
			this.emitState();
		}
		if (!this.lobby) return;
		this.lobby = this.lobby.role === 'host' ? { ...this.lobby, opponentConnected: false, opponentName: null, opponentReady: false } : null;
		this.sendLobby();
	}

	private forgetPeer() {
		this.link.close();
		this.onFriendGone();
		this.peerRoster = null;
		this.hostMatch = undefined;
		this.peerCode = null;
	}

	// ── Event listeners ──────────────────────────────────────────────────────

	private findMe(players: GameStartTypeExtended['players']) {
		return findLocalPlayer(players, this.settingsStore.getCurrentPlayerConnectCode(), this.lastIndex);
	}

	private initEventListeners() {
		this.localEmitter.on('CurrentPlayer', (player) => {
			this.lastIndex = player?.playerIndex ?? null;
			if (player?.displayName) this.playerName = player.displayName;
		});

		this.clientEmitter.on('IronManStartLobby', (settings: IronManSettings) => {
			this.forgetPeer();
			this.openLobby(settings);
		});

		this.clientEmitter.on('IronManUpdateLobbySettings', (settings: IronManSettings) => {
			if (!this.lobby) return;
			if (!isEqual(this.lobby.settings, settings)) {
				this.peerRoster = null;
				this.lobby.opponentReady = false;
			}
			this.lobby.settings = settings;
			this.sendLobby();
			this.link.send({ type: 'IronManSettingsUpdate', settings });
		});

		this.clientEmitter.on('StartIronMan', (session: IronManSession) => this.startSession({
			...session, match: session.role === 'solo' ? undefined : session.role === 'guest' ? this.hostMatch : newMatch(session.settings.bestOf, crypto.randomUUID()),
		}));
		this.clientEmitter.on('MinigameNextRound', () => {
			const { session } = this;
			if (!session?.match?.roundWinner || session.match.winner || !session.opponentRoster || session.role === 'guest') return;
			this.startSession({
				...session, localRoster: full(session.localRoster, session.settings), opponentRoster: full(session.opponentRoster, session.settings),
				match: nextRound(session.match, crypto.randomUUID()), winner: null, endedAt: undefined, pendingCarryStocks: null,
			});
		});
		this.clientEmitter.on('StopIronMan', () => {
			if ((this.session ?? this.lobby)?.role === 'guest') this.link.send({ type: 'IronManLeave' });
			this.stopSession();
		});
		this.clientEmitter.on('IronManPeerConnect', (hostUrl: string) => this.connectToHost(hostUrl));
		this.clientEmitter.on('GetIronManLeaderboard', () => this.emitLeaderboard());

		this.localEmitter.on('GameSettings', (settings) => this.onGameStart(settings));
		this.localEmitter.on('GameFrame', (frame) => this.onFrame(frame));
		this.localEmitter.on('PostGameStats', (game) => this.onGameEnd(game));
	}

	// ── Session ───────────────────────────────────────────────────────────────

	private startSession(session: IronManSession, elapsed = 0) {
		if (session.role === 'host' || session.role === 'guest') {
			session.localName = this.playerName ?? session.localName;
			session.opponentRoster = this.peerRoster ?? session.opponentRoster;
			session.opponentName = this.lobby?.opponentName ?? session.opponentName;
			session.opponentConnected = this.link.open;
		}
		session.startedAt = Date.now() - elapsed;
		if (session.role === 'solo' || session.opponentRoster) session.gameBefore = this.gameStartId;
		this.session = session;
		if (session.role === 'guest') this.onHostMatch(session.match);
		this.lastIndex = session.localPlayerIndex ?? this.lastIndex;
		this.peerRoster = null;
		this.carry = null;
		this.wins = 0;
		this.endGame();
		this.lobby = null;
		this.sendLobby();
		if (session.role === 'host' && session.opponentRoster) this.sendRun();
		else this.sendRoster('IronManStart');
		this.emitState();
		this.log.info(`Session started (${session.settings.variant}, ${session.localRoster.slots.length} chars, ${session.role})`);
	}

	private stopSession() {
		if (this.session?.role === 'host' || this.lobby?.role === 'host') this.link.send({ type: 'IronManStop' });
		this.forgetPeer();
		this.session = null;
		this.carry = null;
		this.lobby = null;
		if (this.direct.game === 'ironman') this.direct.game = null;
		this.endGame();
		this.sendLobby();
		this.emitState();
	}

	// ── A game ────────────────────────────────────────────────────────────────

	private isDone(slot: IronManRoster['slots'][number]): boolean {
		return this.session?.settings.variant === 'standard' ? slot.depleted : slot.completed;
	}

	private isComplete(roster: IronManRoster | null): boolean {
		return !!roster && roster.slots.every((slot) => this.isDone(slot));
	}

	/** Free: any character that is left. Fixed and Random: the next one. */
	private canPlay(roster: IronManRoster, characterId: number | null): boolean {
		if (this.session?.settings.charOrder !== 'free') return roster.slots[roster.currentIndex]?.characterId === characterId;
		return roster.slots.some((slot) => slot.characterId === characterId && !this.isDone(slot));
	}

	/** Why the game that starts does not count, or null when it does. */
	private whyNotCounted(game: CurrentGame): string | null {
		const { localRoster, opponentRoster, role, settings, opponentName } = this.session!;
		if ((role === 'host' || role === 'guest') && !opponentRoster) return `${opponentName ?? 'Your friend'} has not started yet.`;
		if (!this.canPlay(localRoster, game.myChar)) {
			const next = localRoster.slots[localRoster.currentIndex];
			return settings.charOrder === 'free' ? 'Pick a character that is left.' : `Next up is ${IRONMAN_CHAR_NAMES[next?.characterId]}.`;
		}
		// Against each other, the other one's character counts too. In an online race they may play anyone.
		const together = role === 'local' || (settings.variant === 'standard' && game.againstFriend);
		if (together && opponentRoster && !this.canPlay(opponentRoster, game.oppChar)) return `${opponentName ?? 'Your friend'} plays the wrong character.`;
		return null;
	}

	private onGameStart(settings: GameStartTypeExtended | undefined) {
		// Sent again during and after a game (best of, who is who): only a new game counts.
		if (settings?.gameStartId && settings.gameStartId === this.gameStartId) return;
		this.gameStartId = settings?.gameStartId;
		if (!this.session || this.session.winner || this.isComplete(this.session.localRoster)) return;
		this.endGame();
		const players = (settings?.players ?? []).filter(Boolean).sort((a, b) => a.playerIndex - b.playerIndex);
		const local = this.session.role === 'local';
		if (!players.length || players.length > 2 || !countsForMinigame(settings, local)) return; // one on one
		const me = local ? players[0] : this.findMe(players)!;
		const other = players.find((player) => player !== me);
		this.game = {
			my: me.playerIndex,
			opp: other?.playerIndex ?? null,
			myChar: me.characterId ?? -1,
			oppChar: other?.characterId ?? null,
			againstFriend: local || (!!this.peerCode && other?.connectCode === this.peerCode),
			counts: true,
			carry: this.carry,
		};
		const reason = this.whyNotCounted(this.game);
		if (reason) {
			this.game.counts = false;
			this.log.info('Game does not count:', reason);
			this.notify(`${reason} This game does not count.`);
		}
		this.sendCurrentChars();
	}

	private endGame() {
		this.game = null;
		this.sendCurrentChars();
	}

	/** Carry-over is pending until the winner is down to the stocks they kept (SDs at the start of the game). */
	private onFrame(frame: FrameEntryType | undefined | null) {
		if (!this.session || !this.carry || !this.game?.counts) return;
		const index = this.game[this.carry.winner];
		const stocks = index == null ? null : frame?.players?.[index]?.post?.stocksRemaining;
		if (stocks == null || stocks > this.carry.stocks) return;
		this.carry = null;
		this.session.pendingCarryStocks = null;
		this.emitState();
	}

	private onGameEnd(result: GameStats | undefined) {
		const game = this.game;
		if (!result || !this.session || !game) return;
		this.endGame();
		if (!game.counts) return;

		const stocksOf = (index: number | null | undefined) => result.lastFrame?.players?.[index ?? -1]?.post?.stocksRemaining ?? 0;
		// Who quits a game has lost it (getDuelWinner), also when they play alone.
		const alone = result.gameEnd?.lrasInitiatorIndex !== game.my && stocksOf(game.my) > 0 ? game.my : null;
		const { settings, localRoster, opponentRoster } = this.session;
		const timeout = isTimeout(result);
		const winner = timeout && settings.timeoutRematch ? undefined : game.opp == null ? alone : getDuelWinner(result, game.my, game.opp);
		if (winner === undefined) {
			this.log.info('Game does not count: no winner');
			this.carry = game.carry;
			this.session.pendingCarryStocks = game.carry && settings.stocksPerChar - game.carry.stocks;
			this.emitState();
			if (timeout) this.notify(settings.timeoutRematch ? 'Time ran out. Play a rematch.' : 'Time ran out with the same stocks and percent. Play a rematch.');
			return;
		}
		const didWin = winner === game.my;
		if (didWin) this.wins++;
		const kept = stocksOf(winner);

		// Online, the friend's Froggi sends their roster after the same game. Without a connection it is kept here.
		const theirs = game.againstFriend || !this.peerCode ? (this.link.open ? null : opponentRoster) : null;
		if (settings.variant === 'standard') {
			if (didWin) this.finish(theirs, game.oppChar);
			else this.finish(localRoster, game.myChar);
			this.setCarry(didWin, kept, game);
		} else if (didWin) {
			this.finish(localRoster, game.myChar);
		} else if (settings.variant === 'challenge') {
			localRoster.slots.forEach((slot) => { slot.completed = false; });
			localRoster.currentIndex = 0;
			this.notify('Iron Man Challenge reset!');
		} else if (this.session.role === 'local') {
			this.finish(theirs, game.oppChar);
		}

		this.checkWinner();
		this.emitState();
		this.sendRoster('IronManRosterUpdate');
	}

	/** Mark a character as done and move on to the next one. */
	private finish(roster: IronManRoster | null, characterId: number | null) {
		const slot = roster?.slots.find((s) => s.characterId === characterId && !this.isDone(s));
		if (!roster || !slot) return;
		if (this.session!.settings.variant === 'standard') slot.depleted = true;
		else slot.completed = true;
		const next = roster.slots.findIndex((s) => !this.isDone(s));
		roster.currentIndex = next < 0 ? roster.slots.length : next;
	}

	/** Carry-over (rule): the winner keeps the stocks they lost and SDs that many at the start of the next game. */
	private setCarry(didWin: boolean, kept: number, game: CurrentGame) {
		const { settings, localRoster, opponentRoster } = this.session!;
		const lost = settings.carryOver && kept > 0 ? settings.stocksPerChar - kept : 0;
		this.carry = lost > 0 ? { winner: didWin ? 'my' : 'opp', stocks: kept } : null;
		this.session!.pendingCarryStocks = lost > 0 ? lost : null;
		if (!settings.carryOver) return;
		const slot = (didWin ? localRoster : opponentRoster)?.slots.find((s) => s.characterId === (didWin ? game.myChar : game.oppChar));
		if (slot) slot.stocksRemaining = kept;
	}

	/** Is the run over? For a guest the host decides (onHostMatch), so that both always agree. */
	private checkWinner() {
		const session = this.session!;
		if (session.winner || session.role === 'guest') return;
		if (session.settings.variant === 'standard') {
			if (this.isComplete(session.opponentRoster)) session.winner = 'local';
			else if (this.isComplete(session.localRoster)) session.winner = session.role === 'solo' ? 'local' : 'opponent'; // solo: the run is complete
		} else if (this.isComplete(session.localRoster)) session.winner = 'local';
		else if (this.isComplete(session.opponentRoster)) session.winner = 'opponent';
		if (!session.winner) return;
		session.endedAt = Date.now();
		if (session.role === 'solo') this.saveRecord(session);
		else session.match = roundWon(session.match!, session.winner);
	}

	// ── Leaderboard ───────────────────────────────────────────────────────────

	private saveRecord({ settings, startedAt, endedAt, localRoster }: IronManSession) {
		const entry: IronManLeaderboardEntry = {
			timeSeconds: Math.floor((endedAt! - startedAt) / 1000),
			completedAt: endedAt!,
			version: this.app.getVersion(),
			rosterSize: localRoster.slots.length,
			...(settings.variant === 'standard' ? { wins: this.wins } : {}),
		};
		// Ten per roster size: a short run must not push the long ones out.
		const top = (entries: IronManLeaderboardEntry[]) => {
			const same = [...entries.filter((e) => e.rosterSize === entry.rosterSize), entry]
				.sort((a, b) => (b.wins ?? 0) - (a.wins ?? 0) || a.timeSeconds - b.timeSeconds).slice(0, 10);
			return [...entries.filter((e) => e.rosterSize !== entry.rosterSize), ...same];
		};
		const store = this.settingsStore;
		if (settings.variant === 'challenge') store.setIronManLeaderboard(top(store.getIronManLeaderboard()));
		else if (settings.variant === 'full_roster') store.setIronManFullRosterLeaderboard(top(store.getIronManFullRosterLeaderboard()));
		else store.setIronManStandardLeaderboard(top(store.getIronManStandardLeaderboard()));
		this.emitLeaderboard();
	}

	private emitLeaderboard() {
		this.messageHandler.sendMessage('IronManLeaderboard', {
			currentVersion: this.app.getVersion(),
			records: this.settingsStore.getIronManLeaderboard(),
			fullRosterRecords: this.settingsStore.getIronManFullRosterLeaderboard(),
			standardRecords: this.settingsStore.getIronManStandardLeaderboard(),
		});
	}

	// ── Helpers ───────────────────────────────────────────────────────────────

	private notify(text: string) {
		this.messageHandler.sendMessage('Notification', text, NotificationType.Warning, 6000);
	}

	private sendLobby() {
		this.messageHandler.sendMessage('IronManLobbyState', this.lobby && { ...this.lobby });
	}

	private sendCurrentChars() {
		this.messageHandler.sendMessage('IronManCurrentChar', this.getCurrentChars());
	}

	/** Who I play now, and who the friend plays: against me, or in their own game. */
	public getCurrentChars() {
		return { localCharId: this.game?.myChar ?? null, oppCharId: this.game?.againstFriend ? this.game.oppChar : this.friend.character };
	}

	public getSession(): IronManSession | null {
		return this.session;
	}

	public getLobby(): IronManLobbyPayload | null {
		return this.lobby;
	}

	private emitState() {
		this.messageHandler.sendMessage('IronManState', { session: this.session });
	}
}
