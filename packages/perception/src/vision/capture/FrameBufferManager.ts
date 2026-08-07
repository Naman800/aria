export class FrameBufferManager {
  private buffer: Buffer[] = [];
  private readonly MAX_FRAMES = 10;

  public pushFrame(frame: Buffer) {
    if (this.buffer.length >= this.MAX_FRAMES) {
      this.buffer.shift(); // Drop oldest frame
    }
    this.buffer.push(frame);
    // Emit frame.captured
  }

  public getLatestFrame(): Buffer | null {
    return this.buffer.length > 0 ? this.buffer[this.buffer.length - 1] : null;
  }
}
