import { CHAT_AIS, type PhoneAbility } from '../../../frontend/src/lib/models/types/chat';
import { delay, inject, singleton } from 'tsyringe';
import type { ElectronLog } from 'electron-log';
import type { Server } from 'node:http';
import http from 'node:http';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { app, clipboard, shell, type BrowserWindow } from 'electron';
import { execFile, spawn } from 'node:child_process';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { scopedLog } from '../../utils/logger';
import { TypedEmitter } from '../../../frontend/src/lib/utils/customEventEmitter';
import { MessageHandler } from '../messageHandler';
import { ElectronFroggiStore } from '../store/storeFroggi';
import { ElectronOverlayStore } from '../store/storeOverlay';
import { SqliteOverlayHistory } from '../sqlite/sqliteOverlayHistory';
import { SqliteOrm } from '../sqlite/initiSqlite';
import { ObsWebSocket } from '../obs';
import { ElectronObsStore } from '../store/storeObs';
import { ElectronCommandStore } from '../store/storeCommands';
import { ElectronSettingsStore } from '../store/storeSettings';
import { ElectronLiveStatsStore } from '../store/storeLiveStats';
import { ElectronDolphinStore } from '../store/storeDolphin';
import { SlippiJs } from '../slippi';
import { ElectronRouteStore } from '../store/storeRoute';
import { NgrokService } from '../ngrokService';
import { OverlayInjector } from '../injectOverlay';
import { ErrorReporter } from '../errorReporter';
import { MCP_SERVER_PORT, MCP_SERVER_PATH } from '../../../frontend/src/lib/models/const';
import { NotificationType } from '../../../frontend/src/lib/models/enum';
import { mcpContext } from './mcpContext';
import { registerExplainTools } from './tools/explain';
import { registerDiagnosticsTools } from './tools/diagnostics';
import { registerOverlayReadTools } from './tools/overlayRead';
import { registerOverlayScreenshotTools } from './tools/overlayScreenshot';
import { StatsDisplay } from '../statsDisplay';
import { registerOverlaySchemaTools } from './tools/overlaySchema';
import { registerOverlayWriteTools } from './tools/overlayWrite';
import { registerOnlinePlayReadTools, registerOnlinePlayWriteTools } from './tools/onlinePlay';
import { BingoService } from '../bingoService';
import { DirectService } from '../directService';
import { IronManService } from '../ironmanService';
import { ElectronSetService } from '../setService';
import { ElectronGamesStore } from '../store/storeGames';
import { ElectronPlayersStore } from '../store/storePlayers';
import { StartggService } from '../startggService';
import { AssetPackService } from '../assetPackService';
import { registerAssetPackReadTools, registerAssetPackWriteTools } from './tools/assetPacks';
import { registerWebhookReadTools, registerWebhookWriteTools } from './tools/webhooks';
import { registerSecretReadTools, registerSecretWriteTools } from './tools/secrets';
import { registerValueReadTools, registerValueWriteTools } from './tools/values';
import { registerGameHistoryReadTools, registerGameHistoryWriteTools } from './tools/gameHistory';
import { HistoryService } from '../history/historyService';
import { registerFlowReadTools, registerFlowWriteTools } from './tools/flows';
import { FlowService } from '../flowService';
import { SharedValuesService } from '../sharedValues';
import { ElectronWebhookStore } from '../store/storeWebhook';
import { SecretService } from '../secretService';
import { registerOverlayCopyTools } from './tools/overlayCopy';
import { registerOverlayHistoryReadTools, registerOverlayHistoryWriteTools } from './tools/overlayHistory';
import { changeContext } from '../../utils/overlayHistory';
import { blockFunnel } from './blockFunnel';
import { froggiMcpServer } from './instructions';
import { addFroggi, openCodeVersion } from '../chat/openCode';
import { addServerTools } from '../chat/servers';
import { extensionWithToken, McpTokens, requireToken, type Asker } from './mcpTokens';
import { MCP_APP_LABELS, type McpApp } from '../../../frontend/src/lib/models/types/mcp';
import { registerObsSetupTools } from './tools/obsSetup';
import { registerObsReadTools } from './tools/obsRead';
import { registerObsAddSourceTools } from './tools/obsAddSource';
import { registerAutomationReadTools } from './tools/automationRead';
import { registerAutomationComboTools } from './tools/automationCombo';
import { registerAutomationSceneTriggerTools } from './tools/automationSceneTrigger';
import { registerInjectionWriteTools } from './tools/injectionWrite';
import { registerGameProgramReadTools, registerGameProgramWriteTools } from './tools/gamePrograms';
import { registerAttachedFileTool, registerChatTools, registerMemoryTools, registerWebTools } from './tools/chats';
import { registerSetReadTools, registerSetWriteTools } from './tools/setResults';
import { registerCrashDiagnosisReadTools, registerCrashDiagnosisWriteTools } from './tools/crashDiagnosis';
import { registerFeatureRequestWriteTools } from './tools/featureRequest';
import { registerReportPictureTools } from './tools/reportPicture';

