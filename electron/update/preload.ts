import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('updater', {
	onView: (draw: (view: unknown) => void) => ipcRenderer.on('updater:view', (_event, view) => draw(view)),
	press: (id: string) => ipcRenderer.send('updater:press', id),
});
