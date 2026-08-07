import { FrameClockState, AnimationPriority } from '@aria/contracts';
import { IRuntimeController } from '../registry/ControllerRegistry';
import { ParameterMixer } from '../core/ParameterMixer';
import { ParameterRegistry } from '../registry/ParameterRegistry';

export class HeadBobController implements IRuntimeController {
    public readonly id = 'HeadBobController';
    
    private headAngleZ: number = -1;

    constructor(registry: ParameterRegistry) {
        this.headAngleZ = registry.getIndex('ParamAngleZ') ?? -1;
    }

    public tick(clock: FrameClockState, mixer: ParameterMixer): void {
        if (this.headAngleZ === -1) return;

        // Very subtle idle bob
        const t = clock.totalRuntime / 1000.0;
        const val = Math.sin(t * Math.PI * 2 * 0.1) * 2.0; // +/- 2 degrees

        mixer.applyTarget({ 
            index: this.headAngleZ, 
            value: val, 
            priority: AnimationPriority.IDLE, 
            blendMode: 'Add' 
        });
    }
}
