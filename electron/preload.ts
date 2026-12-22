import { contextBridge, ipcRenderer, webUtils } from 'electron';

contextBridge.exposeInMainWorld('electron', {
	send: (channel: string, data: any) => {
		ipcRenderer.send(channel, data);
	},
	sendSync: (channel: string, data: any) => {
		ipcRenderer.sendSync(channel, data);
	},
	receive: (channel: string, func: any) => {
		ipcRenderer.on(channel, (_, ...args) => func(...args));
	},
	message: (topic: string, payload: any) => ipcRenderer.invoke('message', topic, payload),

	/** Where a dropped or picked file is on this computer; '' for one without a place, like a copied picture. */
	pathForFile: (file: File) => webUtils.getPathForFile(file),

	// Dedicated channel for the MCP server's route-awareness — deliberately bypasses the
	// generic 'message'/clientEmitter pipeline (see storeRoute.ts for why).
	routeChange: (path: string) => ipcRenderer.send('route-change', path),

	autoUpdater: {
		checkForUpdates: () => ipcRenderer.send('autoUpdater:check'),
		downloadUpdate: () => ipcRenderer.send('autoUpdater:download'),
		skipUpdate: () => ipcRenderer.send('autoUpdater:skipUpdate'),
		onStatus: (callback: (status: string) => void) =>
			ipcRenderer.on('autoUpdater:status', (_, status) => callback(status)),
		onProgress: (callback: (progress: number) => void) =>
			ipcRenderer.on('autoUpdater:progress', (_, progress) => callback(progress)),
	},

});
