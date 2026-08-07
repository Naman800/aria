import { LogBuffer } from './LogBuffer';
import { ILogTransport } from '../interfaces';

export class AsyncFlusher {
  private buffer: LogBuffer;
  private transports: ILogTransport[];
  private intervalId: NodeJS.Timeout | null = null;
  private isFlushing: boolean = false;
  private intervalMs: number;

  constructor(buffer: LogBuffer, transports: ILogTransport[], intervalMs: number = 100) {
    this.buffer = buffer;
    this.transports = transports;
    this.intervalMs = intervalMs;
  }

  public start(): void {
    if (this.intervalId) return;
    this.intervalId = setInterval(() => this.flush(), this.intervalMs);
    // Unref the timer so it doesn't keep the Node.js process alive if it's the only thing left
    if (this.intervalId.unref) {
      this.intervalId.unref();
    }
  }

  public stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    // Perform one final synchronous flush if possible, or trigger async
    this.flush();
  }

  public async flush(): Promise<void> {
    if (this.isFlushing || this.buffer.size === 0) return;
    
    this.isFlushing = true;
    const entries = this.buffer.drain();
    
    try {
      await Promise.allSettled(
        this.transports.map(transport => transport.write(entries))
      );
    } catch (err) {
      // Emergency fallback if a transport throws synchronously
      console.error('[AsyncFlusher] Failed to write logs:', err);
    } finally {
      this.isFlushing = false;
    }
  }
}
