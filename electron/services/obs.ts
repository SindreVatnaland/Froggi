// https://github.com/obs-websocket-community-projects/obs-websocket-js

import type { ElectronLog } from 'electron-log';
import { delay, inject, singleton } from 'tsyringe';
import { lowerCase } from 'lodash';
import OBSWebSocket, { OBSRequestTypes, OBSWebSocketError } from 'obs-websocket-js';
import { ElectronObsStore } from './store/storeObs';
import { ObsAuth, ObsInputs, ObsItem, ObsScenes } from '../../frontend/src/lib/models/types/obsTypes';
import { MessageHandler } from './messageHandler';
import { NotificationType, ConnectionState } from '../../frontend/src/lib/models/enum';
import { enableObsWebsocket, getObsWebsocketConfig, isObsRunning, OBS_BY_HAND } from '../utils/obsProcess';
import { scopedLog } from '../utils/logger';
import { TypedEmitter } from '../../frontend/src/lib/utils/customEventEmitter';
import { AspectRatio } from '../../frontend/src/lib/models/types/overlay';
import { ElectronHighlightStore } from './store/storeHighlights';
import { REPLAY_FORMATS } from '../../frontend/src/lib/models/types/flow';

@singleton()
export class ObsWebSocket {
	obs = new OBSWebSocket();
	private obsConnectionInterval: NodeJS.Timeout | undefined;
	private obsProcessInterval: NodeJS.Timeout | undefined;
	private obsPreviewInterval: NodeJS.Timeout | undefined;
	private shouldSendNotification = true;
	constructor(
		@inject('ElectronLog') private log: ElectronLog,
		@inject("ClientEmitter") private clientEmitter: TypedEmitter,
		@inject(ElectronObsStore) private storeObs: ElectronObsStore,
		@inject(delay(() => MessageHandler)) private messageHandler: MessageHandler,
		@inject(delay(() => ElectronHighlightStore)) private storeHighlights: ElectronHighlightStore,
		@inject('LocalEmitter') private localEmitter: TypedEmitter,
	) {
		this.log = scopedLog(this.log, 'OBS');
		this.log.info('Initializing OBS');
		this.initObsWebSocket();
		this.initEventListeners();
	}

	private updateObsData = async () => {
		this.updateScenes();
		this.updateInputs();
		this.updateItems();
	};

	private updateScenes = async () => {
		try {
			const scenes = await this.obs.call('GetSceneList');
			this.storeObs.setScenes(scenes as unknown as ObsScenes);
		} catch (err) {
			this.log.error(`Could not update scenes:`, err);
		}
	};

	private updateInputs = async () => {
		const inputList = await this.obs.call('GetInputList');
		const inputs = inputList.inputs as unknown as ObsInputs[];
		for (const [index, input] of inputs.entries()) {
			try {
				const volume = await this.obs.call('GetInputVolume', {
					inputName: `${input.inputName}`,
				});
				inputs[index] = {
					...input,
					volume: { ...volume },
				};
			} catch (err) {
				this.log.error(`Could not get input volume from: ${input.inputName}`, err);
			}

		}
		const filteredInputs = inputs.filter(
			(input) => !['browser_source'].includes(input.inputKind),
		);
		this.storeObs.setInputs(filteredInputs as unknown as ObsInputs[]);
	};

	private updateItems = async () => {
		try {
			const scenes = await this.obs.call('GetSceneList');
			const itemsList = await this.obs.call('GetSceneItemList', {
				sceneName: scenes.currentProgramSceneName,
			});
			const items = itemsList.sceneItems as unknown as ObsItem[];

			this.storeObs.setItems(items);
		} catch (err) {
			this.log.error(`Could not update items`, err);
		}
	};

