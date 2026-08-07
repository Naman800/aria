import { FrameClockState, AnimationPriority } from '@aria/contracts';
import { IRuntimeController } from '../registry/ControllerRegistry';
import { ParameterMixer } from '../core/ParameterMixer';
import { ParameterRegistry } from '../registry/ParameterRegistry';

export class BreathingController implements IRuntimeController {
    public readonly id = 'BreathingController';
    
    private breathIndex: number = -1;
    // frequency of 0.25hz (1 breath per 4s)
    private frequency: number = 0.25;

    constructor(registry: ParameterRegistry) {
        this.breathIndex = registry.getIndex('ParamBreath') ?? -1;
    }

    public tick(clock: FrameClockState, mixer: ParameterMixer): void {
        if (this.breathIndex === -1) return;

        // Sine wave mapped from [-1, 1] to [0, 1]
        const t = clock.totalRuntime / 1000.0;
        let val = Math.sin(t * Math.PI * 2 * this.frequency);
        val = (val + 1.0) / 2.0;

        mixer.applyTarget({ 
            index: this.breathIndex, 
            value: val, 
            priority: AnimationPriority.IDLE, 
            blendMode: 'Add' 
        });
    }
}
