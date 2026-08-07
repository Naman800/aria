import { Live2DRenderer } from '../cubism/Live2DRenderer';

export class OverlayWebSocketClient {
  private ws: WebSocket | null = null;
  private url: string;
  private l2dRenderer: Live2DRenderer;
  private isConnected: boolean = false;
  private reconnectInterval: number = 2000;

  constructor(url: string, l2dRenderer: Live2DRenderer) {
    this.url = url;
    this.l2dRenderer = l2dRenderer;
  }

  public connect(): void {
    console.log(`[OverlayWebSocketClient] Connecting to Runtime WebSocket at ${this.url}...`);
    
    try {
      this.ws = new WebSocket(this.url);

      this.ws.onopen = () => {
        console.log(`[OverlayWebSocketClient] Connected to Runtime WebSocket server.`);
        this.isConnected = true;
        this.sendReady();
      };

      this.ws.onmessage = (event: MessageEvent) => {
        this.handleMessage(event.data);
      };

      this.ws.onclose = () => {
        console.warn(`[OverlayWebSocketClient] Disconnected. Reconnecting in ${this.reconnectInterval}ms...`);
        this.isConnected = false;
        setTimeout(() => this.connect(), this.reconnectInterval);
      };

      this.ws.onerror = (err) => {
        console.error(`[OverlayWebSocketClient] WebSocket error:`, err);
      };
    } catch (e) {
      console.error(`[OverlayWebSocketClient] Connection failed:`, e);
      setTimeout(() => this.connect(), this.reconnectInterval);
    }
  }

  private sendReady(): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      console.log('[OverlayWebSocketClient] Sending overlay:ready packet to server...');
      this.ws.send(JSON.stringify({ type: 'overlay:ready', timestamp: Date.now() }));
    }
  }

  private handleMessage(dataStr: string): void {
    try {
      const data = JSON.parse(dataStr);
      switch (data.type) {
        case 'live2d:frame':
          if (data.params) {
            this.l2dRenderer.updateParameters(data.params);
          }
          if (data.mouthOpen !== undefined) {
            this.l2dRenderer.setLipSync(data.mouthOpen);
          }
          break;

        case 'avatar:switch':
        case 'avatar:config':
          console.log(`[OverlayWebSocketClient] Received avatar config:`, data);
          if (data.config) {
            const charId = data.config.character || 'alexia';
            const outfitId = data.config.outfit || 'default';
            this.l2dRenderer.loadAvatar({ characterId: charId, outfitId: outfitId });
          }
          break;

        case 'motion:play':
          console.log(`[OverlayWebSocketClient] Received animation motion:play:`, data);
          if (data.group) {
            this.l2dRenderer.playMotion(data.group, data.index || 0);
          }
          break;

        case 'expression:set':
          console.log(`[OverlayWebSocketClient] Received expression:set:`, data);
          if (data.expressionId) {
            this.l2dRenderer.changeExpression(data.expressionId);
          }
          break;

        case 'emotion:update':
          console.log(`[OverlayWebSocketClient] Received emotion:update:`, data);
          if (data.expression) {
            this.l2dRenderer.changeExpression(data.expression);
          }
          break;
      }
    } catch (e) {
      console.error(`[OverlayWebSocketClient] Failed to parse message:`, e);
    }
  }
}