/**
 * Embeds an MCP server inside Electron main so a local MCP client (Claude Desktop/Code)
 * can explain setup, diagnose problems, and — if the user allows it — edit overlays and
 * OBS automation. Bound to 127.0.0.1; optionally served to the user's own devices via `tailscale serve`
 * on its own port (never ngrok/Funnel). Every request needs a token (mcpTokens.ts). Stateless
 * StreamableHTTP: a fresh McpServer + transport is built per request (SDK requirement),
 * which also means the registered tool set is recomputed from live settings on every
 * call — toggling mcpReadEnabled/mcpWriteEnabled takes effect on the very next request.
 */
@singleton()
export class McpServerService {
	private httpServer: Server | null = null;
	private starting: Promise<void> | null = null;

	constructor(
		@inject('ElectronLog') private log: ElectronLog,
		@inject('ClientEmitter') private clientEmitter: TypedEmitter,
		@inject(delay(() => MessageHandler)) private messageHandler: MessageHandler,
		@inject(ElectronFroggiStore) private froggiStore: ElectronFroggiStore,
		@inject(ElectronOverlayStore) private overlayStore: ElectronOverlayStore,
		@inject(SqliteOverlayHistory) private overlayHistory: SqliteOverlayHistory,
		@inject(SqliteOrm) private sqliteOrm: SqliteOrm,
		@inject(ObsWebSocket) private obsWebSocket: ObsWebSocket,
		@inject(ElectronObsStore) private storeObs: ElectronObsStore,
		@inject(ElectronCommandStore) private commandStore: ElectronCommandStore,
		@inject(ElectronSettingsStore) private storeSettings: ElectronSettingsStore,
		@inject(ElectronLiveStatsStore) private storeLiveStats: ElectronLiveStatsStore,
		@inject(ElectronDolphinStore) private storeDolphin: ElectronDolphinStore,
		@inject(ElectronRouteStore) private routeStore: ElectronRouteStore,
		@inject(NgrokService) private ngrokService: NgrokService,
		@inject(OverlayInjector) private overlayInjector: OverlayInjector,
		@inject(ErrorReporter) private errorReporter: ErrorReporter,
		@inject(delay(() => BingoService)) private bingoService: BingoService,
		@inject(delay(() => IronManService)) private ironmanService: IronManService,
		@inject(delay(() => DirectService)) private directService: DirectService,
		@inject(delay(() => StartggService)) private startggService: StartggService,
		@inject(delay(() => ElectronSetService)) setService: ElectronSetService,
		@inject(delay(() => ElectronGamesStore)) storeGames: ElectronGamesStore,
		@inject(delay(() => ElectronPlayersStore)) storePlayers: ElectronPlayersStore,
		@inject(delay(() => AssetPackService)) private assetPackService: AssetPackService,
		@inject(delay(() => ElectronWebhookStore)) private webhookStore: ElectronWebhookStore,
		@inject(delay(() => SecretService)) private secretService: SecretService,
		@inject(delay(() => SharedValuesService)) sharedValues: SharedValuesService,
		@inject(delay(() => FlowService)) private flowService: FlowService,
		@inject(delay(() => StatsDisplay)) private statsDisplay: StatsDisplay,
		@inject(delay(() => HistoryService)) private historyService: HistoryService,
		@inject(delay(() => SlippiJs)) slippi: SlippiJs,
		@inject(McpTokens) private tokens: McpTokens,
		@inject('BrowserWindow') mainWindow: BrowserWindow,
		@inject('AppDir') private appDir: string,
	) {
		this.log = scopedLog(this.log, 'MCP');
		this.log.info('Initializing MCP Server Service');

		mcpContext.mainWindow = mainWindow;
		mcpContext.overlayStore = this.overlayStore;
		mcpContext.overlayHistory = this.overlayHistory;
		mcpContext.sqliteOrm = this.sqliteOrm;
		mcpContext.obsWebSocket = this.obsWebSocket;
		mcpContext.storeObs = this.storeObs;
		mcpContext.commandStore = this.commandStore;
		mcpContext.storeSettings = this.storeSettings;
		mcpContext.storeLiveStats = this.storeLiveStats;
		mcpContext.storeDolphin = this.storeDolphin;
		mcpContext.slippi = slippi;
		mcpContext.routeStore = this.routeStore;
		mcpContext.froggiStore = this.froggiStore;
		mcpContext.messageHandler = this.messageHandler;
		mcpContext.ngrokService = this.ngrokService;
		mcpContext.overlayInjector = this.overlayInjector;
		mcpContext.errorReporter = this.errorReporter;
		mcpContext.bingoService = this.bingoService;
		mcpContext.ironmanService = this.ironmanService;
		mcpContext.directService = this.directService;
		mcpContext.startggService = this.startggService;
		mcpContext.setService = setService;
		mcpContext.storeGames = storeGames;
		mcpContext.storePlayers = storePlayers;
		mcpContext.clientEmitter = this.clientEmitter;
		mcpContext.statsDisplay = this.statsDisplay;
		mcpContext.assetPackService = this.assetPackService;
		mcpContext.webhookStore = this.webhookStore;
		mcpContext.secretService = this.secretService;
		mcpContext.sharedValues = sharedValues;
		mcpContext.flowService = this.flowService;
		mcpContext.historyService = this.historyService;

		void this.applyDesiredState();
		this.clientEmitter.on('SetMcpReadEnabled', () => void this.applyDesiredState());
		this.clientEmitter.on('SetMcpWriteEnabled', () => void this.applyDesiredState());
		this.clientEmitter.on('McpConnect', (app) => void this.connect(app));
		this.clientEmitter.on('McpConnectionRevoke', (id) => this.tokens.revoke(id));
		this.clientEmitter.on('McpConnectionsRequest', () => this.sendConnections());
		this.clientEmitter.on('InitElectron', () => this.noticeReconnect());
		this.tokens.onChange = () => this.sendConnections();
	}

