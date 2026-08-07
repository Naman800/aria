import type { Live2DModel } from 'pixi-live2d-display/cubism4';
import { AnimationLayer, AnimationState } from './AnimationState';

export type MotionGroup = 'idle' | 'talking' | 'greeting' | 'thinking' | 'reaction' | 'emotions' | 'runtime';

export class MotionController {
  private currentMotionGroup: MotionGroup = 'idle';
  private currentMotionIndex: number = 0;
  private isLooping: boolean = true;

  public play(model: Live2DModel | null, group: MotionGroup, index: number = 0): void {
    this.currentMotionGroup = group;
    this.currentMotionIndex = index;
    if (model) {
      try {
        (model as any).motion(group === 'idle' ? '' : group, index);
      } catch (_) {}
    }
  }

  public loop(model: Live2DModel | null, group: MotionGroup, index: number = 0): void {
    this.isLooping = true;
    this.play(model, group, index);
  }

  public stop(): void {
    this.isLooping = false;
  }

  public queue(model: Live2DModel | null, group: MotionGroup, index: number = 0): void {
    this.play(model, group, index);
  }

  public update(_deltaTime: number): AnimationLayer {
    const state: Partial<AnimationState> = {};
    return {
      name: 'Motion',
      priority: 30,
      weight: 1.0,
      blendMode: 'additive',
      state,
    };
  }

  public getCurrentMotion(): string {
    return `${this.currentMotionGroup}:${this.currentMotionIndex}`;
  }
}
