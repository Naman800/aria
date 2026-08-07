import { ILogTransport, LogEntry } from '../interfaces';
export declare class ConsoleTransport implements ILogTransport {
    write(entries: LogEntry[]): void;
    flush(): Promise<void>;
}
