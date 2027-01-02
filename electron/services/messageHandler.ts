import { BrowserWindow, shell } from 'electron';
import { AssetPackService } from './assetPackService';
import type { IpcMain } from 'electron';
import type { ElectronLog } from 'electron-log';
import { container, delay, inject, singleton } from 'tsyringe';
import { ElectronHighlightStore } from './store/storeHighlights';
import WebSocket, { WebSocketServer } from 'ws';
import { ElectronGamesStore } from './store/storeGames';
import { getPreviewOption, getPreviewState } from '../utils/previewStates';
import { ElectronLiveStatsStore } from './store/storeLiveStats';
import { ElectronSettingsStore } from './store/storeSettings';
import { ElectronObsStore } from './store/storeObs';
import { ElectronOverlayStore } from './store/storeOverlay';
import { ElectronCurrentPlayerStore } from './store/storeCurrentPlayer';
import { ElectronPlayersStore } from './store/storePlayers';
import { ElectronSessionStore } from './store/storeSession';
import { ElectronDolphinStore } from './store/storeDolphin';
import path from 'path';
import { exec } from 'child_process';
import { TypedEmitter } from '../../frontend/src/lib/utils/customEventEmitter';
import { isEqual } from 'lodash';
import { scopedLog } from '../utils/logger';
import type { MessageEvents } from '../../frontend/src/lib/utils/customEventEmitter';
import type { MatchStats } from '../../frontend/src/lib/models/types/slippiData';
import { Worker } from 'worker_threads';
import { DEVICE_CHAT_TOPICS, HOST_DATA_TOPICS, STRIKE_PLAYER_TOPICS, abilityOf, forDevices, isAllowed, isAllowedUnauthenticated } from '../../frontend/src/lib/utils/authTopics';
import { NotificationType } from '../../frontend/src/lib/models/enum';
import { PHONE_ABILITIES } from '../../frontend/src/lib/models/types/chat';
import { mcpContext } from './mcp/mcpContext';
import { ElectronCommandStore } from './store/storeCommands';
import fs from "fs"
import express from 'express';
import cors from 'cors';
import http from 'http';
import { Duplex } from 'stream';
import { OverlayEditor } from '../../frontend/src/lib/models/types/overlay';
import openurl from 'openurl';
import { ElectronFroggiStore } from './store/storeFroggi';
import { OverlayInjector } from './injectOverlay';
import { ElectronStrikeStore } from './store/storeStrike';
import { NgrokService, NGROK_DOWN_AFTER_MISSES } from './ngrokService';
import { ElectronWebhookStore } from './store/storeWebhook';
import { SecretService } from './secretService';
import { SharedValuesService } from './sharedValues';
import { DirectService } from './directService';
import { StartggService } from './startggService';
import { BACKEND_PORT, VITE_PORT, MCP_SERVER_PORT, MCP_SERVER_PATH } from '../../frontend/src/lib/models/const';
import { FUNNEL_OFF, isFroggiPublic, oldMcpPaths, signInPage, tailscaleProblem, tailscaleState } from './mcp/tailscaleServe';
import type { TailscaleInfo } from '../../frontend/src/lib/utils/hostSetup';
import { newId } from '../utils/functions';
import { DeviceAccess, isForeign, MAX_MESSAGE, MAX_QUESTION, MAX_WAITING, visitorOf, type Visitor } from '../utils/deviceAccess';
import { AppCalls } from '../utils/appCalls';
import type { CallLink } from '../../frontend/src/lib/utils/appCall';
import { FlowService } from './flowService';
import { BingoService } from './bingoService';
import { IronManService } from './ironmanService';

/** Messages that don't need the client's state sent again (answer). */
// MatchId: pages loaded before an update still send it; it means nothing any more.
const PASSIVE_TOPICS = new Set(['AuthorizationKey', 'AuthorizationDevice', 'MatchId', 'Ping', 'HighlightReelShown', 'ReplayListRequest', 'HighlightFramesRequest', 'HighlightsRequest', 'HighlightStar', 'HighlightRemove', 'FlowLookUp', 'FlowRequestTry', 'FlowCallTry', 'FlowWaitForCall', 'StartggLook', ...DEVICE_CHAT_TOPICS]);

/** The overlay editor's: everybody gets the overlays after such a change anyway. */
const EDITOR_TOPICS = /^(Overlay(?!s)|Layer|SceneUpdate|SceneItem|RemoveDuplicate|ImportCustomFile)/;

/** A device that doesn't read what it gets is cut off, before all of it is in Froggi's memory. One that is alive connects again. */
const sendTo = (socket: WebSocket, message: string) => {
	if (socket.bufferedAmount > MAX_WAITING) return socket.terminate();
	if (socket.readyState === WebSocket.OPEN) socket.send(message);
};

@singleton()
export class MessageHandler {
	private app: any = express();
	private server: any;
	private webSocketWorker: Worker = new Worker(
		path.join(__dirname, 'workers/websocketWorker.js'),
	);
	// perMessageDeflate compresses frames — the repetitive ~2KB GameFrame JSON shrinks
	// a lot over the wire, so remote viewers at 60fps cost far less bandwidth.
	private expressWss: WebSocketServer = new WebSocketServer({ noServer: true, perMessageDeflate: true, maxPayload: MAX_MESSAGE });
	private expressWsConnections: Map<string, WebSocket> = new Map();
	private access = new DeviceAccess(() => this.storeSettings.getAuthorizationKey(), (socketId, isNew) => {
		if (isNew) this.welcome(socketId);
		this.sendAuthorizedMessage(socketId);
	});
	readonly bingoPeerWss: WebSocketServer = new WebSocketServer({ noServer: true });
	readonly ironManPeerWss: WebSocketServer = new WebSocketServer({ noServer: true });

