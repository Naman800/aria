export { PerformanceDirector, type PerformanceDirectorOptions } from './PerformanceDirector.js';
export { CONSTRAINTS, type IntentConstraint } from './constraints.js';
export { GreetingEvaluator, type PerformanceEvaluator } from './evaluators/GreetingEvaluator.js';
export { ReactionEvaluator } from './evaluators/ReactionEvaluator.js';
export { TeasingEvaluator } from './evaluators/TeasingEvaluator.js';
export { SilenceEvaluator } from './evaluators/SilenceEvaluator.js';
export { FarewellEvaluator } from './evaluators/FarewellEvaluator.js';
export { ConversationEvaluator } from './evaluators/ConversationEvaluator.js';

// Re-export contract types from @aria/contracts for easy consumer access
export type {
  HighLevelIntentType,
  HighLevelIntent,
  PerformanceDecision,
  IntentHistoryEntry,
  PerformanceContext,
} from '@aria/contracts';
