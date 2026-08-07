import { AnimationLayer, AnimationState } from './AnimationState';

export class LipSyncController {
  private targetMouthOpenY: number = 0;
  private currentMouthOpenY: number = 0;
  private targetMouthForm: number = 0;
  private currentMouthForm: number = 0;
  private readonly decayRate: number = 22.0;

  public setMouthOpen(value: number): void {
    this.targetMouthOpenY = Math.max(0.0, Math.min(1.0, value));
  }

  public setMouthForm(value: number): void {
    this.targetMouthForm = Math.max(-1.0, Math.min(1.0, value));
  }

  public update(deltaTime: number): AnimationLayer {
    const alpha = 1.0 - Math.exp(-this.decayRate * deltaTime);
    this.currentMouthOpenY += (this.targetMouthOpenY - this.currentMouthOpenY) * alpha;
    this.currentMouthForm += (this.targetMouthForm - this.currentMouthForm) * alpha;

    const state: Partial<AnimationState> = {
      mouthOpenY: this.currentMouthOpenY,
      mouthForm: this.currentMouthForm,
    };

    return {
      name: 'LipSync',
      priority: 50,
      weight: 1.0,
      blendMode: 'override',
      state,
    };
  }
}
