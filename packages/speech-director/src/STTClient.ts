import { WebSocket } from 'ws';
import { SpeechFinalEvent, SpeechPartialEvent } from './SpeechEvents';

export type STTEventListener = (event: string, payload: any) => void;

export class STTClient {
  private wsUrl: string;
  private ws: WebSocket | null = null;
  private listeners: Set<STTEventListener> = new Set();
  private isConnected: boolean = false;

  constructor(sttHost: string = '127.0.0.1', sttPort: number = 5002) {
    this.wsUrl = `ws://${sttHost}:${sttPort}/ws/stt`;
  }

  public connect(): void {
    try {
      this.ws = new WebSocket(this.wsUrl);

      this.ws.on('open', () => {
        this.isConnected = true;
        console.log(`[STTClient] Connected to STT WebSocket at ${this.wsUrl}`);
      });

      this.ws.on('message', (data: string) => {
        try {
          const parsed = JSON.parse(data.toString());
          if (parsed.event && parsed.payload) {
            this.emit(parsed.event, parsed.payload);
          }
        } catch (_) {}
      });

      this.ws.on('close', () => {
        this.isConnected = false;
        setTimeout(() => this.connect(), 3000); // Auto reconnect
      });

      this.ws.on('error', () => {
        this.isConnected = false;
      });
    } catch (e) {
      console.warn(`[STTClient] Connection error:`, e);
    }
  }

  public on(listener: STTEventListener): void {
    this.listeners.add(listener);
  }

  public off(listener: STTEventListener): void {
    this.listeners.delete(listener);
  }

  private emit(event: string, payload: any): void {
    this.listeners.forEach((listener) => {
      try {
        listener(event, payload);
      } catch (_) {}
    });
  }

  public disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.isConnected = false;
  }
}
