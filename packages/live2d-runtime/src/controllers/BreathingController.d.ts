import { FrameClockState } from '@aria/contracts';
import { IRuntimeController } from '../registry/ControllerRegistry';
import { ParameterMixer } from '../core/ParameterMixer';
import { ParameterRegistry } from '../registry/ParameterRegistry';
export declare class BreathingController implements IRuntimeController {
    readonly id = "BreathingController";
    private breathIndex;
    private frequency;
    constructor(registry: ParameterRegistry);
    tick(clock: FrameClockState, mixer: ParameterMixer): void;
}
