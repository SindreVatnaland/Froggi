import 'reflect-metadata';
import { app, BrowserWindow, dialog, IpcMain, ipcMain, Menu, nativeImage, Tray, Notification, powerSaveBlocker, session, shell } from 'electron';
import contextMenu from 'electron-context-menu';
import { container } from 'tsyringe';
import type { ElectronLog } from 'electron-log';
import windowStateManager from 'electron-window-state';
import path from 'path';
import os from 'os';
import { TypedEmitter } from '../frontend/src/lib/utils/customEventEmitter';

import { AutoUpdater } from './services/autoUpdater';
import { MessageHandler } from './services/messageHandler';
import { ObsWebSocket } from './services/obs';
import { StatsDisplay } from './services/statsDisplay';
import { SlippiJs } from './services/slippi';
import { SlpParser } from '@slippi/slippi-js';
import { SlpStream } from '@slippi/slippi-js/node';
import { DiscordRpc } from './services/discord';
import { migrateStore } from './services/store/migration';
import Store from 'electron-store';
import { ElectronCommandStore } from './services/store/storeCommands';
import { FileHandler } from './services/fileUpload';
import { BACKEND_PORT, VITE_PORT } from '../frontend/src/lib/models/const';
import { NotificationType } from '../frontend/src/lib/models/enum';
import { FrontendLogger } from './services/frontendLogger';
import { createBackgroundNotification, createErrorNotification } from './utils/notifications';
import { addToApps, isInApps } from './utils/linuxApp';
import { muteFrames } from './utils/muteFrames';
import { SqliteOverlay } from './services/sqlite/sqliteOverlay';
import { SqliteOverlayHistory } from './services/sqlite/sqliteOverlayHistory';
import { ElectronCurrentPlayerStore } from './services/store/storeCurrentPlayer';
import { ElectronRouteStore } from './services/store/storeRoute';
import { McpServerService } from './services/mcp/mcpServerService';
import { PacketCapture } from './services/packetCapture';
import { beforeReady } from './update/early';
import { putAsideBrokenSettings } from './update/startFiles';
import { ElectronSettingsStore } from './services/store/storeSettings';
import { ElectronSetService } from './services/setService';
import { NgrokService } from './services/ngrokService';
import { ElectronWebhookStore } from './services/store/storeWebhook';
import { SecretService } from './services/secretService';
import { SharedValuesService } from './services/sharedValues';
import { WebhookService } from './services/webhookService';
import { ActionStateService } from './services/actionStateService';
import { ErrorReporter, reportStartupError } from './services/errorReporter';
import { BUILD_CRASH_WEBHOOK } from './services/reportWebhooks';
import { BingoService } from './services/bingoService';
import { AssetPackService } from './services/assetPackService';
import { FlowService } from './services/flowService';
import { IronManService } from './services/ironmanService';
import { MinigameService } from './services/minigameService';
import { DirectService } from './services/directService';
import { StartggService } from './services/startggService';
import { LobbyService } from './services/lobbyService';
import { HistoryService } from './services/history/historyService';
import { ChatService } from './services/chat/chatService';
import { TwitchChatService } from './services/twitchChatService';

// What has to happen before Electron is ready. start.ts did it already, except when main.ts is started by itself (tests).
const early = beforeReady();
const { dev, log } = early;
const mainLog: ElectronLog = log;
let isQuitting = false;

