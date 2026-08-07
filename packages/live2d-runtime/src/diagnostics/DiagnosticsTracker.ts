import { RuntimeDiagnostics } from '@aria/contracts';

export class DiagnosticsTracker {
    private state: RuntimeDiagnostics = {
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

    public getState(): Readonly<RuntimeDiagnostics> {
        return this.state;
    }

    public beginFrame(): void {
        this.state.cpuTime = performance.now();
    }

    public endFrame(fps: number): void {
        this.state.frameTime = performance.now() - this.state.cpuTime;
        this.state.averageFPS = fps;
        
        if (this.state.frameTime > 16.67) {
            this.state.droppedFrames++;
        }
    }

    public setPhysicsTime(ms: number) { this.state.physicsTime = ms; }
    public setMixerTime(ms: number) { this.state.mixerTime = ms; }
    public setExpressionTime(ms: number) { this.state.expressionTime = ms; }
    public setControllerCount(count: number) { this.state.controllerCount = count; }
    public setDrawCalls(count: number) { this.state.drawCalls = count; }

    public recordMemory(): void {
        // Node performance.memory isn't always standard, fallback check
        const mem = (process.memoryUsage && process.memoryUsage().heapUsed) || 0;
        this.state.memoryUsage = mem;
    }
}
