import { FrameClockState } from '@aria/contracts';
import { IRuntimeController } from '../registry/ControllerRegistry';
import { ParameterMixer } from '../core/ParameterMixer';
import { ParameterRegistry } from '../registry/ParameterRegistry';
export declare class BlinkController implements IRuntimeController {
    readonly id = "BlinkController";
    private nextBlinkTime;
    private isBlinking;
    private blinkStartTime;
    private eyeLIndex;
    private eyeRIndex;
    constructor(registry: ParameterRegistry);
    tick(clock: FrameClockState, mixer: ParameterMixer): void;
}