	addBrowserSource = async (url: string, inputName: string, aspectRatio: AspectRatio) => {
		this.log.info(`Adding Browser Source: ${inputName}`);
		try {
			const programScene = await this.obs.call('GetCurrentProgramScene');
			const videoInfo = await this.obs.call("GetVideoSettings");

			const width = videoInfo.baseHeight * aspectRatio.width / aspectRatio.height;
			const height = videoInfo.baseHeight;

			const params = {
				sceneName: programScene.currentProgramSceneName,
				inputName: inputName,
				inputKind: 'browser_source',
				inputSettings: {
					url: url,
					width: width,
					height: height,
				},
				sceneItemEnabled: true
			};

			try {
				const response = await this.obs.call("CreateInput", params);
				this.log.info(`Browser Source Added: ${response}`);
			} catch (createErr: any) {
				if (createErr?.message?.includes('already exists')) {
					this.log.info(`Browser source "${inputName}" already exists — updating URL`);
					await this.obs.call("SetInputSettings", {
						inputName,
						inputSettings: { url, width, height },
						overlay: true,
					});
				} else {
					throw createErr;
				}
			}

			await this.reloadBrowserSources();

			this.messageHandler.sendMessage("Notification", "Browser Source Added", NotificationType.Success, 2000);
		} catch (err) {
			this.log.error(`Could not add browser source`, err);
			this.messageHandler.sendMessage("Notification", "Browser Source Could Not Be Added", NotificationType.Danger, 2000);
		}
	};

	private reloadBrowserSources = async () => {
		this.log.info('Refreshing Browser Sources');
		const scenes = await this.obs.call('GetSceneList');
		const sceneList = scenes.scenes.map((scene) => scene.sceneName);
		for (const scene of sceneList) {
			try {

				const itemsList = await this.obs.call('GetSceneItemList', {
					sceneName: `${scene}`,
				});
				itemsList.sceneItems.forEach(async (item) => {
					if (item.inputKind === 'browser_source') {
						try {
							this.log.info(`Refreshing browser source: ${item.sourceName}`);
							await this.obs.call('PressInputPropertiesButton', {
								inputName: `${item.sourceName}`,
								propertyName: 'refreshnocache',
							});
						} catch (err) {
							this.log.error(`Could not refresh browser source: ${item.sourceName}`, err);
						}
					}
				});
			} catch (err) {
				this.log.error(`Could not get scene items`, err);
			}
		}
	};

	/** Profile category of the active output mode (Simple / Advanced). */
	private outputCategory = async () => ((await this.obs.call('GetProfileParameter', { parameterCategory: 'Output', parameterName: 'Mode' })).parameterValue === 'Advanced' ? 'AdvOut' : 'SimpleOutput');

	private profileValue = async (parameterCategory: string, parameterName: string) => (await this.obs.call('GetProfileParameter', { parameterCategory, parameterName })).parameterValue;

	/** Stop → start, so OBS picks up changed replay-buffer settings (no OBS restart needed). OBS reports
	 *  "stopped" a moment before it can start again, so the start is retried. */
	private restartReplayBuffer = async () => {
		const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
		await this.obs.call('StopReplayBuffer');
		for (let i = 0; i < 25 && (await this.obs.call('GetReplayBufferStatus')).outputActive; i++) await wait(200);
		for (let attempt = 1; ; attempt++) {
			await wait(300);
			try {
				return await this.obs.call('StartReplayBuffer');
			} catch (err) {
				if (attempt >= 3) throw err;
			}
		}
	};

	/**
	 * Start the replay buffer. The user's OBS settings are respected: only `configure` (the Enable
	 * button) turns the buffer on in the profile — with 30 s when it was off; a set length is kept.
	 */
	private startReplayBuffer = async (configure = false) => {
		try {
			if (configure) {
				const category = await this.outputCategory();
				if ((await this.profileValue(category, 'RecRB')) !== 'true') {
					await this.obs.call('SetProfileParameter', { parameterCategory: category, parameterName: 'RecRB', parameterValue: 'true' });
					await this.obs.call('SetProfileParameter', { parameterCategory: category, parameterName: 'RecRBTime', parameterValue: '30' });
				}
			}
			const { outputActive } = await this.obs.call('GetReplayBufferStatus');
			if (!outputActive) await this.obs.call('StartReplayBuffer');
		} catch (err: any) {
			if (err?.message?.includes('not available')) {
				if (configure) this.messageHandler.sendMessage(
					'Notification',
					'The replay buffer is on in OBS now. Restart OBS, then turn it on here again.',
					NotificationType.Warning,
				);
				else this.log.info('Replay buffer is off in OBS — not started');
			} else {
				this.log.error(`Could not start Replay Buffer`, err);
			}
		}
	};

