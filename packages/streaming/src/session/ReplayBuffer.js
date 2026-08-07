export class ReplayBuffer {
    buffer = [];
    capacity;
    constructor(capacity = 1000) {
        this.capacity = capacity;
    }
    push(event) {
        this.buffer.push(event);
        if (this.buffer.length > this.capacity) {
            this.buffer.shift();
        }
    }
    getEvents() {
        return this.buffer;
    }
    clear() {
        this.buffer.length = 0;
    }
}
