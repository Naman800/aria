export interface CircuitStatus {
    readonly state: 'closed' | 'open' | 'half_open';
    readonly failureCount: number;
    readonly cooldownUntil: number;
}
export declare class CircuitBreaker {
    private readonly threshold;
    private readonly cooldownMs;
    private failureCount;
    private state;
    private cooldownUntil;
    constructor(threshold?: number, cooldownMs?: number);
    getState(timestamp?: number): 'closed' | 'open' | 'half_open';
    getStatus(timestamp?: number): CircuitStatus;
    recordSuccess(): void;
    recordFailure(timestamp?: number): void;
    private updateState;
}
