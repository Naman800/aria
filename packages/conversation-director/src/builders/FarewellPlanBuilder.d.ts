import type { ConversationDirectorContext, ConversationPlan } from '@aria/contracts';
import type { PlanBuilder } from './GreetingPlanBuilder.js';
export declare class FarewellPlanBuilder implements PlanBuilder {
    readonly intentType = "Farewell";
    build(context: ConversationDirectorContext): ConversationPlan;
}
