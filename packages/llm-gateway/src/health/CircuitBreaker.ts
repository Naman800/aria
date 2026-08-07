export interface CircuitStatus {
  readonly state: 'closed' | 'open' | 'half_open';
  readonly failureCount: number;
  readonly cooldownUntil: number;
}

export class CircuitBreaker {
  private failureCount = 0;
  private state: 'closed' | 'open' | 'half_open' = 'closed';
  private cooldownUntil = 0;

  constructor(
    private readonly threshold = 3,
    private readonly cooldownMs = 30000, // 30s cooldown
  ) {}

  public getState(timestamp = Date.now()): 'closed' | 'open' | 'half_open' {
    this.updateState(timestamp);
    return this.state;
  }

  public getStatus(timestamp = Date.now()): CircuitStatus {
    this.updateState(timestamp);
    return Object.freeze({
      state: this.state,
      failureCount: this.failureCount,
      cooldownUntil: this.cooldownUntil,
    });
  }

  public recordSuccess(): void {
    this.failureCount = 0;
    this.state = 'closed';
    this.cooldownUntil = 0;
  }

  public recordFailure(timestamp = Date.now()): void {
    this.failureCount++;
    if (this.failureCount >= this.threshold) {
      this.state = 'open';
      this.cooldownUntil = timestamp + this.cooldownMs;
    }
  }

  private updateState(timestamp = Date.now()): void {
    if (this.state === 'open' && timestamp >= this.cooldownUntil) {
      this.state = 'half_open';
    }
  }
}
