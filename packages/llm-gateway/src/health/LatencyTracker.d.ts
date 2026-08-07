export declare class LatencyTracker {
    private latencies;
    private readonly maxSamples;
    recordLatency(ms: number): void;
    getAverageLatency(): number;
    clear(): void;
}
