export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface LogEntry {
  timestamp: string; // ISO 8601
  level: LogLevel;
  message: string;
  context?: Record<string, unknown>;
  scope?: string; // optional hierarchical identifier
  error?: Error; // preserve original error object
}

/** Transport receives a LogEntry and may be sync or async */
export interface Transport {
  log(entry: LogEntry): Promise<void> | void;
}

export interface LoggerOptions {
  level?: LogLevel; // default "info"
  transports?: Transport[]; // default: [new ConsoleTransport()]
}

export interface ChildLoggerOptions {
  scope: string;
}

export interface ILogger {
  /** Log at arbitrary level */
  log(level: LogLevel, message: string, context?: Record<string, unknown>, error?: Error): void;
  debug(message: string, context?: Record<string, unknown>, error?: Error): void;
  info(message: string, context?: Record<string, unknown>, error?: Error): void;
  warn(message: string, context?: Record<string, unknown>, error?: Error): void;
  error(message: string, context?: Record<string, unknown>, error?: Error): void;
  /** Add a transport at runtime */
  addTransport(t: Transport): void;
  /** Remove a transport */
  removeTransport(t: Transport): void;
  /** Create a scoped child logger */
  child(opts: ChildLoggerOptions): ILogger;
}
