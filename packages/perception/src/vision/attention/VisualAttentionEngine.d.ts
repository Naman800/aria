import { IVisualAttentionEngine } from '../../interfaces';
export declare class VisualAttentionEngine implements IVisualAttentionEngine {
    private currentROI;
    setROI(x: number, y: number, w: number, h: number): void;
    resetROI(): void;
    getCurrentROI(): {
        x: number;
        y: number;
        w: number;
        h: number;
    } | null;
}
