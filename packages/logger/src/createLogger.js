import { Logger } from './Logger';
/**
 * Factory that creates a fresh logger instance. This follows the DI pattern –
 * callers receive an `ILogger` they can configure and pass to their components.
 */
export function createLogger(options) {
    return new Logger(options);
}
