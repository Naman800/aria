import { StreamEvent } from '@aria/contracts';

export class ReplayBuffer {
    private readonly buffer: StreamEvent[] = [];
    private readonly capacity: number;

    constructor(capacity: number = 1000) {
        this.capacity = capacity;
    }

    public push(event: StreamEvent): void {
        this.buffer.push(event);
        if (this.buffer.length > this.capacity) {
            this.buffer.shift();
        }
    }

    public getEvents(): readonly StreamEvent[] {
        return this.buffer;
    }

    public clear(): void {
        this.buffer.length = 0;
    }
}
