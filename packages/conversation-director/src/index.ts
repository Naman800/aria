export { ConversationDirector, type ConversationDirectorOptions } from './ConversationDirector.js';
export { GreetingPlanBuilder, type PlanBuilder } from './builders/GreetingPlanBuilder.js';
export { TeasingPlanBuilder } from './builders/TeasingPlanBuilder.js';
export { SilencePlanBuilder } from './builders/SilencePlanBuilder.js';
export { FarewellPlanBuilder } from './builders/FarewellPlanBuilder.js';
export { ConversationPlanBuilder } from './builders/ConversationPlanBuilder.js';

// Re-export contract types from @aria/contracts for easy consumer access
export type {
  TopicStatus,
  Topic,
  CallbackType,
  ConversationCallback,
  ConversationPhase,
  ConversationState,
  PacingType,
  LanguageStyleType,
  ConversationalTone,
  InterruptPolicy,
  ConversationOutcome,
  ConversationPlan,
  ConversationDecision,
  ConversationDirectorContext,
} from '@aria/contracts';