	/**
	 * Flow card "OBS replay buffer settings": length (s) and file format in the active output mode.
	 * Nothing happens when they already match; otherwise a running buffer restarts to apply them
	 * (its content so far is lost). Returns what changed. Throws with a readable reason.
	 */
	setReplayBufferSettings = async (seconds?: number, format?: string, fileName?: string): Promise<string> => {
		if (format && !REPLAY_FORMATS[format]) throw new Error(`Unknown format ${format}`);
		const category = await this.outputCategory();
		const wanted: [string, string, string][] = [[category, 'RecRB', 'true']];
		if (seconds) wanted.push([category, 'RecRBTime', String(Math.round(Math.min(21600, Math.max(5, seconds))))]);
		if (format) wanted.push([category, 'RecFormat2', format]);
		// The replay file name prefix: OBS reads it from the Simple section in both output modes (OBS 32).
		// Folders come from OBS's own "Filename Formatting" (shared with recordings) — not touched.
		if (fileName) wanted.push(['SimpleOutput', 'RecRBPrefix', fileName]);
		const changes: string[] = [];
		for (const [cat, name, value] of wanted) {
			if ((await this.profileValue(cat, name)) === value) continue;
			await this.obs.call('SetProfileParameter', { parameterCategory: cat, parameterName: name, parameterValue: value });
			changes.push(`${name}=${value}`);
		}
		const active = (await this.obs.call('GetReplayBufferStatus')).outputActive;
		if (!changes.length) {
			// Settings match — still make sure it runs (highlights need it).
			if (active) return 'Replay buffer settings already set';
			await this.startReplayBuffer();
			return 'Replay buffer started';
		}
		this.log.info('Replay buffer settings changed:', changes.join(', '));
		if (active) await this.restartReplayBuffer();
		else await this.startReplayBuffer();
		return `Replay buffer: ${changes.join(', ')}`;
	};

	searchForObs = async () => {
		clearTimeout(this.obsConnectionInterval);
		this.storeObs.setConnectionState(ConnectionState.Searching);
		const password = this.storeObs.getPassword();
		const ipAddress = this.storeObs.getIpAddress();
		const port = this.storeObs.getPort();
		this.log.info(`Connecting to OBS: ws://${ipAddress}:${port} (auth: ${password ? 'yes' : 'no'})`);
		try {
			await this.obs.connect(`ws://${ipAddress}:${port}`, password);
		} catch {
			this.log.error(`Could not connect to OBS: ws://${ipAddress}:${port}`);
			// Back to waiting for the OBS process (it may be closing or starting) — never stuck "Searching".
			if (this.storeObs.getConnectionState() !== ConnectionState.Connected) {
				this.storeObs.setConnectionState(ConnectionState.Disconnected);
				setTimeout(() => this.startProcessSearchInterval(), 5000);
			}
		}
	};

	connectToObs = async (ipAddress: string, port: string, password: string) => {
		try {
			await this.obs.connect(`ws://${ipAddress}:${port}`, password);
		} catch {
			this.log.error(
				`Could not connect to OBS: ${`ws://${ipAddress}:${port}`}`,
			);
		}
	}

	/** Asked anew at every change: a recording that is paused, or a stream that connects again, still counts. */
	private updateLive = async () => {
		try {
			const [stream, record] = await Promise.all([this.obs.call('GetStreamStatus'), this.obs.call('GetRecordStatus')]);
			this.storeObs.setLive({ streaming: stream.outputActive, recording: record.outputActive });
		} catch (err) {
			this.log.warn('OBS did not say whether it streams or records:', err);
		}
	};

	private initConnection = async () => {
		await this.updateLive();
		await this.updateObsData();
		await this.reloadBrowserSources();
		await this.startReplayBuffer();
	};

