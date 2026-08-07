import type { PerformanceContext, HighLevelIntent } from '@aria/contracts';
import type { PerformanceEvaluator } from './GreetingEvaluator.js';
export declare class FarewellEvaluator implements PerformanceEvaluator {
    readonly name = "FarewellEvaluator";
    readonly priority = 100;
    matches(context: PerformanceContext): boolean;
    evaluate(context: PerformanceContext, timestamp?: number): HighLevelIntent;
}
