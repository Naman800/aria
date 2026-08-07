import { IVisualAttentionEngine } from '../../interfaces';

export class VisualAttentionEngine implements IVisualAttentionEngine {
  private currentROI: { x: number; y: number; w: number; h: number } | null = null;

  public setROI(x: number, y: number, w: number, h: number): void {
    this.currentROI = { x, y, w, h };
    console.log(`ROI shifted to: ${x},${y} ${w}x${h}`);
    // Emit roi.updated
  }

  public resetROI(): void {
    this.currentROI = null;
    console.log('ROI reset to full screen');
    // Emit roi.updated
  }

  public getCurrentROI() {
    return this.currentROI;
  }
}
