import { AnimationLayer, AnimationState } from './AnimationState';

export class LookController {
  private targetX: number = 0;
  private targetY: number = 0;

  private currentEyeX: number = 0;
  private currentEyeY: number = 0;
  private currentHeadX: number = 0;
  private currentHeadY: number = 0;
  private currentHeadZ: number = 0;

  // Micro-saccadic eye jitter
  private saccadeTimer: number = 0;
  private saccadeOffsetX: number = 0;
  private saccadeOffsetY: number = 0;

  private readonly eyeDecayRate: number = 14.0;
  private readonly headDecayRate: number = 4.5;

  public setTarget(x: number, y: number): void {
    this.targetX = Math.max(-1.0, Math.min(1.0, x));
    this.targetY = Math.max(-1.0, Math.min(1.0, y));
  }

  public update(deltaTime: number): AnimationLayer {
    // 1. Update micro-saccadic eye optics jitter every ~0.8s
    this.saccadeTimer += deltaTime;
    if (this.saccadeTimer >= 0.8) {
      this.saccadeTimer = 0;
      this.saccadeOffsetX = (Math.random() - 0.5) * 0.03;
      this.saccadeOffsetY = (Math.random() - 0.5) * 0.02;
    }

    const effectiveTargetX = this.targetX + this.saccadeOffsetX;
    const effectiveTargetY = this.targetY + this.saccadeOffsetY;

    // 2. Exponential decay smoothing (Eyes lead, Head follows)
    const eyeAlpha = 1.0 - Math.exp(-this.eyeDecayRate * deltaTime);
    const headAlpha = 1.0 - Math.exp(-this.headDecayRate * deltaTime);

    this.currentEyeX += (effectiveTargetX - this.currentEyeX) * eyeAlpha;
    this.currentEyeY += (effectiveTargetY - this.currentEyeY) * eyeAlpha;

    this.currentHeadX += (this.targetX - this.currentHeadX) * headAlpha;
    this.currentHeadY += (this.targetY - this.currentHeadY) * headAlpha;
    this.currentHeadZ = this.currentHeadX * -0.15;

    const state: Partial<AnimationState> = {
      eyeBallX: this.currentEyeX,
      eyeBallY: this.currentEyeY,
      headAngleX: this.currentHeadX * 22.5,
      headAngleY: this.currentHeadY * 15.0,
      headAngleZ: this.currentHeadZ * 15.0,
    };

    return {
      name: 'Look',
      priority: 40,
      weight: 1.0,
      blendMode: 'additive',
      state,
    };
  }
}