	/** Only to Froggi's own window, never to remote clients. */
	private sendConnections() {
		this.messageHandler.sendHostMessage('McpConnections', this.tokens.list());
	}

	/** Once, for people who connected an app before tokens existed. */
	private noticeReconnect() {
		if (this.froggiStore.getMcpTokenNotice()) return;
		this.froggiStore.setMcpTokenNotice();
		const mcpOn = this.froggiStore.getMcpReadEnabled() || this.froggiStore.getMcpWriteEnabled();
		if (!mcpOn || this.tokens.list().length) return;
		this.messageHandler.sendHostMessage('Notification', 'Connect your AI apps again: each one now gets its own access. Click to open Settings.', NotificationType.Warning, 15000, '/settings#ai-assistant');
	}

	/**
	 * Connect an AI app: makes its token and hands it over the way that app takes it. The token never reaches
	 * Froggi's window or the logs: it goes into the clipboard, the app's own install link or the extension file.
	 */
	private async connect(target: McpApp) {
		if (!MCP_APP_LABELS[target]) return;
		if (target === 'claude-desktop') return this.installClaudeExtension();
		const base = target === 'tailscale' ? this.messageHandler.getMcpTailscaleUrl() : `http://127.0.0.1:${MCP_SERVER_PORT}${MCP_SERVER_PATH}`;
		if (!base) return this.messageHandler.sendHostMessage('Notification', 'Tailscale is not running', NotificationType.Danger);
		const url = `${base}/${this.tokens.create(target)}`;
		if (target === 'cursor') return this.openExternal(`cursor://anysphere.cursor-deeplink/mcp/install?name=froggi&config=${encodeURIComponent(Buffer.from(JSON.stringify({ url })).toString('base64'))}`);
		if (target === 'vscode') return this.openExternal(`vscode:mcp/install?${encodeURIComponent(JSON.stringify({ name: 'froggi', type: 'http', url }))}`);
		// Claude Code refuses to add a name it already has, so connecting again has to remove the old one first.
		if (target === 'claude-code') clipboard.writeText(`claude mcp remove froggi; claude mcp add --transport http froggi ${url}`);
		else if (target === 'opencode') clipboard.writeText(addFroggi(url, await openCodeVersion(path.join(this.appDir, 'chat'))));
		else if (target === 'other') clipboard.writeText(JSON.stringify({ mcpServers: { froggi: { type: 'http', url } } }, null, 2));
		else clipboard.writeText(url);
		this.messageHandler.sendHostMessage('McpConnectCopied', target);
		this.messageHandler.sendHostMessage('Notification', 'Copied. It holds the access for this one app, so keep it to yourself.', NotificationType.Success, 4000);
	}

