import { ipcMain, app, BrowserWindow } from 'electron';

export function setupIPC(window: BrowserWindow): void {
  ipcMain.on('overlay:ready', () => {
    console.log('[Electron Main IPC] Overlay Renderer is ready.');
  });

  ipcMain.on('overlay:heartbeat', (_: any, timestamp: number) => {
    // Registered heartbeat from renderer
  });

  ipcMain.on('overlay:quit', () => {
    console.log('[Electron Main IPC] Quit signal received.');
    app.quit();
  });
}
