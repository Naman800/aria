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

export class UsageMetricsTracker {
  private readonly history: UsageMetrics[] = [];

  public recordMetric(metric: UsageMetrics): void {
    this.history.push(Object.freeze({
      ...metric,
      usage: Object.freeze({ ...metric.usage }),
    }));
  }

  public getHistory(): readonly UsageMetrics[] {
    return Object.freeze(this.history.slice());
  }

  public getTotalCostPlaceholder(): number {
    // Stub extension point for billing calculations
    return this.history.length * 0.0001;
  }
}
