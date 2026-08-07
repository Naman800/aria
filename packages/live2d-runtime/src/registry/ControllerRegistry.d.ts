import { FrameClockState } from '@aria/contracts';
import { ParameterMixer } from '../core/ParameterMixer';
export interface IRuntimeController {
    id: string;
    tick(clock: FrameClockState, mixer: ParameterMixer): void;
}
export declare class ControllerRegistry {
    private controllers;
    register(controller: IRuntimeController): void;
    remove(controllerId: string): void;
    tickAll(clock: FrameClockState, mixer: ParameterMixer): void;
    getCount(): number;
}
