import path from 'path';
import { Worker } from 'worker_threads';
import { utilityProcess } from 'electron';
import Store from 'electron-store';
import type { ElectronLog } from 'electron-log';
import { delay, inject, singleton } from 'tsyringe';
import type { TypedEmitter } from '../../../frontend/src/lib/utils/customEventEmitter';
import { InGameState } from '../../../frontend/src/lib/models/enum';
import type { GameStats } from '../../../frontend/src/lib/models/types/slippiData';
import type { HistoryStatus } from '../../../frontend/src/lib/models/types/history';
import { MessageHandler } from '../messageHandler';
import { ElectronSettingsStore } from '../store/storeSettings';
import type { HistoryWorkerIn, HistoryWorkerOut } from '../workers/historyWorker';
import { gamesSql, searchWords, toRecentGame, type runQuery, type SqlValue } from './historyDb';

const GAME_END_KEY = 'history.importOnGameEnd';
const QUERY_TIMEOUT_MS = 15_000;
// Let startup finish before looking through the replay folder.
const STARTUP_DELAY_MS = 30_000;
// Re-count the folder at most this often when Settings / the AI asks for the status.
const RECOUNT_MS = 60_000;
// Slippi finishes writing the replay right after the game ends.
const GAME_END_DELAY_MS = 3_000;
// A lookup of a flow waits this long for the game that just ended, then it answers without it.
const GAME_WAIT_MS = 20_000;

/**
 * Game history for the AI and for flows ("Look up in my games"): every replay in the Slippi replay folder imported into history.sqlite
 * (historyWorker), queried (historyQuery) with read-only SQL (MCP get_game_history_schema / query_game_history).
 * New replays are imported by themselves (toggle): all of them a little after the start, and each game right after it ends.
 * Also from Settings → Game history "Import replays" or the AI's import_replays: progress bar, Cancel keeps what was imported
 * and the next import picks up the rest. Pauses while a game runs.
 */
@singleton()
export class HistoryService {
	private worker?: Worker;
	private status: HistoryStatus;
	private inGame = false;
	private countedAt = 0;

	constructor(
		@inject('AppDir') private appDir: string,
		@inject('ElectronLog') private log: ElectronLog,
		@inject('ElectronStore') private store: Store,
		@inject('LocalEmitter') private localEmitter: TypedEmitter,
		@inject('ClientEmitter') private clientEmitter: TypedEmitter,
		@inject(delay(() => MessageHandler)) private messageHandler: MessageHandler,
		@inject(delay(() => ElectronSettingsStore)) private storeSettings: ElectronSettingsStore,
	) {
		this.status = { state: 'idle', pending: null, total: 0, done: 0, failed: 0, games: 0, me: null, importOnGameEnd: this.importOnGameEnd(), replayRoot: null };
		this.startWorker();
		this.initListeners();
		setTimeout(() => (this.importOnGameEnd() ? this.importAll() : this.recount(true)), STARTUP_DELAY_MS);
	}

	getStatus(): HistoryStatus {
		return { ...this.status, replayRoot: this.root() ?? null };
	}

	/** Count the replays not imported yet (only lists the folder; skipped while importing). */
	recount(force = false) {
		const root = this.root();
		if (!root || (!force && Date.now() - this.countedAt < RECOUNT_MS)) return;
		this.countedAt = Date.now();
		this.post({ type: 'count', root });
	}

	/** Import every replay not imported yet (newest first). Picks up where a cancelled import stopped. */
	importAll(): { started: boolean; reason?: string } {
		const root = this.root();
		if (!root) return { started: false, reason: "No replay folder. Set it in the Slippi Launcher's settings." };
		this.post({ type: 'import', root });
		return { started: true };
	}

	/** Stop the import; what was imported stays. */
	cancelImport() {
		this.post({ type: 'cancel' });
	}

	/** The game that just ended, until it is in the history. */
	private lastGame?: Promise<void>;
	private gameIsIn = () => {};

	private waitForGame() {
		if (!this.root() || !this.importOnGameEnd()) return;
		this.lastGame ??= new Promise((resolve) => {
			const limit = setTimeout(() => this.gameIsIn(), GAME_WAIT_MS);
			this.gameIsIn = () => {
				clearTimeout(limit);
				this.lastGame = undefined;
				resolve();
			};
		});
	}

	/** As `query`, and the game that just ended counts. */
	async latest(sql: string, limit: number, values?: SqlValue[]) {
		await new Promise(setImmediate); // flows hear of a game's end before this service does
		await this.lastGame;
		return this.query(sql, limit, values);
	}

	/** One after the other, each with its own time: they never take more than one core from the game. */
	private turn: Promise<unknown> = Promise.resolve();

	/** One read-only SELECT against history.sqlite and the library of highlights (rows capped), `values` for its ?. Rejects with the SQL error or a timeout. */
	query(...asked: [sql: string, limit: number, values?: SqlValue[]]) {
		const answer = this.turn.then(() => this.ask(asked));
		this.turn = answer.catch(() => {});
		return answer;
	}

