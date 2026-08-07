import type { PerformanceContext, HighLevelIntent } from '@aria/contracts';
import type { PerformanceEvaluator } from './GreetingEvaluator.js';

export class ConversationEvaluator implements PerformanceEvaluator {
  public readonly name = 'ConversationEvaluator';
  public readonly priority = 10; // Lowest priority catch-all

  public matches(_context: PerformanceContext): boolean {
    return true; // Always matches
  }

  public evaluate(context: PerformanceContext, timestamp = Date.now()): HighLevelIntent {
    return {
      intentType: 'Conversation',
      intensity: context.characterState.emotion.currentIntensity,
      targetViewerId: context.activeViewer?.viewerId,
      reason: 'General stream conversation fallback.',
      confidence: 0.5,
      sourceEvaluator: this.name,
      generatedAt: timestamp,
      duration: 5000, // 5s standard conversation acting window
      interruptible: true,
    };
  }
}
