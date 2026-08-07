import { FrameClockState } from '@aria/contracts';
import { ParameterMixer } from '../core/ParameterMixer';
import { ParameterRegistry } from '../registry/ParameterRegistry';
export declare class CubismBridge {
    writeParameters(mixer: ParameterMixer, registry: ParameterRegistry): void;
    update(clock: FrameClockState): void;
}
