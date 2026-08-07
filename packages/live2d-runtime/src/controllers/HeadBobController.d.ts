import { FrameClockState } from '@aria/contracts';
import { IRuntimeController } from '../registry/ControllerRegistry';
import { ParameterMixer } from '../core/ParameterMixer';
import { ParameterRegistry } from '../registry/ParameterRegistry';
export declare class HeadBobController implements IRuntimeController {
    readonly id = "HeadBobController";
    private headAngleZ;
    constructor(registry: ParameterRegistry);
    tick(clock: FrameClockState, mixer: ParameterMixer): void;
}
