import type { PerformanceContext, HighLevelIntent } from '@aria/contracts';
export interface PerformanceEvaluator {
    readonly name: string;
    readonly priority: number;
    matches(context: PerformanceContext): boolean;
    evaluate(context: PerformanceContext, timestamp?: number): HighLevelIntent;
}
export declare class GreetingEvaluator implements PerformanceEvaluator {
    readonly name = "GreetingEvaluator";
    readonly priority = 60;
    matches(context: PerformanceContext): boolean;
    evaluate(context: PerformanceContext, timestamp?: number): HighLevelIntent;
}
