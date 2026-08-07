/**
 * A fast, fixed-size circular ring buffer for incoming logs.
 * Pre-allocates memory to avoid garbage collection pauses.
 */
export class LogBuffer {
    buffer;
    capacity;
    head = 0;
    tail = 0;
    count = 0;
    droppedCount = 0;
    constructor(capacity = 10000) {
        this.capacity = capacity;
        this.buffer = new Array(capacity);
    }
    push(entry) {
        if (this.count === this.capacity) {
            // Buffer is full. Drop oldest log to prevent OOM.
            this.head = (this.head + 1) % this.capacity;
            this.droppedCount++;
        }
        else {
            this.count++;
        }
        this.buffer[this.tail] = entry;
        this.tail = (this.tail + 1) % this.capacity;
    }
    drain() {
        if (this.count === 0)
            return [];
        const entries = [];
        while (this.count > 0) {
            entries.push(this.buffer[this.head]);
            // Nullify reference to help GC
            this.buffer[this.head] = undefined;
            this.head = (this.head + 1) % this.capacity;
            this.count--;
        }
        if (this.droppedCount > 0) {
            console.warn(`[LogBuffer] Dropped ${this.droppedCount} logs due to buffer overflow.`);
            this.droppedCount = 0;
        }
        return entries;
    }
    get size() {
        return this.count;
    }
}
