import { AnimationLayer, AnimationState } from './AnimationState';

export class BreathingController {
  private time: number = 0;
  private breathingSpeedMultiplier: number = 1.0;

  // Asymmetric Human Breathing Parameters
  private readonly inhaleDuration: number = 1.6;
  private readonly exhaleDuration: number = 2.8;
  private readonly pauseDuration: number = 0.6;
  private readonly totalCycleSeconds: number = 5.0; // Inhale + Exhale + Pause

  public update(deltaTime: number, speedMultiplier: number = 1.0): AnimationLayer {
    this.breathingSpeedMultiplier = speedMultiplier;
    this.time += deltaTime * this.breathingSpeedMultiplier;

    const cycleTime = this.time % this.totalCycleSeconds;
    let breathValue = 0;

    if (cycleTime < this.inhaleDuration) {
      // Inhale phase: Fast cubic ease-in-out
      const progress = cycleTime / this.inhaleDuration;
      breathValue = this.easeInOutCubic(progress);
    } else if (cycleTime < this.inhaleDuration + this.exhaleDuration) {
      // Exhale phase: Slower cubic ease-in-out decay
      const progress = (cycleTime - this.inhaleDuration) / this.exhaleDuration;
      breathValue = 1.0 - this.easeInOutCubic(progress);
    } else {
      // Pause phase: Micro settling near 0
      const progress = (cycleTime - this.inhaleDuration - this.exhaleDuration) / this.pauseDuration;
      breathValue = 0.05 * (1.0 - progress);
    }

    const state: Partial<AnimationState> = {
      breath: breathValue,
      bodyAngleY: breathValue * 0.75,
      headAngleY: breathValue * 0.35,
      bodyAngleX: Math.sin(this.time * 0.5) * 0.25,
    };

    return {
      name: 'Breathing',
      priority: 20,
      weight: 1.0,
      blendMode: 'additive',
      state,
    };
  }

  private easeInOutCubic(t: number): number {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
}