	constructor(
		@inject('AppDir') private appDir: string,
		@inject('Dev') private dev: boolean,
		@inject('BrowserWindow') private mainWindow: BrowserWindow,
		@inject('ElectronLog') private log: ElectronLog,
		@inject('LocalEmitter') private localEmitter: TypedEmitter,
		@inject('ClientEmitter') private clientEmitter: TypedEmitter,
		@inject('IpcMain') private ipcMain: IpcMain,
		@inject('RootDir') private rootDir: string,
		@inject(delay(() => ElectronDolphinStore)) private storeDolphin: ElectronDolphinStore,
		@inject(delay(() => ElectronGamesStore)) private storeGames: ElectronGamesStore,
		@inject(delay(() => ElectronLiveStatsStore)) private storeLiveStats: ElectronLiveStatsStore,
		@inject(delay(() => ElectronObsStore)) private storeObs: ElectronObsStore,
		@inject(delay(() => ElectronCommandStore))
		private storeObsCommands: ElectronCommandStore,
		@inject(delay(() => ElectronOverlayStore)) private storeOverlay: ElectronOverlayStore,
		@inject(delay(() => ElectronPlayersStore)) private storePlayers: ElectronPlayersStore,
		@inject(delay(() => ElectronCurrentPlayerStore))
		private storeCurrentPlayer: ElectronCurrentPlayerStore,
		@inject(delay(() => ElectronSessionStore)) private storeSession: ElectronSessionStore,
		@inject(delay(() => ElectronSettingsStore)) private storeSettings: ElectronSettingsStore,
		@inject(delay(() => ElectronFroggiStore)) private storeFroggi: ElectronFroggiStore,
		@inject(delay(() => OverlayInjector)) private overlayInjector: OverlayInjector,
		@inject(delay(() => ElectronStrikeStore)) private storeStrike: ElectronStrikeStore,
		@inject(delay(() => NgrokService)) private ngrokService: NgrokService,
		@inject(delay(() => AssetPackService)) private assetPackService: AssetPackService,
		@inject(delay(() => ElectronWebhookStore)) private storeWebhook: ElectronWebhookStore,
		@inject(delay(() => BingoService)) private bingoService: BingoService,
		@inject(delay(() => IronManService)) private ironManService: IronManService,
		@inject(delay(() => SecretService)) private secrets: SecretService,
		@inject(delay(() => DirectService)) private direct: DirectService,
		@inject(delay(() => StartggService)) private startgg: StartggService,
	) {
		this.log = scopedLog(this.log, 'MessageHandler');
		this.log.info('Initializing Message Handler');
		this.app.set('env', 'production'); // error pages without folder paths, which have the computer's user name in them
		// Before cors: the answers to a call are for no website. Express has taken /in off its url.
		const calls = new AppCalls((token) => container.resolve(FlowService).calledCard(token));
		this.app.use('/in', (req: express.Request, res: express.Response) => void calls.answer(req, res));
		this.app.use(cors());
		this.server = http.createServer(this.app);

		this.initElectronMessageHandler();
		this.initHtml();
		this.initWebSocket();
		this.initExpressWebSocket();
		this.initEventListeners();
	}

	private initHtml() {
		this.log.info('Initializing ExpressJs');
		this.tryCreatePublicDir(this.appDir + '/public')

		const staticFrontendServe = express.static(path.join(this.rootDir + '/build'));
		const staticFileServe = express.static(path.join(this.appDir + '/public'));

		try {
			this.app.use('/public', staticFileServe);

			// Frozen game state for an overlay screenshot (utils/previewStates.ts) — random id, short-lived.
			this.app.get('/preview-state/:id', (req: express.Request, res: express.Response) => {
				const state = getPreviewState(String(req.params.id));
				if (!state) return void res.status(404).end();
				res.json(state);
			});

			this.app.get('/preview-option/:id', (req: express.Request, res: express.Response) => {
				const option = getPreviewOption(String(req.params.id));
				if (!option) return void res.status(404).end();
				res.json(option);
			});

			// Files flows registered (OBS clips, Set media) — only those, by id; Range requests, so an overlay
			// playing a few seconds of a clip loads about that part.
			this.app.get('/media/:id', async (req: express.Request, res: express.Response) => {
				const file = await container.resolve(ElectronHighlightStore).path(String(req.params.id));
				if (!file || file.toLowerCase().endsWith('.slp')) return void res.status(404).end();
				res.setHeader('Access-Control-Allow-Origin', '*');
				res.sendFile(file);
			});

			this.app.get('/lobby-info', (_req: express.Request, res: express.Response) => {
				res.setHeader('Access-Control-Allow-Origin', '*');
				res.json({ game: this.direct.game });
			});

			// For a live page that was opened in the middle of a game. As dear as twenty questions: it can be half a megabyte.
			this.app.get('/live-game', async (req: express.Request, res: express.Response) => {
				const visitor = visitorOf(req);
				if (isForeign(req, visitor) && req.headers.origin !== 'app://-') return void res.status(403).end(); // that one is Froggi's window
				if (!this.access.mayAsk(visitor, 20)) return void res.status(429).end();
				res.set({ 'Content-Type': 'text/plain', 'Content-Encoding': 'gzip', 'Cache-Control': 'no-store' }).end(await this.storeLiveStats.gameSoFar());
			});

			if (!this.dev) {
				this.app.use('/', staticFrontendServe);
				// SPA fallback: serve index.html ONLY for navigation requests. Asset/module
				// requests (anything with a file extension, e.g. /_app/immutable/*.js) that
				// aren't found must 404 — otherwise the browser receives index.html and fails
				// with "Importing a module script failed" when it tries to import it as JS.
				this.app.use((req: express.Request, res: express.Response) => {
					if (req.method !== 'GET' || path.extname(req.path)) {
						res.status(404).end();
						return;
					}
					res.sendFile(path.join(this.rootDir, 'build', 'index.html'));
				});
			} else {
				// Dev: proxy page requests to Vite so port 3200 can serve the frontend
				// (allows Tailscale funnel on 3200 to reach both Express WS and Vite UI)
				this.app.use('/', (req: express.Request, res: express.Response) => {
					// Vite opens files in the editor for whoever asks. Not for other devices.
					if (/__open-in-editor/i.test(req.path)) return void res.status(403).end();
					const proxy = http.request(
						{ hostname: 'localhost', port: VITE_PORT, path: req.url, method: req.method, headers: { ...req.headers, host: `localhost:${VITE_PORT}` } },
						(proxyRes) => { res.writeHead(proxyRes.statusCode ?? 200, proxyRes.headers); proxyRes.pipe(res); },
					);
					proxy.on('error', () => res.end());
					req.pipe(proxy);
				});
			}

			this.server.on('upgrade', (req: http.IncomingMessage, socket: Duplex, head: Buffer) => {
				if (req.url?.startsWith('/bingo-peer')) {
					this.bingoPeerWss.handleUpgrade(req, socket, head, (ws) => {
						this.bingoPeerWss.emit('connection', ws);
					});
				} else if (req.url?.startsWith('/ironman-peer')) {
					this.ironManPeerWss.handleUpgrade(req, socket, head, (ws) => {
						this.ironManPeerWss.emit('connection', ws);
					});
				} else {
					this.expressWss.handleUpgrade(req, socket, head, (ws) => {
						this.expressWss.emit('connection', ws, req);
					});
				}
			});

			this.server.listen(BACKEND_PORT, () => {
				this.log.info(`listening on *:${BACKEND_PORT}`);
			});
		} catch (err) {
			this.log.error(err);
		}
	}

