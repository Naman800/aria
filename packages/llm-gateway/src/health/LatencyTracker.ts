export class LatencyTracker {
  private latencies: number[] = [];
  private readonly maxSamples = 20;

  public recordLatency(ms: number): void {
    this.latencies.push(ms);
    if (this.latencies.length > this.maxSamples) {
      this.latencies.shift();
    }
  }

  public getAverageLatency(): number {
    if (this.latencies.length === 0) return 0;
    const sum = this.latencies.reduce((acc, val) => acc + val, 0);
    return sum / this.latencies.length;
  }

  public clear(): void {
    this.latencies = [];
  }
}
