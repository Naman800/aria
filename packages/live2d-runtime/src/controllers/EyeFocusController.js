import { AnimationPriority } from '@aria/contracts';
export class EyeFocusController {
    id = 'EyeFocusController';
    eyeBallX = -1;
    eyeBallY = -1;
    constructor(registry) {
        this.eyeBallX = registry.getIndex('ParamEyeBallX') ?? -1;
        this.eyeBallY = registry.getIndex('ParamEyeBallY') ?? -1;
    }
    tick(clock, mixer) {
        if (this.eyeBallX === -1 || this.eyeBallY === -1)
            return;
        // Slowly drift eyes around
        const t = clock.totalRuntime / 1000.0;
        const x = Math.sin(t * 0.5) * 0.2;
        const y = Math.cos(t * 0.7) * 0.2;
        mixer.applyTarget({ index: this.eyeBallX, value: x, priority: AnimationPriority.IDLE, blendMode: 'Add' });
        mixer.applyTarget({ index: this.eyeBallY, value: y, priority: AnimationPriority.IDLE, blendMode: 'Add' });
    }
}
