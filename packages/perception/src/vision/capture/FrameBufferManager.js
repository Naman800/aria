export class FrameBufferManager {
    buffer = [];
    MAX_FRAMES = 10;
    pushFrame(frame) {
        if (this.buffer.length >= this.MAX_FRAMES) {
            this.buffer.shift(); // Drop oldest frame
        }
        this.buffer.push(frame);
        // Emit frame.captured
    }
    getLatestFrame() {
        return this.buffer.length > 0 ? this.buffer[this.buffer.length - 1] : null;
    }
}
