export class MotionController {
  private currentMotionGroup: string = 'Idle';
  private currentMotionIndex: number = 0;

  public playMotion(group: string, index: number = 0): void {
    this.currentMotionGroup = group;
    this.currentMotionIndex = index;
    console.log(`[MotionController] Playing motion group: ${group}, index: ${index}`);
  }

  public getCurrentMotion(): { group: string; index: number } {
    return { group: this.currentMotionGroup, index: this.currentMotionIndex };
  }
}
