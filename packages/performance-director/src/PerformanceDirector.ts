import type { PerformanceContext, PerformanceDecision, HighLevelIntent } from '@aria/contracts';
import { GreetingEvaluator, type PerformanceEvaluator } from './evaluators/GreetingEvaluator.js';
import { ReactionEvaluator } from './evaluators/ReactionEvaluator.js';
import { TeasingEvaluator } from './evaluators/TeasingEvaluator.js';
import { SilenceEvaluator } from './evaluators/SilenceEvaluator.js';
import { FarewellEvaluator } from './evaluators/FarewellEvaluator.js';
import { ConversationEvaluator } from './evaluators/ConversationEvaluator.js';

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
export class PerformanceDirector {
  private readonly orderedEvaluators: readonly PerformanceEvaluator[];

  constructor(options: PerformanceDirectorOptions = {}) {
    const list = options.evaluators ?? [
      new FarewellEvaluator(),
      new ReactionEvaluator(),
      new TeasingEvaluator(),
      new GreetingEvaluator(),
      new SilenceEvaluator(),
      new ConversationEvaluator(), // Catch-all fallback
    ];

    // Sort ONCE during construction (Priority descending: highest priority checked first)
    this.orderedEvaluators = Object.freeze(
      list.slice().sort((a, b) => b.priority - a.priority),
    );
  }

  /**
   * Deterministically processes the context and decides the winning performance intent.
   * Calculates evaluation time internally using performance.now().
   *
   * @param context - The active character/viewer/history context.
   * @param timestamp - Optional clock override. Defaults to Date.now().
   */
  public decideIntent(context: PerformanceContext, timestamp = Date.now()): Readonly<PerformanceDecision> {
    const startTime = performance.now();
    const evaluatedLogs: Array<{ name: string; matched: boolean }> = [];

    let winner: PerformanceEvaluator | undefined;
    let intent: HighLevelIntent | undefined;

    for (const evaluator of this.orderedEvaluators) {
      const isMatch = evaluator.matches(context);
      evaluatedLogs.push({ name: evaluator.name, matched: isMatch });

      if (isMatch && !winner) {
        winner = evaluator;
        // Evaluate passing the current timestamp to freeze generatedAt
        intent = evaluator.evaluate(context, timestamp);
      }
    }

    // Ultimate fallback safety block (guaranteed by ConversationEvaluator, but here for absolute safety)
    if (!winner || !intent) {
      winner = this.orderedEvaluators[this.orderedEvaluators.length - 1];
      intent = winner.evaluate(context, timestamp);
    }

    const duration = performance.now() - startTime;

    return Object.freeze({
      intent: Object.freeze(intent),
      winningEvaluator: winner.name,
      evaluatedEvaluators: Object.freeze(evaluatedLogs),
      evaluationDuration: duration,
      confidence: intent.confidence,
    });
  }

  /**
   * Exposes the ordered list of active evaluators.
   */
  public getEvaluators(): readonly PerformanceEvaluator[] {
    return this.orderedEvaluators;
  }
}
