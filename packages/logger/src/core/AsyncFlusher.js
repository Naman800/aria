export class AsyncFlusher {
    buffer;
    transports;
    intervalId = null;
    isFlushing = false;
    intervalMs;
    constructor(buffer, transports, intervalMs = 100) {
        this.buffer = buffer;
        this.transports = transports;
        this.intervalMs = intervalMs;
    }
    start() {
        if (this.intervalId)
            return;
        this.intervalId = setInterval(() => this.flush(), this.intervalMs);
        // Unref the timer so it doesn't keep the Node.js process alive if it's the only thing left
        if (this.intervalId.unref) {
            this.intervalId.unref();
        }
    }
    stop() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
        // Perform one final synchronous flush if possible, or trigger async
        this.flush();
    }
    async flush() {
        if (this.isFlushing || this.buffer.size === 0)
            return;
        this.isFlushing = true;
        const entries = this.buffer.drain();
        try {
            await Promise.allSettled(this.transports.map(transport => transport.write(entries)));
        }
        catch (err) {
            // Emergency fallback if a transport throws synchronously
            console.error('[AsyncFlusher] Failed to write logs:', err);
        }
        finally {
            this.isFlushing = false;
        }
    }
}
