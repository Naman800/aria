import { type CircuitStatus } from './CircuitBreaker.js';
export interface ProviderHealthSummary {
    readonly providerName: string;
    readonly status: 'healthy' | 'cooldown' | 'dead';
    readonly circuit: CircuitStatus;
    readonly averageLatencyMs: number;
    readonly healthScore: number;
}
export declare class ProviderHealthManager {
    readonly providerName: string;
    private readonly circuitBreaker;
    private readonly latencyTracker;
    private isProviderLive;
    constructor(providerName: string);
    recordSuccess(latencyMs: number): void;
    recordFailure(timestamp?: number): void;
    setAvailability(isLive: boolean): void;
    getSummary(timestamp?: number): ProviderHealthSummary;
    healthCheck(): 'healthy' | 'degraded' | 'unhealthy';
}
