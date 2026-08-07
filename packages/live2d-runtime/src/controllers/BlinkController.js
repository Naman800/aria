import { AnimationPriority } from '@aria/contracts';
export class BlinkController {
    id = 'BlinkController';
    nextBlinkTime = 0;
    isBlinking = false;
    blinkStartTime = 0;
    eyeLIndex = -1;
    eyeRIndex = -1;
    constructor(registry) {
        this.eyeLIndex = registry.getIndex('ParamEyeOpenL') ?? -1;
        this.eyeRIndex = registry.getIndex('ParamEyeOpenR') ?? -1;
    }
    tick(clock, mixer) {
        if (this.eyeLIndex === -1 || this.eyeRIndex === -1)
            return;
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
            }
            else if (t < 100) {
                value = 0.0; // Closed
            }
            else if (t < 150) {
                value = (t - 100) / 50;
            }
            else {
                this.isBlinking = false;
                this.nextBlinkTime = now + 3000 + Math.random() * 4000;
            }
            value = Math.max(0, Math.min(1, value));
            mixer.applyTarget({ index: this.eyeLIndex, value, priority: AnimationPriority.IDLE, blendMode: 'Override' });
            mixer.applyTarget({ index: this.eyeRIndex, value, priority: AnimationPriority.IDLE, blendMode: 'Override' });
        }
    }
}
