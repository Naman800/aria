export class LipSyncController {
  private currentMouthOpen: number = 0;
  private targetMouthOpen: number = 0;
  private lerpSpeed: number = 25.0;

  public setTargetMouthOpen(value: number): void {
    this.targetMouthOpen = Math.max(0, Math.min(1, value));
  }

  public update(deltaTime: number): number {
    this.currentMouthOpen += (this.targetMouthOpen - this.currentMouthOpen) * Math.min(1, deltaTime * this.lerpSpeed);
    return this.currentMouthOpen;
  }
}
