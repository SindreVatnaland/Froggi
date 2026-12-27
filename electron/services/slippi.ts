import { DolphinConnection, Ports, ConnectionEvent, DolphinMessageType, ConnectionStatus, SlpStream } from '@slippi/slippi-js/node';
import { isEqual } from 'lodash';
import { inject, singleton } from 'tsyringe';
import type { ElectronLog } from 'electron-log';
import type { GameProgram } from '../../frontend/src/lib/models/types/injectorTypes';
import type { TypedEmitter } from '../../frontend/src/lib/utils/customEventEmitter';
import { ConnectionState, NotificationType } from '../../frontend/src/lib/models/enum';
import { ElectronDolphinStore } from './store/storeDolphin';
import { Api } from './api';
import { ElectronSettingsStore } from './store/storeSettings';
import { findPlayKey } from '../utils/playkey';
import { scopedLog } from '../utils/logger';
import { ElectronCurrentPlayerStore } from './store/storeCurrentPlayer';
import { MemoryRead } from './memoryRead';
import { chooseGame, commandLineOf, gameRows, isNotAGame, isRunning, LABELS, listPrograms, openPrograms, startedWith, whoAnswers, type Game, type Running } from '../utils/gamePrograms';
import { MessageHandler } from './messageHandler';
import { SqliteCurrentPlayer } from './sqlite/sqliteCurrentPlayer';
import { dateTimeNow } from './../utils/functions';
import { ElectronSessionStore } from './store/storeSession';
import { OverlayInjector } from './injectOverlay';

/** On this computer a game answers in no time. One that hasn't by then doesn't share its data (Dolphin does as soon as Melee is started in it). */
const ANSWER_MS = 5000;

/** Finds the game (Slippi's Dolphin, Melee Unlocked or a program the person added) and gets its frames from it. */
@singleton()
export class SlippiJs {
	dolphinConnection = new DolphinConnection();
	/** One at a time, until it closes. */
	private game: Game | undefined;
	private state: GameProgram['state'];
	private noAnswer: NodeJS.Timeout | undefined;
	/** All that ran when Froggi last looked: more than one game can be open. */
	private running: Running[] = [];

	constructor(
		@inject('ElectronLog') private log: ElectronLog,
		@inject('SlpStream') private slpStream: SlpStream,
		@inject('ClientEmitter') private clientEmitter: TypedEmitter,
		@inject(Api) private api: Api,
		@inject(SqliteCurrentPlayer) private sqliteCurrentPlayer: SqliteCurrentPlayer,
		@inject(ElectronCurrentPlayerStore) private storeCurrentPlayer: ElectronCurrentPlayerStore,
		@inject(ElectronDolphinStore) private storeDolphin: ElectronDolphinStore,
		@inject(ElectronSessionStore) private storeSession: ElectronSessionStore,
		@inject(ElectronSettingsStore) private storeSettings: ElectronSettingsStore,
		@inject(MessageHandler) private messageHandler: MessageHandler,
		@inject(MemoryRead) private memoryRead: MemoryRead,
		@inject(OverlayInjector) private overlayInjection: OverlayInjector
	) {
		this.initSlippiJs();
	}

