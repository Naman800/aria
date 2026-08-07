/**
 * Runtime contract types.
 *
 * Implements: 06_Runtime/Runtime_Architecture.md §4 (Runtime Lifecycle)
 *
 * All types in this file are pure interfaces — zero runtime logic.
 */
// ---------------------------------------------------------------------------
// Error types
// ---------------------------------------------------------------------------
/** Thrown when the Runtime fails to initialise. */
export class RuntimeInitError extends Error {
    cause;
    constructor(message, cause) {
        super(message);
        this.cause = cause;
        this.name = 'RuntimeInitError';
    }
}
