import { describe, it, expect } from 'vitest';
import { CircuitBreaker } from '../health/CircuitBreaker.js';
describe('CircuitBreaker — Health Monitoring', () => {
    it('defaults to closed state', () => {
        const cb = new CircuitBreaker();
        expect(cb.getState()).toBe('closed');
        expect(cb.getStatus().failureCount).toBe(0);
    });
    it('trips open state after consecutive failures threshold reached', () => {
        const cb = new CircuitBreaker(3, 1000);
        const t0 = 10000;
        cb.recordFailure(t0);
        expect(cb.getState()).toBe('closed');
        cb.recordFailure(t0);
        cb.recordFailure(t0);
        const status = cb.getStatus(t0);
        expect(status.state).toBe('open');
        expect(status.cooldownUntil).toBe(11000); // t0 + cooldown
        expect(cb.getState(t0)).toBe('open');
    });
    it('updates to half_open state after cooldown expiration', () => {
        const cb = new CircuitBreaker(3, 1000);
        const t0 = 10000;
        cb.recordFailure(t0);
        cb.recordFailure(t0);
        cb.recordFailure(t0);
        // Assert open state before expiration
        expect(cb.getStatus(10500).state).toBe('open');
        // Assert half_open state after cooldown expiration
        expect(cb.getStatus(11500).state).toBe('half_open');
    });
    it('resets to closed state on success record during half_open trial', () => {
        const cb = new CircuitBreaker(3, 1000);
        const t0 = 10000;
        cb.recordFailure(t0);
        cb.recordFailure(t0);
        cb.recordFailure(t0);
        // Progress to half_open
        cb.getStatus(11500);
        // Record success
        cb.recordSuccess();
        expect(cb.getState(11500)).toBe('closed');
        expect(cb.getStatus().failureCount).toBe(0);
    });
});
