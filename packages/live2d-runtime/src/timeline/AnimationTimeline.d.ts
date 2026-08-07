import { FrameClockState } from '@aria/contracts';
import { ParameterMixer } from '../core/ParameterMixer';
export declare class AnimationTimeline {
    tick(clock: FrameClockState, mixer: ParameterMixer): void;
}
