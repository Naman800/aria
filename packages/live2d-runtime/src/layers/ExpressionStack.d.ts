import { FrameClockState } from '@aria/contracts';
export interface ActiveExpression {
    id: string;
    weight: number;
    targetWeight: number;
    fadeMs: number;
}
export declare class ExpressionStack {
    private active;
    push(id: string, fadeMs?: number): void;
    remove(id: string, fadeMs?: number): void;
    tick(clock: FrameClockState): void;
    getActiveWeights(): Map<string, number>;
}
