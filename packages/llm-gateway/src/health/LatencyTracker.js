export class LatencyTracker {
    latencies = [];
    maxSamples = 20;
    recordLatency(ms) {
        this.latencies.push(ms);
        if (this.latencies.length > this.maxSamples) {
            this.latencies.shift();
        }
    }
    getAverageLatency() {
        if (this.latencies.length === 0)
            return 0;
        const sum = this.latencies.reduce((acc, val) => acc + val, 0);
        return sum / this.latencies.length;
    }
    clear() {
        this.latencies = [];
    }
}
