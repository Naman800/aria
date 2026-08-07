import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  setIgnoreMouseEvents: (ignore: boolean, forward?: boolean) => {
    ipcRenderer.send('overlay:set-ignore-mouse-events', ignore, forward);
  },
  signalReady: () => {
    ipcRenderer.send('overlay:ready');
  },
  sendHeartbeat: (timestamp: number) => {
    ipcRenderer.send('overlay:heartbeat', timestamp);
  },
  quitApp: () => {
    ipcRenderer.send('overlay:quit');
  }
});
