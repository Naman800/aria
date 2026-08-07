/**
 * @aria/contracts — Speech Director Types
 *
 * Shared type definitions for the Speech Director package.
 * These types define the data structures used across voice routing,
 * provider abstraction, emotional mapping, and queue prioritization.
 *
 * Implements: Sprint 12 — Speech Director Specification
 */
// ─── Speech Priority ────────────────────────────────────────────────────────
/**
 * Priority levels governing the Speech Queue.
 * Higher priority items will interrupt or jump ahead of lower priority items.
 */
export var SpeechPriority;
(function (SpeechPriority) {
    /** Top priority, interrupts all ongoing speech (e.g., critical error, emergency alert) */
    SpeechPriority[SpeechPriority["SYSTEM"] = 0] = "SYSTEM";
    /** High priority, interrupts moderator/conversation (e.g., creator overrides) */
    SpeechPriority[SpeechPriority["CREATOR"] = 1] = "CREATOR";
    /** Medium priority, interrupts conversation (e.g., moderation alerts) */
    SpeechPriority[SpeechPriority["MODERATOR"] = 2] = "MODERATOR";
    /** Standard priority, normal chat flow, queues sequentially */
    SpeechPriority[SpeechPriority["CONVERSATION"] = 3] = "CONVERSATION";
    /** Lowest priority, plays only when nothing else is queued (e.g., ambient remarks) */
    SpeechPriority[SpeechPriority["BACKGROUND"] = 4] = "BACKGROUND";
})(SpeechPriority || (SpeechPriority = {}));
