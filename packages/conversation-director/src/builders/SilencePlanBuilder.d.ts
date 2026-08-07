import type { ConversationDirectorContext, ConversationPlan } from '@aria/contracts';
import type { PlanBuilder } from './GreetingPlanBuilder.js';
export declare class SilencePlanBuilder implements PlanBuilder {
    readonly intentType = "Silence Breaker";
    build(context: ConversationDirectorContext): ConversationPlan;
}
