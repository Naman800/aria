export interface IPerceptionManager {
    startPerception(): Promise<void>;
    stopPerception(): Promise<void>;
}
export interface IVisualWorldModel {
    queryState(entity: string): any;
    getActiveScene(): any;
    updateState(entity: string, value: any): void;
}
export interface IWindowRegistry {
    getVisibleWindows(): any[];
    getWindowBounds(title: string): {
        x: number;
        y: number;
        w: number;
        h: number;
    } | null;
}
export interface IVisionProvider {
    analyzeFrame(frameBuffer: Buffer, tasks: string[]): Promise<any>;
}
export interface IVisualAttentionEngine {
    setROI(x: number, y: number, w: number, h: number): void;
    resetROI(): void;
    getCurrentROI(): {
        x: number;
        y: number;
        w: number;
        h: number;
    } | null;
}
