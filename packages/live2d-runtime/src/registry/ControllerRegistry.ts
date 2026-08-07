import { FrameClockState } from '@aria/contracts';
import { ParameterMixer } from '../core/ParameterMixer';

export interface IRuntimeController {
    id: string;
    tick(clock: FrameClockState, mixer: ParameterMixer): void;
}

export class ControllerRegistry {
    private controllers: IRuntimeController[] = [];

    public register(controller: IRuntimeController): void {
        this.controllers.push(controller);
    }

    public remove(controllerId: string): void {
        this.controllers = this.controllers.filter(c => c.id !== controllerId);
    }

    public tickAll(clock: FrameClockState, mixer: ParameterMixer): void {
        for (let i = 0; i < this.controllers.length; i++) {
            this.controllers[i].tick(clock, mixer);
        }
    }

    public getCount(): number {
        return this.controllers.length;
    }
}
