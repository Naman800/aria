import { ILogger, LoggerOptions, LogLevel, Transport, ChildLoggerOptions } from './contracts';
/**
 * Concrete Logger implementation.
 * No singleton – each `createLogger` call returns a fresh instance.
 */
export declare class Logger implements ILogger {
    private parentScope?;
    private level;
    private transports;
    private scope?;
    constructor(options?: LoggerOptions, parentScope?: string | undefined);
    /** Internal helper – decides if a log entry should be emitted based on level */
    private shouldLog;
    private buildEntry;
    private dispatch;
    log(level: LogLevel, message: string, context?: Record<string, unknown>, error?: Error): void;
    debug(message: string, context?: Record<string, unknown>, error?: Error): void;
    info(message: string, context?: Record<string, unknown>, error?: Error): void;
    warn(message: string, context?: Record<string, unknown>, error?: Error): void;
    error(message: string, context?: Record<string, unknown>, error?: Error): void;
    addTransport(t: Transport): void;
    removeTransport(t: Transport): void;
    child(opts: ChildLoggerOptions): ILogger;
}
