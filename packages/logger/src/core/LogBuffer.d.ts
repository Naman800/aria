import { LogEntry } from '../interfaces';
/**
 * A fast, fixed-size circular ring buffer for incoming logs.
 * Pre-allocates memory to avoid garbage collection pauses.
 */
export declare class LogBuffer {
    private buffer;
    private capacity;
    private head;
    private tail;
    private count;
    private droppedCount;
    constructor(capacity?: number);
    push(entry: LogEntry): void;
    drain(): LogEntry[];
    get size(): number;
}
