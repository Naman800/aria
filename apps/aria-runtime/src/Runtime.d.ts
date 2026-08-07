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
import { IRuntime, RuntimeContext, RuntimeState, RuntimeOptions } from './contracts';
export declare class Runtime implements IRuntime {
    private readonly options;
    private _state;
    private _context;
    private _cleanupFns;
    constructor(options: RuntimeOptions);
    get state(): RuntimeState;
    getContext(): RuntimeContext;
    start(): Promise<void>;
    stop(reason?: string): Promise<void>;
    private _buildRuntimeConfig;
    private _buildEnvConfig;
    private _buildSpeechConfig;
    private _buildLogger;
    private _buildEventBus;
}
