import type { ConversationDirectorContext, ConversationPlan } from '@aria/contracts';
import type { PlanBuilder } from './GreetingPlanBuilder.js';
export declare class ConversationPlanBuilder implements PlanBuilder {
    readonly intentType = "Conversation";
    build(context: ConversationDirectorContext): ConversationPlan;
}
