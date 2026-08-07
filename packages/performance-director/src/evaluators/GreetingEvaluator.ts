import type { PerformanceContext, HighLevelIntent } from '@aria/contracts';
import { CONSTRAINTS } from '../constraints.js';

export interface PerformanceEvaluator {
  readonly name: string;
  readonly priority: number;
  matches(context: PerformanceContext): boolean;
  evaluate(context: PerformanceContext, timestamp?: number): HighLevelIntent;
}

export class GreetingEvaluator implements PerformanceEvaluator {
  public readonly name = 'GreetingEvaluator';
  public readonly priority = 60;

  public matches(context: PerformanceContext): boolean {
    // Matches if a viewer chats and we have not greeted too many times recently
    return (
      context.activeViewer !== undefined &&
      CONSTRAINTS.PREVENT_REPETITIVE_INTENT('Greeting', 3)(context)
    );
  }

  public evaluate(context: PerformanceContext, timestamp = Date.now()): HighLevelIntent {
    return {
      intentType: 'Greeting',
      intensity: context.characterState.emotion.currentIntensity,
      targetViewerId: context.activeViewer?.viewerId,
      reason: 'Welcoming viewer to the stream chat.',
      confidence: 0.9,
      sourceEvaluator: this.name,
      generatedAt: timestamp,
      duration: 2500, // 2.5s expected acting lifetime
      interruptible: true,
    };
  }
}
