import { AnimationLayer, AnimationState } from './AnimationState';

export type BlinkType = 'single' | 'double' | 'slow' | 'surprised' | 'happy' | 'talking' | 'thinking';

export class BlinkController {
  private state: 'Waiting' | 'Closing' | 'Opening' = 'Waiting';
  private blinkTimer: number = 0;
  private phaseTimer: number = 0;
  private nextBlinkTime: number = 3.0;
  private closeDuration: number = 0.056;
  private openDuration: number = 0.084;
  private currentEyeOpen: number = 1.0;
  private blinkType: BlinkType = 'single';
  private frequencyMultiplier: number = 1.0;

  public update(deltaTime: number, frequencyMultiplier: number = 1.0): AnimationLayer {
    this.frequencyMultiplier = frequencyMultiplier;

    switch (this.state) {
      case 'Waiting': {
        this.currentEyeOpen = 1.0;
        this.blinkTimer += deltaTime * this.frequencyMultiplier;
        if (this.blinkTimer >= this.nextBlinkTime) {
          this.state = 'Closing';
          this.phaseTimer = 0;
          this.determineBlinkType();
        }
        break;
      }

      case 'Closing': {
        this.phaseTimer += deltaTime;
        const progress = Math.min(1.0, this.phaseTimer / this.closeDuration);
        this.currentEyeOpen = 1.0 - this.smoothstep(progress);
        if (progress >= 1.0) {
          this.state = 'Opening';
          this.phaseTimer = 0;
        }
        break;
      }

      case 'Opening': {
        this.phaseTimer += deltaTime;
        const progress = Math.min(1.0, this.phaseTimer / this.openDuration);
        this.currentEyeOpen = this.smoothstep(progress);
        if (progress >= 1.0) {
          this.scheduleNextBlink();
        }
        break;
      }
    }

    const state: Partial<AnimationState> = {
      eyeLOpen: this.currentEyeOpen,
      eyeROpen: this.currentEyeOpen,
    };

    return {
      name: 'Blink',
      priority: 60,
      weight: 1.0,
      blendMode: 'multiply',
      state,
    };
  }

  private determineBlinkType(): void {
    const rand = Math.random();
    if (rand < 0.15) {
      this.blinkType = 'double';
      this.closeDuration = 0.04;
      this.openDuration = 0.06;
    } else if (rand < 0.25) {
      this.blinkType = 'slow';
      this.closeDuration = 0.10;
      this.openDuration = 0.15;
    } else {
      this.blinkType = 'single';
      this.closeDuration = 0.056;
      this.openDuration = 0.084;
    }
  }

  private scheduleNextBlink(): void {
    if (this.blinkType === 'double') {
      this.nextBlinkTime = 0.08; // Immediate double blink
      this.blinkType = 'single';
    } else {
      this.nextBlinkTime = 2.5 + Math.random() * 3.5;
    }
    this.blinkTimer = 0;
    this.phaseTimer = 0;
    this.state = 'Waiting';
  }

  private smoothstep(t: number): number {
    const clamped = Math.max(0, Math.min(1, t));
    return clamped * clamped * (3 - 2 * clamped);
  }
}
