import type { PerformanceContext, HighLevelIntent } from '@aria/contracts';
import type { PerformanceEvaluator } from './GreetingEvaluator.js';
export declare class SilenceEvaluator implements PerformanceEvaluator {
    readonly name = "SilenceEvaluator";
    readonly priority = 50;
    matches(context: PerformanceContext): boolean;
    evaluate(context: PerformanceContext, timestamp?: number): HighLevelIntent;
}
