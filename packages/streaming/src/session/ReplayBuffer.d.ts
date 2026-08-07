import { StreamEvent } from '@aria/contracts';
export declare class ReplayBuffer {
    private readonly buffer;
    private readonly capacity;
    constructor(capacity?: number);
    push(event: StreamEvent): void;
    getEvents(): readonly StreamEvent[];
    clear(): void;
}
