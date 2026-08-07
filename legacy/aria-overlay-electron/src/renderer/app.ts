import { RendererApp } from './renderer';
import { setupOverlayUI } from './ui';
import { OverlayWebSocketClient } from './network/websocket';
import { defaultConfig } from '../utilities/config';

console.log('[Renderer] Loading index.html...');

document.addEventListener('DOMContentLoaded', async () => {
  console.log('[Renderer] Renderer DOM loaded. Initializing overlay application...');
  const container = document.getElementById('app');
  if (!container) {
    console.error('[Renderer] ERROR: Failed to find #app container element!');
    return;
  }

  setupOverlayUI();

  console.log('[Renderer] Creating RendererApp instance...');
  const rendererApp = new RendererApp(container);
  console.log('[Renderer] Renderer initialized. Initializing Live2D avatar load...');
  await rendererApp.init();

  const loadingCard = document.getElementById('loading-card');
  if (loadingCard) {
    loadingCard.style.display = 'none';
  }

  // Make backdrop transparent once avatar is loaded
  container.style.background = 'transparent';
  container.style.border = 'none';
  container.style.boxShadow = 'none';
  container.style.backdropFilter = 'none';

  console.log(`[Renderer] Connecting WebSocket to ${defaultConfig.wsUrl}...`);
  const wsClient = new OverlayWebSocketClient(defaultConfig.wsUrl, rendererApp.l2dRenderer);
  wsClient.connect();

  if (window.electronAPI) {
    console.log('[Renderer] Signaling overlay ready to Electron Main process...');
    window.electronAPI.signalReady();
  }
});
