/**
 * SpeechMetricsTracker.ts — Diagnostic Metrics Tracker
 *
 * Collects and reports on Speech Director performance and cache usage.
 */
import type { SpeechMetrics, QueueMetrics } from '@aria/contracts';
export declare class SpeechMetricsTracker {
    private readonly providerId;
    private totalSynthesisCount;
    private totalSynthesisLatencyMs;
    private cacheHits;
    private cacheMisses;
    private providerFailures;
    private totalGeneratedDurationMs;
    constructor(providerId: string);
    recordSynthesis(latencyMs: number, durationMs: number): void;
    recordCacheHit(): void;
    recordCacheMiss(): void;
    recordFailure(): void;
    getMetrics(queueMetrics: QueueMetrics): SpeechMetrics;
}