	private initObsWebSocket = async () => {
		this.obs.on('ConnectionClosed', async () => {
			const wasConnected = this.storeObs.getConnectionState() === ConnectionState.Connected;
			this.storeObs.setConnectionState(ConnectionState.Disconnected);
			this.shouldSendNotification = true;
			this.log.info('OBS Connection Closed');
			if (wasConnected) {
				this.startProcessSearchInterval();
			} else {
				setTimeout(() => this.startProcessSearchInterval(), 5000);
			}
		});
		this.obs.on('ConnectionError', () => {
			this.log.error('OBS Connection Error');
		});
		this.obs.on('ConnectionOpened', async () => {
			clearInterval(this.obsConnectionInterval);
			clearInterval(this.obsProcessInterval);
			this.storeObs.setConnectionState(ConnectionState.Connected);
			this.messageHandler.sendMessage("Notification", "OBS Connected", NotificationType.Success, 2000);
			setTimeout(this.initConnection.bind(this), 1000);
			this.log.info('OBS Connection Opened');

		});

		// The flows hear of it once Froggi knows it too: an And card behind it asks.
		this.obs.on('CurrentProgramSceneChanged', async ({ sceneName }) => {
			await this.updateScenes();
			this.localEmitter.emit('ObsChanged', { type: 'obsSceneChange', sceneName });
			this.updateInputs();
			this.updateItems();
		});
		this.obs.on('SceneListChanged', () => {
			this.updateObsData();
		});
		this.obs.on('InputVolumeChanged', () => {
			this.updateObsData();
		});
		this.obs.on('ReplayBufferSaved', (event) => {
			// "OBS: save replay" cards waiting for their file get it (timed by Froggi's save request), then flows: "OBS saved a replay".
			if (event?.savedReplayPath) {
				this.storeHighlights.saved(event.savedReplayPath);
				void this.obs.call('GetRecordDirectory').then(({ recordDirectory }) => this.storeHighlights.savedIn(event.savedReplayPath, recordDirectory)).catch((err) => this.log.warn('OBS did not say where it records:', err));
				this.messageHandler.sendMessage('ObsReplaySaved', event.savedReplayPath);
			}
			this.messageHandler.sendMessage(
				'Notification',
				'Replay Saved',
				NotificationType.Success,
			);
		});
		this.obs.on('ReplayBufferStateChanged', (state) => {
			this.storeObs.setReplayBufferState(state);
		});
		const isNow = (state: string) => (/_STARTED$/.test(state) ? true : /_STOPPED$/.test(state) ? false : null);
		this.obs.on('StreamStateChanged', async ({ outputState }) => {
			await this.updateLive();
			const active = isNow(outputState);
			if (active !== null) this.localEmitter.emit('ObsChanged', { type: 'obsStream', active });
		});
		this.obs.on('RecordStateChanged', async ({ outputState, outputPath }) => {
			await this.updateLive();
			const active = isNow(outputState);
			if (active !== null) this.localEmitter.emit('ObsChanged', { type: 'obsRecord', active, path: active ? undefined : outputPath });
		});

		this.startProcessSearchInterval();
	};

	/** True while polling for the OBS process. Separate from the connection state: polling is "waiting
	 *  for OBS to open" (Disconnected), only a real connect attempt is "Searching" (shown as Connecting…). */
	private polling = false;

	private async startProcessSearchInterval() {
		if (this.storeObs.getConnectionState() === ConnectionState.Connected) return;
		if (this.polling) return;
		this.stopProcessSearchInterval();
		this.polling = true;
		this.log.info('Looking For OBS Process');

		const checkObs = async () => {
			const isRunning = await isObsRunning();
			if (!isRunning) {
				this.messageHandler.sendMessage('ObsProcessStatus', { running: false });
				return;
			}
			this.log.info('OBS Process Found');
			const obsWebsocketConfig = getObsWebsocketConfig();

			if (!obsWebsocketConfig) {
				this.messageHandler.sendMessage('ObsProcessStatus', { running: true });
				this.log.error('Could not get OBS Websocket Config');
				this.pauseProcessSearchInterval(60000);
				return;
			};
			// Without the password: the log can be sent with a bug report.
			const { server_password: _password, ...setup } = obsWebsocketConfig;
			this.log.info('OBS WebSocket Config: ', setup);

			const effectivePassword = obsWebsocketConfig.auth_required ? (obsWebsocketConfig.server_password ?? '') : '';
			this.messageHandler.sendMessage('ObsProcessStatus', {
				running: true,
				websocketEnabled: obsWebsocketConfig.server_enabled,
				port: String(obsWebsocketConfig.server_port ?? 4455),
				password: effectivePassword,
			});

			if (obsWebsocketConfig?.server_enabled) {
				this.storeObs.setIpAddress('127.0.0.1');
				this.storeObs.setPort(String(obsWebsocketConfig?.server_port ?? '4455'));
				this.storeObs.setPassword(effectivePassword);
				this.stopProcessSearchInterval();
				this.searchForObs();
				return;
			}

			if (obsWebsocketConfig?.server_enabled === false) {
				this.log.error('OBS Websocket is not enabled');
				this.pauseProcessSearchInterval(120000);
			}

			if (this.shouldSendNotification) {
				this.messageHandler.sendMessage(
					'Notification',
					'OBS Websocket is not enabled',
					NotificationType.Warning,
				);
				this.shouldSendNotification = false;
			}
		};

		await checkObs();
		if (this.polling) this.obsProcessInterval = setInterval(checkObs, 15000);
	}

