import type { Live2DModel } from 'pixi-live2d-display/cubism4';
import { AnimationLayer, AnimationState } from './AnimationState';

export interface ExpressionEntry {
  name: string;
  weight: number;
  priority: number;
  isPersistent: boolean;
}

export class ExpressionController {
  private activeExpression: string | null = null;
  private currentWeight: number = 1.0;
  private targetWeight: number = 1.0;
  private readonly fadeRate: number = 5.0;

  public playExpression(model: Live2DModel | null, name: string, weight: number = 1.0): void {
    this.activeExpression = name;
    this.targetWeight = weight;

    if (model) {
      try {
        (model as any).expression(name);
      } catch (_) {}
    }
  }

  public stopExpression(): void {
    this.targetExpression(null);
  }

  public targetExpression(name: string | null): void {
    this.activeExpression = name;
  }

  public update(deltaTime: number): AnimationLayer {
    const alpha = 1.0 - Math.exp(-this.fadeRate * deltaTime);
    this.currentWeight += (this.targetWeight - this.currentWeight) * alpha;

    const state: Partial<AnimationState> = {
      activeExpression: this.activeExpression,
      expressionWeight: this.currentWeight,
    };

    return {
      name: 'Expression',
      priority: 35,
      weight: this.currentWeight,
      blendMode: 'override',
      state,
    };
  }

  public getActiveExpression(): string | null {
    return this.activeExpression;
  }
}