	private initExpressWebSocket() {
		// Cap concurrent remote viewers (shared /live, Tailscale/ngrok) so a flood of
		// connections can't degrade the host's own experience. Local OBS uses port 3100.
		const MAX_REMOTE_CLIENTS = 5;
		this.expressWss.on('connection', (socket: WebSocket, request: http.IncomingMessage) => {
			// A broken message is an error of the socket, and without a listener the end of Froggi.
			socket.on('error', (err) => this.log.warn('Express WS error:', err.message));
			const visitor = visitorOf(request);
			if (isForeign(request, visitor)) return socket.close(1008, 'Not a page of Froggi');
			if (this.expressWsConnections.size >= MAX_REMOTE_CLIENTS) {
				this.log.info('Express WS rejected — viewer limit reached');
				try {
					socket.send(JSON.stringify({ Notification: [`This Froggi stream is full (max ${MAX_REMOTE_CLIENTS} viewers).`, NotificationType.Warning] }));
				} catch { /* ignore */ }
				socket.close(1013, 'Stream full');
				return;
			}
			const socketId = newId();
			this.access.arrived(socketId, visitor);
			if (!this.access.mayAsk(socketId, 10)) { // everything a page shows, again and again
				this.access.forget(socketId);
				return socket.close(1013, 'Too many connections');
			}
			(socket as WebSocket & { isAlive?: boolean }).isAlive = true;
			socket.on('pong', () => { (socket as WebSocket & { isAlive?: boolean }).isAlive = true; });
			this.expressWsConnections.set(socketId, socket);
			this.log.info('Express WS connected:', socketId);

			socket.on('message', (raw) => {
				try {
					this.fromDevice(socketId, raw.toString());
				} catch (err) {
					this.log.error('Express WS message error:', err);
				}
			});

			socket.on('close', () => {
				this.expressWsConnections.delete(socketId);
				this.deviceGone(socketId);
				this.log.info('Express WS disconnected:', socketId);
			});

			this.initData(socketId);
		});

		// Heartbeat: mobile backgrounding / Tailscale Funnel drops often kill the socket
		// without a clean close frame, so the slot would leak and the viewer cap fill up.
		// Ping each viewer; terminate any that miss a pong (terminate fires 'close' → frees the slot).
		setInterval(() => {
			for (const [id, socket] of this.expressWsConnections) {
				const s = socket as WebSocket & { isAlive?: boolean };
				if (s.isAlive === false) {
					this.log.info('Express WS heartbeat timeout — terminating', id);
					socket.terminate();
					continue;
				}
				s.isAlive = false;
				try { socket.ping(); } catch { /* ignore */ }
			}
		}, 30000);
	}

	private tryCreatePublicDir(dir: string) {
		this.log.info('Attempting to create public dir at', dir);
		if (!fs.existsSync(dir)) {
			fs.mkdirSync(dir, { recursive: true });
			this.log.info('Public Dir Created');
			return;
		}
		this.log.info('Public Dir Already Exists');
	}

	private initElectronMessageHandler() {
		this.ipcMain.on('message', (_: any, data: any) => {
			const parse = JSON.parse(data);
			for (const [key, value] of Object.entries(parse) as [
				key: keyof MessageEvents,
				value: Parameters<MessageEvents[keyof MessageEvents]>,
			]) {
				this.clientEmitter.emit(key as any, ...(value as any));
			}
		});
		this.clientEmitter.on('InitElectron', () => {
			this.initData();
			this.sendAuthKey();
		});
	}

	private initWebSocket() {
		this.webSocketWorker.on('message', (value: { closed: string } | { opened: string; visitor: Visitor } | { from: string; said: string }) => {
			try {
				if ('closed' in value) this.deviceGone(value.closed);
				else if ('opened' in value) {
					this.access.arrived(value.opened, value.visitor);
					this.initData(value.opened);
				} else this.fromDevice(value.from, value.said);
			} catch (err) {
				this.log.error('WebSocket message error:', err);
			}
		});
	}

	sendMessage<J extends keyof MessageEvents>(topic: J, ...payload: Parameters<MessageEvents[J]>) {
		this.sendElectronMessage(topic, ...payload);
		this.sendWebsocketMessage(topic, ...payload);
		this.localEmitter.emit(topic, ...payload);
	}

	private deviceGone(socketId: string) {
		this.access.forget(socketId);
		this.refreshing.delete(socketId);
		this.localEmitter.emit('DeviceGone', socketId);
	}

