import { createLogger } from '@aria/logger';
const logger = createLogger().child({ scope: 'FrameClock' });
export class FrameClock {
    isRunning = false;
    startTime = 0;
    lastFrameTime = 0;
    currentFrameCount = 0;
    targetFPS = 60;
    _frameBudget = 1000 / 60;
    state = {
        deltaTime: 0,
        totalRuntime: 0,
        frameNumber: 0,
        currentFPS: 0,
        averageFPS: 0,
        frameBudget: this._frameBudget
    };
    // Keep track of last N frame times for average FPS
    frameTimes = new Array(60).fill(this._frameBudget);
    frameTimeIndex = 0;
    start() {
        if (this.isRunning)
            return;
        this.isRunning = true;
        this.startTime = performance.now();
        this.lastFrameTime = this.startTime;
        logger.info('FrameClock started');
    }
    pause() {
        this.isRunning = false;
        logger.info('FrameClock paused');
    }
    resume() {
        if (this.isRunning)
            return;
        this.isRunning = true;
        this.lastFrameTime = performance.now();
        logger.info('FrameClock resumed');
    }
    tick() {
        if (!this.isRunning) {
            this.state.deltaTime = 0;
            return this.state;
        }
        const now = performance.now();
        let dt = now - this.lastFrameTime;
        // Prevent massive deltas on sleep/resume
        if (dt > 1000)
            dt = this._frameBudget;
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
    getState() {
        return this.state;
    }
}
