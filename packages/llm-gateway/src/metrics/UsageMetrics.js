export class UsageMetricsTracker {
    history = [];
    recordMetric(metric) {
        this.history.push(Object.freeze({
            ...metric,
            usage: Object.freeze({ ...metric.usage }),
        }));
    }
    getHistory() {
        return Object.freeze(this.history.slice());
    }
    getTotalCostPlaceholder() {
        // Stub extension point for billing calculations
        return this.history.length * 0.0001;
    }
}