	/** What another device said, over the Wi-Fi port (3100) or the public link (3200). */
	private fromDevice(socketId: string, said: string) {
		// Over the link nothing gets lost without a word: the page connects again after a pause and asks anew.
		const tooMuch = () => this.expressWsConnections.get(socketId)?.close(1013, 'Too many questions');
		// Both before it is read: packed, megabytes are a few KB on the line.
		if (!this.access.mayAsk(socketId)) return tooMuch();
		if (said.length > MAX_QUESTION && !this.access.has(socketId)) return;
		const { AuthorizationKey: key, AuthorizationDevice: device, ...message } = JSON.parse(said) as Record<string, unknown>;
		if ('HighlightFramesRequest' in message && !this.access.mayAsk(socketId, 9)) return tooMuch(); // a game's whole replay is read for it
		if (this.access.note(socketId, key, device)) this.welcome(socketId);
		const hasPassword = Boolean(key) && this.access.has(socketId);
		let refused = false;
		for (const [topic, value] of Object.entries(message)) {
			if (DEVICE_CHAT_TOPICS.includes(topic)) {
				if (hasPassword) this.phoneChat(socketId, topic, ...(Array.isArray(value) ? value : []));
				continue;
			}
			// Dropped without a word: the device asks for the password by itself when the person tapped something.
			if (topic === 'MatchId' || !isAllowed(topic, value, hasPassword)) {
				refused ||= EDITOR_TOPICS.test(topic); // the editor shows it as saved
				continue;
			}
			const args = value as unknown[];
			const ability = isAllowedUnauthenticated(topic, value) ? undefined : abilityOf(topic);
			if (ability && mcpContext.chatService?.isWithout(this.access.hashOf(socketId) ?? '', ability)) {
				this.sendInitMessage(socketId, 'Notification', `Switched off for this phone at the computer: ${PHONE_ABILITIES[ability]}`, NotificationType.Warning);
				refused = true;
				continue;
			}
			if (topic === 'ImportCustomFile' && !args[4]) continue; // without the file itself a window would open on this computer
			if (topic === 'AuthorizationKeyUpdate') this.changePassword(args[0], socketId);
			else if (topic === 'StationSeat') this.seat(socketId, args[0], args[1]);
			else if (topic === 'FlowSave') this.clientEmitter.emit(topic, args[0] as never, this.access.hashOf(socketId) ?? ''); // may it use the AI?
			else if (topic === 'FlowTest') this.clientEmitter.emit(topic, args[0] as string, this.access.hashOf(socketId) ?? '', args[2] as string | null);
			else if (topic === 'HighlightFramesRequest') this.clientEmitter.emit(topic, args[0] as string, args[1] as number, args[2] as number, socketId);
			else if (topic === 'HighlightsRequest') this.clientEmitter.emit(topic, args[0] as never, socketId);
			else if (topic === 'FlowLookUp') this.clientEmitter.emit(topic, args[0] as string, args[1] as string, socketId);
			else if (topic === 'FlowRequestTry') this.clientEmitter.emit(topic, args[0] as string, args[1] as Parameters<MessageEvents['FlowRequestTry']>[1], socketId);
			else if (topic === 'FlowWaitForCall') this.clientEmitter.emit(topic, args[0] as string, args[1] as string, !!args[2], socketId);
			else if (topic === 'FlowCallTry') this.clientEmitter.emit(topic, args[0] as string, args[1] as string, args[2] as CallLink, args[3] as string, socketId);
			else if (topic === 'StrikePlayerConnect' || topic === 'StrikePlayerLeave') this.clientEmitter.emit(topic, args[0] as 1 | 2, args[1] as string | undefined, socketId);
			else this.clientEmitter.emit(topic as keyof MessageEvents, ...(args as never));
			// A phone asks whether its link still plays (the host's own pages have none).
			if (topic === 'StrikePlayerConnect' && args[1]) this.sendInitMessage(socketId, 'StrikeSeat', this.storeStrike.seatOf(args[1]), args[1] as string);
		}
		this.sendAuthorizedMessage(socketId);
		this.answer(socketId, refused ? Object.keys(message) : Object.keys(message).filter((topic) => !EDITOR_TOPICS.test(topic)));
	}

	/** What a device sent can be refused, or is shown there before it is true: it gets the truth again. A tap in stage striking only
	 *  changes the set, keep-alives and an overlay's media requests change nothing. */
	private answer(socketId: string, topics: string[]) {
		const changes = topics.filter((topic) => !PASSIVE_TOPICS.has(topic));
		if (changes.some((topic) => !Object.hasOwn(STRIKE_PLAYER_TOPICS, topic))) this.refresh(socketId);
		else if (changes.length) this.sendInitMessage(socketId, 'StrikeState', this.storeStrike.getStrikeState());
	}

	/** Everything again, at most once a second: that is megabytes, and a page could ask in a loop. Asked meanwhile = once more afterwards. */
	private refresh(socketId: string) {
		if (this.refreshing.has(socketId)) return void this.refreshing.set(socketId, true);
		this.refreshing.set(socketId, false);
		void this.initData(socketId).catch((err) => this.log.error('Could not send the state:', err)).finally(() => setTimeout(() => {
			const again = this.refreshing.get(socketId);
			this.refreshing.delete(socketId);
			if (again) this.refresh(socketId);
		}, 1000));
	}
	private readonly refreshing = new Map<string, boolean>();

	/** Player 0 only asks whether its code still works, and hears nothing when it does. */
	private seat(socketId: string, player: unknown, key: unknown) {
		const away = this.access.isAway(socketId), seat = this.storeStrike.takeSeat(player, key, away);
		if (player !== 0 || !this.storeStrike.isCode(key, away)) this.sendInitMessage(socketId, 'StrikeSeat', seat, key as string);
	}

	/** To a phone's own chat (chat/phoneChats.ts), only for a device with the host password. No topic = how it stands. */
	private phoneChat(socketId: string, topic?: string, ...said: unknown[]) {
		const phone = this.access.has(socketId) && this.access.hashOf(socketId);
		if (phone) this.localEmitter.emit('ChatFromPhone', socketId, phone, topic, ...said);
	}

	/** The device has access from now on. */
	private welcome(socketId: string) {
		this.sendHostData(socketId);
		// A page that was opened directly asked for its flows before it was connected.
		this.clientEmitter.emit('FlowsRequest');
	}

	/**
	 * From the window, or from a device that has the password: that device keeps its access, all others have to enter the new
	 * one. A device can't take the password away, because that would lock it out too.
	 */
	private changePassword(key: unknown, socketId?: string) {
		const password = typeof key === 'string' ? key.trim() : '';
		if (socketId && !password) return;
		this.storeSettings.setAuthorizationKey(password);
		if (socketId) this.access.knows(socketId, password);
		this.localEmitter.emit('PasswordChanged');
		this.sendAuthKey();
		for (const id of this.access.devices()) {
			this.sendAuthorizedMessage(id);
			if (this.access.has(id)) this.sendHostData(id);
		}
	}

