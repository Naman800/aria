import type { PerformanceContext, HighLevelIntent } from '@aria/contracts';
import { CONSTRAINTS } from '../constraints.js';
import type { PerformanceEvaluator } from './GreetingEvaluator.js';

export class TeasingEvaluator implements PerformanceEvaluator {
  public readonly name = 'TeasingEvaluator';
  public readonly priority = 70;

  public matches(context: PerformanceContext): boolean {
    const hasViewer = context.activeViewer !== undefined;
    if (!hasViewer) return false;

    // Apply constraints: cannot tease brand new viewer, cannot joke during serious streams
    return (
      CONSTRAINTS.CANNOT_TEASE_NEW_VIEWER(context) &&
      CONSTRAINTS.CANNOT_JOKE_DURING_SERIOUS(context) &&
      CONSTRAINTS.PREVENT_REPETITIVE_INTENT('Teasing', 3)(context)
    );
  }

  public evaluate(context: PerformanceContext, timestamp = Date.now()): HighLevelIntent {
    return {
      intentType: 'Teasing',
      intensity: context.characterState.emotion.currentIntensity,
      targetViewerId: context.activeViewer?.viewerId,
      reason: 'Playfully teasing familiar recurring chatter to encourage chat banter.',
      confidence: 0.85,
      sourceEvaluator: this.name,
      generatedAt: timestamp,
      duration: 3000, // 3s acting window
      interruptible: true,
    };
  }
}
