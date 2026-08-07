export * from './interfaces';
export * from './core/Logger';
export * from './transports/ConsoleTransport';
export * from './transports/FileTransport';

import { Logger } from './core/Logger';
import { ILogger } from './interfaces';

export function createLogger(options?: any): ILogger {
  // Map options to static initialize if needed, but since it's already initialized by bootstrap,
  // we just return a new Logger instance.
  if (options) {
    Logger.initialize(options);
  }
  return new Logger();
}