	/** What a host needs from the start, besides what everyone gets. */
	private sendHostData(socketId?: string) {
		this.sendInitMessage(socketId, 'WebhookProfiles', this.storeWebhook.getProfiles());
		this.sendInitMessage(socketId, 'Secrets', this.secrets.list());
		this.sendInitMessage(socketId, 'DirectState', this.direct.state);
		this.sendInitMessage(socketId, 'OverlayClips', this.storeOverlay.clips);
		this.sendInitMessage(socketId, 'StartggState', this.startgg.getState());
		this.sendInitMessage(socketId, 'RemoteAccessStatus', this.tailscaleUrl, 'tailscale');
		this.sendInitMessage(socketId, 'RemoteAccessStatus', this.ngrokUrl, 'ngrok');
		// Otherwise only told when it changes: a page that opens later would say "not installed".
		this.sendInitMessage(socketId, 'TailscaleStatus', this.tailscaleLastStatus ?? { installed: false, authenticated: false, funnelActive: false });
		this.sendInitMessage(socketId, 'NgrokStatus', this.ngrokService.getStatus());
		if (socketId) this.phoneChat(socketId);
		else this.sendHostMessage('DiscordName', this.discordName);
	}

	/** The person's name on Discord while it is open (discord.ts). Private: for the window and the AI at this computer, never logged. */
	discordName: string | null = null;
	setDiscordName(name: string | null) {
		if (name === this.discordName) return;
		this.discordName = name;
		this.sendHostMessage('DiscordName', name);
	}

	/** Only to the Froggi app window (the host) — never to WebSocket clients (overlays, phones, viewers). */
	sendHostMessage<J extends keyof MessageEvents>(topic: J, ...payload: Parameters<MessageEvents[J]>) {
		this.sendElectronMessage(topic, ...payload);
	}

	private sendWebsocketMessage<J extends keyof MessageEvents>(topic: J, ...payload: Parameters<MessageEvents[J]>) {
		if (HOST_DATA_TOPICS.includes(topic)) {
			for (const socketId of this.access.devices()) this.sendInitMessage(socketId, topic, ...payload);
			return;
		}
		// Serialize once and reuse for the worker (3100) and every express (3200) client.
		const msg = forDevices(topic, payload);
		this.webSocketWorker.postMessage(msg);
		this.expressWsConnections.forEach((socket) => sendTo(socket, msg));
	}

	private sendElectronMessage<J extends keyof MessageEvents>(topic: J, ...payload: Parameters<MessageEvents[J]>) {
		try {
			this.mainWindow.webContents.send(
				'message',
				JSON.stringify({
					[topic]: payload,
				}),
			);
		} catch { /* renderer frame disposed */ }
	}

	sendInitMessage<J extends keyof MessageEvents>(
		socketId: string | undefined,
		topic: J,
		...payload: Parameters<MessageEvents[J]>
	) {
		if (!socketId) {
			this.sendElectronMessage(topic, ...payload);
			return;
		}
		if (HOST_DATA_TOPICS.includes(topic) && !this.access.has(socketId)) return;
		const expressClient = this.expressWsConnections.get(socketId);
		if (expressClient) {
			sendTo(expressClient, forDevices(topic, payload));
		} else {
			this.webSocketWorker.postMessage(forDevices(topic, payload, socketId));
		}
	}

	private overlaysLoading: ReturnType<ElectronOverlayStore['getOverlays']> | null = null;

	/** Everything a page shows. What is only told when it changes has to be here too: a page that opens later (OBS started
	 *  again, a picture of an overlay) has to show what the others do. */
	private async initData(socketId: string | undefined = undefined) {
		// Cheap + time-critical first: a player's phone shows the striking state straight away instead
		// of waiting for the overlay list etc. to load.
		this.sendInitMessage(socketId, 'StrikeState', this.storeStrike.getStrikeState());
		this.sendInitMessage(socketId, 'TournamentInfo', this.startgg.getInfo());
		this.sendInitMessage(socketId, 'TeamNames', this.storePlayers.getTeamNames());
		this.sendInitMessage(socketId, 'ContinueSetAcrossSessions', this.storeGames.getContinueSetAcrossSessions());
		const highlights = container.resolve(ElectronHighlightStore);
		this.sendInitMessage(socketId, 'FlowTexts', highlights.currentTexts());
		this.sendInitMessage(socketId, 'SharedValues', container.resolve(SharedValuesService).current());
		this.sendInitMessage(socketId, 'HighlightReels', highlights.current(), Date.now(), highlights.currentVolumes());
		this.sendInitMessage(socketId, 'CurrentPlayer', await this.storeCurrentPlayer.getCurrentPlayer());
		this.sendInitMessage(socketId, 'CurrentPlayers', this.storePlayers.getCurrentPlayers());
		this.sendInitMessage(
			socketId,
			'DolphinConnectionState',
			this.storeDolphin.getDolphinConnectionState(),
		);
		// Read and sent at once, and the score is the one told last: a change of the games can go on meanwhile (this phone's own), and what was before it must not arrive after it.
		const recentGames = await this.storeGames.getRecentGames();
		this.sendInitMessage(socketId, 'Minigame', this.storeLiveStats.getMinigame());
		this.sendInitMessage(socketId, 'GameScore', this.storeGames.getShownScore());
		this.sendInitMessage(socketId, 'RecentGames', recentGames);
		this.sendInitMessage(socketId, 'GameSettings', this.storeLiveStats.getShownSettings());
		this.sendInitMessage(socketId, 'GameState', this.storeLiveStats.getGameState());
		const frame = this.storeLiveStats.getLastFrame();
		if (frame) this.sendInitMessage(socketId, 'GameFrame', frame);
		this.sendInitMessage(socketId, 'LiveStatsSceneChange', this.storeLiveStats.getStatsScene());
		// Many clients start at once (the app window, overlay pages, OBS sources) — one overlay read serves them all
		// (it reads and parses every overlay: ~1.5 s with many big overlays).
		this.overlaysLoading ??= this.storeOverlay.getOverlays().finally(() => (this.overlaysLoading = null));
		this.sendInitMessage(socketId, 'Overlays', await this.overlaysLoading);
		this.sendInitMessage(socketId, 'AssetPacks', this.assetPackService.getPacks());
		this.sendInitMessage(socketId, 'Obs', this.storeObs.getObs());
		this.sendInitMessage(
			socketId,
			'ControllerCommand',
			this.storeObsCommands.getController(),
		);
		this.sendInitMessage(socketId, 'SceneSwitchCommands', this.storeObsCommands.getSceneCommands());
		this.sendInitMessage(socketId, 'PostGameStats', this.storeLiveStats.getGameStats());
		this.sendInitMessage(socketId, 'CurrentMatch', this.storeLiveStats.getMatchStats() ?? ({} as MatchStats));
		this.sendInitMessage(socketId, 'LiveFightStats', this.storeLiveStats.fightStats.snapshot());
		this.sendInitMessage(socketId, 'Url', this.storeSettings.getLocalUrl());
		this.sendInitMessage(socketId, 'SessionStats', await this.storeSession.getSessionStats());
		this.sendInitMessage(socketId, 'FroggiSettings', this.storeFroggi.getFroggiConfig());
		this.sendInitMessage(socketId, 'InjectedOverlays', this.overlayInjector.injectedOverlayIds);
		this.sendInitMessage(socketId, 'AutoInjectOverlays', this.storeFroggi.getAutoInjectOverlayIds());
		if (!socketId) {
			this.detectTailscaleStatus();
			this.detectRemoteAccess();
		}
		this.sendHostData(socketId);
		this.sendInitMessage(socketId, 'WebhooksEnabled', this.storeWebhook.getEnabled());
		this.sendInitMessage(socketId, 'BingoLobbyState', this.bingoService.getLobby());
		this.sendInitMessage(socketId, 'BingoState', { session: this.bingoService.getSession() });
		this.sendInitMessage(socketId, 'BingoVoteState', this.bingoService.getVoteState());
		this.sendInitMessage(socketId, 'IronManLobbyState', this.ironManService.getLobby());
		this.sendInitMessage(socketId, 'IronManState', { session: this.ironManService.getSession() });
		this.sendInitMessage(socketId, 'IronManCurrentChar', this.ironManService.getCurrentChars());
		this.sendInitMessage(socketId, 'OpponentGameState', this.bingoService.friend.theirs ?? this.ironManService.friend.theirs);
		this.sendInitMessage(socketId, 'TwitchUsername', this.storeSettings.getTwitchUsername());
	}

