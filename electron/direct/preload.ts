import { contextBridge, ipcRenderer } from 'electron';

// All the page of the direct line (frontend/direct/page.js) can reach: messages to and from directService.ts.
contextBridge.exposeInMainWorld('froggi', {
	send: (message: unknown) => ipcRenderer.send('direct', message),
	onMessage: (handler: (message: unknown) => void) => ipcRenderer.on('direct', (_event, message) => handler(message)),
});
