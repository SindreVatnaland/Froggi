import type { ElectronLog } from 'electron-log';
import { ProgressInfo, UpdateDownloadedEvent, UpdateInfo, autoUpdater } from 'electron-updater';
import { delay, inject, singleton } from 'tsyringe';
import { MessageHandler } from './messageHandler';
import { AutoUpdaterStatus, NotificationType } from '../../frontend/src/lib/models/enum';
import { TypedEmitter } from '../../frontend/src/lib/utils/customEventEmitter';
import { scopedLog } from '../utils/logger';
import { App } from 'electron';
import { ElectronFroggiStore } from './store/storeFroggi';
import { configureUpdateFeed, keepAppImage, releaseDownloadUrl } from '../update/updateFeed';
import { readNotes } from '../update/startFiles';

@singleton()
export class AutoUpdater {
	private status: AutoUpdaterStatus;
	constructor(
		@inject('App') private app: App,
		@inject('ElectronLog') private log: ElectronLog,
		@inject('LocalEmitter') private localEmitter: TypedEmitter,
		@inject('ClientEmitter') private clientEmitter: TypedEmitter,
		@inject('Dev') private dev: boolean,
		@inject(delay(() => MessageHandler)) private messageHandler: MessageHandler,
		@inject(ElectronFroggiStore) private storeFroggi: ElectronFroggiStore,
	) {
		this.log = scopedLog(this.log, 'AutoUpdater');
		this.log.info('Initializing Auto Updater');
		this.initListeners();

	}

	private async initListeners() {
		if (this.dev) {
			this.messageHandler.sendMessage('AutoUpdaterStatus', AutoUpdaterStatus.UpToDate);
			this.messageHandler.sendMessage('AutoUpdaterVersion', 'dev');
			return;
		}

		// Configure before checkForUpdates so all settings are applied before the check fires
		this.checkBetaOptIn();
		autoUpdater.autoInstallOnAppQuit = true;
		autoUpdater.autoRunAppAfterInstall = true;
		autoUpdater.autoDownload = false;
		autoUpdater.disableDifferentialDownload = true;
		keepAppImage(autoUpdater);
		this.log.verbose('Current Version:', autoUpdater.currentVersion);
		this.messageHandler.sendMessage('AutoUpdaterVersion', autoUpdater.currentVersion.version);

		autoUpdater.on('checking-for-update', () => {
			this.log.verbose('Checking for Update');
			this.messageHandler.sendMessage(
				'AutoUpdaterStatus',
				AutoUpdaterStatus.LookingForUpdate,
			);
		});

		autoUpdater.on('update-not-available', () => {
			this.log.verbose('Update Not Available');
			this.handleUpdateNotAvailable();
		});

		autoUpdater.on('update-available', (info: UpdateInfo) => {
			// It was here before and didn't open: somebody went back from it.
			if (readNotes(this.app.getPath('userData')).broken.includes(info.version)) return this.handleUpdateNotAvailable();
			this.log.verbose(`Update Available: ${info.version}`);
			this.messageHandler.sendMessage(
				'Notification',
				`Update Available - ${info.version}`,
				NotificationType.Success,
			);
			this.messageHandler.sendMessage('AutoUpdaterStatus', AutoUpdaterStatus.UpdateAvailable);
			this.messageHandler.sendMessage(
				'AutoUpdaterDownloadUrl',
				releaseDownloadUrl(info.version, info.files[0].url),
			);
		});

		autoUpdater.on('download-progress', (progress: ProgressInfo) => {
			const percent = progress.percent.toFixed(1)
			this.log.verbose(`Downloading: ${percent}`);
			this.messageHandler.sendMessage('AutoUpdaterStatus', AutoUpdaterStatus.Downloading);
			this.messageHandler.sendMessage(
				'AutoUpdaterProgress',
				`${Number(percent)}`,
			);
		});

		autoUpdater.on('update-downloaded', (data: UpdateDownloadedEvent) => {
			this.log.verbose(`Download Complete: ${data.version}`);
			this.log.info(
				`Download Url: ${releaseDownloadUrl(data.version, data.files[0].url)}`,
			);
			this.messageHandler.sendMessage(
				'AutoUpdaterStatus',
				AutoUpdaterStatus.DownloadComplete,
			);
			this.messageHandler.sendMessage('AutoUpdaterProgress', '100');
			this.messageHandler.sendMessage(
				'Notification',
				'Update Downloaded',
				NotificationType.Success,
			);
		});

		autoUpdater.on('error', (error) => {
			this.log.error('Error:', error);
			this.handleUpdateNotAvailable(AutoUpdaterStatus.CheckFailed);
		});

		autoUpdater.on('update-cancelled', (info) => {
			this.log.error('Update cancelled:', info);
			this.handleUpdateNotAvailable(AutoUpdaterStatus.CheckFailed);
		});

		this.clientEmitter.on('AutoUpdaterInstall', async () => {
			if (this.status !== AutoUpdaterStatus.DownloadComplete) return;
			this.log.warn('Quit and install');
			this.messageHandler.sendMessage("Notification", "Installing Update", NotificationType.Success);
			autoUpdater.quitAndInstall();
			setTimeout(this.app.exit.bind(this), 5000)
		});

		this.clientEmitter.on('AutoUpdaterCheckForUpdate', async () => {
			if (this.status !== AutoUpdaterStatus.UpToDate && this.status !== AutoUpdaterStatus.CheckFailed) return;
			this.safeCheckForUpdates(() => this.withFeed(() => autoUpdater.checkForUpdatesAndNotify()));
		});

		this.clientEmitter.on('AutoUpdaterDownloadUpdate', async () => {
			if (this.status !== AutoUpdaterStatus.UpdateAvailable) return;
			this.safeCheckForUpdates(() => autoUpdater.downloadUpdate());
		});

		this.localEmitter.on('AutoUpdaterStatus', (status) => {
			this.status = status;
		});

		// All config and listeners registered — safe to start the check now
		this.safeCheckForUpdates(() => this.withFeed(() => autoUpdater.checkForUpdates()));
	}

	/** Re-pick the update feed before each check (a release may have finished building meanwhile). */
	private async withFeed<T>(check: () => Promise<T>): Promise<T> {
		await configureUpdateFeed(autoUpdater, autoUpdater.allowPrerelease, this.log);
		return check();
	}

	// electron-updater's own 'error' event only fires for failures it recognizes internally —
	// a rejected promise from these calls (e.g. a malformed response it can't even parse enough
	// to emit 'error' for) would otherwise be an unhandled rejection with no attached .catch().
	private safeCheckForUpdates(fn: () => Promise<unknown>) {
		fn().catch((err) => {
			this.log.error('Update check failed:', err);
			this.handleUpdateNotAvailable(AutoUpdaterStatus.CheckFailed);
		});
	}

	private handleUpdateNotAvailable(status = AutoUpdaterStatus.UpToDate) {
		this.messageHandler.sendMessage('AutoUpdaterStatus', status);
		this.messageHandler.sendMessage(
			'AutoUpdaterVersion',
			autoUpdater.currentVersion.version,
		);
	}

	private checkBetaOptIn() {
		const betaOptIn = Boolean(this.storeFroggi.getFroggiConfig().betaOptIn ?? false);
		autoUpdater.allowPrerelease = betaOptIn;
		this.log.info('Beta Opt In:', betaOptIn);
	}
}
