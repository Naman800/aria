import { FrameClockState } from '@aria/contracts';
import { IRuntimeController } from '../registry/ControllerRegistry';
import { ParameterMixer } from '../core/ParameterMixer';
import { ParameterRegistry } from '../registry/ParameterRegistry';
export declare class EyeFocusController implements IRuntimeController {
    readonly id = "EyeFocusController";
    private eyeBallX;
    private eyeBallY;
    constructor(registry: ParameterRegistry);
    tick(clock: FrameClockState, mixer: ParameterMixer): void;
}
