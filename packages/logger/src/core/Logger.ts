import { ILogger, LogLevel, LogEntry, ILogTransport } from '../interfaces';
import { LogBuffer } from './LogBuffer';
import { AsyncFlusher } from './AsyncFlusher';
import { ConsoleTransport } from '../transports/ConsoleTransport';

export class Logger implements ILogger {
  private static buffer: LogBuffer | null = null;
  private static flusher: AsyncFlusher | null = null;
  private static transports: ILogTransport[] = [];
  private static initialized: boolean = false;
  
  private context: string;

  constructor(context: string = 'App') {
    this.context = context;
    if (!Logger.initialized) {
      Logger.initialize();
    }
  }

  public static initialize(options?: { capacity?: number, flushIntervalMs?: number, transports?: ILogTransport[], level?: string }) {
    const capacity = options?.capacity || 10000;
    const interval = options?.flushIntervalMs || 100;
    
    Logger.transports = options?.transports || [new ConsoleTransport()];
    Logger.buffer = new LogBuffer(capacity);
    Logger.flusher = new AsyncFlusher(Logger.buffer, Logger.transports, interval);
    Logger.flusher.start();
    Logger.initialized = true;
  }

  public static async shutdown() {
    if (Logger.flusher) {
      Logger.flusher.stop();
      await Logger.flusher.flush(); // Ensure final flush completes
    }
    for (const transport of Logger.transports) {
      await transport.flush();
    }
    Logger.initialized = false;
  }

  private push(level: LogLevel | string, message: string, metadata?: Record<string, unknown>, error?: Error) {
    if (!Logger.buffer) return;

    const entry: LogEntry = {
      level,
      timestamp: Date.now(),
      context: this.context,
      message,
      metadata,
      error
    };

    Logger.buffer.push(entry);
  }

  public log(level: LogLevel | string, message: string, context?: Record<string, unknown>, error?: Error): void {
    this.push(level, message, context, error);
  }

  public trace(message: string, context?: Record<string, unknown>, error?: Error): void {
    this.push(LogLevel.TRACE, message, context, error);
  }

  public debug(message: string, context?: Record<string, unknown>, error?: Error): void {
    this.push(LogLevel.DEBUG, message, context, error);
  }

  public info(message: string, context?: Record<string, unknown>, error?: Error): void {
    this.push(LogLevel.INFO, message, context, error);
  }

  public warn(message: string, context?: Record<string, unknown>, error?: Error): void {
    this.push(LogLevel.WARN, message, context, error);
  }

  public error(message: string, context?: Record<string, unknown>, error?: Error): void {
    this.push(LogLevel.ERROR, message, context, error);
  }

  public fatal(message: string, context?: Record<string, unknown>, error?: Error): void {
    this.push(LogLevel.FATAL, message, context, error);
  }

  public withContext(context: string): ILogger {
    return new Logger(context);
  }

  public child(opts: { scope: string }): ILogger {
    const childContext = this.context ? `${this.context}.${opts.scope}` : opts.scope;
    return new Logger(childContext);
  }
}