	/** In a process of its own: a runaway query in a thread goes on for good, and Froggi can't close any more. */
	private async ask(asked: unknown[]): Promise<ReturnType<typeof runQuery>> {
		const host = utilityProcess.fork(path.join(__dirname, '../workers/historyQuery.js'), ['history.sqlite', 'highlights.sqlite'].map((file) => path.join(this.appDir, file)), { serviceName: 'froggi-history' });
		let timer: NodeJS.Timeout | undefined;
		try {
			return await new Promise((resolve, reject) => {
				timer = setTimeout(() => reject(new Error(`The query took longer than ${QUERY_TIMEOUT_MS / 1000} s. Narrow it (WHERE, fewer joins) and try again.`)), QUERY_TIMEOUT_MS);
				const ended = () => reject(new Error('The query ended without an answer'));
				host.once('error', ended);
				host.once('exit', ended);
				host.once('message', ({ result, error }) => (error ? reject(new Error(error)) : resolve(result)));
				host.once('spawn', () => host.postMessage(asked));
			});
		} finally {
			clearTimeout(timer);
			host.kill();
		}
	}

	private root() {
		return this.storeSettings.getReplayRootPath();
	}

	private importOnGameEnd() {
		return (this.store.get(GAME_END_KEY) as boolean | undefined) ?? true;
	}

	private startWorker() {
		this.worker = new Worker(path.join(__dirname, '../workers/historyWorker.js'), {
			workerData: { dbPath: path.join(this.appDir, 'history.sqlite') },
		});
		this.worker.on('message', (msg: HistoryWorkerOut) => this.onMessage(msg));
		this.worker.on('error', (e: Error) => {
			this.log.error('History worker error:', e);
			this.status = { ...this.status, state: 'error', error: String(e?.message ?? e) };
			this.sendStatus();
		});
		this.post({ type: 'setMe', code: this.storeSettings.getCurrentPlayerConnectCode() || null });
	}

	private post(msg: HistoryWorkerIn) {
		this.worker?.postMessage(msg);
	}

	private onMessage(msg: HistoryWorkerOut) {
		if (msg.type === 'status') {
			this.status = { ...this.status, ...msg.status, error: undefined };
			this.sendStatus();
			return;
		}
		if (msg.type === 'watch') return this.messageHandler.sendHostMessage('GameToWatch', { file: msg.file, text: msg.text });
		this.gameIsIn();
	}

	/** For the front page and the game history. */
	private async sendGames(search: string, limit: number) {
		const words = searchWords(search);
		const { rows } = await this.query(gamesSql(words.length), limit + 1, words).catch(() => ({ rows: [] }));
		this.messageHandler.sendHostMessage('HistoryGames', { search, games: rows.slice(0, limit).map(toRecentGame), more: rows.length > limit });
	}

	private sendStatus() {
		this.messageHandler.sendMessage('HistoryStatus', this.getStatus());
	}

	private initListeners() {
		this.clientEmitter.on('HistoryStatusRequest', () => {
			this.sendStatus();
			this.recount();
		});
		this.clientEmitter.on('HistoryGamesRequest', (search, limit) => void this.sendGames(search, limit));
		this.clientEmitter.on('GameToWatchRequest', (file) => this.post({ type: 'watch', file, abs: path.isAbsolute(file) ? file : path.join(this.root() ?? '', file) }));
		this.clientEmitter.on('HistoryImportStart', () => this.importAll());
		this.clientEmitter.on('HistoryImportCancel', () => this.cancelImport());
		this.clientEmitter.on('HistoryImportOnGameEnd', (enabled: boolean) => {
			this.store.set(GAME_END_KEY, enabled);
			this.status.importOnGameEnd = enabled;
			this.sendStatus();
			if (enabled) this.importAll();
		});
		// Don't compete with the live game for CPU.
		this.localEmitter.on('GameState', (state: InGameState | undefined) => {
			// Now and not with its stats: "A set is over" comes between the two.
			if (state === InGameState.End || state === InGameState.Time || state === InGameState.Tie) this.waitForGame();
			const inGame = state === InGameState.Running || state === InGameState.Paused;
			if (inGame === this.inGame) return;
			this.inGame = inGame;
			this.post({ type: 'pause', paused: inGame });
		});
		this.localEmitter.on('GameEndWithoutReplay', () => this.gameIsIn());
		this.localEmitter.on('PostGameStats', (game: GameStats | undefined) => {
			const root = this.root() ?? ''; // without Slippi's folder it is a whole path, and stays one
			if (!game?.replayPath || !this.importOnGameEnd()) return this.gameIsIn();
			this.waitForGame(); // a game that somebody quit has no End
			const file = path.isAbsolute(game.replayPath) ? game.replayPath : path.join(root, game.replayPath);
			setTimeout(() => this.post({ type: 'importFile', root: root || file, file }), GAME_END_DELAY_MS);
		});
		this.store.onDidChange('settings.currentPlayer.connectCode' as never, (code: unknown) => {
			this.post({ type: 'setMe', code: (code as string) || null });
		});
	}
}
