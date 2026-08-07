export class CircuitBreaker {
    threshold;
    cooldownMs;
    failureCount = 0;
    state = 'closed';
    cooldownUntil = 0;
    constructor(threshold = 3, cooldownMs = 30000) {
        this.threshold = threshold;
        this.cooldownMs = cooldownMs;
    }
    getState(timestamp = Date.now()) {
        this.updateState(timestamp);
        return this.state;
    }
    getStatus(timestamp = Date.now()) {
        this.updateState(timestamp);
        return Object.freeze({
            state: this.state,
            failureCount: this.failureCount,
            cooldownUntil: this.cooldownUntil,
        });
    }
    recordSuccess() {
        this.failureCount = 0;
        this.state = 'closed';
        this.cooldownUntil = 0;
    }
    recordFailure(timestamp = Date.now()) {
        this.failureCount++;
        if (this.failureCount >= this.threshold) {
            this.state = 'open';
            this.cooldownUntil = timestamp + this.cooldownMs;
        }
    }
    updateState(timestamp = Date.now()) {
        if (this.state === 'open' && timestamp >= this.cooldownUntil) {
            this.state = 'half_open';
        }
    }
}
