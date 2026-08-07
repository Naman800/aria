import { app, BrowserWindow, screen, ipcMain } from 'electron';
import path from 'path';

export class OverlayWindowManager {
  private window: BrowserWindow | null = null;

  public createWindow(): BrowserWindow {
    const primaryDisplay = screen.getPrimaryDisplay();
    const { width: workWidth, height: workHeight } = primaryDisplay.workAreaSize;

    const isPhaseDebug = process.env.PHASE_DEBUG === 'true';

    const winWidth = isPhaseDebug ? 1200 : 400;
    const winHeight = isPhaseDebug ? 900 : 600;

    const x = isPhaseDebug ? 100 : Math.max(0, workWidth - winWidth - 20);
    const y = isPhaseDebug ? 100 : Math.max(0, workHeight - winHeight - 20);

    console.log(`[Electron Window] Primary display resolution: ${workWidth}x${workHeight}`);
    console.log(`[Electron Window] Target bounds: x=${x}, y=${y}, width=${winWidth}, height=${winHeight}, isPhaseDebug=${isPhaseDebug}`);

    this.window = new BrowserWindow({
      width: winWidth,
      height: winHeight,
      x: x,
      y: y,
      show: true,
      transparent: !isPhaseDebug,
      frame: isPhaseDebug,
      alwaysOnTop: true,
      skipTaskbar: !isPhaseDebug,
      resizable: isPhaseDebug,
      focusable: true,
      movable: true,
      hasShadow: false,
      backgroundColor: isPhaseDebug ? '#ff0000' : '#00000000',
      webPreferences: {
        preload: path.join(__dirname, '../preload/preload.js'),
        nodeIntegration: false,
        contextIsolation: true,
        backgroundThrottling: false
      }
    });

    this.window.setAlwaysOnTop(true, 'floating');
    this.window.center();

    if (!isPhaseDebug) {
      this.window.setPosition(x, y);
    }

    const win = this.window;

    const printState = (label: string) => {
      if (!win || win.isDestroyed()) {
        console.log(`[Phase 2 - Window State] (${label}) Window is DESTROYED`);
        return;
      }
      console.log(`[Phase 2 - Window State] (${label}) Diagnostics:`, {
        isVisible: win.isVisible(),
        isDestroyed: win.isDestroyed(),
        bounds: win.getBounds(),
        position: win.getPosition(),
        size: win.getSize(),
        isFocused: win.isFocused(),
        isMinimized: win.isMinimized()
      });
    };

    printState('Immediate Creation');

    win.show();
    win.restore();
    win.focus();

    setTimeout(() => {
      printState('After 2 Seconds');
    }, 2000);

    ipcMain.on('overlay:set-ignore-mouse-events', (event: any, ignore: boolean, forward?: boolean) => {
      if (this.window && !this.window.isDestroyed()) {
        this.window.setIgnoreMouseEvents(ignore, { forward: forward ?? false });
      }
    });

    return this.window;
  }

  public getWindow(): BrowserWindow | null {
    return this.window;
  }
}
