import type { PerformanceContext } from '@aria/contracts';

export type IntentConstraint = (context: PerformanceContext) => boolean;

/**
 * Reusable and composable Intent Constraints.
 * Implements: Sprint 4 Architectural Decision #9 (Introduce Intent Constraints).
 */
export const CONSTRAINTS = {
  CANNOT_TEASE_NEW_VIEWER: (context: PerformanceContext): boolean => {
    return context.activeViewer?.tier !== 'new';
  },

  CANNOT_CELEBRATE_WITHOUT_EVENT: (context: PerformanceContext): boolean => {
    // Only celebrate if high arousal or superchat activity exists
    const arousal = context.characterState.emotion.arousal;
    return arousal > 0.4;
  },

  CANNOT_FAREWELL_ACTIVE: (context: PerformanceContext): boolean => {
    // Ensure we are in a serious or concluding stream topic/format
    const format = context.characterState.streamContext.format;
    return format === 'serious' || context.characterState.streamContext.durationMs > 10000;
  },

  CANNOT_JOKE_DURING_SERIOUS: (context: PerformanceContext): boolean => {
    return context.characterState.streamContext.format !== 'serious';
  },

  PREVENT_REPETITIVE_INTENT: (intentType: string, limit: number): IntentConstraint => {
    return (context: PerformanceContext): boolean => {
      const matches = context.recentHistory.filter(h => h.intentType === intentType);
      return matches.length < limit; // Reject if repeated too many times in history
    };
  }
};
