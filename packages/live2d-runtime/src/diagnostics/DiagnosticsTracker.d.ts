import { RuntimeDiagnostics } from '@aria/contracts';
export declare class DiagnosticsTracker {
    private state;
    getState(): Readonly<RuntimeDiagnostics>;
    beginFrame(): void;
    endFrame(fps: number): void;
    setPhysicsTime(ms: number): void;
    setMixerTime(ms: number): void;
    setExpressionTime(ms: number): void;
    setControllerCount(count: number): void;
    setDrawCalls(count: number): void;
    recordMemory(): void;
}
