import type { ConversationDirectorContext, ConversationPlan } from '@aria/contracts';
import type { PlanBuilder } from './GreetingPlanBuilder.js';
export declare class TeasingPlanBuilder implements PlanBuilder {
    readonly intentType = "Teasing";
    build(context: ConversationDirectorContext): ConversationPlan;
}
