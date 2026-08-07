export declare enum LogLevel {
    TRACE = "trace",
    DEBUG = "debug",
    INFO = "info",
    WARN = "warn",
    ERROR = "error",
    FATAL = "fatal"
}
export interface LogEntry {
    level: LogLevel | string;
    timestamp: number;
    context: string;
    message: string;
    metadata?: Record<string, unknown>;
    error?: Error;
}
export interface ILogTransport {
    write(entries: LogEntry[]): void | Promise<void>;
    flush(): Promise<void>;
}
export interface LoggerOptions {
    level?: LogLevel | string;
    transports?: ILogTransport[];
    capacity?: number;
    flushIntervalMs?: number;
}
export interface ILogger {
    trace(message: string, context?: Record<string, unknown>, error?: Error): void;
    debug(message: string, context?: Record<string, unknown>, error?: Error): void;
    info(message: string, context?: Record<string, unknown>, error?: Error): void;
    warn(message: string, context?: Record<string, unknown>, error?: Error): void;
    error(message: string, context?: Record<string, unknown>, error?: Error): void;
    fatal(message: string, context?: Record<string, unknown>, error?: Error): void;
    log(level: LogLevel | string, message: string, context?: Record<string, unknown>, error?: Error): void;
    withContext(context: string): ILogger;
    child(opts: {
        scope: string;
    }): ILogger;
}