	initSlippiJs() {
		this.log = scopedLog(this.log, 'Slippi');
		this.log.info('Initializing SlippiJs');
		// Scenes follow the game through flows (the "Scene switching" flow: Dolphin connects / disconnects).
		this.waitForGame();
		setInterval(() => {
			if (!this.game) void this.search();
			else if (this.state !== 'connected' && !isRunning(this.game.pid)) this.waitForGame();
		}, 5000);
		this.clientEmitter.on('GameProgramsRequest', async () => {
			await this.look();
			this.messageHandler.sendHostMessage('GamePrograms', this.storeDolphin.programs);
		});
		this.clientEmitter.on('OpenProgramsRequest', async () => this.messageHandler.sendHostMessage('OpenPrograms', await openPrograms(this.storeDolphin.getAddedGames())));
		this.clientEmitter.on('GameProgramAdd', async (name) => {
			const problem = await this.addGame(name);
			if (problem) this.messageHandler.sendHostMessage('Notification', problem, NotificationType.Danger);
		});
		this.clientEmitter.on('GameProgramRemove', (name) => this.removeGame(name));

		this.dolphinConnection.on(ConnectionEvent.STATUS_CHANGE, (status) => {
			if (status === ConnectionStatus.CONNECTED && this.game) void this.handleConnected(this.game);
			else if (status === ConnectionStatus.CONNECTED) this.dolphinConnection.disconnect(); // taken out of the list in the meantime
			else if (status === ConnectionStatus.DISCONNECTED && this.state === 'connected') this.handleDisconnected();
			// Nobody answered. That is no news: again, for as long as the game runs.
			else if (status === ConnectionStatus.DISCONNECTED) setTimeout(() => this.connect(), 1000);
		});

		this.dolphinConnection.on(ConnectionEvent.MESSAGE, (raw) => {
			const message = raw as { type: DolphinMessageType; payload?: string };
			switch (message.type) {
				case DolphinMessageType.CONNECT_REPLY:
					this.log.info('Connected: ', message);
					break;
				case DolphinMessageType.GAME_EVENT:
					{
						const decoded = Buffer.from(message.payload ?? '', 'base64');
						this.slpStream.process(decoded);
						break;
					}
			}
		});

		this.dolphinConnection.on(ConnectionEvent.ERROR, (err) => {
			// Log the error messages we get from Dolphin
			this.log.error('Dolphin connection error', err);
			if (String(err instanceof Error ? err.message : err).includes('Unexpected game data cursor')) {
				this.messageHandler.sendMessage('Notification', 'The connection to the game is unstable. Restart the game.', NotificationType.Danger, 5000);
			}
		});
	}

	/** Is it one that Froggi may look for? The page and the AI only show what is open; this asks again. Answers with what is wrong. */
	async addGame(name: string): Promise<string | undefined> {
		const added = this.storeDolphin.getAddedGames();
		if (typeof name !== 'string' || isNotAGame(name)) return "That program isn't a game";
		if (!(await openPrograms(added)).some((program) => program.name === name)) return 'Start the game, then add it';
		this.storeDolphin.setAddedGames([name, ...added]);
		this.log.info(`Added as a game: ${name}`);
		// What the person has just picked goes before another one that isn't connected.
		if (this.state !== 'connected') this.waitForGame();
		await this.search(name);
		return undefined;
	}

	removeGame(name: string) {
		this.storeDolphin.setAddedGames(this.storeDolphin.getAddedGames().filter((added) => added !== name));
		if (this.game?.kind !== 'added' || this.game.name !== name) return this.sendPrograms();
		if (this.state === 'connected') this.dolphinConnection.disconnect(); // the rest follows
		else this.waitForGame();
	}

	private async look(first?: string) {
		this.running = await listPrograms();
		this.sendPrograms();
		return chooseGame(this.running, this.storeDolphin.getAddedGames(), first);
	}

	private async search(first?: string) {
		const game = await this.look(first);
		if (!game || this.game) return;
		this.log.info(`Game found: ${game.name}`);
		this.game = game;
		this.overlayInjection.setGame({ name: game.name, live: true });
		this.setState('open');
		this.storeDolphin.setDolphinConnectionState(ConnectionState.Connecting);
		if (game.kind !== 'dolphin') this.noAnswer = setTimeout(() => this.sharesNothing(game), ANSWER_MS);
		this.connect();
	}

	/** Every game has its server in the same place: an attempt that is still going on can stand for the next game too. */
	private connect() {
		if (this.game && this.dolphinConnection.getStatus() === ConnectionStatus.DISCONNECTED) void this.dolphinConnection.connect('127.0.0.1', Ports.DEFAULT);
	}

	/** Overlays without live values still work in it. If it starts to share after all, Froggi connects. */
	private sharesNothing(game: Game) {
		this.log.info(`${game.name} shares no data`);
		this.setState('noData');
		this.storeDolphin.setDolphinConnectionState(ConnectionState.Searching);
		this.overlayInjection.setGame({ name: game.name, live: false });
		void this.overlayInjection.showSwitchedOn();
	}

