import { FrameClockState, AnimationPriority } from '@aria/contracts';
import { IRuntimeController } from '../registry/ControllerRegistry';
import { ParameterMixer } from '../core/ParameterMixer';
import { ParameterRegistry } from '../registry/ParameterRegistry';

export class BlinkController implements IRuntimeController {
    public readonly id = 'BlinkController';
    
    private nextBlinkTime: number = 0;
    private isBlinking: boolean = false;
    private blinkStartTime: number = 0;
    private eyeLIndex: number = -1;
    private eyeRIndex: number = -1;

    constructor(registry: ParameterRegistry) {
        this.eyeLIndex = registry.getIndex('ParamEyeOpenL') ?? -1;
        this.eyeRIndex = registry.getIndex('ParamEyeOpenR') ?? -1;
    }

    public tick(clock: FrameClockState, mixer: ParameterMixer): void {
        if (this.eyeLIndex === -1 || this.eyeRIndex === -1) return;

        const now = clock.totalRuntime;

        if (!this.isBlinking && now >= this.nextBlinkTime) {
            this.isBlinking = true;
            this.blinkStartTime = now;
        }

        if (this.isBlinking) {
            const t = now - this.blinkStartTime;
            let value = 1.0;

            // Simple 150ms blink curve
            if (t < 50) {
                value = 1.0 - (t / 50);
            } else if (t < 100) {
                value = 0.0; // Closed
            } else if (t < 150) {
                value = (t - 100) / 50;
            } else {
                this.isBlinking = false;
                this.nextBlinkTime = now + 3000 + Math.random() * 4000;
            }

            value = Math.max(0, Math.min(1, value));

            mixer.applyTarget({ index: this.eyeLIndex, value, priority: AnimationPriority.IDLE, blendMode: 'Override' });
            mixer.applyTarget({ index: this.eyeRIndex, value, priority: AnimationPriority.IDLE, blendMode: 'Override' });
        }
    }
}