try {
	const isMac = os.platform() === 'darwin';
	const isWindows = os.platform() === 'win32';
	const isLinux = os.platform() === 'linux';
	mainLog.info('mac:', isMac, 'win:', isWindows, 'linux', isLinux);

	const brokenSettings = putAsideBrokenSettings(app.getPath('userData'));
	const store = new Store(migrateStore(log));
	// Whoever downloaded a beta gets the next ones too, until they turn the switch off. Without this a beta said "Up to date" for ever.
	if (store.get('settings.froggi.betaOptIn') === undefined && app.getVersion().includes('-')) store.set('settings.froggi.betaOptIn', true);

	const slpParser = new SlpParser();
	const slpStream = new SlpStream();
	const localEmitter = new TypedEmitter();
	const clientEmitter = new TypedEmitter();

	localEmitter.setMaxListeners(30);
	clientEmitter.setMaxListeners(30);

	const port = dev ? `${VITE_PORT}` : `${BACKEND_PORT}`;

	let mainWindow: BrowserWindow;
	let tray: Tray;
	let backgroundNotification: Notification;

	// froggi:// deep-link state. A link may arrive before services are wired (cold start
	// via the protocol on macOS), so queue it and flush once LobbyService is resolved.
	let servicesReady = false;
	let pendingDeepLink: string | null = null;

	// Register the froggi:// protocol so public-invite deep links open the app.
	if (process.defaultApp && process.argv.length >= 2) {
		app.setAsDefaultProtocolClient('froggi', process.execPath, [path.resolve(process.argv[1])]);
	} else {
		app.setAsDefaultProtocolClient('froggi');
	}

	// macOS delivers deep links via open-url (can fire before the app is ready).
	app.on('open-url', (event, url) => {
		event.preventDefault();
		handleDeepLink(url);
	});

	powerSaveBlocker.start('prevent-display-sleep');

	function createWindow(): BrowserWindow {

		session.defaultSession.webRequest.onBeforeSendHeaders((details, callback) => {
			details.requestHeaders['User-Agent'] = 'MyDesktopApp/1.0 (Windows NT 10.0; Win64; x64)'; // Mimic a desktop app
			delete details.requestHeaders['Referer']; // Remove referer to avoid origin checks

			callback({ requestHeaders: details.requestHeaders });
		});

		session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
			const headers = details.responseHeaders;

			if (!headers) return;

			delete headers['x-frame-options'];
			delete headers['X-Frame-Options'];

			if (headers['content-security-policy']) {
				headers['content-security-policy'] = headers['content-security-policy'].map(policy =>
					policy.replace(/frame-ancestors[^;]+;?/gi, '') // Remove frame restrictions
				);
			}

			callback({ responseHeaders: headers });
		});
		log.info('Creating window');
		const windowState = windowStateManager({
			defaultWidth: 800,
			defaultHeight: 600,
		});

		const mainWindow = new BrowserWindow({
			show: !early.shown, // the updater's window stays until this one has something to show
			backgroundColor: 'whitesmoke',
			titleBarStyle: 'default',
			minHeight: 600,
			minWidth: 800,
			webPreferences: {
				backgroundThrottling: false,
				contextIsolation: true,
				devTools: dev,
				nodeIntegration: true,
				preload: path.join(__dirname.replace(`\\`, '/'), '/preload.js'),
				spellcheck: false,
			},
			...(isLinux && { icon: nativeImage.createFromPath(path.join(__dirname, '../../build/icon.png')).resize({ width: 256, height: 256 }) }), // the other systems take it from the program
			x: windowState.x,
			y: windowState.y,
			width: windowState.width,
			height: windowState.height,
		});

		const menu = Menu.buildFromTemplate(createMenu());
		Menu.setApplicationMenu(menu);

		mainWindow.once('ready-to-show', () => {
			mainWindow.show();
			mainWindow.focus();
			windowState.manage(mainWindow); // as large as it was: that needs a window that is shown
			early.shown?.();
		});
		mainWindow.webContents.on('render-process-gone', (_event, { reason }) => early.failed?.(new Error(`The page ended: ${reason}`)));

		mainWindow.on('close', () => {
			windowState.saveState(mainWindow);
		});

		return mainWindow;
	}

	function createMenu(): Electron.MenuItemConstructorOptions[] {
		const editMenu: Electron.MenuItemConstructorOptions = {
			label: 'Edit',
			submenu: [
				{ role: 'undo' },
				{ role: 'redo' },
				{ type: 'separator' },
				{ role: 'cut' },
				{ role: 'copy' },
				{ role: 'paste' },
				{ role: 'selectAll' },
			],
		};
		if (isMac) return [
			{
				label: 'Froggi',
				submenu: [
					{
						label: 'Quit',
						accelerator: 'CmdOrCtrl+Q',
						click: () => { app.quit(); },
					},
				],
			},
			editMenu,
		];
		return [editMenu];
	}

	/** Handle a froggi:// deep link. Currently only `froggi://join/<code>` (join a public lobby). */
	function handleDeepLink(rawUrl: string | undefined) {
		if (!rawUrl || !rawUrl.startsWith('froggi://')) return;
		mainLog.info('Deep link received'); // not the link: whoever has the code can join
		let action: string;
		let code: string;
		try {
			const u = new URL(rawUrl);
			action = u.hostname;
			code = decodeURIComponent(u.pathname.replace(/^\/+/, ''));
		} catch (err) {
			mainLog.warn('Failed to parse deep link:', err);
			return;
		}
		if (action !== 'join' || !code) {
			mainLog.warn('Unsupported deep link:', action);
			return;
		}
		// Services (LobbyService) may not be wired yet on a cold start — queue and flush later.
		if (!servicesReady) {
			pendingDeepLink = rawUrl;
			return;
		}
		// As if the person had typed the code on the minigames page.
		container.resolve(MessageHandler).sendHostMessage('JoinWithCode', code);
		if (mainWindow) {
			if (mainWindow.isMinimized()) mainWindow.restore();
			mainWindow.show();
			mainWindow.focus();
		}
	}

	/** Linux: the question at the start, and the button in Settings. */
	let adding = false; // from a memory card it takes a while, and the button can be pressed again
	async function addFroggiToApps() {
		if (adding) return;
		adding = true;
		const messages = container.resolve(MessageHandler);
		try {
			const icon = nativeImage.createFromPath(path.join(__dirname, '../../build/icon.png')).resize({ width: 512, height: 512 }).toPNG();
			await addToApps(process.env.APPIMAGE!, icon, app.getName(), app.commandLine.hasSwitch('no-sandbox') ? '--no-sandbox ' : '');
			store.set('settings.froggi.inApps', true);
			messages.sendMessage('Notification', 'Froggi is among your apps now', NotificationType.Success);
		} catch (err) {
			mainLog.error('Froggi could not be added to the apps:', err);
			store.set('settings.froggi.inApps', false);
			messages.sendMessage('Notification', 'Froggi could not be added to your apps', NotificationType.Warning);
		} finally {
			adding = false;
		}
	}

	function createTray(): Tray {
		const trayImagePath = path.join(__dirname, '../../build/icon-tray.png');
		const dockImagePath = path.join(__dirname, '../../build/icon.png');
		const trayImage = nativeImage.createFromPath(trayImagePath).resize({ width: 16, height: 16 });
		const dockImage = nativeImage.createFromPath(dockImagePath);
		tray = new Tray(trayImage);
		// In production the packaged .app already supplies the Dock icon (the properly sized
		// bundle .icns). Overriding it with the raw full-bleed PNG makes it look oversized and
		// square, so only set it in dev where there's no bundle icon (avoids the generic Electron one).
		if (isMac && dev) app.dock?.setIcon(dockImage);
		tray.setToolTip('Froggi');

		const contextMenu = Menu.buildFromTemplate([
			{
				label: 'Show',
				click: () => {
					mainWindow.show();
				},
			},
			{
				label: 'Reload Window',
				click: () => {
					mainWindow.reload();
				},
			},
			{
				type: 'separator',
			},
			{
				label: 'Quit',
				click: () => {
					isQuitting = true;
					app.quit();
				},
			},
		]);

		tray.setContextMenu(contextMenu);
		return tray;
	}



	contextMenu({
		showLookUpSelection: false,
		showSearchWithGoogle: false,
		showCopyImage: false,
		// "Dev" (DevTools) only while developing — never in the built app.
		showInspectElement: dev,
		prepend: () =>
			dev
				? [
						{
							label: 'Dev',
							click: () => mainWindow.webContents.openDevTools(),
						},
					]
				: [],
	});

	function loadVite(port: string) {
		log.info('Loading Vite');
		mainWindow.loadURL(`http://localhost:${port}`).catch((e: Error) => {
			mainLog.error('Error loading URL, retrying', e);
			setTimeout(() => {
				loadVite(port);
			}, 200);
		});
	}

	function createMainWindow() {
		mainWindow = createWindow();
		backgroundNotification = createBackgroundNotification(app, mainWindow)
		createTray();

		if (dev) loadVite(port);
		if (!dev) void early.serveURL!(mainWindow);

		mainWindow.webContents.once('dom-ready', () => void (async () => {
			container.register<ElectronLog>('ElectronLog', { useValue: mainLog });

			container.register<string>('AppDir', {
				useValue: early.folder,
			});
			container.register<Electron.App>('App', { useValue: app });
			container.register<BrowserWindow>('BrowserWindow', { useValue: mainWindow });
			container.register<TypedEmitter>('LocalEmitter', { useValue: localEmitter });
			container.register<TypedEmitter>('ClientEmitter', { useValue: clientEmitter });
			container.register<IpcMain>('IpcMain', { useValue: ipcMain });
			container.register<SlpParser>('SlpParser', { useValue: slpParser });
			container.register<SlpStream>('SlpStream', { useValue: slpStream });
			container.register<Store>('ElectronStore', { useValue: store });
			container.register<string>('RootDir', {
				useValue: `${__dirname}/../..`.replaceAll('\\', '/'),
			});

			container.register<boolean>('Dev', { useValue: dev });
			container.register<string>('Port', { useValue: port });

			// Resolve first so its crash hooks are installed before any other service runs.
			container.resolve(ErrorReporter);

			container.resolve(ElectronCommandStore);

			container.resolve(SqliteOverlay);
			container.resolve(SqliteOverlayHistory);
			container.resolve(ElectronRouteStore);
			container.resolve(McpServerService);
			container.resolve(DiscordRpc);
			container.resolve(MessageHandler);
			container.resolve(StatsDisplay);
			container.resolve(ObsWebSocket);
			container.resolve(SlippiJs);
			container.resolve(AutoUpdater);
			container.resolve(FileHandler);
			container.resolve(FrontendLogger);
			container.resolve(PacketCapture);
			container.resolve(ElectronSetService);
			container.resolve(NgrokService);
			container.resolve(AssetPackService);
			container.resolve(SecretService);
			container.resolve(SharedValuesService);
			// Before the flows and webhooks: "Game ends" has the round that the game decided.
			container.resolve(TwitchChatService);
			container.resolve(BingoService);
			container.resolve(IronManService);
			container.resolve(MinigameService);
			container.resolve(FlowService);
			container.resolve(ElectronWebhookStore);
			container.resolve(WebhookService);
			container.resolve(ActionStateService);
			container.resolve(DirectService);
			container.resolve(StartggService);
			container.resolve(LobbyService);
			container.resolve(HistoryService);
			container.resolve(ChatService);
			// Whose Froggi this is, also before Slippi is open: a friend in Bingo or Iron Man sees the name.
			void container.resolve(ElectronCurrentPlayerStore).getCurrentPlayer().then((player) => player && localEmitter.emit('CurrentPlayer', player));

			// Deep links can now be acted on; flush any that arrived during cold start.
			servicesReady = true;
			if (pendingDeepLink) {
				const link = pendingDeepLink;
				pendingDeepLink = null;
				handleDeepLink(link);
			}

			// Froggi is open when its page speaks too.
			clientEmitter.once('InitElectron', () => {
				if (early.shown) mainWindow.emit('ready-to-show'); // it doesn't come by itself on every Linux
				early.opened?.();
			});

			// Notify the frontend of any missing spectate configuration now that
			// MessageHandler is ready and listening for Notification events.
			container.resolve(ElectronSettingsStore).notifyMissingSpectateConfig();

			// The questions below belong to a window that is there.
			if (!mainWindow.isVisible()) await new Promise<void>((shown) => mainWindow.once('show', () => shown()));
			if (brokenSettings) {
				await dialog.showMessageBox(mainWindow, {
					type: 'info',
					title: 'Froggi',
					message: 'Froggi started with new settings',
					detail: `The old ones could not be read. They are still there: ${brokenSettings} in ${app.getPath('userData')}`,
				});
			}

			// First-run crash-report consent. Ask once on the very first launch (when no
			// choice has been stored yet) regardless of whether a webhook is configured —
			// this captures the user's preference up front. Actual sending is still gated
			// on a webhook being present (see ErrorReporter).
			const crashConsent = store.get('settings.froggi.crashReportsEnabled');
			if (crashConsent === undefined) {
				const { response } = await dialog.showMessageBox(mainWindow, {
					type: 'question',
					buttons: ['Allow', 'No thanks'],
					defaultId: 0,
					cancelId: 1,
					title: 'Help improve Froggi',
					message: 'Send crash reports?',
					detail: 'If something crashes, Froggi can send the error and recent logs to the developer. '
						+ 'Names, connect codes and passwords are taken out first, as far as Froggi recognizes them. '
						+ 'You can change this anytime in Settings.',
				});
				store.set('settings.froggi.crashReportsEnabled', response === 0);
			}

			// Linux has no installer. Asked until Froggi is among the apps or they say no: Settings has it for later.
			const appImage = process.env.APPIMAGE;
			if (isLinux && appImage) {
				clientEmitter.on('AddToApps', addFroggiToApps);
				if (isInApps(appImage)) store.set('settings.froggi.inApps', true);
				else if (store.get('settings.froggi.inApps') !== false) {
					const { response } = await dialog.showMessageBox(mainWindow, {
						type: 'question',
						buttons: ['Add', 'No thanks'],
						defaultId: 0,
						cancelId: 1,
						title: 'Froggi',
						message: 'Add Froggi to your apps?',
						detail: 'It gets its icon in the menu and moves to the folder "Applications". Updates keep working there.',
					});
					if (response === 0) await addFroggiToApps();
					else store.set('settings.froggi.inApps', false);
				}
			}
		})().catch(cannotOpen));

		// Migrate legacy top-level closeAction key
		const legacyClose = store.get('closeAction');
		if (legacyClose) { store.set('settings.froggi.closeAction', legacyClose); store.delete('closeAction'); }

		mainWindow.on('close', async (event) => {
			if (!isQuitting) {
				event.preventDefault();
				const remembered = store.get('settings.froggi.closeAction') as string | undefined;
				if (remembered === 'minimize') {
					mainWindow.hide();
					backgroundNotification.show();
					return;
				}
				if (remembered === 'quit') {
					isQuitting = true;
					app.quit();
					return;
				}
				const { response, checkboxChecked } = await dialog.showMessageBox(mainWindow, {
					type: 'question',
					buttons: ['Minimize to tray', 'Quit'],
					defaultId: 0,
					cancelId: 0,
					title: 'Close Froggi',
					message: 'Froggi runs in the background to keep the server active.',
					detail: 'Minimize to tray to keep the server running, or Quit to shut everything down.',
					checkboxLabel: 'Remember my choice',
					checkboxChecked: false,
				});
				if (checkboxChecked) {
					store.set('settings.froggi.closeAction', response === 1 ? 'quit' : 'minimize');
				}
				if (response === 1) {
					isQuitting = true;
					app.quit();
				} else {
					mainWindow.hide();
					backgroundNotification.show();
				}
			}
		});
	}

	function setPriority() {
		if (dev) return;
		try {
			os.setPriority(process.pid, os.constants.priority.PRIORITY_HIGHEST);
		}
		catch (err) {
			// Mac and Linux only let an administrator do this, and Froggi runs fine without.
			mainLog.info('Priority stays normal:', err instanceof Error ? err.message : err);
		}
	}

	if (early.first) {
		app.on('second-instance', (_event, argv) => {
			// Windows/Linux deliver the deep link as an argv entry on the second launch.
			const link = argv.find((a) => a.startsWith('froggi://'));
			if (link) handleDeepLink(link);
			if (!mainWindow) return;
			if (mainWindow.isMinimized()) mainWindow.restore();
			mainWindow.show();
			mainWindow.focus();
		});
	}

	// New windows (window.open / target=_blank, also from iframes like the Buy Me a Coffee embed):
	// Froggi's own pages (the /live pop-out) open in the app, everything else in the system browser.
	app.on('web-contents-created', (_event, contents) => {
		contents.setWindowOpenHandler(({ url }) => {
			try {
				const { hostname, protocol } = new URL(url);
				if (protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(hostname)) return { action: 'allow' };
				if (protocol === 'http:' || protocol === 'https:') void shell.openExternal(url);
			} catch {
				// unparsable URL — never open it
			}
			return { action: 'deny' };
		});
		muteFrames(contents);
	});

	early.ready.then(() => {
		setPriority();
		createMainWindow();
		// A link from before this file was there. Windows/Linux cold start via protocol: it is in argv. Queue until services are ready.
		const link = early.link ?? process.argv.find((a) => a.startsWith('froggi://'));
		if (link) handleDeepLink(link);
	}).catch(cannotOpen);

	app.on('activate', () => {
		mainWindow?.show();
	});

	app.on('before-quit', (event) => {
		mainLog.info('Quitting app');
		isQuitting = true;
		const lobby = servicesReady ? container.resolve(LobbyService) : null;
		if (!lobby?.isPublic) return;
		event.preventDefault();
		void Promise.race([lobby.takeDown(), new Promise((done) => setTimeout(done, 3000))]).finally(() => app.quit());
	});

	// A library of slippi-js (enet) listens too and throws the error again: that ends Froggi at once, without a word or a log entry.
	process.listeners('uncaughtException').filter((listener) => String(listener).includes('ExitStatus')).forEach((listener) => process.off('uncaughtException', listener));
	process.on('uncaughtException', (error) => {
		mainLog.error('Uncaught Exception:', error);
		if (early.failed) return; // not open yet: start.ts takes care of it
		const notification = createErrorNotification(mainWindow, "Error", error.message)
		notification.show();
		setTimeout(() => app.exit(), 15000)
	});
} catch (err) {
	cannotOpen(err);
}

function cannotOpen(err: unknown) {
	mainLog.error("Main application crashed", err);
	// The DI ErrorReporter doesn't exist yet, or doesn't hear of this — report directly.
	try {
		const webhook = process.env.DISCORD_USER_CRASH_REPORT_WEBHOOK?.trim() || BUILD_CRASH_WEBHOOK || undefined;
		const consented = new Store().get('settings.froggi.crashReportsEnabled') === true;
		reportStartupError(webhook, consented, err);
	} catch { /* ignore */ }
	early.failed?.(err);
}