	private async openExternal(url: string) {
		// The error text can hold the link, so it isn't logged.
		await shell.openExternal(url).catch(() => this.messageHandler.sendHostMessage('Notification', 'Could not open the app. Is it installed?', NotificationType.Danger));
	}

	/**
	 * Hand the bundled froggi.mcpb (packed by scripts/build-mcpb.mjs) to the OS. Claude Desktop owns the
	 * .mcpb file type, so opening it shows its one-click install dialog for the fully-local stdio
	 * extension. Copied to temp first — a file inside app.asar can't be opened by another app.
	 */
	private async installClaudeExtension() {
		const notify = (msg: string, type: NotificationType) => this.messageHandler.sendMessage('Notification', msg, type);
		try {
			const bundled = path.join(__dirname, '..', '..', 'froggi.mcpb');
			const target = path.join(app.getPath('temp'), 'Froggi.mcpb');
			// This install's own token goes into the file, so there is nothing to paste. Only this user can read it.
			fs.rmSync(target, { force: true });
			fs.writeFileSync(target, extensionWithToken(fs.readFileSync(bundled), this.tokens.create('claude-desktop')), { mode: 0o600 });
			const err = await this.openWithClaude(target);
			if (err) {
				this.log.warn('Opening Froggi.mcpb failed:', err);
				shell.showItemInFolder(target);
				notify('Claude Desktop not found. Install it, then double-click Froggi.mcpb', NotificationType.Danger);
				return;
			}
			notify('Opening Claude Desktop to install the Froggi extension', NotificationType.Info);
		} catch (err) {
			this.log.error('Failed to install Claude extension:', err);
			notify('Could not prepare the Claude Desktop extension. The log says why.', NotificationType.Danger);
		}
	}

	// Claude Desktop doesn't register itself as the default .mcpb handler (macOS or Windows), so a plain
	// open shows the "choose an app" dialog. Hand the file to Claude explicitly. Resolves '' on success.
	private async openWithClaude(file: string): Promise<string> {
		if (process.platform === 'darwin')
			return new Promise((resolve) => execFile('open', ['-a', 'Claude', file], (e) => resolve(e ? e.message : '')));
		if (process.platform !== 'win32') return shell.openPath(file);
		const local = process.env.LOCALAPPDATA ?? '';
		const candidates = [
			path.join(local, 'Microsoft', 'WindowsApps', 'Claude.exe'), // MSIX/Store install (app execution alias)
			path.join(local, 'AnthropicClaude', 'claude.exe'), // legacy Squirrel install
		]; // no existsSync: libuv can't stat app execution aliases, so just try spawning
		for (const exe of candidates) {
			const err = await new Promise<string>((resolve) => {
				const child = spawn(exe, [file], { detached: true, stdio: 'ignore' });
				child.once('spawn', () => { child.unref(); resolve(''); });
				child.once('error', (e) => resolve(e.message));
			});
			if (!err) return '';
			this.log.warn(`Launching ${exe} failed:`, err);
		}
		return 'Claude Desktop not found';
	}

