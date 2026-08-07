import { LogBuffer } from './LogBuffer';
import { ILogTransport } from '../interfaces';
export declare class AsyncFlusher {
    private buffer;
    private transports;
    private intervalId;
    private isFlushing;
    private intervalMs;
    constructor(buffer: LogBuffer, transports: ILogTransport[], intervalMs?: number);
    start(): void;
    stop(): void;
    flush(): Promise<void>;
}
