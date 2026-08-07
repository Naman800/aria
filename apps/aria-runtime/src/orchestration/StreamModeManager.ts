import type { WebSocketServer, WebSocket } from 'ws';
import type { StreamingManager } from '@aria/streaming-integrations';

export type StreamMode = 'starting' | 'idle' | 'streaming' | 'error';

export class StreamModeManager {
  private mode: StreamMode = 'starting';
  private streamingManager: StreamingManager | null = null;

  constructor() {
    console.log('[StreamModeManager] Initialized in STARTING mode.');
  }

  public setStreamingManager(manager: StreamingManager): void {
    this.streamingManager = manager;
  }

  public getMode(): StreamMode {
    return this.mode;
  }

  public async setMode(newMode: StreamMode, wss: WebSocketServer | null, logger?: any): Promise<void> {
    if (this.mode === newMode) return;

    const prevMode = this.mode;
    this.mode = newMode;
    const log = logger ?? console;

    log.info(`[StreamModeManager] State transition: ${prevMode.toUpperCase()} -> ${newMode.toUpperCase()}`);

    // Mode-specific integration management
    if (newMode === 'streaming') {
      try {
        if (this.streamingManager) {
          log.info('[StreamModeManager] Activating YouTube/Twitch live streaming integrations...');
          await this.streamingManager.startAll();
        }
      } catch (err: any) {
        log.error('[StreamModeManager] Failed to start streaming integrations:', err);
      }
    } else if (prevMode === 'streaming' && newMode === 'idle') {
      try {
        if (this.streamingManager) {
          log.info('[StreamModeManager] Pausing live streaming integrations (returning to Idle Companion mode)...');
          await this.streamingManager.stopAll();
        }
      } catch (err: any) {
        log.error('[StreamModeManager] Error pausing streaming integrations:', err);
      }
    }

    // Broadcast mode update over WebSocket to all browser clients
    this.broadcastMode(wss);
  }

  public broadcastMode(wss: WebSocketServer | null): void {
    if (!wss) return;
    const payload = JSON.stringify({
      type: 'runtime:mode',
      mode: this.mode,
      timestamp: Date.now()
    });

    wss.clients.forEach((client) => {
      if (client.readyState === 1) { // WebSocket.OPEN
        client.send(payload);
      }
    });
  }
}