	private sendAuthorizedMessage(socketId: string) {
		this.sendInitMessage(socketId, 'Authorize', this.access.has(socketId), this.access.isWaiting(socketId));
	}

	private sendAuthKey() {
		this.mainWindow.webContents.send(
			'message',
			JSON.stringify({
				['AuthorizationKey']: [this.storeSettings.getAuthorizationKey()],
			}),
		);
	}

	private tailscaleUrl: string | undefined = undefined;
	private ngrokUrl: string | undefined = undefined;
	private ngrokMisses = 0;

	/** Public tunnel URL for remote clients, preferring Tailscale Funnel over ngrok. Undefined if neither is up. */
	getRemoteAccessUrl(): string | undefined {
		return this.tailscaleUrl ?? this.ngrokUrl;
	}

	/** ngrok URL only — used for the public lobby invite / connect code (kept consistent with the RPC join secret). */
	getNgrokUrl(): string | undefined {
		return this.ngrokUrl;
	}

	/** Tailscale base URL only (MagicDNS, https). Serves the app/overlay port only when Funnel is on. */
	getTailscaleUrl(): string | undefined {
		return this.tailscaleUrl;
	}

	/** Froggi's address that works from anywhere, or undefined. */
	getPublicUrl(): string | undefined {
		return (this.tailscaleLastStatus?.funnelActive ? this.tailscaleUrl : undefined) ?? this.ngrokUrl;
	}

	/** Last-known Tailscale status snapshot, or null before the first detection pass has run. */
	getTailscaleStatus(): TailscaleInfo | null {
		return this.tailscaleLastStatus;
	}

	/** HTTPS address of the MCP server for the user's own devices, when Tailscale is up. Never public. */
	getMcpTailscaleUrl(): string | undefined {
		return this.tailscaleUrl ? `${this.tailscaleUrl}:${MCP_SERVER_PORT}${MCP_SERVER_PATH}` : undefined;
	}

	/** Tailscale refuses two setup changes at the same time, so Froggi's run one after another. Resolves to the error. */
	private tailscaleServeQueue: Promise<unknown> = Promise.resolve();
	private tailscaleServe(bin: string, args: string): Promise<string | undefined> {
		const run = () => new Promise<string | undefined>((resolve) =>
			exec(`"${bin}" serve ${args}`, { timeout: 8000 }, (err, _stdout, stderr) => resolve(err ? stderr?.trim() || err.message : undefined)));
		const result = this.tailscaleServeQueue.then(run);
		this.tailscaleServeQueue = result;
		return result;
	}

	/**
	 * Serve the MCP to the user's own devices as https://<magicdns>:3300/froggi/mcp (tailnet only, real TLS), or stop.
	 * On its OWN port: Funnel is per port, so on 443 (the app's Funnel) this path would be public, and `serve` on a
	 * Funnel port switches that Funnel off. Funnel can't be turned on for 3300 (only 443, 8443, 10000). On only with
	 * the mcpTailscaleEnabled permission AND the MCP on AND Tailscale up. `expose` overrides the stored permission to
	 * dodge listener-ordering races on the toggle event. Runs again when Tailscale is found and when its address changes.
	 */
	applyMcpTailscaleServe(expose?: boolean) {
		const bin = this.tailscaleBin;
		if (!bin) return;
		const permitted = expose ?? this.storeFroggi.getMcpTailscaleEnabled();
		const mcpOn = this.storeFroggi.getMcpReadEnabled() || this.storeFroggi.getMcpWriteEnabled();
		const enable = permitted && mcpOn && !!this.tailscaleUrl;
		const entry = `--https=${MCP_SERVER_PORT} --set-path=${MCP_SERVER_PATH}`;
		void this.tailscaleServe(bin, enable ? `--bg ${entry} http://127.0.0.1:${MCP_SERVER_PORT}${MCP_SERVER_PATH}` : `${entry} off`).then((error) => {
			if (!error) this.log.info('MCP tailscale serve', { enable });
			else if (enable) this.log.error('MCP tailscale serve error:', error); // turning off what was never on is no problem
		});
	}
	private tailscaleBin: string | undefined = undefined;
	private tailscaleLastStatus: TailscaleInfo | null = null;
	private tailscaleMisses = 0;
	private tailscaleUrlMisses = 0;
	private tailscaleScanAttempted = false;

	private readonly tailscaleCandidates = [
		'tailscale',
		'/usr/local/bin/tailscale',
		'/opt/homebrew/bin/tailscale',
		'/Applications/Tailscale.app/Contents/MacOS/Tailscale',
	];

