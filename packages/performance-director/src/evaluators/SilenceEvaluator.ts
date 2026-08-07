import type { PerformanceContext, HighLevelIntent } from '@aria/contracts';
import { CONSTRAINTS } from '../constraints.js';
import type { PerformanceEvaluator } from './GreetingEvaluator.js';

export class SilenceEvaluator implements PerformanceEvaluator {
  public readonly name = 'SilenceEvaluator';
  public readonly priority = 50;

  public matches(context: PerformanceContext): boolean {
    // Matches if we have been silent for more than 10 seconds (10000ms)
    return context.idleDurationMs > 10000 && CONSTRAINTS.PREVENT_REPETITIVE_INTENT('Silence Breaker', 2)(context);
  }

  public evaluate(context: PerformanceContext, timestamp = Date.now()): HighLevelIntent {
    return {
      intentType: 'Silence Breaker',
      intensity: context.characterState.emotion.currentIntensity,
      reason: 'Breaking dead air to maintain stream pacing and momentum.',
      confidence: 0.8,
      sourceEvaluator: this.name,
      generatedAt: timestamp,
      duration: 4000, // 4s expected duration
      interruptible: true,
    };
  }
}
