import type { PerformanceContext } from '@aria/contracts';
export type IntentConstraint = (context: PerformanceContext) => boolean;
/**
 * Reusable and composable Intent Constraints.
 * Implements: Sprint 4 Architectural Decision #9 (Introduce Intent Constraints).
 */
export declare const CONSTRAINTS: {
    CANNOT_TEASE_NEW_VIEWER: (context: PerformanceContext) => boolean;
    CANNOT_CELEBRATE_WITHOUT_EVENT: (context: PerformanceContext) => boolean;
    CANNOT_FAREWELL_ACTIVE: (context: PerformanceContext) => boolean;
    CANNOT_JOKE_DURING_SERIOUS: (context: PerformanceContext) => boolean;
    PREVENT_REPETITIVE_INTENT: (intentType: string, limit: number) => IntentConstraint;
};