	private async detectTailscaleStatus(): Promise<void> {
		// Re-scan candidates only if bin not yet found. Once not installed, this repeats
		// every poll (bin never resolves) — only log the scan the first time, not every 10s.
		if (!this.tailscaleBin) {
			const logScan = !this.tailscaleScanAttempted;
			this.tailscaleScanAttempted = true;
			if (logScan) this.log.info('detectTailscaleStatus: scanning candidates');
			for (const candidate of this.tailscaleCandidates) {
				const exists = await new Promise<boolean>((resolve) => {
					exec(`"${candidate}" version`, { timeout: 2000 }, (err) => resolve(!err));
				});
				if (logScan) this.log.info(`  candidate ${candidate}: ${exists ? 'found' : 'not found'}`);
				if (exists) { this.tailscaleBin = candidate; break; }
			}
			if (logScan) this.log.info('detectTailscaleStatus: bin=', this.tailscaleBin);
			// Nothing could be set up before the program was found.
			if (this.tailscaleBin) this.applyMcpTailscaleServe();
		}

		const bin = this.tailscaleBin;
		if (!bin) {
			const next = { installed: false, authenticated: false, funnelActive: false };
			if (!this.tailscaleLastStatus) {
				this.log.info('detectTailscaleStatus: not installed');
				this.tailscaleLastStatus = next;
				this.sendMessage('TailscaleStatus', next);
			}
			return;
		}

		const status = await this.askTailscale(bin);
		// Busy, or looking for the network: one missing answer must not take the players' link away.
		if ((!status || status.BackendState === 'Starting') && this.tailscaleLastStatus && ++this.tailscaleMisses < NGROK_DOWN_AFTER_MISSES) return;
		this.tailscaleMisses = 0;

		const serveStatus = await new Promise<Record<string, unknown> | null>((resolve) => {
			exec(`"${bin}" serve status --json`, { timeout: 3000 }, (err, stdout) => {
				if (err || !stdout) { resolve(null); return; }
				try { resolve(JSON.parse(stdout)); } catch { resolve(null); }
			});
		});
		this.removeOldMcpEntries(bin, serveStatus);
		const state = tailscaleState(status), last = this.tailscaleLastStatus;
		// The public link is still set up while Tailscale is off, but nobody can open it.
		const next: TailscaleInfo = { installed: true, ...state, funnelActive: state.authenticated && isFroggiPublic(serveStatus), ...(last?.step && !state.authenticated && { step: last.step }) };

		if (!isEqual(last, next)) {
			this.log.info('detectTailscaleStatus: BackendState=', status?.BackendState, 'authenticated=', next.authenticated, 'funnelActive=', next.funnelActive);
			this.tailscaleLastStatus = next;
			this.sendMessage('TailscaleStatus', next);
		}
	}

	private askTailscale(bin: string): Promise<{ BackendState?: string; AuthURL?: string; Self?: { DNSName?: string } } | null> {
		return new Promise((resolve) => {
			exec(`"${bin}" status --json`, { timeout: 3000 }, (err, stdout) => {
				if (err || !stdout) { resolve(null); return; }
				try { resolve(JSON.parse(stdout)); } catch { resolve(null); }
			});
		});
	}

	/** What the button just did, for everybody who sees it. */
	private tailscaleStep(step?: TailscaleInfo['step']) {
		const { step: _before, ...status } = this.tailscaleLastStatus ?? { installed: true, authenticated: false, funnelActive: false };
		this.tailscaleLastStatus = step ? { ...status, step } : status;
		this.sendMessage('TailscaleStatus', this.tailscaleLastStatus);
	}

	/** `tailscale up` is running: it only ends when somebody has signed in. */
	private tailscaleUpRuns = false;
	/**
	 * "Turn on" and "Sign in". Always plain `up`, never `login`: that one starts a new, empty account beside the person's own. Does it need
	 * them to sign in, their browser opens; pressed again it opens again.
	 */
	private async tailscaleUp() {
		const bin = this.tailscaleBin;
		if (!bin || this.tailscaleLastStatus?.step === 'asked') return;
		this.log.info('Tailscale: turning on, off=', this.tailscaleLastStatus?.off);
		this.tailscaleStep('asked');
		const failed = (why: string) => {
			this.log.warn('Tailscale did not turn on:', why || 'no answer');
			this.tailscaleStep();
			this.sendMessage('Notification', why || 'Open Tailscale on this computer, it needs something there', NotificationType.Warning, 8000);
		};
		let ended = false;
		if (!this.tailscaleUpRuns) {
			this.tailscaleUpRuns = true;
			exec(`"${bin}" up`, { timeout: 15 * 60_000 }, async (err, _stdout, stderr) => {
				this.tailscaleUpRuns = false;
				ended = true;
				if (err?.killed) this.tailscaleStep(); // nobody signed in
				else if (err) failed(tailscaleProblem(stderr || err.message));
				else this.log.info('Tailscale is on');
				await this.detectRemoteAccess();
				await this.detectTailscaleStatus();
				// It ended, and nothing is on: the button must not wait for ever.
				if (!this.tailscaleUpRuns && this.tailscaleLastStatus?.step) this.tailscaleStep();
			});
		}
		for (const end = Date.now() + this.tailscaleWaits; Date.now() < end && !ended; await new Promise((again) => setTimeout(again, 400))) {
			const status = await this.askTailscale(bin);
			if (ended || status?.BackendState === 'Running') return;
			const page = signInPage(status);
			if (!page) continue;
			this.log.info('Tailscale: opening its page to sign in');
			this.openPage(page);
			this.tailscaleStep('browser');
			return;
		}
		if (!ended) failed('');
	}
	private tailscaleWaits = 20_000;

	private openPage(url: string) {
		shell.openExternal(url).catch((err) => {
			this.log.warn('openExternal failed, falling back:', err?.code ?? '');
			openurl.open(url);
		});
	}

	/** Older versions put the MCP on port 443, next to the app: public while Funnel is on. Remove those, once per run. */
	private oldMcpEntriesRemoved = false;
	private removeOldMcpEntries(bin: string, serveStatus: unknown) {
		if (this.oldMcpEntriesRemoved || !serveStatus) return;
		this.oldMcpEntriesRemoved = true;
		for (const path of oldMcpPaths(serveStatus)) {
			void this.tailscaleServe(bin, `--https=443 --set-path=${path} off`).then((error) =>
				error ? this.log.warn('Could not remove the old MCP entry from Tailscale:', path, error) : this.log.info('Removed the old MCP entry from Tailscale:', path));
		}
	}