	private stopProcessSearchInterval() {
		clearInterval(this.obsProcessInterval);
		this.polling = false;
	}

	private pauseProcessSearchInterval(timeout: number) {
		this.log.info(`Pausing OBS Process Search for ${timeout}ms`);
		this.stopProcessSearchInterval();
		setTimeout(() => this.startProcessSearchInterval(), timeout);
	}

	executeCommand = async <T extends keyof OBSRequestTypes>(
		command: T,
		payload: OBSRequestTypes[T] | undefined,
	) => {
		try {
			this.log.info(`Executing command: ${command}`, payload);
			const requestedAt = Date.now();
			await this.obs.call(command, payload);
			// The saved file ends at this moment — "OBS: save replay" hands it on as {{savedAt}}.
			if (command === 'SaveReplayBuffer') this.storeHighlights.requestedSave(requestedAt);
			await this.updateObsData();
			return true;
		} catch (err) {
			this.log.error(`Could not execute command: ${command}`, err);
			// SaveReplayBuffer → "save replay buffer", then OBS's own words when it has any: "No source was found by the name of `Stage`."
			const said = err instanceof OBSWebSocketError ? `OBS couldn't do "${lowerCase(command)}". ${err.message}`.trim() : "OBS isn't connected";
			this.messageHandler.sendMessage('Notification', said, NotificationType.Warning, 4000);
			return false;
		}
	};

	/** When OBS has started or stopped the recording: which of the two, or null when it says nothing. */
	private recordingState = () =>
		new Promise<'started' | 'stopped' | null>((done) => {
			const end = (state: 'started' | 'stopped' | null) => {
				this.obs.off('RecordStateChanged', heard);
				clearTimeout(timer);
				done(state);
			};
			const heard = ({ outputState }: { outputState: string }) => {
				if (/_STARTED$/.test(outputState)) end('started');
				if (/_STOPPED$/.test(outputState)) end('stopped');
			};
			const timer = setTimeout(() => end(null), 15000);
			this.obs.on('RecordStateChanged', heard);
		});

	private closing: Promise<unknown> | undefined;

	private isRecording = async () => {
		if (this.storeObs.getConnectionState() !== ConnectionState.Connected) throw new Error('OBS is not connected');
		return (await this.obs.call('GetRecordStatus')).outputActive;
	};

	/** Returns false when it was recording already. Waits for OBS, so that a stop right after it finds the recording. */
	startRecording = async (): Promise<boolean> => {
		await this.closing; // the last film isn't written yet: OBS would say "recording"
		if (await this.isRecording()) return false;
		const state = this.recordingState();
		await this.obs.call('StartRecord');
		if ((await state) !== 'started') throw new Error('OBS did not start recording. Look at Settings, Output in OBS');
		return true;
	};

	/** Returns the file once OBS has closed it, or null when it wasn't recording. */
	stopRecording = async (): Promise<string | null> => {
		if (!(await this.isRecording())) return null;
		const state = (this.closing = this.recordingState());
		const { outputPath } = await this.obs.call('StopRecord');
		await state;
		return outputPath;
	};

