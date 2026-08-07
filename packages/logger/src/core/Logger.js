import { LogLevel } from '../interfaces';
import { LogBuffer } from './LogBuffer';
import { AsyncFlusher } from './AsyncFlusher';
import { ConsoleTransport } from '../transports/ConsoleTransport';
export class Logger {
    static buffer = null;
    static flusher = null;
    static transports = [];
    static initialized = false;
    context;
    constructor(context = 'App') {
        this.context = context;
        if (!Logger.initialized) {
            Logger.initialize();
        }
    }
    static initialize(options) {
        const capacity = options?.capacity || 10000;
        const interval = options?.flushIntervalMs || 100;
        Logger.transports = options?.transports || [new ConsoleTransport()];
        Logger.buffer = new LogBuffer(capacity);
        Logger.flusher = new AsyncFlusher(Logger.buffer, Logger.transports, interval);
        Logger.flusher.start();
        Logger.initialized = true;
    }
    static async shutdown() {
        if (Logger.flusher) {
            Logger.flusher.stop();
            await Logger.flusher.flush(); // Ensure final flush completes
        }
        for (const transport of Logger.transports) {
            await transport.flush();
        }
        Logger.initialized = false;
    }
    push(level, message, metadata, error) {
        if (!Logger.buffer)
            return;
        const entry = {
            level,
            timestamp: Date.now(),
            context: this.context,
            message,
            metadata,
            error
        };
        Logger.buffer.push(entry);
    }
    log(level, message, context, error) {
        this.push(level, message, context, error);
    }
    trace(message, context, error) {
        this.push(LogLevel.TRACE, message, context, error);
    }
    debug(message, context, error) {
        this.push(LogLevel.DEBUG, message, context, error);
    }
    info(message, context, error) {
        this.push(LogLevel.INFO, message, context, error);
    }
    warn(message, context, error) {
        this.push(LogLevel.WARN, message, context, error);
    }
    error(message, context, error) {
        this.push(LogLevel.ERROR, message, context, error);
    }
    fatal(message, context, error) {
        this.push(LogLevel.FATAL, message, context, error);
    }
    withContext(context) {
        return new Logger(context);
    }
    child(opts) {
        const childContext = this.context ? `${this.context}.${opts.scope}` : opts.scope;
        return new Logger(childContext);
    }
}
