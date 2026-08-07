import { Logger } from './Logger';
import { ILogger, LoggerOptions } from './contracts';

/**
 * Factory that creates a fresh logger instance. This follows the DI pattern –
 * callers receive an `ILogger` they can configure and pass to their components.
 */
export function createLogger(options?: LoggerOptions): ILogger {
  return new Logger(options);
}
