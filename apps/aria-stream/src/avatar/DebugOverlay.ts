export interface DebugTelemetryData {
  emotion: string;
  motion: string;
  expression: string | null;
  attentionTarget: string;
  blinkState: string;
  idleState: string;
  fps: number;
  paramBreath: number;
  paramEyeBallX: number;
  paramEyeBallY: number;
}

export class DebugOverlay {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private isVisible: boolean = false;
  private frameCount: number = 0;
  private lastFpsUpdate: number = performance.now();
  private currentFps: number = 60;

  public toggle(): void {
    this.isVisible = !this.isVisible;
    if (!this.canvas && this.isVisible) {
      this.initCanvas();
    }
  }

  public render(data: DebugTelemetryData): void {
    if (!this.isVisible || !this.ctx || !this.canvas) return;

    this.frameCount++;
    const now = performance.now();
    if (now - this.lastFpsUpdate >= 500) {
      this.currentFps = Math.round((this.frameCount * 1000) / (now - this.lastFpsUpdate));
      this.frameCount = 0;
      this.lastFpsUpdate = now;
    }

    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    ctx.fillStyle = 'rgba(10, 15, 30, 0.85)';
    ctx.fillRect(10, 10, 280, 240);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1;
    ctx.strokeRect(10, 10, 280, 240);

    ctx.font = '12px monospace';
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('=== ARIA ANIMATION DEBUGGER ===', 20, 30);

    ctx.fillStyle = '#e2e8f0';
    ctx.fillText(`FPS: ${this.currentFps}`, 20, 50);
    ctx.fillText(`Emotion: ${data.emotion}`, 20, 70);
    ctx.fillText(`Motion: ${data.motion}`, 20, 90);
    ctx.fillText(`Expression: ${data.expression ?? 'None'}`, 20, 110);
    ctx.fillText(`Attention: ${data.attentionTarget}`, 20, 130);
    ctx.fillText(`Idle State: ${data.idleState}`, 20, 150);
    ctx.fillText(`ParamBreath: ${data.paramBreath.toFixed(3)}`, 20, 170);
    ctx.fillText(`ParamEyeBallX: ${data.paramEyeBallX.toFixed(3)}`, 20, 190);
    ctx.fillText(`ParamEyeBallY: ${data.paramEyeBallY.toFixed(3)}`, 20, 210);
  }

  private initCanvas(): void {
    if (typeof document === 'undefined') return;
    this.canvas = document.createElement('canvas');
    this.canvas.width = 300;
    this.canvas.height = 260;
    this.canvas.style.position = 'absolute';
    this.canvas.style.top = '10px';
    this.canvas.style.left = '10px';
    this.canvas.style.zIndex = '99999';
    this.canvas.style.pointerEvents = 'none';
    document.body.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d');
  }

  public dispose(): void {
    if (this.canvas && this.canvas.parentNode) {
      this.canvas.parentNode.removeChild(this.canvas);
    }
    this.canvas = null;
    this.ctx = null;
  }
}
