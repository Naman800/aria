import { ILogger, LogLevel, ILogTransport } from '../interfaces';
export declare class Logger implements ILogger {
    private static buffer;
    private static flusher;
    private static transports;
    private static initialized;
    private context;
    constructor(context?: string);
    static initialize(options?: {
        capacity?: number;
        flushIntervalMs?: number;
        transports?: ILogTransport[];
        level?: string;
    }): void;
    static shutdown(): Promise<void>;
    private push;
    log(level: LogLevel | string, message: string, context?: Record<string, unknown>, error?: Error): void;
    trace(message: string, context?: Record<string, unknown>, error?: Error): void;
    debug(message: string, context?: Record<string, unknown>, error?: Error): void;
    info(message: string, context?: Record<string, unknown>, error?: Error): void;
    warn(message: string, context?: Record<string, unknown>, error?: Error): void;
    error(message: string, context?: Record<string, unknown>, error?: Error): void;
    fatal(message: string, context?: Record<string, unknown>, error?: Error): void;
    withContext(context: string): ILogger;
    child(opts: {
        scope: string;
    }): ILogger;
}
