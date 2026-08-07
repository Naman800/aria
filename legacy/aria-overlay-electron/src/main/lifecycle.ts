import { app } from 'electron';

export function enforceSingleInstance(): boolean {
  const gotLock = app.requestSingleInstanceLock();
  if (!gotLock) {
    console.log('[Electron Lifecycle] Another instance of AriaOverlayElectron is already running. Quitting cleanly.');
    app.quit();
    return false;
  }
  return true;
}
