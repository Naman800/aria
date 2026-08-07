import type { PerformanceContext, PerformanceDecision } from '@aria/contracts';
import { type PerformanceEvaluator } from './evaluators/GreetingEvaluator.js';
export interface PerformanceDirectorOptions {
    /** Optional custom list of evaluators to inject. If omitted, defaults are loaded. */
    evaluators?: PerformanceEvaluator[];
}
/**
 * PerformanceDirector — Pure decision engine determining Aria's next high-level performance act.
 *
 * Design constraints:
 *   1. Zero Event Bus/I/O side-effects.
 *   2. Evaluators are sorted ONCE during initialization to avoid hot-path CPU overhead.
 *   3. Returns an immutable, frozen PerformanceDecision structure.
 *   4. Fully deterministic (accepts timestamp overrides).
 */
export declare class PerformanceDirector {
    private readonly orderedEvaluators;
    constructor(options?: PerformanceDirectorOptions);
    /**
     * Deterministically processes the context and decides the winning performance intent.
     * Calculates evaluation time internally using performance.now().
     *
     * @param context - The active character/viewer/history context.
     * @param timestamp - Optional clock override. Defaults to Date.now().
     */
    decideIntent(context: PerformanceContext, timestamp?: number): Readonly<PerformanceDecision>;
    /**
     * Exposes the ordered list of active evaluators.
     */
    getEvaluators(): readonly PerformanceEvaluator[];
}
