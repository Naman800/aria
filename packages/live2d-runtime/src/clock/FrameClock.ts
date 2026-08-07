import { FrameClockState } from '@aria/contracts';
import { createLogger } from '@aria/logger';

const logger = createLogger().child({ scope: 'FrameClock' });

export class FrameClock {
    private isRunning: boolean = false;
    private startTime: number = 0;
    private lastFrameTime: number = 0;
    private currentFrameCount: number = 0;
    private targetFPS: number = 60;
    private _frameBudget: number = 1000 / 60;

    private state: FrameClockState = {
        deltaTime: 0,
        totalRuntime: 0,
        frameNumber: 0,
        currentFPS: 0,
        averageFPS: 0,
        frameBudget: this._frameBudget
    };

    // Keep track of last N frame times for average FPS
    private frameTimes: number[] = new Array(60).fill(this._frameBudget);
    private frameTimeIndex: number = 0;

    public start(): void {
        if (this.isRunning) return;
        this.isRunning = true;
        this.startTime = performance.now();
        this.lastFrameTime = this.startTime;
        logger.info('FrameClock started');
    }

    public pause(): void {
        this.isRunning = false;
        logger.info('FrameClock paused');
    }

    public resume(): void {
        if (this.isRunning) return;
        this.isRunning = true;
        this.lastFrameTime = performance.now();
        logger.info('FrameClock resumed');
    }

    public tick(): FrameClockState {
        if (!this.isRunning) {
            this.state.deltaTime = 0;
            return this.state;
        }

        const now = performance.now();
        let dt = now - this.lastFrameTime;
        
        // Prevent massive deltas on sleep/resume
        if (dt > 1000) dt = this._frameBudget;

        this.lastFrameTime = now;
        this.currentFrameCount++;

        this.frameTimes[this.frameTimeIndex] = dt;
        this.frameTimeIndex = (this.frameTimeIndex + 1) % 60;

        let totalDt = 0;
        for (let i = 0; i < 60; i++) {
            totalDt += this.frameTimes[i];
        }
        
        const avgDt = totalDt / 60;

        this.state.deltaTime = dt;
        this.state.totalRuntime = now - this.startTime;
        this.state.frameNumber = this.currentFrameCount;
        this.state.currentFPS = dt > 0 ? 1000 / dt : 0;
        this.state.averageFPS = avgDt > 0 ? 1000 / avgDt : 0;

        return this.state;
    }

    public getState(): Readonly<FrameClockState> {
        return this.state;
    }
}
