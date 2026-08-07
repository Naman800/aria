import { app, BrowserWindow } from 'electron';
import path from 'path';
import { OverlayWindowManager } from './window';
import { setupIPC } from './ipc';
import { enforceSingleInstance } from './lifecycle';

console.log('[Electron Main] Electron app starting...');

process.on('uncaughtException', (error) => {
  console.error('[Electron Main] Uncaught Exception:', error);
});

process.on('unhandledRejection', (reason) => {
  console.error('[Electron Main] Unhandled Rejection:', reason);
});

app.commandLine.appendSwitch('enable-gpu-rasterization');
app.commandLine.appendSwitch('ignore-gpu-blocklist');

if (enforceSingleInstance()) {
  const windowManager = new OverlayWindowManager();

  app.whenReady().then(() => {
    console.log('[Electron Main] app.whenReady reached. Creating BrowserWindow...');
    const win = windowManager.createWindow();
    console.log('[Electron Main] BrowserWindow created successfully.');

    setupIPC(win);

    win.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
      console.error(`[Electron Main] Page failed to load: ${errorDescription} (${errorCode})`);
    });

    win.webContents.on('render-process-gone', (event, details) => {
      console.error(`[Electron Main] Renderer process crashed: ${details.reason}`);
    });

    win.webContents.on('did-finish-load', () => {
      console.log('[Electron Main] Renderer loaded successfully.');
    });

    if (process.env.PHASE_DEBUG === 'true') {
      console.log('[Phase 1 - Debug] Loading plain red debug HTML data URI...');
      win.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent('<body style="margin:0;background:red;color:white;font-size:48px;display:flex;align-items:center;justify-content:center;height:100vh;font-family:sans-serif;">Electron Window Working</body>'));
    } else {
      const htmlPath = path.join(__dirname, '../renderer/index.html');
      console.log(`[Electron Main] Loading renderer HTML from: ${htmlPath}`);
      if (process.env.VITE_DEV_SERVER_URL) {
        win.loadURL(process.env.VITE_DEV_SERVER_URL);
      } else {
        win.loadFile(htmlPath);
      }
    }

    win.once('ready-to-show', () => {
      console.log('[Electron Main] Window ready-to-show event fired. Displaying window...');
      win.show();
      win.restore();
      win.focus();
      console.log('[Electron Main] Window shown.');
    });

    win.on('closed', () => {
      console.log('[Electron Main] Window closed event triggered.');
    });
  });

  app.on('window-all-closed', () => {
    console.log('[Electron Main] app.on(window-all-closed) triggered.');
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });
}
