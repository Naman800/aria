import type { EmotionTriggerProfile } from '@aria/contracts';
/**
 * Declarative Event Trigger Profiles.
 * Implements: Sprint 3 Architectural Decision #6 (Separate Event Trigger Profiles)
 *
 * Maps event types to their immediate Valence/Arousal adjustments and Momentum modifiers.
 */
export declare const EMOTION_TRIGGERS: Record<string, EmotionTriggerProfile>;
