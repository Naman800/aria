import type { PerformanceContext, HighLevelIntent } from '@aria/contracts';
import type { PerformanceEvaluator } from './GreetingEvaluator.js';
export declare class ReactionEvaluator implements PerformanceEvaluator {
    readonly name = "ReactionEvaluator";
    readonly priority = 90;
    matches(context: PerformanceContext): boolean;
    evaluate(context: PerformanceContext, timestamp?: number): HighLevelIntent;
}
