import { CircuitBreaker } from './CircuitBreaker.js';
import { LatencyTracker } from './LatencyTracker.js';
export class ProviderHealthManager {
    providerName;
    circuitBreaker = new CircuitBreaker();
    latencyTracker = new LatencyTracker();
    isProviderLive = true;
    constructor(providerName) {
        this.providerName = providerName;
    }
    recordSuccess(latencyMs) {
        this.circuitBreaker.recordSuccess();
        this.latencyTracker.recordLatency(latencyMs);
        this.isProviderLive = true;
    }
    recordFailure(timestamp = Date.now()) {
        this.circuitBreaker.recordFailure(timestamp);
    }
    setAvailability(isLive) {
        this.isProviderLive = isLive;
    }
    getSummary(timestamp = Date.now()) {
        const circuit = this.circuitBreaker.getStatus(timestamp);
        const avgLatency = this.latencyTracker.getAverageLatency();
        let status = 'healthy';
        if (!this.isProviderLive) {
            status = 'dead';
        }
        else if (circuit.state === 'open') {
            status = 'cooldown';
        }
        // Health Score calculation
        let healthScore = 100;
        if (status === 'dead') {
            healthScore = -1000; // Unusable
        }
        else if (status === 'cooldown') {
            healthScore = -500; // High penalty
        }
        else if (circuit.state === 'half_open') {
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
    healthCheck() {
        const circuit = this.circuitBreaker.getStatus();
        if (!this.isProviderLive)
            return 'unhealthy';
        if (circuit.state === 'open')
            return 'unhealthy';
        if (circuit.state === 'half_open')
            return 'degraded';
        return 'healthy';
    }
}
