export type AttentionTargetType = 'viewer' | 'mouse' | 'camera' | 'chat' | 'notification' | 'idlePoint' | 'runtimeEvent';

export interface AttentionTarget {
  type: AttentionTargetType;
  x: number;
  y: number;
  weight: number;
}

export class AttentionController {
  private currentTarget: AttentionTarget = { type: 'viewer', x: 0, y: 0, weight: 1.0 };
  private smoothedX: number = 0;
  private smoothedY: number = 0;

  public setTarget(type: AttentionTargetType, x: number, y: number): void {
    this.currentTarget.type = type;
    this.currentTarget.x = Math.max(-1.0, Math.min(1.0, x));
    this.currentTarget.y = Math.max(-1.0, Math.min(1.0, y));
  }

  public update(deltaTime: number): { x: number; y: number } {
    const alpha = 1.0 - Math.exp(-6.0 * deltaTime);
    this.smoothedX += (this.currentTarget.x - this.smoothedX) * alpha;
    this.smoothedY += (this.currentTarget.y - this.smoothedY) * alpha;
    return { x: this.smoothedX, y: this.smoothedY };
  }

  public getCurrentTarget(): AttentionTarget {
    return this.currentTarget;
  }
}
