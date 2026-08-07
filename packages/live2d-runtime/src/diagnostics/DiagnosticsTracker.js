export class DiagnosticsTracker {
    state = {
        frameTime: 0,
        averageFPS: 0,
        cpuTime: 0,
        physicsTime: 0,
        mixerTime: 0,
        expressionTime: 0,
        controllerCount: 0,
        memoryUsage: 0,
        drawCalls: 0,
        droppedFrames: 0
    };
    getState() {
        return this.state;
    }
    beginFrame() {
        this.state.cpuTime = performance.now();
    }
    endFrame(fps) {
        this.state.frameTime = performance.now() - this.state.cpuTime;
        this.state.averageFPS = fps;
        if (this.state.frameTime > 16.67) {
            this.state.droppedFrames++;
        }
    }
    setPhysicsTime(ms) { this.state.physicsTime = ms; }
    setMixerTime(ms) { this.state.mixerTime = ms; }
    setExpressionTime(ms) { this.state.expressionTime = ms; }
    setControllerCount(count) { this.state.controllerCount = count; }
    setDrawCalls(count) { this.state.drawCalls = count; }
    recordMemory() {
        // Node performance.memory isn't always standard, fallback check
        const mem = (process.memoryUsage && process.memoryUsage().heapUsed) || 0;
        this.state.memoryUsage = mem;
    }
}
