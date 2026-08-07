import { LogEntry } from '../interfaces';

/**
 * A fast, fixed-size circular ring buffer for incoming logs.
 * Pre-allocates memory to avoid garbage collection pauses.
 */
export class LogBuffer {
  private buffer: LogEntry[];
  private capacity: number;
  private head: number = 0;
  private tail: number = 0;
  private count: number = 0;
  private droppedCount: number = 0;

  constructor(capacity: number = 10000) {
    this.capacity = capacity;
    this.buffer = new Array(capacity);
  }

  public push(entry: LogEntry): void {
    if (this.count === this.capacity) {
      // Buffer is full. Drop oldest log to prevent OOM.
      this.head = (this.head + 1) % this.capacity;
      this.droppedCount++;
    } else {
      this.count++;
    }

    this.buffer[this.tail] = entry;
    this.tail = (this.tail + 1) % this.capacity;
  }

  public drain(): LogEntry[] {
    if (this.count === 0) return [];

    const entries: LogEntry[] = [];
    while (this.count > 0) {
      entries.push(this.buffer[this.head]);
      // Nullify reference to help GC
      this.buffer[this.head] = undefined as any;
      this.head = (this.head + 1) % this.capacity;
      this.count--;
    }

    if (this.droppedCount > 0) {
      console.warn(`[LogBuffer] Dropped ${this.droppedCount} logs due to buffer overflow.`);
      this.droppedCount = 0;
    }

    return entries;
  }

  public get size(): number {
    return this.count;
  }
}
