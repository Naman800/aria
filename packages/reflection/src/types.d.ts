/**
 * @aria/reflection — Internal Types
 *
 * Package-local types that are not exposed through @aria/contracts.
 * These complement the contract types with implementation-specific structures.
 *
 * Implements: Sprint 11 — Reflection Engine Specification
 */
/**
 * Internal status of a reflection session.
 */
export type SessionStatus = 'idle' | 'analyzing' | 'detecting' | 'extracting' | 'proposing' | 'approving' | 'complete' | 'error';
/**
 * Internal session metadata tracked during execution.
 */
export interface SessionMetadata {
    readonly sessionId: string;
    readonly startedAt: number;
    completedAt?: number;
    status: SessionStatus;
}
