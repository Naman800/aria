import { FrameClockState } from '@aria/contracts';
import { ParameterMixer } from '../core/ParameterMixer';

export class AnimationTimeline {
    public tick(clock: FrameClockState, mixer: ParameterMixer): void {
        // Evaluate curves and crossfades here
        // No-op for this stub
    }
}
