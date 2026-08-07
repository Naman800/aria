import { CircuitBreaker, type CircuitStatus } from './CircuitBreaker.js';
import { LatencyTracker } from './LatencyTracker.js';

export interface ProviderHealthSummary {
  readonly providerName: string;
  readonly status: 'healthy' | 'cooldown' | 'dead';
  readonly circuit: CircuitStatus;
  readonly averageLatencyMs: number;
  readonly healthScore: number;
}

export class ProviderHealthManager {
  private readonly circuitBreaker = new CircuitBreaker();
  private readonly latencyTracker = new LatencyTracker();
  private isProviderLive = true;

  constructor(public readonly providerName: string) {}

  public recordSuccess(latencyMs: number): void {
    this.circuitBreaker.recordSuccess();
    this.latencyTracker.recordLatency(latencyMs);
    this.isProviderLive = true;
  }

  public recordFailure(timestamp = Date.now()): void {
    this.circuitBreaker.recordFailure(timestamp);
  }

  public setAvailability(isLive: boolean): void {
    this.isProviderLive = isLive;
  }

  public getSummary(timestamp = Date.now()): ProviderHealthSummary {
    const circuit = this.circuitBreaker.getStatus(timestamp);
    const avgLatency = this.latencyTracker.getAverageLatency();

    let status: 'healthy' | 'cooldown' | 'dead' = 'healthy';
    if (!this.isProviderLive) {
      status = 'dead';
    } else if (circuit.state === 'open') {
      status = 'cooldown';
    }

    // Health Score calculation
    let healthScore = 100;
    if (status === 'dead') {
      healthScore = -1000; // Unusable
    } else if (status === 'cooldown') {
      healthScore = -500; // High penalty
    } else if (circuit.state === 'half_open') {
      healthScore = 30; // Degraded trial
    }

    return Object.freeze({
      providerName: this.providerName,
      status,
      circuit,
      averageLatencyMs: avgLatency,
      healthScore,
    });
  }

  public healthCheck(): 'healthy' | 'degraded' | 'unhealthy' {
    const circuit = this.circuitBreaker.getStatus();
    if (!this.isProviderLive) return 'unhealthy';
    if (circuit.state === 'open') return 'unhealthy';
    if (circuit.state === 'half_open') return 'degraded';
    return 'healthy';
  }
}
