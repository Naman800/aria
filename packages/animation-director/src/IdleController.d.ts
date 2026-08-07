import { AnimationScheduler } from './AnimationScheduler';
export declare class IdleController {
    private scheduler;
    private isRunning;
    private lastBlink;
    private lastWeightShift;
    constructor(scheduler: AnimationScheduler);
    start(): void;
    stop(): void;
    tick(now: number): void;
}