	private async detectRemoteAccess(): Promise<void> {
		// Check ngrok independently
		const ngrokUrl = await new Promise<string | undefined>((resolve) => {
			const req = http.get('http://127.0.0.1:4040/api/tunnels', (res) => {
				let data = '';
				res.on('data', (chunk) => (data += chunk));
				res.on('end', () => {
					try {
						const parsed = JSON.parse(data);
						const tunnel = parsed?.tunnels?.find((t: any) => t.proto === 'https');
						resolve(tunnel?.public_url);
					} catch { resolve(undefined); }
				});
			});
			req.on('error', () => resolve(undefined));
			req.setTimeout(1500, () => { req.destroy(); resolve(undefined); });
		});

		// A single failed poll is not a dead tunnel — only drop it after several misses in a row.
		if (ngrokUrl) this.ngrokMisses = 0;
		const ngrokDown = !ngrokUrl && ++this.ngrokMisses >= NGROK_DOWN_AFTER_MISSES;
		if (ngrokUrl !== this.ngrokUrl && (ngrokUrl || ngrokDown)) {
			this.ngrokUrl = ngrokUrl;
			this.log.info('detectRemoteAccess: ngrokUrl=', ngrokUrl);
			this.sendMessage('RemoteAccessStatus', ngrokUrl, 'ngrok');
		}

		// Check tailscale independently (always, regardless of ngrok)
		let tailscaleUrl: string | undefined, answered = false;
		for (const bin of this.tailscaleBin ? [this.tailscaleBin] : this.tailscaleCandidates) {
			const status = await this.askTailscale(bin), dnsName = status?.Self?.DNSName;
			answered ||= !!status && status.BackendState !== 'Starting';
			if (dnsName) tailscaleUrl = `https://${dnsName.replace(/\.$/, '')}`;
			if (tailscaleUrl) break;
		}

		// As with its status: one missing answer is not a lost address.
		if (tailscaleUrl || answered) this.tailscaleUrlMisses = 0;
		const gone = !tailscaleUrl && (answered || ++this.tailscaleUrlMisses >= NGROK_DOWN_AFTER_MISSES);
		if (tailscaleUrl !== this.tailscaleUrl && (tailscaleUrl || gone)) {
			this.tailscaleUrl = tailscaleUrl;
			this.log.info('detectRemoteAccess: tailscaleUrl=', tailscaleUrl);
			this.sendMessage('RemoteAccessStatus', tailscaleUrl, 'tailscale');
			// Tailscale (re)appeared/changed — reconcile the MCP serve rule + broadcast URL.
			this.applyMcpTailscaleServe();
		}
	}

	private initEventListeners() {
		this.clientEmitter.on('CurrentOverlayEditor', (overlayEditor: OverlayEditor) => {
			this.sendMessage('CurrentOverlayEditor', overlayEditor);
		});
		this.clientEmitter.on('AuthorizationKeyUpdate', (key) => this.changePassword(key));
		this.clientEmitter.on('Notification', (message: string, type: NotificationType) => {
			this.sendMessage('Notification', message, type);
		});
		this.clientEmitter.on('NgrokStatus', (status: { installed: boolean; authenticated: boolean; running: boolean; url?: string; installMethod?: string }) => {
			this.sendMessage('NgrokStatus', status);
		});
		this.clientEmitter.on('RemoteAccessStatus', (url: string | undefined, provider: 'tailscale' | 'ngrok' | undefined) => {
			if (provider === 'ngrok') {
				this.ngrokUrl = url ?? undefined;
				this.sendMessage('RemoteAccessStatus', url, provider);
			}
		});
		this.clientEmitter.on('OpenUrl', (url: string) => {
			// Web links only: a remote device can send this too, and file:// or app links would run things here.
			if (!/^https?:\/\//i.test(url)) return;
			this.openPage(url);
		});
		this.clientEmitter.on('RemoteAccessRefresh', async () => {
			await this.detectRemoteAccess();
			await this.detectTailscaleStatus();
		});
		this.clientEmitter.on('SetMcpTailscaleEnabled', (enabled: boolean) => {
			// Use the event value directly — the storeFroggi persist listener may not have run yet.
			this.applyMcpTailscaleServe(enabled);
		});
		this.clientEmitter.on('TailscaleFunnel', (enable: boolean) => {
			const bin = this.tailscaleBin;
			this.log.info('TailscaleFunnel', { enable, bin, dev: this.dev });
			if (!bin) {
				this.log.warn('TailscaleFunnel: no bin found');
				this.sendMessage('Notification', 'Tailscale not installed', 'danger' as any);
				return;
			}
			const port = BACKEND_PORT;
			const args = enable ? `funnel --bg ${port}` : FUNNEL_OFF;
			const cmd = `"${bin}" ${args}`;
			this.log.info('TailscaleFunnel exec:', cmd);
			exec(cmd, { timeout: 8000 }, async (err, stdout, stderr) => {
				this.log.info('TailscaleFunnel result', { err: err?.message, stdout: stdout?.trim(), stderr: stderr?.trim() });
				if (err) {
					const msg = stderr?.trim() || err.message || 'Tailscale funnel failed';
					this.log.error('TailscaleFunnel error:', msg);
					this.sendMessage('Notification', msg.split('\n')[0].slice(0, 80), 'danger' as any);
					// Nothing changed, so nobody would hear of it: the switch goes back.
					if (this.tailscaleLastStatus) this.sendMessage('TailscaleStatus', this.tailscaleLastStatus);
					return;
				}
				await this.detectRemoteAccess();
				await this.detectTailscaleStatus();
			});
		});
		this.clientEmitter.on('TailscaleUp', () => void this.tailscaleUp());
		this.detectRemoteAccess().then(() => this.detectTailscaleStatus());

		setInterval(async () => {
			await this.detectRemoteAccess();
			await this.detectTailscaleStatus();
		}, 10000);

		this.clientEmitter.on('GetTwitchUsername', () => {
			this.sendMessage('TwitchUsername', this.storeSettings.getTwitchUsername());
		});

		this.clientEmitter.on('SaveTwitchUsername', (username: string) => {
			this.storeSettings.setTwitchUsername(username);
		});
	}
}
