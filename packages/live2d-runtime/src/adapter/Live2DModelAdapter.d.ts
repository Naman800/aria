import { AnimationIntent } from '@aria/contracts';
import { ExpressionStack } from '../layers/ExpressionStack';
import { AnimationTimeline } from '../timeline/AnimationTimeline';
export declare class Live2DModelAdapter {
    private stack;
    private timeline;
    constructor(stack: ExpressionStack, timeline: AnimationTimeline);
    executeIntent(intent: AnimationIntent): void;
}
