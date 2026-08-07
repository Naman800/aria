import type { PerformanceContext, HighLevelIntent } from '@aria/contracts';
import type { PerformanceEvaluator } from './GreetingEvaluator.js';
export declare class TeasingEvaluator implements PerformanceEvaluator {
    readonly name = "TeasingEvaluator";
    readonly priority = 70;
    matches(context: PerformanceContext): boolean;
    evaluate(context: PerformanceContext, timestamp?: number): HighLevelIntent;
}
