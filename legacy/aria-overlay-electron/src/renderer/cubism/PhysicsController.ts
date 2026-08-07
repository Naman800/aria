export class PhysicsController {
  private swayTime: number = 0;

  public update(deltaTime: number): { angleX: number; angleY: number; bodyAngleX: number } {
    this.swayTime += deltaTime;
    const angleX = Math.sin(this.swayTime * 1.5) * 4.0;
    const angleY = Math.cos(this.swayTime * 1.2) * 2.0;
    const bodyAngleX = Math.sin(this.swayTime * 0.8) * 3.0;

    return { angleX, angleY, bodyAngleX };
  }
}