	private buildMcpServer(asker: Asker): McpServer {
		const { caller, chat } = asker;
		const server = froggiMcpServer(this.froggiStore.getFroggiConfig().version ?? '0.0.0', (line) => this.log.warn(mcpContext.errorReporter!.scrub(line)));
		const may = (ability: PhoneAbility) => !chat || chat.may(ability); // asked for each request: a switch counts at once
		if (chat && may('servers') && mcpContext.chatService) addServerTools(server, mcpContext.chatService.servers, chat.askPerson);

		if (this.froggiStore.getMcpReadEnabled()) {
			registerExplainTools(server);
			registerDiagnosticsTools(server);
			registerCrashDiagnosisReadTools(server);
			registerOverlayReadTools(server, caller);
			registerOverlayScreenshotTools(server, asker);
			registerOverlaySchemaTools(server);
			registerAutomationReadTools(server);
			registerOnlinePlayReadTools(server);
			registerAssetPackReadTools(server);
			registerWebhookReadTools(server, asker);
			registerSecretReadTools(server);
			registerValueReadTools(server);
			registerGameHistoryReadTools(server);
			registerOverlayHistoryReadTools(server);
			registerFlowReadTools(server, asker);
			registerObsReadTools(server);
			registerSetReadTools(server);
			if (caller !== 'phone') registerGameProgramReadTools(server); // titles of windows stay on this computer
			if (caller !== 'app') registerAttachedFileTool(server, asker);
			if (chat) registerChatTools(server, asker);
			if (chat && may('web')) registerWebTools(server, chat);
		}
		if (this.froggiStore.getMcpWriteEnabled()) {
			if (may('build')) {
				registerFlowWriteTools(server, asker);
				registerWebhookWriteTools(server, asker);
				registerSecretWriteTools(server);
				registerValueWriteTools(server);
				registerOverlayWriteTools(server, asker);
				registerOverlayHistoryWriteTools(server);
				registerOverlayCopyTools(server);
				registerAssetPackWriteTools(server, asker);
				registerInjectionWriteTools(server);
			}
			if (may('build') && may('obs')) { // what they set off is always OBS
				registerAutomationComboTools(server);
				registerAutomationSceneTriggerTools(server);
			}
			if (caller !== 'phone') registerGameProgramWriteTools(server);
			if (chat) registerMemoryTools(server);
			if (may('obs')) {
				registerObsSetupTools(server);
				registerObsAddSourceTools(server);
			}
			registerCrashDiagnosisWriteTools(server, asker);
			registerFeatureRequestWriteTools(server, asker);
			registerReportPictureTools(server, asker);
			registerOnlinePlayWriteTools(server);
			registerGameHistoryWriteTools(server);
			if (may('results')) registerSetWriteTools(server, chat && CHAT_AIS[chat.ai].name);
		}

		return server;
	}

	private async applyDesiredState() {
		const desired = this.froggiStore.getMcpReadEnabled() || this.froggiStore.getMcpWriteEnabled();
		if (desired && !this.httpServer) await this.start();
		if (!desired && this.httpServer) await this.stop();
		// Reconcile the optional tailnet HTTPS exposure whenever read/write toggles change.
		this.messageHandler.applyMcpTailscaleServe();
	}

	private async start() {
		if (this.starting) return this.starting;
		this.starting = (async () => {
			const app = express();
			app.set('env', 'production'); // as in messageHandler: error pages without folder paths
			app.use(blockFunnel);
			app.use(express.json({ limit: '4mb' })); // an overlay with 90 elements in one call is more than the usual 100 KB

			const handlePost = async (req: express.Request, res: express.Response) => {
				try {
					const server = this.buildMcpServer(res.locals.asker);
					const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
					res.on('close', () => {
						void transport.close();
						void server.close();
					});
					await server.connect(transport);
					// Overlay edits made by tools are recorded as 'ai' in the overlay history.
					await changeContext.run({ source: 'ai' }, () => transport.handleRequest(req, res, req.body));
				} catch (err) {
					this.log.error('Error handling MCP request:', err);
					if (!res.headersSent) {
						res.status(500).json({ jsonrpc: '2.0', error: { code: -32603, message: 'Internal error' }, id: null });
					}
				}
			};
			const methodNotAllowed = (_req: express.Request, res: express.Response) => {
				res.status(405).json({ jsonrpc: '2.0', error: { code: -32000, message: 'Method not allowed.' }, id: null });
			};
			// The token is in the address or an Authorization header. The bare address and the legacy "/mcp" stay so
			// apps connected before tokens get an answer that says what to do.
			for (const p of [MCP_SERVER_PATH, `${MCP_SERVER_PATH}/:token`, '/mcp', '/mcp/:token']) {
				app.post(p, requireToken(this.tokens), handlePost);
				app.get(p, methodNotAllowed);
				app.delete(p, methodNotAllowed);
			}

			await new Promise<void>((resolve, reject) => {
				const server = http.createServer(app);
				server.once('error', reject);
				server.listen(MCP_SERVER_PORT, '127.0.0.1', () => {
					server.off('error', reject);
					this.httpServer = server;
					this.log.info(`MCP server listening on http://127.0.0.1:${MCP_SERVER_PORT}${MCP_SERVER_PATH} (alias /mcp)`);
					resolve();
				});
			});
		})();
		try {
			await this.starting;
		} catch (err) {
			this.log.error('Failed to start MCP server:', err);
			this.httpServer = null;
		} finally {
			this.starting = null;
		}
	}

	private async stop() {
		const server = this.httpServer;
		if (!server) return;
		this.httpServer = null;
		await new Promise<void>((resolve) => server.close(() => resolve()));
		this.log.info('MCP server stopped');
	}
}
