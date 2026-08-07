import { ILogTransport, LogEntry } from '../interfaces';
export declare class FileTransport implements ILogTransport {
    private logStream;
    private logFilePath;
    constructor(logDir?: string);
    private openStream;
    write(entries: LogEntry[]): void;
    flush(): Promise<void>;
}
