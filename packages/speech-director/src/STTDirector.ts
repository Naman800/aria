import { STTClient, STTEventListener } from './STTClient';

export class STTDirector {
  private client: STTClient;

  constructor(host: string = '127.0.0.1', port: number = 5002) {
    this.client = new STTClient(host, port);
  }

  public start(): void {
    this.client.connect();
  }

  public onTranscript(callback: (text: string) => void): void {
    this.client.on((event, payload) => {
      if (event === 'speech:final' && payload.text) {
        callback(payload.text);
      }
    });
  }

  public stop(): void {
    this.client.disconnect();
  }
}
