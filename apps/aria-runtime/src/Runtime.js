/**
 * Runtime — The Aria Runtime Bootstrap.
 *
 * Responsibilities (and ONLY these):
 *   1. Dependency composition: validates config, creates logger, creates EventBus.
 *   2. Startup lifecycle: emits runtime:started.
 *   3. Shutdown lifecycle: emits runtime:shutdown, cleans up listeners.
 *   4. Error handling: logs failures, throws RuntimeInitError on bad init.
 *   5. Context exposure: provides assembled RuntimeContext to future subsystems.
 *
 * This class does NOT:
 *   - Implement AI, character logic, Live2D, voice, streaming, or memory.
 *   - Load configuration from files or environment variables.
 *   - Manage heartbeat ticking (future sprint).
 *
 * Implements:
 *   - 06_Runtime/Runtime_Architecture.md §4 (Runtime Lifecycle)
 *   - 07_Engineering/Repository_Architecture.md §7 (Dependency Rules)
 */
import { createConfig, runtimeConfigSchema, environmentConfigSchema, speechConfigSchema } from '@aria/config';
import { createLogger } from '@aria/logger';
import { EventBus, createEvent } from '@aria/events';
import { EventNames } from '@aria/contracts';
import { RuntimeInitError, } from './contracts';
export class Runtime {
    options;
    _state = 'idle';
    _context = null;
    _cleanupFns = [];
    constructor(options) {
        this.options = options;
    }
    // ── Public interface ──────────────────────────────────────────────────────
    get state() {
        return this._state;
    }
    getContext() {
        if (this._state !== 'running' || this._context === null) {
            throw new Error('RuntimeContext is only available while the runtime is running. ' +
                `Current state: "${this._state}".`);
        }
        return this._context;
    }
    async start() {
        if (this._state !== 'idle') {
            throw new RuntimeInitError(`Cannot start: runtime is already in state "${this._state}".`);
        }
        this._state = 'starting';
        try {
            // ── 1. Validate + build typed config ─────────────────────────────────
            const config = this._buildRuntimeConfig();
            const env = this._buildEnvConfig();
            const speechConfig = this._buildSpeechConfig();
            // ── 2. Create Logger ──────────────────────────────────────────────────
            const logger = this._buildLogger(env);
            logger.info('Runtime starting…', { version: '0.0.0' });
            // ── 3. Create Event Bus, wired to logger for error reporting ─────────
            const eventBus = this._buildEventBus(logger);
            // ── 4. Assemble context ───────────────────────────────────────────────
            this._context = Object.freeze({ logger, eventBus, config, env, speechConfig });
            this._state = 'running';
            // ── 5. Emit runtime:started ───────────────────────────────────────────
            const startedEvent = createEvent(EventNames.RUNTIME_STARTED, { startedAt: new Date().toISOString(), version: '0.0.0' }, 'Runtime');
            await eventBus.emit(startedEvent);
            logger.info('Runtime started.', { state: this._state });
        }
        catch (err) {
            // Roll back to idle — no partially-initialized state leaks out
            this._state = 'idle';
            this._context = null;
            const message = err instanceof Error ? err.message : String(err);
            throw new RuntimeInitError(`Runtime failed to start: ${message}`, err);
        }
    }
    async stop(reason = 'creator_initiated') {
        if (this._state !== 'running') {
            // Idempotent: stopping an already-idle runtime is harmless
            return;
        }
        this._state = 'stopping';
        const ctx = this._context;
        ctx.logger.info('Runtime shutting down…', { reason });
        try {
            // ── Emit runtime:shutdown ─────────────────────────────────────────────
            const shutdownEvent = createEvent(EventNames.RUNTIME_SHUTDOWN, { reason }, 'Runtime');
            await ctx.eventBus.emit(shutdownEvent);
        }
        catch (err) {
            ctx.logger.warn('Error while emitting shutdown event.', {}, err instanceof Error ? err : undefined);
        }
        // ── Clean up registered listeners ────────────────────────────────────
        for (const cleanup of this._cleanupFns) {
            try {
                cleanup();
            }
            catch { /* intentionally swallow */ }
        }
        this._cleanupFns = [];
        ctx.logger.info('Runtime stopped.', { reason });
        // ── Tear down context ─────────────────────────────────────────────────
        this._context = null;
        this._state = 'idle';
    }
    // ── Private builders ─────────────────────────────────────────────────────
    _buildRuntimeConfig() {
        try {
            return createConfig({
                schema: runtimeConfigSchema,
                raw: this.options.rawRuntimeConfig,
            });
        }
        catch (err) {
            throw new RuntimeInitError('Invalid runtime configuration.', err);
        }
    }
    _buildEnvConfig() {
        return createConfig({
            schema: environmentConfigSchema,
            raw: this.options.rawEnvConfig ?? {},
            strict: false, // all fields have defaults; no required fields
        });
    }
    _buildSpeechConfig() {
        try {
            return createConfig({
                schema: speechConfigSchema,
                raw: this.options.rawSpeechConfig,
            });
        }
        catch (err) {
            throw new RuntimeInitError('Invalid speech configuration.', err);
        }
    }
    _buildLogger(env) {
        return createLogger({
            level: env.debugMode ? 'debug' : 'info',
            ...this.options.loggerOptions,
        });
    }
    _buildEventBus(logger) {
        return new EventBus({
            onListenerError: ({ eventType, error }) => {
                logger.error('EventBus listener error', { eventType }, error instanceof Error ? error : undefined);
            },
        });
    }
}
