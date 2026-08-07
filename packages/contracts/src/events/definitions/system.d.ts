/**
 * System event payload definitions.
 *
 * System events represent lifecycle transitions of the Aria Runtime itself.
 * Implements: 06_Runtime/Runtime_Architecture.md §4 (Runtime Lifecycle)
 */
export interface RuntimeStartedPayload {
    /** ISO timestamp of the startup moment. */
    startedAt: string;
    /** Semantic version of the runtime (e.g. "1.0.0"). */
    version: string;
}
export interface RuntimeShutdownPayload {
    /** Reason for shutdown (e.g. "creator_initiated", "error"). */
    reason: string;
}
export interface RuntimeHeartbeatPayload {
    /**
     * Monotonically increasing tick counter since runtime start.
     * Used by subsystems to calculate elapsed time without Date.now() drift.
     */
    tick: number;
    /** Milliseconds since the previous heartbeat fired. */
    deltaMs: number;
}
export interface RuntimeErrorPayload {
    /** Human-readable error message. */
    message: string;
    /** The originating module name. */
    source: string;
    /** Optional serialized stack trace. */
    stack?: string;
}