	/** A PNG of one scene or source by name, or of what viewers see. */
	picture = async (source?: string): Promise<{ png: Buffer; name: string }> => {
		if (this.storeObs.getConnectionState() !== ConnectionState.Connected) throw new Error('OBS is not connected');
		const name = source?.trim() || (await this.obs.call('GetCurrentProgramScene')).currentProgramSceneName;
		const { imageData } = await this.obs.call('GetSourceScreenshot', { sourceName: name, imageFormat: 'png' });
		return { name, png: Buffer.from(imageData.slice(imageData.indexOf(',') + 1), 'base64') };
	};

	private startPreview = () => {
		clearInterval(this.obsPreviewInterval);
		this.obsPreviewInterval = setInterval(async () => {
			try {
				const scene = await this.obs.call('GetCurrentProgramScene');
				const screenshot = await this.obs.call('GetSourceScreenshot', {
					sourceName: scene.currentProgramSceneName,
					imageFormat: 'jpeg',
					imageWidth: 854,
					imageCompressionQuality: 55,
				});
				this.messageHandler.sendMessage('OBSPreview', screenshot.imageData);
			} catch {
				// OBS disconnected or source unavailable — stop polling silently
				this.stopPreview();
			}
		}, 1000);
	};

	private stopPreview = () => {
		clearInterval(this.obsPreviewInterval);
		this.obsPreviewInterval = undefined;
	};

	initEventListeners() {
		this.clientEmitter.on('ObsProcessRefresh', async () => {
			if (this.storeObs.getConnectionState() === ConnectionState.Connected) {
				const config = getObsWebsocketConfig();
				const effectivePassword = config
					? (config.auth_required ? (config.server_password ?? '') : '')
					: this.storeObs.getPassword();
				this.messageHandler.sendMessage('ObsProcessStatus', {
					running: true,
					websocketEnabled: true,
					port: this.storeObs.getPort(),
					password: effectivePassword,
				});
				return;
			}
			this.storeObs.setConnectionState(ConnectionState.Disconnected);
			await this.startProcessSearchInterval();
		});
		this.clientEmitter.on('ObsWebsocketEnable', async () => {
			if (this.storeObs.getConnectionState() === ConnectionState.Connected) return;
			const config = getObsWebsocketConfig();
			if (!config) {
				this.messageHandler.sendMessage('Notification', (await isObsRunning()) ? OBS_BY_HAND : "OBS isn't open", NotificationType.Warning);
				return;
			}
			if (!config.server_enabled) {
				const ok = enableObsWebsocket();
				this.messageHandler.sendMessage(
					'Notification',
					ok
						? 'OBS WebSocket enabled. Connecting…'
						: 'Turn it on in OBS: Tools, WebSocket Server Settings, Enable WebSocket server.',
					ok ? NotificationType.Success : NotificationType.Warning,
				);
				if (ok) {
					this.storeObs.setIpAddress('127.0.0.1');
					this.storeObs.setPort(String(config.server_port ?? 4455));
					this.storeObs.setPassword(config.auth_required ? (config.server_password ?? '') : '');
					await this.searchForObs();
				}
				return;
			}
			this.storeObs.setIpAddress('127.0.0.1');
			this.storeObs.setPort(String(config.server_port ?? 4455));
			this.storeObs.setPassword(config.auth_required ? (config.server_password ?? '') : '');
			await this.searchForObs();
		});
		this.clientEmitter.on("ObsManualConnect", (auth: ObsAuth) => {
			// Another device never gets this computer's OBS password, so its empty field means the one Froggi has.
			const own = /^(localhost|127\.0\.0\.1)$/.test(auth.ipAddress);
			this.connectToObs(auth.ipAddress, auth.port, auth.password || (own ? (this.storeObs.getPassword() ?? '') : ''));
		})
		this.clientEmitter.on("ObsCreateBrowserSource", (url: string, inputName: string, aspectRatio: AspectRatio) => {
			this.addBrowserSource(url, inputName, aspectRatio);
		})
		this.clientEmitter.on("OBSPreviewToggle", (enabled: boolean) => {
			enabled ? this.startPreview() : this.stopPreview();
		});
		this.clientEmitter.on('EnableReplayBuffer', () => {
			this.startReplayBuffer(true);
		});
	}
}
