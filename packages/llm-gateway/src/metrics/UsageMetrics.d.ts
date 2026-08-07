import type { UsageStatistics } from '@aria/contracts';
/**
 * Metric hooks for future cost and token auditing.
 * Implements extension hook requirement.
 */
export interface UsageMetrics {
    readonly provider: string;
    readonly model: string;
    readonly usage: UsageStatistics;
    readonly latencyMs: number;
    readonly timestamp: number;
}
export declare class UsageMetricsTracker {
    private readonly history;
    recordMetric(metric: UsageMetrics): void;
    getHistory(): readonly UsageMetrics[];
    getTotalCostPlaceholder(): number;
}
