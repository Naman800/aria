import { FrameClockState } from '@aria/contracts';
export declare class FrameClock {
    private isRunning;
    private startTime;
    private lastFrameTime;
    private currentFrameCount;
    private targetFPS;
    private _frameBudget;
    private state;
    private frameTimes;
    private frameTimeIndex;
    start(): void;
    pause(): void;
    resume(): void;
    tick(): FrameClockState;
    getState(): Readonly<FrameClockState>;
}
