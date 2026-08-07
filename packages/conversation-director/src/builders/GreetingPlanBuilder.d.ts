import type { ConversationDirectorContext, ConversationPlan } from '@aria/contracts';
export interface PlanBuilder {
    readonly intentType: string;
    build(context: ConversationDirectorContext): ConversationPlan;
}
export declare class GreetingPlanBuilder implements PlanBuilder {
    readonly intentType = "Greeting";
    build(context: ConversationDirectorContext): ConversationPlan;
}
