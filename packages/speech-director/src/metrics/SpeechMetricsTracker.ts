/**
 * SpeechMetricsTracker.ts — Diagnostic Metrics Tracker
 *
 * Collects and reports on Speech Director performance and cache usage.
 */
import type { SpeechMetrics, QueueMetrics } from '@aria/contracts';

export class SpeechMetricsTracker {
  private readonly providerId: string;
  
  private totalSynthesisCount = 0;
  private totalSynthesisLatencyMs = 0;
  
  private cacheHits = 0;
  private cacheMisses = 0;
  private providerFailures = 0;
  private totalGeneratedDurationMs = 0;

  constructor(providerId: string) {
    this.providerId = providerId;
  }

  public recordSynthesis(latencyMs: number, durationMs: number): void {
    this.totalSynthesisCount++;
    this.totalSynthesisLatencyMs += latencyMs;
    this.totalGeneratedDurationMs += durationMs;
  }

  public recordCacheHit(): void {
    this.cacheHits++;
  }

  public recordCacheMiss(): void {
    this.cacheMisses++;
  }

  public recordFailure(): void {
    this.providerFailures++;
  }

  public getMetrics(queueMetrics: QueueMetrics): SpeechMetrics {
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
