import { ILogger, LoggerOptions, LogLevel, LogEntry, Transport, ChildLoggerOptions } from './contracts';
import { ConsoleTransport } from './transports/ConsoleTransport';

/**
 * Concrete Logger implementation.
 * No singleton – each `createLogger` call returns a fresh instance.
 */

export class Logger implements ILogger {
  private level: LogLevel;
  private transports: Transport[] = [];
  private scope?: string;

  constructor(options?: LoggerOptions, private parentScope?: string) {
    const defaultLevel: LogLevel = 'info';
    this.level = options?.level ?? defaultLevel;
    const defaultTransports: Transport[] = [new ConsoleTransport()];
    this.transports = options?.transports ?? defaultTransports;
    // If this logger is a child, prepend its scope to any provided scope
    this.scope = parentScope;
  }


  /** Internal helper – decides if a log entry should be emitted based on level */
  private shouldLog(entryLevel: LogLevel): boolean {
    const order: LogLevel[] = ['debug', 'info', 'warn', 'error'];
    const entryIdx = order.indexOf(entryLevel);
    const currentIdx = order.indexOf(this.level);
    return entryIdx >= currentIdx;
  }

  private buildEntry(level: LogLevel, message: string, context?: Record<string, unknown>, error?: Error): LogEntry {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
    };
    if (context) entry.context = context;
    if (this.scope) entry.scope = this.scope;
    if (error) entry.error = error;
    return entry;
  }

  private dispatch(entry: LogEntry) {
    // Transport isolation – use Promise.allSettled so one failure doesn't stop others
    const promises = this.transports.map((t) => {
      try {
        return Promise.resolve(t.log(entry));
      } catch (e) {
        return Promise.reject(e);
      }
    });
    // We deliberately ignore the settled results; failures are silent.
    Promise.allSettled(promises).catch(() => {});
  }

  log(level: LogLevel, message: string, context?: Record<string, unknown>, error?: Error): void {
    if (!this.shouldLog(level)) return;
    const entry = this.buildEntry(level, message, context, error);
    this.dispatch(entry);
  }

  debug(message: string, context?: Record<string, unknown>, error?: Error): void {
    this.log('debug', message, context, error);
  }
  info(message: string, context?: Record<string, unknown>, error?: Error): void {
    this.log('info', message, context, error);
  }
  warn(message: string, context?: Record<string, unknown>, error?: Error): void {
    this.log('warn', message, context, error);
  }
  error(message: string, context?: Record<string, unknown>, error?: Error): void {
    this.log('error', message, context, error);
  }

  addTransport(t: Transport): void {
    this.transports.push(t);
  }

  removeTransport(t: Transport): void {
    this.transports = this.transports.filter((tr) => tr !== t);
  }

  child(opts: ChildLoggerOptions): ILogger {
    const childScope = this.scope ? `${this.scope}.${opts.scope}` : opts.scope;
    // Child inherits current transports and level but adds its own scope
    const child = new Logger({ level: this.level, transports: this.transports }, childScope);
    return child;
  }
}
