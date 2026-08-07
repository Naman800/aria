import type { PerformanceContext, HighLevelIntent } from '@aria/contracts';
import { CONSTRAINTS } from '../constraints.js';
import type { PerformanceEvaluator } from './GreetingEvaluator.js';

export class ReactionEvaluator implements PerformanceEvaluator {
  public readonly name = 'ReactionEvaluator';
  public readonly priority = 90;

  public matches(context: PerformanceContext): boolean {
    // Matches on immediate physical/emotional spikes (arousal > 0.4)
    const arousal = context.characterState.emotion.arousal;
    return arousal > 0.4 && CONSTRAINTS.PREVENT_REPETITIVE_INTENT('Reaction', 2)(context);
  }

  public evaluate(context: PerformanceContext, timestamp = Date.now()): HighLevelIntent {
    return {
      intentType: 'Reaction',
      intensity: context.characterState.emotion.currentIntensity,
      targetViewerId: context.activeViewer?.viewerId,
      reason: 'Immediate emotional or physical reaction to stimulus.',
      confidence: 0.95,
      sourceEvaluator: this.name,
      generatedAt: timestamp,
      duration: 1500, // short acting window (1.5 seconds)
      interruptible: false, // reaction should not be cut off immediately
    };
  }
}
