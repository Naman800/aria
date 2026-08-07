import type { ConversationDirectorContext, ConversationDecision } from '@aria/contracts';
import { type PlanBuilder } from './builders/GreetingPlanBuilder.js';
export interface ConversationDirectorOptions {
    /** Optional list of custom plan builders to inject. If omitted, default builders are registered. */
    builders?: PlanBuilder[];
}
/**
 * ConversationDirector — Pure decision engine translating high-level intents
 * into abstract conversation plan instructions (ConversationPlan blueprints).
 *
 * Design constraints:
 *   1. Zero Event Bus/I/O side-effects.
 *   2. Plan builders are pure data generators.
 *   3. Exposes deeply frozen, immutable outputs.
 *   4. Completely independent of LLM or prompt construction details.
 */
export declare class ConversationDirector {
    private readonly builders;
    constructor(options?: ConversationDirectorOptions);
    /**
     * Deterministically decides the next ConversationDecision plan.
     * Resolves in under 1ms.
     *
     * @param context - The active conversation stage and state container context.
     * @param timestamp - Optional clock override. Defaults to Date.now().
     */
    generateDecision(context: ConversationDirectorContext, timestamp?: number): Readonly<ConversationDecision>;
    /**
     * Exposes map of active builders.
     */
    getBuildersMap(): Map<string, PlanBuilder>;
}
export type { PlanBuilder };
