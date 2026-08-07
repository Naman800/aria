export class BlinkController {
  private blinkTimer: number = 0;
  private isBlinking: boolean = false;
  private blinkDuration: number = 0.15; // seconds
  private intervalMin: number = 2.0;
  private intervalMax: number = 5.0;
  private nextBlinkInterval: number = 3.0;

  constructor() {
    this.resetNextInterval();
  }

  private resetNextInterval(): void {
    this.nextBlinkInterval = this.intervalMin + Math.random() * (this.intervalMax - this.intervalMin);
    this.blinkTimer = 0;
  }

  public update(deltaTime: number): number {
    this.blinkTimer += deltaTime;

    if (!this.isBlinking) {
      if (this.blinkTimer >= this.nextBlinkInterval) {
        this.isBlinking = true;
        this.blinkTimer = 0;
      }
      return 1.0; // Eyes fully open
    } else {
      if (this.blinkTimer >= this.blinkDuration) {
        this.isBlinking = false;
        this.resetNextInterval();
        return 1.0;
      }
      // Calculate blink progress (1 -> 0 -> 1)
      const progress = this.blinkTimer / this.blinkDuration;
      const eyeValue = Math.abs(Math.sin(progress * Math.PI));
      return 1.0 - eyeValue;
    }
  }
}
