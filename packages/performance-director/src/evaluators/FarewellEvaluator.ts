import type { PerformanceContext, HighLevelIntent } from '@aria/contracts';
import { CONSTRAINTS } from '../constraints.js';
import type { PerformanceEvaluator } from './GreetingEvaluator.js';

export class FarewellEvaluator implements PerformanceEvaluator {
  public readonly name = 'FarewellEvaluator';
  public readonly priority = 100;

  public matches(context: PerformanceContext): boolean {
    // Matches if stream context format is serious or duration indicates wrapping up
    return (
      context.characterState.streamContext.format === 'serious' &&
      CONSTRAINTS.CANNOT_FAREWELL_ACTIVE(context) &&
      CONSTRAINTS.PREVENT_REPETITIVE_INTENT('Farewell', 1)(context)
    );
  }

  public evaluate(context: PerformanceContext, timestamp = Date.now()): HighLevelIntent {
    return {
      intentType: 'Farewell',
      intensity: 'LOW',
      reason: 'Concluding the stream and saying goodbye to the community.',
      confidence: 0.98,
      sourceEvaluator: this.name,
      generatedAt: timestamp,
      duration: 8000, // 8s acting duration
      interruptible: false,
    };
  }
}
