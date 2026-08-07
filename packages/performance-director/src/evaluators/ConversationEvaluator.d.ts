import type { PerformanceContext, HighLevelIntent } from '@aria/contracts';
import type { PerformanceEvaluator } from './GreetingEvaluator.js';
export declare class ConversationEvaluator implements PerformanceEvaluator {
    readonly name = "ConversationEvaluator";
    readonly priority = 10;
    matches(_context: PerformanceContext): boolean;
    evaluate(context: PerformanceContext, timestamp?: number): HighLevelIntent;
}
