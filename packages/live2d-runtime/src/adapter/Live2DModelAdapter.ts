import { AnimationIntent, AnimationPriority } from '@aria/contracts';
import { ExpressionStack } from '../layers/ExpressionStack';
import { AnimationTimeline } from '../timeline/AnimationTimeline';
import { ParameterMixer } from '../core/ParameterMixer';
import { ParameterRegistry } from '../registry/ParameterRegistry';
import { OverrideManager } from '../core/OverrideManager';

export class Live2DModelAdapter {
    private stack: ExpressionStack;
    private timeline: AnimationTimeline;

    constructor(stack: ExpressionStack, timeline: AnimationTimeline) {
        this.stack = stack;
        this.timeline = timeline;
    }

    public executeIntent(intent: AnimationIntent): void {
        if (intent.action === 'Smile') {
            this.stack.push('Smile');
        } else if (intent.action === 'LookDown') {
            // Mock translating intent to timeline queue
        }
    }
}
