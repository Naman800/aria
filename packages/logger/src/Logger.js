import { ConsoleTransport } from './transports/ConsoleTransport';
/**
 * Concrete Logger implementation.
 * No singleton – each `createLogger` call returns a fresh instance.
 */
export class Logger {
    parentScope;
    level;
    transports = [];
    scope;
    constructor(options, parentScope) {
        this.parentScope = parentScope;
        const defaultLevel = 'info';
        this.level = options?.level ?? defaultLevel;
        const defaultTransports = [new ConsoleTransport()];
        this.transports = options?.transports ?? defaultTransports;
        // If this logger is a child, prepend its scope to any provided scope
        this.scope = parentScope;
    }
    /** Internal helper – decides if a log entry should be emitted based on level */
    shouldLog(entryLevel) {
        const order = ['debug', 'info', 'warn', 'error'];
        const entryIdx = order.indexOf(entryLevel);
        const currentIdx = order.indexOf(this.level);
        return entryIdx >= currentIdx;
    }
    buildEntry(level, message, context, error) {
        const entry = {
            timestamp: new Date().toISOString(),
            level,
            message,
        };
        if (context)
            entry.context = context;
        if (this.scope)
            entry.scope = this.scope;
        if (error)
            entry.error = error;
        return entry;
    }
    dispatch(entry) {
        // Transport isolation – use Promise.allSettled so one failure doesn't stop others
        const promises = this.transports.map((t) => {
            try {
                return Promise.resolve(t.log(entry));
            }
            catch (e) {
                return Promise.reject(e);
            }
        });
        // We deliberately ignore the settled results; failures are silent.
        Promise.allSettled(promises).catch(() => { });
    }
    log(level, message, context, error) {
        if (!this.shouldLog(level))
            return;
        const entry = this.buildEntry(level, message, context, error);
        this.dispatch(entry);
    }
    debug(message, context, error) {
        this.log('debug', message, context, error);
    }
    info(message, context, error) {
        this.log('info', message, context, error);
    }
    warn(message, context, error) {
        this.log('warn', message, context, error);
    }
    error(message, context, error) {
        this.log('error', message, context, error);
    }
    addTransport(t) {
        this.transports.push(t);
    }
    removeTransport(t) {
        this.transports = this.transports.filter((tr) => tr !== t);
    }
    child(opts) {
        const childScope = this.scope ? `${this.scope}.${opts.scope}` : opts.scope;
        // Child inherits current transports and level but adds its own scope
        const child = new Logger({ level: this.level, transports: this.transports }, childScope);
        return child;
    }
}
