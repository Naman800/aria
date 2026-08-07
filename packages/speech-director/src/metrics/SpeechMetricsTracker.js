export class SpeechMetricsTracker {
    providerId;
    totalSynthesisCount = 0;
    totalSynthesisLatencyMs = 0;
    cacheHits = 0;
    cacheMisses = 0;
    providerFailures = 0;
    totalGeneratedDurationMs = 0;
    constructor(providerId) {
        this.providerId = providerId;
    }
    recordSynthesis(latencyMs, durationMs) {
        this.totalSynthesisCount++;
        this.totalSynthesisLatencyMs += latencyMs;
        this.totalGeneratedDurationMs += durationMs;
    }
    recordCacheHit() {
        this.cacheHits++;
    }
    recordCacheMiss() {
        this.cacheMisses++;
    }
    recordFailure() {
        this.providerFailures++;
    }
    getMetrics(queueMetrics) {
        const averageSynthesisLatencyMs = this.totalSynthesisCount > 0
            ? this.totalSynthesisLatencyMs / this.totalSynthesisCount
            : 0;
        return Object.freeze({
            providerId: this.providerId,
            averageSynthesisLatencyMs,
            queueLength: queueMetrics.currentLength,
            cacheHits: this.cacheHits,
            cacheMisses: this.cacheMisses,
            providerFailures: this.providerFailures,
            totalGeneratedDurationMs: this.totalGeneratedDurationMs,
        });
    }
}