	private setState(state: GameProgram['state']) {
		clearTimeout(this.noAnswer);
		this.state = state;
		this.sendPrograms();
	}

	private sendPrograms() {
		const programs = gameRows(this.running, this.storeDolphin.getAddedGames(), this.game, this.state);
		if (isEqual(programs, this.storeDolphin.programs)) return;
		this.storeDolphin.programs = programs;
		this.messageHandler.sendHostMessage('GamePrograms', programs);
	}

	/** No game (any more): Froggi looks for one every 5 seconds. */
	private waitForGame() {
		if (this.game) void this.overlayInjection.stopInjection();
		this.running = this.running.filter(({ pid }) => pid !== this.game?.pid);
		this.game = undefined;
		this.storeDolphin.replayFolder = undefined;
		this.overlayInjection.setGame(null);
		this.setState(undefined);
		this.storeDolphin.setDolphinConnectionState(ConnectionState.Searching);
		this.log.info('Looking for the game');
	}

	private handleDisconnected() {
		this.log.info(`Disconnected from ${this.game?.name}`);
		this.storeDolphin.setDolphinConnectionState(ConnectionState.Disconnected);
		this.memoryRead.stopMemoryRead();
		this.waitForGame();
	}

	private async handleConnected(found: Game) {
		clearTimeout(this.noAnswer);
		this.state = 'connected';
		// The one that Froggi found first can be open without sharing anything, beside the one that does.
		const game = chooseGame(await whoAnswers(Ports.DEFAULT, found.pid), this.storeDolphin.getAddedGames()) ?? found;
		if (this.game !== found) return; // closed in the meantime
		this.game = game;
		if (game.pid !== found.pid) {
			await this.overlayInjection.stopInjection();
			this.running = await listPrograms();
		}
		this.log.info(`Connected to ${game.name}`);
		this.setState('connected');
		this.overlayInjection.setGame({ name: game.name, live: true });
		this.messageHandler.sendMessage('Notification', `${game.kind === 'added' ? game.name : LABELS[game.kind]} connected`, NotificationType.Success);
		const startedAs = game.kind === 'dolphin' ? '' : await commandLineOf(game.pid);
		this.storeDolphin.replayFolder = startedWith(startedAs, '--replay-dir');
		await this.handleUserSlippiData(startedWith(startedAs, '--user-dir'));
		if (this.game !== game) return; // closed in the meantime
		this.storeDolphin.setDolphinConnectionState(ConnectionState.Connected);
		await this.storeSession.checkAndResetSessionStats();
		if (game.kind === 'dolphin') this.memoryRead.initMemoryRead();
		await this.overlayInjection.injectIntoGame();
	}

	private async handleUserSlippiData(userFolder?: string) {
		this.log.info("Fetching logged in slippi user")
		const connectCode = (await findPlayKey(userFolder).catch(() => undefined))?.connectCode;
		if (!connectCode) return this.log.info('Nobody is logged in to Slippi');
		this.log.info("User connect code:", connectCode)
		this.storeSettings.setCurrentPlayerConnectCode(connectCode);
		let rankedNetplayProfile = (await this.sqliteCurrentPlayer.getCurrentPlayer(connectCode))?.rank?.current;
		if ((dateTimeNow().getTime() - new Date(rankedNetplayProfile?.timestamp ?? 0).getTime()) > (60 * 60 * 1000)) {
			rankedNetplayProfile = await this.api.getPlayerRankStats(connectCode).catch(() => rankedNetplayProfile); // no internet: the game is connected all the same
		}
		this.log.info(`Logged in user: rank=${rankedNetplayProfile?.rank ?? 'unranked'} rating=${rankedNetplayProfile?.rating?.toFixed(1) ?? 'n/a'}`);
		await this.storeCurrentPlayer.setCurrentPlayerCurrentRankStats(rankedNetplayProfile);
	}
}
