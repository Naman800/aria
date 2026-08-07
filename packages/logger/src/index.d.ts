export * from './interfaces';
export * from './core/Logger';
export * from './transports/ConsoleTransport';
export * from './transports/FileTransport';
import { ILogger } from './interfaces';
export declare function createLogger(options?: any): ILogger;
