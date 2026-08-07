import { FrameClockState, AnimationPriority } from '@aria/contracts';
import { IRuntimeController } from '../registry/ControllerRegistry';
import { ParameterMixer } from '../core/ParameterMixer';
import { ParameterRegistry } from '../registry/ParameterRegistry';

export class EyeFocusController implements IRuntimeController {
    public readonly id = 'EyeFocusController';
    
    private eyeBallX: number = -1;
    private eyeBallY: number = -1;

    constructor(registry: ParameterRegistry) {
        this.eyeBallX = registry.getIndex('ParamEyeBallX') ?? -1;
        this.eyeBallY = registry.getIndex('ParamEyeBallY') ?? -1;
    }

    public tick(clock: FrameClockState, mixer: ParameterMixer): void {
        if (this.eyeBallX === -1 || this.eyeBallY === -1) return;

        // Slowly drift eyes around
        const t = clock.totalRuntime / 1000.0;
        const x = Math.sin(t * 0.5) * 0.2;
        const y = Math.cos(t * 0.7) * 0.2;

        mixer.applyTarget({ index: this.eyeBallX, value: x, priority: AnimationPriority.IDLE, blendMode: 'Add' });
        mixer.applyTarget({ index: this.eyeBallY, value: y, priority: AnimationPriority.IDLE, blendMode: 'Add' });
    }
}
